# Constructor Device Breakpoints - Technical Flow

## System Overview

Konfigurowalny system breakpointów dla responsive design w Constructor blocks. 
Pozwala na ustawienie globalnych breakpointów tablet/mobile z panelu admin, które są używane:
- W edytorze bloku (JavaScript)
- W generowanym CSS (PHP)
- Na froncie w HTML head (CSS)

## Architecture Flow

```
Admin Panel → Database → CSSGenerator → Frontend CSS
     ↓            ↓           ↓
Block Editor ← PHP Constants ← BreakpointSettings
```

---

## 1. Data Storage & Retrieval

### BreakpointSettings.php
```php
class BreakpointSettings {
    const OPTION_KEY = 'arcanov_breakpoints';
    
    // Pobiera breakpoint tablet (default: 1024)
    public static function get_tablet_breakpoint()
    
    // Pobiera breakpoint mobile (default: 700) 
    public static function get_mobile_breakpoint()
    
    // Zapisuje nowe wartości z walidacją
    public static function update_settings($tablet, $mobile)
}
```

**Storage:** `wp_options` table as `arcanov_breakpoints = ['tablet' => 1024, 'mobile' => 700]`

---

## 2. Admin Configuration

### AdvancedSection.php
```php
// Panel: WordPress Admin → Arcanov Enhancer → Advanced → Responsive Breakpoints

// HTML Form
<input type="number" name="tablet_breakpoint" value="1024" min="300" max="2000" />
<input type="number" name="mobile_breakpoint" value="700" min="200" max="1200" />

// PHP Processing
if ($_POST['submit']) {
    $tablet = (int) $_POST['tablet_breakpoint'];  // Walidacja: 300-2000px
    $mobile = (int) $_POST['mobile_breakpoint'];  // Walidacja: 200-1200px
    BreakpointSettings::update_settings($tablet, $mobile);
}
```

**Validation Rules:**
- Tablet: 300-2000px  
- Mobile: 200-1200px

---

## 3. CSS Generation (Server-Side)

### CSSGenerator.php
```php
public function generate_css($blocks) {
    // ... build styles for desktop/tablet/mobile ...
    
    // DYNAMIC BREAKPOINTS zamiast hardcoded
    $tablet_breakpoint = BreakpointSettings::get_tablet_breakpoint(); // 1024
    $mobile_breakpoint = BreakpointSettings::get_mobile_breakpoint(); // 700
    
    // Generate media queries
    if (!empty($tablet_css)) {
        $css .= "@media (max-width: {$tablet_breakpoint}px) {\n";
        $css .= $tablet_css;
        $css .= "}\n\n";
    }
    
    if (!empty($mobile_css)) {
        $css .= "@media (max-width: {$mobile_breakpoint}px) {\n";
        $css .= $mobile_css;
        $css .= "}\n\n";
    }
}
```

**Output Example:**
```css
.cnstr-123 { width: 100%; }

@media (max-width: 1024px) {
    .cnstr-123 { width: 80%; }
}

@media (max-width: 700px) {
    .cnstr-123 { width: 90%; }
}
```

---

## 4. Frontend HTML Output

### Plugin.php - wp_head hook
```php
public function output_breakpoint_utilities() {
    $tablet_bp = BreakpointSettings::get_tablet_breakpoint();
    $mobile_bp = BreakpointSettings::get_mobile_breakpoint();
    
    echo "<style id='arcanov-breakpoints'>\n";
    echo ":root { --tablet-bp: {$tablet_bp}; --mobile-bp: {$mobile_bp}; }\n";
    
    // Constructor block base styles z dynamicznymi breakpointami
    echo "@media screen and (max-width: {$tablet_bp}px) {\n";
    echo "    .wp-block-arcanov-constructor.has-font-size-tablet * { font-size: inherit; }\n";
    echo "}\n";
    
    echo "@media screen and (max-width: {$mobile_bp}px) {\n";
    echo "    .wp-block-arcanov-constructor.has-font-size-mobile * { font-size: inherit; }\n";
    echo "}\n";
    echo "</style>\n";
}
```

**Frontend Result:**
```html
<style id='arcanov-breakpoints'>
:root { --tablet-bp: 1024; --mobile-bp: 700; }
@media screen and (max-width: 1024px) {
    .wp-block-arcanov-constructor.has-font-size-tablet * { font-size: inherit; }
}
@media screen and (max-width: 700px) {
    .wp-block-arcanov-constructor.has-font-size-mobile * { font-size: inherit; }
}
</style>
```

---

## 5. Block Editor Flow (JavaScript)

### Device Type System

```javascript
// index.js - Dynamic breakpoints for editor
function getBreakpoints() {
    if (window.arcanovBreakpoints?.breakpoints) {
        return window.arcanovBreakpoints.breakpoints; // From PHP
    }
    return { 'Tablet': 1024, 'Mobile': 700 }; // Fallback
}

export const BREAKPOINT_MAX_WIDTH = getBreakpoints();
```

### Device Type Hook
```javascript
// helpers.js
const useDeviceType = () => {
    const [deviceType, setDeviceType] = useState('Desktop');
    
    // Device switching logic based on BREAKPOINT_MAX_WIDTH
    // Desktop: > tablet_breakpoint
    // Tablet: mobile_breakpoint+1 to tablet_breakpoint  
    // Mobile: <= mobile_breakpoint
    
    return { deviceType, setDeviceType };
};
```

### Responsive Attributes System

#### getValue() Function
```javascript
// panels.js
const getValue = (attr) => {
    const suffix = deviceType === 'Desktop' ? '' : deviceType; // '', 'Tablet', 'Mobile'
    const responsiveAttr = attr + suffix; // 'width', 'widthTablet', 'widthMobile'
    
    // 1. Check device-specific value first
    if (attributes[responsiveAttr] !== null && attributes[responsiveAttr] !== '') {
        return attributes[responsiveAttr];
    }
    
    // 2. Fallback chain: Mobile → Tablet → Desktop
    if (deviceType === 'Mobile' && attributes.widthTablet) {
        return attributes.widthTablet;
    }
    
    // 3. Final fallback to desktop/base value
    return attributes[attr] || null;
};
```

**Example Flow:**
```javascript
// User on Mobile device, requesting 'width'
getValue('width')
↓
1. Check: attributes.widthMobile → null
2. Check: attributes.widthTablet → "80%"  
3. Return: "80%" (tablet fallback)

// User on Tablet device, requesting 'padding'  
getValue('padding')
↓
1. Check: attributes.paddingTablet → "20px"
2. Return: "20px" (direct match)
```

#### handleAttributeChange() Function
```javascript
const handleAttributeChange = (attr, value) => {
    const suffix = deviceType === 'Desktop' ? '' : deviceType;
    const key = attr + suffix; // 'marginTop', 'marginTopTablet', 'marginTopMobile'
    
    setAttributes({ [key]: value });
    
    // Triggers block re-render and CSS regeneration
};
```

**Example:**
```javascript
// User on Tablet changes margin-top to "30px"
handleAttributeChange('marginTop', '30px')
↓
setAttributes({ marginTopTablet: '30px' })
↓
Block re-renders with new tablet-specific margin
```

### Device Type Panel Display

```javascript
// panels.js
{deviceType === 'Desktop' && (
    <span>Screens (above {BREAKPOINT_MAX_WIDTH['Tablet']}px)</span>
)}
{deviceType === 'Tablet' && (
    <span>Tablets ({BREAKPOINT_MAX_WIDTH['Mobile'] + 1}px - {BREAKPOINT_MAX_WIDTH['Tablet']}px)</span>
)}
{deviceType === 'Mobile' && (
    <span>Mobile devices (below {BREAKPOINT_MAX_WIDTH['Mobile']}px)</span>
)}
```

---

## 6. Attribute Storage

### Block Attributes (block.json)
```json
{
    "width": { "type": "string", "default": null },
    "widthTablet": { "type": "string", "default": null },
    "widthMobile": { "type": "string", "default": null },
    
    "marginTop": { "type": "string", "default": null },
    "marginTopTablet": { "type": "string", "default": null }, 
    "marginTopMobile": { "type": "string", "default": null }
}
```

### Database Storage
```html
<!-- wp_posts.post_content -->
<!-- wp:arcanov/constructor {"width":"100%","widthTablet":"80%","widthMobile":"90%","blockId":"cnstr-123"} -->
<div class="wp-block-arcanov-constructor cnstr-123">
    <!-- inner blocks -->
</div>
<!-- /wp:arcanov/constructor -->
```

---

## 7. Complete Data Flow Example

1. **Admin sets:** Tablet: 1200px, Mobile: 768px
2. **Database stores:** `wp_options.arcanov_breakpoints = {'tablet': 1200, 'mobile': 768}`
3. **Editor loads:** `BREAKPOINT_MAX_WIDTH = {'Tablet': 1200, 'Mobile': 768}`
4. **User edits block on Tablet:** Sets width to "85%"  
5. **Stored as:** `attributes.widthTablet = "85%"`
6. **CSS generates:**
   ```css
   .cnstr-123 { width: 100%; }
   @media (max-width: 1200px) { .cnstr-123 { width: 85%; } }
   ```
7. **Frontend renders:** Style tag in head + individual block CSS files

---

## 8. Fallback Chain Logic

```
Mobile Device:
getValue('width') → widthMobile → widthTablet → width → null

Tablet Device:  
getValue('width') → widthTablet → width → null

Desktop Device:
getValue('width') → width → null
```

**CSS Generation Follows Same Chain:**
- Build desktop styles from base attributes
- Build tablet styles, only include differences from desktop
- Build mobile styles, only include differences from tablet
- Result: Optimized CSS with minimal redundancy

---

## Key Benefits

1. **Single Source of Truth:** BreakpointSettings class
2. **Consistent Breakpoints:** Same values in editor and frontend
3. **Performance:** CSS only includes changed properties per device
4. **Maintainability:** One place to change breakpoints affects entire system
5. **Fallback Safety:** Always graceful degradation to larger screen values