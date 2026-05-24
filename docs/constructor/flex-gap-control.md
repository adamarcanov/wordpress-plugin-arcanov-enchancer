# 🎯 Flex Gap System - DOM Analysis Implementation

## Przegląd

**NOWY SYSTEM:** Real-time DOM analysis dla accurate gap calculations zamiast naiwnego margin manipulation.

**Key Changes:**
- ❌ **USUŃTO:** halfGap + margin manipulation
- ✅ **DODANO:** Width-based row detection  
- ✅ **DODANO:** Real DOM measurements
- ✅ **DODANO:** Smart percentage adjustments
- ✅ **DODANO:** Performance optimization

## 🔍 DOM Analysis System

### Core Concept

**OLD:** Naivne `calc(width - gap)` dla wszystkich elementów  
**NEW:** Inteligentna analiza rzeczywistego layoutu + targeted adjustments

```javascript
// OLD (naivny):
width: calc(33% - 1rem)  // ❌ Każdy element traci cały gap

// NEW (smart):
width: calc(33% - 0.667rem)  // ✅ Każdy element traci proporcjonalną część
```

### Gap Division Logic

**KLUCZOWE:** Gap space jest dzielony **tylko na elementy z % width**, nie na wszystkie elementy w row!

```javascript
// Example Row:
// [element_bez_width, element_33%, element_50%]  
// Gap: 1rem → 2 gapy total = 2rem

// ✅ CORRECT: Dziel tylko na percentage elements
const percentageElements = row.filter(item => item.hasPercentageWidth);
// percentageElements.length = 2 (element_33%, element_50%)

const gapPerElement = totalGapSpace / percentageElements.length;
// gapPerElement = 2rem / 2 = 1rem każdy

// ❌ INCORRECT: Dzielenie na wszystkie elementy  
// gapPerElement = 2rem / 3 = 0.667rem każy
// → Element bez width nie może dostać calc(), gap space "przepada"
```

**Rezultat:**
- **Element bez width:** Bez zmian (nie można nadać calc() bez base width)
- **Element 33%:** `calc(33% - 1rem)`  
- **Element 50%:** `calc(50% - 1rem)`

**Dlaczego to prawidłowe:**
1. ✅ **Element bez width nie może pochłonąć gap** - brak bazowej szerokości
2. ✅ **Percentage elements dzielą całą odpowiedzialność** za gap compensation  
3. ✅ **CSS flex gap automatycznie tworzy spacing** między wszystkimi elementami
4. ✅ **Layout matematycznie się zgadza** - gap space jest w pełni rozliczony

## 🔒 Fixed Gap Mode

### Problem z Dynamic Gap

**Problem:** Różne liczby elementów w rows powodują **inconsistent gap values**:

```javascript
// Gap: 2rem, Dynamic mode
Row 1: [A, B, C] → 3 elementy → 2 gaps → 2rem/3 = 0.667rem każy
Row 2: [D, E]    → 2 elementy → 1 gap  → 2rem/2 = 1rem każdy

// Result: Inconsistent visual spacing!
A.width: calc(33% - 0.667rem)  // Mniejszy gap
D.width: calc(50% - 1rem)      // Większy gap
```

### Fixed Gap Solution

**Rozwiązanie:** Wszystkie elementy używają **max row size** dla consistent spacing:

```javascript
// Gap: 2rem, Fixed mode: true
Row 1: [A, B, C] → 3 elementy (max row size)
Row 2: [D, E]    → 2 elementy

// All elements use max row calculation:
maxElementsInRow = 3
totalGapSpaceInMaxRow = (3-1) * 2rem = 4rem
gapPerElementFixed = 4rem / 3 = 1.33rem

// Result: Consistent spacing everywhere!
A.width: calc(33% - 1.33rem)  // Same gap
D.width: calc(50% - 1.33rem)  // Same gap
```

### Technical Implementation

#### UI Control
```javascript
<CheckboxControl
    label="Fixed Gap"
    help="Use consistent gap calculation across all rows"
    checked={getValue('gapFixed')}  // From block attributes
    onChange={(checked) => {
        handleAttributeChange('gapFixed', checked);  // Triggers analysis
    }}
/>
```

#### Block Attributes
```json
{
    "gapFixed": { "type": "boolean", "default": false },
    "gapFixedTablet": { "type": "boolean" },
    "gapFixedMobile": { "type": "boolean" }
}
```

#### Analysis Algorithm
```javascript
function analyzeRealLayout(containerClientId, deviceType) {
    const gapFixed = getResponsiveValue('gapFixed', containerBlock.attributes, deviceType);
    
    if (gapFixed) {
        // ✅ FIXED GAP MODE
        const maxRowSize = Math.max(...rows.map(row => row.length));
        const maxRowGaps = maxRowSize - 1;
        const totalGapSpaceInMaxRow = maxRowGaps * gapNumber;
        const gapPerElementFixed = totalGapSpaceInMaxRow / maxRowSize;
        
        // Apply same gap to ALL percentage elements across ALL rows
        rows.forEach(row => {
            const percentageElements = row.filter(item => item.hasPercentageWidth);
            
            percentageElements.forEach(item => {
                const finalWidth = `calc(${baseWidth} - ${gapPerElementFixed}${gapUnit})`;
                adjustments.push({ clientId: item.clientId, newWidth: finalWidth });
            });
        });
        
    } else {
        // ✅ DYNAMIC GAP MODE (original behavior)
        rows.forEach(row => {
            const gapsInRow = row.length - 1;
            const gapPerElement = (gapsInRow * gapNumber) / percentageElements.length;
            // ... per-row calculations
        });
    }
}
```

### Responsive Support

Fixed Gap mode działa **per-device**:

```javascript
// Desktop: Fixed gap enabled
{ gapFixed: true }

// Tablet: Dynamic gap (independent setting)  
{ gapFixedTablet: false }

// Mobile: Inherits from Tablet
{ gapFixedMobile: undefined } // → uses gapFixedTablet value
```

### Event Triggers

Fixed Gap checkbox trigger **recalculation** jak gap value change:

```javascript
// computeAllAttributes handles gapFixed changes
case 'gapFixed':
    result.self = { gapFixed: newValue };
    
    // Re-trigger gap analysis with new mode
    if (currentAttrs.gap && currentAttrs.gap !== '0') {
        setTimeout(() => {
            applyDOMGapAdjustments(blockId, deviceType);
        }, 100);
    }
    break;
```

### Visual Comparison

#### Dynamic Gap (default)
```css
/* Row 1: 3 elements */
.child-33-1 { width: calc(33% - 0.667rem); } /* Różny gap */
.child-33-2 { width: calc(33% - 0.667rem); } 
.child-33-3 { width: calc(33% - 0.667rem); }

/* Row 2: 2 elements */ 
.child-50-1 { width: calc(50% - 1rem); }     /* Różny gap */
.child-50-2 { width: calc(50% - 1rem); }
```

#### Fixed Gap
```css  
/* All rows: Consistent gap based on max row */
.child-33-1 { width: calc(33% - 1.33rem); } /* Ten sam gap */
.child-33-2 { width: calc(33% - 1.33rem); }
.child-33-3 { width: calc(33% - 1.33rem); }

.child-50-1 { width: calc(50% - 1.33rem); } /* Ten sam gap */
.child-50-2 { width: calc(50% - 1.33rem); }
```

### Use Cases

#### When to use Dynamic Gap (default):
- ✅ **Mathematical accuracy** - każdy row optimized independently
- ✅ **Maximum space utilization** - no wasted space
- ✅ **Complex layouts** - różne row configurations

#### When to use Fixed Gap:
- ✅ **Design consistency** - visual gap rhythm across all rows
- ✅ **Predictable spacing** - easier design maintenance  
- ✅ **Grid-like layouts** - consistent visual structure
- ✅ **Client requirements** - specific design system needs

### Performance Impact

**ZERO** performance difference - ta sama analiza, tylko różna mathematics na końcu:

```javascript
// Dynamic: Per-row calculation (existing)
gapPerElement = (rowGaps * gapValue) / percentageElements.length;

// Fixed: Max-row calculation (new)  
gapPerElement = (maxRowGaps * gapValue) / maxRowSize;
```

### Algorithm Flow

```javascript
// 1. 🔍 ANALYZE LAYOUT
containerWidth = 1000px
children = [
    { width: 300px, margins: 20px, effective: 320px },
    { width: 400px, margins: 0px,  effective: 400px },
    { width: 250px, margins: 10px, effective: 260px }
]

// 2. 📏 ROW DETECTION (width-based)
Row 1: 320px + 400px = 720px < 1000px ✅ same row
Row 2: 260px = 260px < 1000px ✅ new row (720 + 260 > 1000px)

// 3. ⚙️ GAP CALCULATION per row
Row 1: 2 elements → 1 gap → split between percentage elements
Row 2: 1 element → 0 gaps → no adjustments

// 4. 🎯 TARGETED UPDATES
Only percentage width elements get calc() adjustments
```

### Width-Based Row Detection

**CORE LOGIC:** Suma efektywnych szerokości elementów (including margins)

```javascript
// ✅ CORRECT ROW DETECTION
let currentRowWidth = 0;
childData.forEach(child => {
    const projectedWidth = currentRowWidth + child.effectiveWidth;
    
    if (currentRow.length > 0 && projectedWidth > containerWidth) {
        // New row - doesn't fit
        rows.push([...currentRow]);
        currentRow = [child];
        currentRowWidth = child.effectiveWidth;
    } else {
        // Same row - fits
        currentRow.push(child);
        currentRowWidth += child.effectiveWidth;
    }
});
```

**Key Features:**
- ✅ **Margin-aware:** `effectiveWidth = actualWidth + |marginLeft| + |marginRight|`
- ✅ **Unit-agnostic:** Works with px, %, rem, em mixed elements
- ✅ **Real measurements:** Uses `getBoundingClientRect()` + `getComputedStyle()`

## 🔄 Event Flow & Triggers

### Primary Triggers

| Event | Trigger Location | Target | Flow |
|-------|-----------------|---------|------|
| **Gap Change** | `computeAllAttributes` case 'gap' | Self (container) | `triggerGapAnalysis(blockId)` |
| **Width Change** | `handleAttributeChange` width special case | Parent | `triggerGapAnalysis(parentId)` |
| **Margin Change** | `handleMarginLeftChange` / `handleMarginRightChange` | Parent | `triggerGapAnalysis(parentId)` |
| **Display Change** | `computeAllAttributes` case 'display' | Self + Children | `triggerGapAnalysis(blockId)` + clean children |

### Event Flow Diagram

```
User Action
    ↓
handleAttributeChange(attr, value)
    ↓
┌─────────────────┬─────────────────┬─────────────────┐
│   width         │   marginLeft    │      gap        │
│   special case  │   /marginRight  │   case 'gap'    │
│                 │                 │                 │
│ trigger parent  │ trigger parent  │ trigger self    │
│ gap analysis    │ gap analysis    │ gap analysis    │
└─────────────────┴─────────────────┴─────────────────┘
                            ↓
                triggerGapAnalysis(blockId, deviceType)
                            ↓
                    ┌─ Debounce 200ms ─┐
                    │                  │
                    │ Loop Protection  │
                    │                  │
                    └────────────────── ┘
                            ↓
                applyDOMGapAdjustments()
                            ↓
                ┌─ analyzeRealLayout() ─┐
                │                       │
                │ • DOM measurements    │
                │ • Row detection       │
                │ • Gap calculations    │  
                │                       │
                └───────────────────────┘
                            ↓
                updateBlockAttributes()
                            ↓
                    New CSS Output
```

### Detailed Event Flow

#### 1. **Gap Change**
```javascript
User: Changes gap from 1rem → 2rem
    ↓
computeAllAttributes('gap', '2rem')
    ↓ 
triggerGapAnalysis(containerBlockId)
    ↓
analyzeRealLayout() // After 200ms debounce
    ↓
Update all percentage children with new calc()
```

#### 2. **Child Width Change**  
```javascript
User: Changes child width 33% → 50%
    ↓
handleAttributeChange('width', '50%') // Special case
    ↓
triggerGapAnalysis(parentBlockId) // Trigger parent analysis
    ↓
analyzeRealLayout() // Recalculate whole container
    ↓
Update all children (new row layout possible)
```

#### 3. **Margin Change**
```javascript
User: Changes child marginLeft 0 → 20px  
    ↓
handleMarginLeftChange('20px')
    ↓
triggerGapAnalysis(parentBlockId) // Margin affects row layout
    ↓
analyzeRealLayout() // effectiveWidth changed
    ↓
Update layout (possible row changes)
```

## ⚡ Performance Considerations

### 300 Elements Scenario

**Problem:** DOM analysis dla 300 children może być expensive

**Optimizations:**

#### 1. **Debouncing System**
```javascript
// Multiple rapid changes → single analysis
let gapTimeout = null;

function triggerGapAnalysis(blockId, deviceType, delay = 200) {
    if (gapTimeout) clearTimeout(gapTimeout);
    gapTimeout = setTimeout(() => {
        applyDOMGapAdjustments(blockId, deviceType);
    }, delay);
}
```

#### 2. **Loop Protection**
```javascript
// Prevent infinite update loops
let isGapAnalysisRunning = false;

function applyDOMGapAdjustments(containerClientId, deviceType) {
    if (isGapAnalysisRunning) {
        console.log('⏩ Gap analysis already running, skipping');
        return;
    }
    isGapAnalysisRunning = true;
    // ... analysis
    isGapAnalysisRunning = false;
}
```

#### 3. **Early Exits**
```javascript
function analyzeRealLayout(containerClientId, deviceType) {
    // Exit if not flex
    if (containerStyle.display !== 'flex') return null;
    
    // Exit if no gap
    if (!gapInPx || gapInPx === 0) return null;
    
    // Exit if too few children
    if (children.length <= 1) return null;
    
    // 🚨 PERFORMANCE: Exit if too many children
    if (children.length > 100) {
        console.warn('⚠️ Too many children for gap analysis:', children.length);
        return null;
    }
}
```

#### 4. **Selective Updates**
```javascript
// Only update blocks that actually need changes
analysis.adjustments.forEach(({ clientId, newWidth }) => {
    const block = wp.data.select('core/block-editor').getBlock(clientId);
    const currentWidth = getResponsiveValue('width', block.attributes, deviceType);
    
    // Skip if width unchanged
    if (currentWidth === newWidth) return;
    
    updateBlockAttributes(clientId, { [attrName]: newWidth });
});
```

### Performance Thresholds

| Children Count | Performance | Recommendation |
|----------------|-------------|----------------|
| **1-20** | ⚡ Excellent | Full analysis |
| **21-50** | ✅ Good | Full analysis + 300ms debounce |
| **51-100** | ⚠️ Moderate | Selective analysis |
| **100+** | 🚨 Poor | **Disable gap analysis** |

## 🔧 Technical Implementation

### Core Functions

#### 1. **analyzeRealLayout()**
```javascript
// Input: Container clientId, deviceType
// Output: { adjustments, gapValue, rows }

function analyzeRealLayout(containerClientId, deviceType) {
    // 1. DOM validation
    // 2. Gap detection from WordPress attributes  
    // 3. Children analysis (effectiveWidth + margins)
    // 4. Width-based row detection
    // 5. Gap calculation per row
    // 6. Generate calc() adjustments
}
```

#### 2. **applyDOMGapAdjustments()**  
```javascript
// Input: Container clientId, deviceType
// Features: Debounce, loop protection, error handling

function applyDOMGapAdjustments(containerClientId, deviceType) {
    // 1. Protection checks
    // 2. DOM analysis trigger
    // 3. WordPress block updates
    // 4. Error recovery
}
```

#### 3. **triggerGapAnalysis()**
```javascript
// Input: Block ID, deviceType, delay
// Features: Timeout management, debouncing

function triggerGapAnalysis(blockId, deviceType, delay = 200) {
    // 1. Clear existing timeouts
    // 2. Set debounced trigger
    // 3. Cleanup on completion
}
```

### Data Flow

```javascript
// 1. WordPress Block Attributes (source of truth)
blockData = wp.data.select('core/block-editor').getBlock(clientId);
widthBase = getResponsiveValue('widthBase', blockData.attributes, deviceType);

// 2. DOM Measurements (real layout)
computedStyle = window.getComputedStyle(element);
rect = element.getBoundingClientRect();

// 3. Gap Calculation (smart math)
gapsInRow = row.length - 1;
totalGapValue = gapsInRow * gapNumber;  
gapPerElement = totalGapValue / percentageElements.length;

// 4. CSS Output (final calc)
newWidth = `calc(${widthBase} + ${widthAdjustment}) - ${gapPerElement}${gapUnit})`;
```

## 📋 Examples

### Example 1: Basic 3-Column Layout

**Setup:**
```javascript
Container: { display: 'flex', gap: '2rem' }
Child A: { widthBase: '33.3%' }
Child B: { widthBase: '33.3%' }  
Child C: { widthBase: '33.3%' }
```

**DOM Analysis:**
```javascript
// Step 1: Row Detection
containerWidth: 1000px
childA.effectiveWidth: 333px  
childB.effectiveWidth: 333px
childC.effectiveWidth: 333px
total: 999px < 1000px → All in Row 1

// Step 2: Gap Calculation  
gapsInRow: 2 (between 3 elements)
totalGap: 2 * 2rem = 4rem
gapPerElement: 4rem / 3 = 1.33rem

// Step 3: CSS Output
childA.width: calc(33.3% - 1.33rem)
childB.width: calc(33.3% - 1.33rem)  
childC.width: calc(33.3% - 1.33rem)
```

### Example 2: Mixed Units with Margins

**Setup:**
```javascript
Container: { display: 'flex', gap: '20px' }
Child A: { widthBase: '200px', marginLeft: '10px' }           // Fixed width
Child B: { widthBase: '50%', marginRight: '15px' }           // Percentage width  
Child C: { widthBase: '150px' }                              // Fixed width
```

**DOM Analysis:**
```javascript
// Step 1: effectiveWidth calculation
childA.effectiveWidth: 200px + 10px + 0px = 210px
childB.effectiveWidth: 400px + 0px + 15px = 415px  
childC.effectiveWidth: 150px + 0px + 0px = 150px
total: 775px < 1000px → All in Row 1

// Step 2: Filter percentage elements
percentageElements: [childB] // Only childB has % width

// Step 3: Gap calculation
gapsInRow: 2 (between 3 elements)  
totalGap: 2 * 20px = 40px
gapPerElement: 40px / 1 = 40px (only 1 percentage element)

// Step 4: CSS Output
childA.width: 200px (unchanged - not percentage)
childB.width: calc(50% - 40px) (adjusted - percentage)
childC.width: 150px (unchanged - not percentage)
```

### Example 3: Multi-Row Layout

**Setup:**
```javascript
Container: { display: 'flex', gap: '1rem', flexWrap: 'wrap' }
Child A: { widthBase: '60%' }    // Takes most of row
Child B: { widthBase: '60%' }    // Forces new row  
Child C: { widthBase: '30%' }    // Second row
Child D: { widthBase: '30%' }    // Second row
```

**DOM Analysis:**
```javascript
// Step 1: Row Detection
containerWidth: 1000px
childA.effectiveWidth: 600px → Row 1
childB.effectiveWidth: 600px → 600 + 600 = 1200px > 1000px → Row 2
childC.effectiveWidth: 300px → Row 2 (600 + 300 = 900px < 1000px)  
childD.effectiveWidth: 300px → Row 2 (900 + 300 = 1200px > 1000px) → Row 3

// Step 2: Gap Calculation per row
Row 1: [childA] → 0 gaps → no adjustments
Row 2: [childB, childC] → 1 gap → 1rem / 2 = 0.5rem each
Row 3: [childD] → 0 gaps → no adjustments

// Step 3: CSS Output
childA.width: 60% (unchanged - no gaps in row)
childB.width: calc(60% - 0.5rem)  
childC.width: calc(30% - 0.5rem)
childD.width: 30% (unchanged - no gaps in row)
```

### Example 4: Mixed Width Types + Element bez width

**Setup:**
```javascript
Container: { display: 'flex', gap: '1rem' }
Child A: { widthBase: null }                                 // No width defined
Child B: { widthBase: '33%' }                               // Percentage width
Child C: { widthBase: '33%' }                               // Percentage width
```

**DOM Analysis:**
```javascript
// Step 1: Row Detection
containerWidth: 900px
childA.effectiveWidth: 200px  // Auto-sized by content
childB.effectiveWidth: 297px  // 33% of 900px
childC.effectiveWidth: 297px  // 33% of 900px
total: 794px < 900px → All in Row 1

// Step 2: Filter percentage elements
percentageElements: [childB, childC] // Only children with % width
// ✅ childA excluded - no width to adjust

// Step 3: Gap calculation
gapsInRow: 2 (between 3 elements)
totalGap: 2 * 1rem = 2rem
gapPerElement: 2rem / 2 = 1rem każdy
// ✅ Divided only by percentage elements count (2), not total (3)

// Step 4: CSS Output
childA.width: null (unchanged - no base width to adjust)
childB.width: calc(33% - 1rem) (adjusted - percentage element)
childC.width: calc(33% - 1rem) (adjusted - percentage element)
```

**Result:** Element bez width pozostaje auto-sized, percentage elements dzielą gap responsibility.

## 🚨 Known Limitations

### 1. **Large Layouts (100+ children)**
- DOM analysis becomes expensive
- Recommend disabling gap analysis above threshold
- Consider pagination or virtualization

### 2. **Complex CSS Overrides**  
- System assumes flex row layout
- CSS transforms/positioning may affect measurements
- Custom overflow handling needed

### 3. **Rapid Changes**
- Debouncing may delay visual feedback
- Balance between performance and responsiveness

## ✅ Migration from Old System

### Breaking Changes
- **NONE** - Fully backward compatible

### Removed Features  
- ❌ `halfGap` calculations
- ❌ Margin manipulation
- ❌ `gap: value 0` format

### New Features
- ✅ Width-based row detection  
- ✅ Real DOM measurements
- ✅ Smart percentage adjustments
- ✅ Performance optimizations
- ✅ **Fixed Gap Mode** - consistent spacing across all rows
- ✅ **Responsive Fixed Gap** - independent mode per device
- ✅ **Real-time Gap Toggle** - instant recalculation on mode change

### Migration Path
1. Replace `helpers.js` functions
2. Test with small layouts first  
3. Monitor performance with large layouts
4. Adjust performance thresholds as needed

---

**DOM-powered intelligence meets WordPress simplicity.** 🎯