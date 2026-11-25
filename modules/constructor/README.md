# Constructor Module

WordPress Gutenberg block dla budowania layoutów z zaawansowanym CSS i optymalizacją wydajności.

## 📋 Spis treści

- [Przegląd](#przegląd)
- [Architektura](#architektura)
- [Flow działania](#flow-działania)
- [Generowanie CSS](#generowanie-css)
- [Optymalizacje CSS](#optymalizacje-css)
- [Komponenty UI](#komponenty-ui)
- [API i atrybuty](#api-i-atrybuty)

---

## Przegląd

Constructor to zaawansowany blok Gutenberg umożliwiający:
- **Responsive design** - osobne style dla Desktop/Tablet/Mobile
- **Flexbox layouts** - pełna kontrola nad display, direction, wrap, align, justify
- **Spacing** - margin, padding z visual editorami
- **Positioning** - position, top/right/bottom/left, transform translate, z-index
- **Typography** - font-size, font-weight, line-height, letter-spacing
- **Background** - kolory, gradienty, obrazki
- **Borders & shadows** - pełna kontrola
- **Children width** - automatyczne zarządzanie szerokością dzieci

**Kluczowa cecha**: Generuje zoptymalizowany CSS na serwerze i zapisuje jako pliki `.css`, które są enqueue'owane tylko dla stron zawierających bloki Constructor.

---

## Architektura

### Struktura plików

```
modules/constructor/
├── Module.php                      # Entry point, rejestracja blocka
├── includes/
│   ├── ConstructorManager.php      # Główny manager, obsługa hooks
│   ├── CSSGenerator.php            # Generowanie i optymalizacja CSS
│   ├── FileManager.php             # Zapis CSS do plików
│   ├── TemplateScanner.php         # Skanowanie templates/patterns
│   ├── ContentDetector.php         # Wykrywanie Constructor blocks
│   ├── PatternIdUpdater.php        # Aktualizacja blockId w patterns
│   └── BreakpointSettings.php      # Zarządzanie breakpointami
├── block/
│   ├── src/
│   │   ├── index.js                # Block editor logic + Edit/Save
│   │   ├── block.json              # Block metadata + attributes
│   │   ├── helpers.js              # useDeviceType, computeAllAttributes, gap analysis
│   │   ├── panels.js               # InspectorControls panels (Background, Typography itd.)
│   │   ├── breakpoints.js          # Breakpoint constants
│   │   ├── icons.js                # Block icons
│   │   ├── optimized-components.js # Debounced WP components
│   │   ├── usePanelState.js        # Panel scroll position persistence
│   │   ├── wrap-unwrap.js          # Block wrap/unwrap + unique ID generation
│   │   ├── deprecated.js           # Deprecated block versions
│   │   ├── custom-gradient-builder.js  # Custom gradient UI
│   │   ├── style.scss              # Frontend styles
│   │   ├── admin.scss              # Editor styles
│   │   └── components/
│   │       ├── DragField.js        # Draggable value field + FieldPopover (CSS/percent/integer)
│   │       ├── PositionControl.js  # Position + translate + z-index
│   │       ├── SpacingControl.js   # Margin + padding + border visual editor
│   │       ├── SizeControl.js      # Width + height + min/max
│   │       ├── GapControl.js       # Flexbox gap + children margin reset
│   │       └── ChildrenWidthControl.js  # Children width presets + drag
│   └── build/                      # Compiled assets
└── admin/                          # Admin panel (breakpoints settings)
```

### Główne klasy

#### `ConstructorManager`
- Główny orchestrator
- Rejestruje WordPress hooks
- Enqueue CSS na froncie
- Obsługuje save_post, template_save
- Dodaje shared classes do HTML

#### `CSSGenerator` (v4.0)
- Buduje style z attributes
- Optymalizuje CSS (shorthandy, zero values, color shortening, number rounding)
- **Extractuje powtarzające się style do shared classes**
- Zwraca `['css' => string, 'block_classes' => array]`

#### `FileManager`
- Zapisuje CSS do `/wp-content/uploads/constructor-css/post-{id}.css`
- Czyści stare pliki
- Zarządza uprawnieniami

#### `TemplateScanner`
- Skanuje FSE templates i template parts
- Wykrywa patterns używane w templates
- Zwraca listę post IDs zawierających Constructor blocks

---

## Flow działania

### 1. Edycja w Gutenberg Editor

```
User edits block
    ↓
index.js buduje inline CSS z attributes
    ↓
Live preview w edytorze (useState dla drag operations)
    ↓
onChange (preview) → useState update
onCommit (save) → setAttributes → save_post hook
```

### 2. Zapis - różne typy postów

WordPress używa różnych hooków dla różnych typów contentu:

#### A. Posts i Pages (save_post hook)

```
User saves post/page
    ↓
save_post hook fired
    ↓
ConstructorManager::handle_post_save()
    ↓
Skip checks:
  - Skip autosave ✓
  - Skip revisions ✓
  - Skip auto-drafts ✓ (WordPress tworzy i usuwa je automatycznie)
    ↓
Parse post content → find Constructor blocks
    ↓
CSSGenerator::generate_css($blocks, $post_id)
    ↓
Extract shared classes (cnstr-{postId}-a, cnstr-{postId}-b, ...) - postId of the
post the CSS is generated for, also for templates (their blockIds carry no post ID)
    ↓
Optimize CSS (shorthandy, zero values, colors, rounding)
    ↓
FileManager::save_css() → /uploads/constructor-css/post-{id}.css
    ↓
Save meta: _constructor_css_file + _constructor_block_classes
```

**Revisions handling:**
- WordPress automatycznie tworzy revisions przy każdym zapisie
- WordPress usuwa stare revisions (domyślnie trzyma ostatnie 25)
- Hook `before_delete_post` jest wywoływany dla revisions
- **Ważne:** Usuwanie meta z revision może wpływać na parent post!
- **Fix:** Skipujemy revisions w `cleanup_post_files()` - nie usuwamy ich meta

#### B. Templates (wp_template - REST API hook)

```
User saves template
    ↓
rest_after_insert_wp_template hook
    ↓
ConstructorManager::handle_template_save()
    ↓
Process template for CSS
    ↓
cleanup_duplicate_template_css() - usuwa CSS ze starych duplikatów
    (tylko dla templates o tym samym slug - FSE może tworzyć duplikaty)
    ↓
Generate CSS → save file → save meta
```

**Duplikaty handling:**
- FSE może tworzyć wiele templates o tym samym slug (edycja w czasie)
- Cleanup znajduje stare templates o tym samym slug i usuwa ich CSS/meta
- **Ważne:** Cleanup działa TYLKO dla wp_template/wp_template_part
- **Fix:** Regular pages mogą mieć ten sam slug bez bycia duplikatami

#### C. Template Parts (wp_template_part - REST API hook)

```
User saves template part
    ↓
rest_after_insert_wp_template_part hook
    ↓
ConstructorManager::handle_template_save()
    (ta sama metoda co dla templates)
    ↓
Process + cleanup duplicates + generate CSS
```

**Identyczny flow jak Templates** - template parts to też templates, tylko innego typu.

#### D. Synced Patterns (wp_block - REST API hook)

```
User saves synced pattern (reusable block)
    ↓
rest_after_insert_wp_block hook
    ↓
ConstructorManager::handle_synced_pattern_save()
    ↓
Process pattern for CSS
    ↓
Generate CSS → save file → save meta
```

**Render handling:**
- Synced patterns są renderowane przez referencję (ref attribute)
- Hook `render_block` wykrywa użycie synced pattern
- Auto-generate CSS jeśli pattern nie ma CSS file

### Podsumowanie hooków:

| Typ | WordPress Hook | Nasza Metoda | Cleanup Duplicates |
|-----|---------------|--------------|-------------------|
| **Post/Page** | `save_post` | `handle_post_save()` | ❌ Nie |
| **Template** | `rest_after_insert_wp_template` | `handle_template_save()` | ✅ Tak |
| **Template Part** | `rest_after_insert_wp_template_part` | `handle_template_save()` | ✅ Tak |
| **Synced Pattern** | `rest_after_insert_wp_block` | `handle_synced_pattern_save()` | ❌ Nie |

### Wspólne dla wszystkich typów:

```
cleanup_post_files() - wywoływany przy usuwaniu KAŻDEGO typu
    ↓
Check: czy to revision?
    Tak → Skip (nie usuwaj meta - może wpłynąć na parent)
    Nie → Usuń CSS file i meta
```

### 3. Frontend render

```
WordPress loads page
    ↓
template_redirect hook
    ↓
ConstructorManager::auto_materialize_templates()
    ↓
Detect CSS sources:
  - Current post/page
  - FSE template
  - Template parts
  - Synced patterns
    ↓
wp_enqueue_scripts hook
    ↓
Enqueue CSS files for detected sources
    ↓
render_block filter
    ↓
ConstructorManager::add_shared_classes_to_block()
    ↓
Inject shared classes into HTML:
  class="wp-block-arcanov-constructor cnstr-210-0 cnstr-210-a cnstr-210-b"
```

---

## Generowanie CSS

### Build styles z attributes

`CSSGenerator::build_styles($attrs, $device)`:

1. **Layout & Display**
   - position, display, overflow, z-index
   - flex-direction, flex-wrap, gap, align-items, justify-content

2. **Box Model**
   - width, height, min/max-width, min/max-height
   - margin-*, padding-*

3. **Positioning**
   - top, right, bottom, left
   - transform: translate(translateX, translateY)

4. **Typography**
   - font-size, font-weight, line-height, letter-spacing
   - color, text-align

5. **Visual**
   - background-color, background-image (gradients + images)
   - border-*, border-radius
   - box-shadow

### Responsive CSS

Generator tworzy 3 zestawy styles dla każdego blocka:
- Desktop (base styles)
- Tablet (tylko różnice od Desktop, w `@media (max-width: 991px)`)
- Mobile (tylko różnice od Tablet, w `@media (max-width: 767px)`)

**Cascading**: Mobile dziedziczy Desktop, potem Tablet, potem Mobile overrides.

---

## Optymalizacje CSS

### 1. Shorthand properties

#### Margin - zawsze osobno, z `!important`
```css
margin-right: auto !important;
margin-left: auto !important;
```

Bez skrótu (od 03.11.2026): skrót dopełniał brakujące boki zerem i zakrywał
odstęp, który WP daje dzieciom treści (`blockGap` - `margin-block-start`).
`!important` jak w podglądzie edytora i w starym generatorze - inaczej wygrywają
reguły układów WP (`.is-layout-flex > :is(*, div){margin:0}`, w constrained
`margin-left/right: auto !important`).

#### Padding - pełny i częściowy shorthand
```css
/* Before */
padding-top: 20px;
padding-bottom: 10px;

/* After */
padding: 20px 0 10px;
```

#### Border shorthand

Bez koloru obramowanie ma kolor tekstu (`currentColor`), w edytorze i na stronie.
```css
/* Before */
border-top: 1px solid #000;
border-right: 1px solid #000;
border-bottom: 1px solid #000;
border-left: 1px solid #000;

/* After */
border: 1px solid #000;
```

### 2. Zero value optimization

```css
/* Before */
margin: 0px;
padding: 0rem 10rem;
top: 0em;

/* After */
margin: 0;
padding: 0 10rem;
top: 0;
```

### 3. Color shortening

```css
/* Before */
color: #000000;
background: #ffffff;
border-color: #ff0000;

/* After */
color: #000;
background: #fff;
border-color: #f00;
```

### 4. Number rounding

```css
/* Before */
width: calc(33.3% - 0.16666666666666666rem);
line-height: 1.5000000000000000;

/* After */
width: calc(33.3% - 0.167rem);
line-height: 1.5;
```

**Algorytm**:
- Zaokrąglenie do max 3 miejsc po przecinku
- Usuwanie trailing zeros (0.100 → 0.1)

### 5. Font shorthand

```css
/* Before */
font-size: 16px;
font-weight: bold;
line-height: 1.5;
font-family: Arial;

/* After */
font: bold 16px/1.5 Arial;
```

### 6. Background shorthand

```css
/* Before */
background-color: #fff;
background-image: url(...);
background-position: center;
background-size: cover;
background-repeat: no-repeat;

/* After */
background: #fff url(...) center/cover no-repeat;
```

### 7. Shared classes extraction ⭐

**Główna optymalizacja**: Wykrywa powtarzające się kombinacje CSS properties i ekstraktuje do wspólnych klas.

#### Algorytm

1. **Analiza patterns**
   - Tylko style desktopu (od 03.11.2026). Tablet i mobile to różnice per blok
     w media query - do HTML trafiały tylko klasy desktopu, a litery zaczynały
     się od `a` dla każdego ekranu, więc reguła tabletu / mobile `cnstr-X-a`
     lądowała na blokach z desktopowym `cnstr-X-a`, a bloki z tym wzorcem na
     tablecie / mobile traciły te wartości
   - Szukaj identycznych kombinacji properties
   - Minimum 3 wystąpienia = shared class

2. **Strategie grupowania**
   ```php
   $groups = [
       'layout-basic' => ['position', 'display'],
       'margin-zero' => ['margin-right', 'margin-left'],
       'bg-pad-10' => ['background-color', 'padding'],
       'border-full' => ['border-top', 'border-right', 'border-bottom', 'border-left'],
       'flex-row-wrap' => ['display', 'flex-direction', 'flex-wrap'],
       'size-full' => ['width', 'height'],
       // etc.
   ]
   ```

3. **Generowanie klas**
   - Nazewnictwo: `cnstr-{postId}-{letter}` (a, b, c, ...)
   - Przypisanie do bloków w mapie
   - Style wzorca znikają z reguły bloku tylko wtedy, gdy blok dostaje klasę (ten sam
     test co mapa, `remove_shared_styles`). Wcześniej wystarczyło, że blok zawierał
     wzorzec - np. `position`, `display` i marginesy auto bloku, który miał jeszcze
     szerokość - i blok tracił te style bez klasy (03.11.2026)
   - Zapis mapy do post meta

4. **Injection do HTML**
   - WordPress filter: `render_block`
   - Pobiera mapę z post meta wyświetlanego wpisu; blok szablonu albo części
     szablonu szuka w mapie wszystkich szablonów i części z bazy
     (`template_block_classes()`, raz na żądanie, nowsza kopia wygrywa) - szablon
     renderuje się przed `wp_enqueue_scripts`, więc lista szablonów strony nie jest
     jeszcze znana (25.11.2026; wcześniej klasy wspólne szablonów nie trafiały do
     HTML, a każdy szablon nazywał je `cnstr-temp-a`)
   - Dodaje shared classes do atrybutu `class`

#### Przykład

**3 bloki z identycznymi stylami**:
```css
.cnstr-210-0 { position: relative; display: flex; }
.cnstr-210-1 { position: relative; display: flex; }
.cnstr-210-2 { position: relative; display: flex; }
```

**Po optymalizacji**:
```css
.cnstr-210-a { position: relative; display: flex; }
```

**HTML**:
```html
<div class="wp-block-arcanov-constructor cnstr-210-0 cnstr-210-a">
<div class="wp-block-arcanov-constructor cnstr-210-1 cnstr-210-a">
<div class="wp-block-arcanov-constructor cnstr-210-2 cnstr-210-a">
```

**Oszczędność**: Zamiast 3× te same style, mamy 1× shared class + 3× pusta unique class.

---

## Komponenty UI

### DragField (DRY Component)

Uniwersalny komponent dla draggable fields z popover.

**Typy**:
- `css` - wartości CSS (px, rem, em, %, vw, vh) + Auto/None/Reset
- `percent` - tylko % + Reset
- `integer` - liczby całkowite + Reset

**Options**:
```js
{
  type: 'css' | 'percent' | 'integer',
  units: ['px', 'rem', 'em', '%'],  // dla type='css'
  showNone: boolean,
  showAuto: boolean,
  showReset: boolean,
  min: number,
  max: number,
  step: number,
  flex: string  // CSS flex value
}
```

**Pattern: onChange + onCommit**
```js
<DragField
  value={top}
  onChange={(val) => handleChange('top', val)}    // Live preview
  onCommit={(val) => handleCommit('top', val)}    // Save to DB
  options={{ type: 'css', showNone: true, showAuto: true }}
/>
```

- `onChange`: Wywołane podczas drag → aktualizuje `useState` → live preview
- `onCommit`: Wywołane na drag end / Enter → `setAttributes` → save_post

**Features**:
- Drag to change value (vertical mouse movement)
- Click to open popover
- Manual input w popover
- Quick actions: None/Auto/Reset buttons
- Enter = commit & close
- ESC = cancel & close
- Click outside = close

### PositionControl

Visual editor dla position + transform translate + z-index.

**Layout**: Nested boxes (jak SpacingControl)
- Outer box: position values (top/right/bottom/left) na krawędziach
- Inner box: translateX/Y + position buttons + z-index

**Fields**:
- 4× DragField dla top/right/bottom/left (type='css')
- 2× DragField dla translateX/translateY (type='css')
- 1× DragField dla zIndex (type='integer', showReset=true)
- Buttons: static/relative/absolute/fixed/sticky
- Checkbox: Keep relative in editor

### SpacingControl

Visual editor dla margin + padding.

**Layout**:
- Outer box (margin) + Inner box (padding)
- Fields positioned na krawędziach
- Synchronization icons (łączenie stron)

**Features**:
- Drag to change
- Visual feedback
- Sync sides (top+bottom, left+right, all)
- onChange/onCommit pattern
- Tablet / Mobile: puste pole pokazuje wyszarzoną wartość z większego ekranu (prop `inherited`); zapisują się tylko boki tego ekranu

### SizeControl

Visual editor dla width/height + min/max.

**Fields**:
- Width, Height (%, px, auto)
- Min/Max width/height
- Fit content options

### GapControl

Editor dla flexbox gap.

**Features**:
- Single value lub separate row/column gap
- Fixed vs responsive gap
- Sync toggle

### ChildrenWidthControl

Zarządzanie szerokością dzieci Constructor blocka.

**Features**:
- DragField z type='percent'
- Preset buttons: 20%, 25%, 33.3%, 50%
- Apply to all children
- Reset functionality

**Apply logic**:
```js
// Każdy child dostaje updates dla current device:
{
  widthBase: '%',
  width: '33.3%'
}
```

---

## API i atrybuty

### Block attributes (block.json)

**Każdy atrybut ma 3 wersje**: base (Desktop), Tablet, Mobile

Przykład:
```json
{
  "position": { "type": "string", "default": "relative" },
  "positionTablet": { "type": "string", "default": "" },
  "positionMobile": { "type": "string", "default": "" }
}
```

### Kategorie atrybutów

1. **Position & Layout**
   - position, top, right, bottom, left
   - translateX, translateY
   - zIndex
   - keepRelativeInEditor
   - display, overflow

2. **Flexbox**
   - flexDirection, flexWrap
   - gap
   - contentVerticalAlign (align-items)
   - contentHorizontalAlign (justify-content)

3. **Size**
   - width, height
   - minWidth, maxWidth, minHeight, maxHeight
   - widthBase, heightBase (unit type)

4. **Spacing**
   - marginTop/Right/Bottom/Left
   - paddingTop/Right/Bottom/Left

5. **Typography**
   - fontSize, fontWeight
   - lineHeight, letterSpacing
   - color, textAlign

6. **Visual**
   - backgroundColor, gradient, customGradient
   - backgroundImage, backgroundSize, backgroundPosition, backgroundRepeat
   - borderTopWidth/Style/Color (× 4 sides)
   - borderRadius
   - boxShadow

### Breakpoint inheritance

- Mobile używa Tablet fallback, Tablet używa Desktop fallback
- Puste wartości = dziedziczenie z parent breakpoint
- Size i spacing dziedziczą pole po polu (od 03.11.2026): pusty bok marginesu tabletu bierze wartość z desktopu, wpisane `0` zeruje; generator, podgląd w edytorze i panel liczą to tak samo. Wcześniej ekran z własnymi odstępami zerował puste boki (`unset` - w skrócie `margin` dawało niepoprawny CSS)
- Border dziedziczy całym obiektem - własne obramowanie ekranu zastępuje to z większego
- CSS generowany tylko dla unique values (różnice)

### Migracja v1 → v2 (`block/src/deprecated.js`)

Stare bloki (osobne atrybuty `marginLeft`, `widthBase`, `borderStyle`...) edytor
migruje przy otwarciu strony, zapis strony utrwala nowy format (JSON `size*`,
`spacing*`, `border*`). Zasady (03.11.2026):

- wartości przechodzą 1:1 - stara wyliczona szerokość (np. `calc(50% - 1rem)`)
  zostaje w `width`, korekty z marginesów migracja nie wylicza; kolumny ustawia
  się ręcznie, pierwsza zmiana w kontenerze przelicza szerokości od nowa,
- `isEligible` łapie każdy stary atrybut - stary HTML jest poprawny dla obecnego
  zapisu, więc bez tego edytor bloku nie migruje i po cichu gubi jego wartości,
- schemat v1 przepuszcza wszystko, co ma obecny `block.json` - atrybutu spoza
  schematu edytor nie przenosi (tak ginęły np. `topValueMobile`),
- zapis v1 odtwarza stary HTML razem z klasami `has-font-size*` - bez nich edytor
  dopisywał je blokowi na stałe do dodatkowych klas CSS.

Tylko jedna wersja w `deprecated` - WP przechodzi przez wszystkie pasujące
i wygrywa ostatnia.

### Block ID format

```
cnstr-{postId}-{index}
```

Przykład: `cnstr-210-0`, `cnstr-210-1`, ...

---

## Hooki WordPress

### Actions

- `save_post` - generowanie CSS po zapisie posta
- `rest_after_insert_wp_template` - FSE templates
- `rest_after_insert_wp_template_part` - FSE template parts
- `rest_after_insert_wp_block` - Synced patterns
- `template_redirect` - auto-materialization templates
- `wp_enqueue_scripts` - enqueue CSS na froncie
- `before_delete_post` - cleanup plików CSS

### Filters

- `render_block` (priority 10) - handle synced pattern render
- `render_block` (priority 20) - inject shared classes do HTML

---

## Panel State Persistence (`usePanelState`)

### Cel

Gdy użytkownik przełącza się między blokami Constructor, panel boczny (Inspector) wraca do tego samego miejsca gdzie był — bez przeskakiwania na górę, niezależnie od długości panelu w różnych blokach.

### Jak działa

**Zapis pozycji (`saveAnchor`)**

Przy każdej zmianie `scrollTop` sidebara hook sprawdza które `PanelBody` przecina górną krawędź sidebara (`getBoundingClientRect`). Zapisuje:
- `panelKey` — który panel jest na górze (`'alignment'`, `'position'`, `'sizing'` itd.)
- `offsetInPanel` — ile px górna krawędź sidebara weszła w ten panel

```js
offsetInPanel = parseInt( sidebarTopEdge - panelRect.top )
```

**Wykrywanie zmiany bloku**

`prevClientId` jest zmienną modułową (poza hookiem) — inicjalizuje się raz jako `null`. Przy każdym renderze hook porównuje `prevClientId === clientId`. Gdy różne → zmienił się aktywny blok → trigger restore.

Powód dla zmiennej modułowej zamiast `useRef`: `useRef(clientId)` inicjalizuje się z bieżącą wartością przy każdym mount, więc porównanie byłoby zawsze `true`.

**Restore pozycji (`restoreScroll`)**

```js
sidebar.scrollTop = parseInt( panelEl.offsetTop + anchor.offsetInPanel - sidebar.offsetTop )
```

`offsetTop` jest zawsze relatywny do `offsetParent` — niezależny od aktualnego `scrollTop` sidebara. Formuła działa identycznie niezależnie od tego czy panel boczny jest wyższy czy niższy niż przy zapisie.

**Retry z `requestAnimationFrame`**

Panel DOM może jeszcze nie istnieć w momencie restore (React nie zdążył wyrenderować). Hook używa `requestAnimationFrame` z limitem czasowym opartym na `performance.now()`:

```js
if ( !panelEl ) {
    if ( elapsed < 500 ) requestAnimationFrame( restoreScroll );
    return;
}
```

Na szybkim komputerze panel znajdzie się po 1-2 klatkach (~16ms), na wolnym po kilkunastu — ale zawsze w granicach rzeczywistego czasu, nie sztywnych iteracji `setTimeout`.

**Flaga `isRestoring`**

`sidebar.scrollTop = targetScrollTop` triggeruje zdarzenie `scroll`, które normalnie wywołałoby `saveAnchor` i nadpisało właśnie przywróconą pozycję. Flaga `isRestoring.current = true` blokuje `saveAnchor` przez 300ms po restore.

**Tracking scrolla przez `requestAnimationFrame`**

Zamiast event listenera `scroll`, hook używa pętli `rAF` porównującej `scrollTop` z poprzednią klatką. Daje płynne wykrywanie bez throttlingu i łatwe zatrzymanie przez `cancelAnimationFrame`.

### Dlaczego `sessionStorage` a nie zmienna modułowa

Pierwsza intuicja to `let sessionState = {}`. Problem — Gutenberg może przeładować moduł JS w trakcie sesji (hot reload, pewne operacje edytora), co resetuje zmienną i gubi pozycję.

`sessionStorage` żyje w przeglądarce, nie w JS runtime — przeżywa przeładowania modułów. Resetuje się przy zamknięciu karty/przeglądarki, co jest pożądanym zachowaniem.

### Klucze paneli

| Klucz | Panel |
|-------|-------|
| `alignment` | Content Alignment |
| `position` | Position Settings |
| `sizing` | Sizing |
| `spacing` | Spacing & Border |
| `background` | Background |
| `typography` | Typography |
| `shadow` | Shadow |

### Użycie

```js
// index.js
const { isOpen, toggle, registerPanel } = usePanelState( clientId, isSelected );

// Każdy PanelBody opakowany w div z ref
<div ref={ ( el ) => registerPanel( 'sizing', el ) } data-panel="sizing">
    <PanelBody
        title="Sizing"
        opened={ isOpen( 'sizing' ) }
        onToggle={ toggle( 'sizing' ) }
    />
</div>
```

---

## Performance

### Optymalizacje wydajności

1. **CSS generowany tylko podczas save** (nie przy każdym request)
2. **Pliki CSS statyczne** (enqueue jako external .css)
3. **Browser caching** (standardowe HTTP cache headers)
4. **Shared classes** - drastyczna redukcja rozmiaru CSS
5. **Minifikacja** - usuwanie whitespace, komentarzy
6. **Shorthandy** - mniej properties = mniejszy CSS
7. **Deduplikacja** - jedna property per rule
8. **Smart inheritance** - responsive CSS tylko z unique values

### Przykładowe oszczędności

**Strona z 50 Constructor blockami**:
- Bez optymalizacji: ~150 KB CSS
- Z optymalizacją: ~45 KB CSS
- Shared classes: ~30% reduction
- Shorthandy + minifikacja: ~40% reduction
- **Total: ~70% reduction**

---

## Flex Column System

Jeden z kluczowych mechanizmów Constructor — automatyczne obliczanie `calc()` widths dla dzieci flex kontenera z gapem. Pozwala na budowanie precyzyjnych layoutów kolumnowych gdzie elementy o różnych szerokościach układają się idealnie od linijki, niezależnie od liczby kolumn i łamania wierszy.

---

### Problem który rozwiązuje

CSS `gap` w flexboxie dodaje przestrzeń **między** elementami, nie wewnątrz nich. Gdy elementy mają szerokości w `%`, gap powoduje że wychodzą poza kontener i zawijają się nieprawidłowo. Klasyczne rozwiązanie to `calc(33.3% - gap)` — ale przy różnych szerokościach elementów, różnych liczbach kolumn w wierszach i łamaniu wierszy obliczenie właściwego offsetu jest nietrywialnym problemem.

Constructor rozwiązuje to automatycznie.

---

### Architektura — trzy warstwy wartości

Każdy child Constructor przechowuje trzy niezależne wartości:

| Atrybut | Przykład | Opis |
|---|---|---|
| `widthBase` | `33.3%` | Czysta szerokość procentowa, bez żadnych offsetów |
| `widthAdjustment` | `+6px` / `-19px` | Ręczny offset użytkownika (np. kompensacja bordera) |
| `gapOffset` | `-13.333px` | Obliczony offset gapu, nadpisywany przez system |

`width` (używany przez CSS) to zawsze wynik funkcji `buildWidth(widthBase, widthAdjustment, gapOffset)`:

```
widthBase only:                    33.3%
widthBase + widthAdjustment:       calc(33.3% + 6px)
widthBase + gapOffset:             calc(33.3% - 13.333px)
widthBase + widthAdjustment + gapOffset:  calc(33.3% + 6px - 13.333px)
```

Separacja tych trzech wartości eliminuje problem podwójnego nakładania offsetów — każda warstwa jest odpowiedzialna za jedną rzecz i nie interferuje z innymi.

---

### Analiza rowów (`analyzeRealLayout`)

Funkcja skanuje DOM kontenera i buduje mapę rowów:

1. Iteruje po DOM children kontenera — bierze rzeczywiste szerokości z `getBoundingClientRect()`
2. Sumuje szerokości + gapy między elementami
3. Gdy suma przekroczy szerokość kontenera → nowy row
4. Rezultat: `rows[][]` — tablica tablic elementów

Bazowy offset (fallback gdy brak `widthBase`) oparty na największym rowie:

```
gapPerElement = (maxRowSize - 1) × gap / maxRowSize
```

W praktyce `calcOffset` zawsze oblicza właściwy offset z siatki slotów.

---

### Algorytm obliczania gapOffset — przełom w kolumnach

Każdy element w flex kontenerze z gapem automatycznie dostaje precyzyjny `gapOffset` oparty na **siatce slotów** wyznaczonej przez najmniejszy element w kontenerze. Algorytm działa dla dowolnych kombinacji szerokości bez żadnej konfiguracji.

---

### Algorytm obliczania gapOffset — przełom w kolumnach

Każdy element w flex kontenerze z gapem automatycznie dostaje precyzyjny `gapOffset` oparty na **siatce slotów** wyznaczonej przez najmniejszy element w kontenerze. Algorytm działa dla dowolnych kombinacji szerokości bez żadnej konfiguracji.

---

**Krok 1 — znajdź najmniejszy element**

```
elementy w kontenerze: 10%, 20%, 40%, 60%
minPct = 10%
```

To jest **1 slot** — jednostka bazowa całej siatki.

---

**Krok 2 — zbuduj siatkę**

```
slotsInGrid = 100 / minPct = 100 / 10 = 10
```

Kontener ma 10 slotów.

---

**Krok 3 — oblicz gapPerSlot**

```
gapPerSlot = (slotsInGrid - 1) × gap / slotsInGrid
           = 9 × 34px / 10
           = 30.6px
```

Tyle gapu przypada na jeden slot gdyby wszystkie sloty były zajęte.

---

**Krok 4 — każdy element to N slotów**

```
slotCount = pct / minPct

10% → 10/10 = 1
20% → 20/10 = 2
40% → 40/10 = 4
60% → 60/10 = 6
```

`slotCount` może być ułamkowy — patrz przykład niżej.

---

**Krok 5 — oblicz offset dla każdego**

```
offset = gapPerSlot × N - gap × (N - 1)
```

Dlaczego odejmujemy `gap × (N-1)`? Element zajmujący N slotów **wchłania** N-1 gapów które normalnie byłyby między tymi slotami — tych gapów już nie ma, więc nie można ich odejmować.

```
10% (N=1): 30.6×1 - 34×0 = 30.6px
20% (N=2): 30.6×2 - 34×1 = 27.2px
40% (N=4): 30.6×4 - 34×3 = 20.4px
60% (N=6): 30.6×6 - 34×5 = 13.6px
```

---

**Weryfikacja — row 20% + 40% + 40%, gap 34px**

```
(20% - 27.2px) + 34px + (40% - 20.4px) + 34px + (40% - 20.4px)
= 100% - 27.2 + 34 - 20.4 + 34 - 20.4
= 100% + 0px ✓
```

---

**Wyjątek — offset = 0**

Element `100%` przy `slotsInGrid=10` → `N=10`:
```
30.6×10 - 34×9 = 306 - 306 = 0
```
Offset zerowy → czysty `100%` bez żadnego `calc()`.

---

**Ułamkowe sloty — 8% i 33.3% razem**

`slotCount` nie musi być liczbą całkowitą. Formuła działa identycznie dla dowolnych wartości:

```
elementy: 8%, 33.3%, gap: 20px

minPct      = 8%
slotsInGrid = 100 / 8 = 12.5
gapPerSlot  = 11.5 × 20px / 12.5 = 18.4px

8%    → slotCount = 8/8     = 1       → offset = 18.4×1 - 20×0      = 18.4px
33.3% → slotCount = 33.3/8  = 4.1625  → offset = 18.4×4.1625 - 20×3.1625
                                               = 76.59 - 63.25 = 13.34px
```

Weryfikacja row `8% + 33.3% + 33.3% + 25.4%`:
```
  (8% - 18.4px)
+ 20px gap
+ (33.3% - 13.34px)
+ 20px gap
+ (33.3% - 13.34px)
+ 20px gap
+ (25.4% - ?)

25.4% → slotCount = 25.4/8 = 3.175
offset = 18.4×3.175 - 20×2.175 = 58.42 - 43.5 = 14.92px

suma: 8 + 33.3 + 33.3 + 25.4 = 100%
      -18.4 - 13.34 - 13.34 - 14.92 + 3×20 = -60 + 60 = 0px ✓
```

Dowolna kombinacja szerokości — nawet "niekompatybilnych" — sumuje się do dokładnie `100%`. Matematyka jest nieograniczona.

---

### Ustawianie szerokości dzieci (`ChildrenWidthControl`)

Panel w Inspector parenta. Presets (20%, 25%, 33.3%, 50% itd.) oraz DragField do dowolnej wartości.

Przy ustawieniu szerokości:
1. Wszystkim dzieciom zapisuje `widthBase: N%` i `width: N%`
2. Jeśli parent ma gap → wywołuje `applyDOMGapAdjustments`
3. `applyDOMGapAdjustments` oblicza `gapOffset` per element i zapisuje `width = buildWidth(widthBase, widthAdjustment, gapOffset)`

---

### Pole `Adj.` w SizeControl

Ręczny offset dla konkretnego elementu — niezależny od gapu. Przykłady użycia:

- `-2px` — kompensacja bordera `1px` po obu stronach
- `-20px` — element ma być węższy o stały padding rodzica
- `+10px` — element w ostatnim niepełnym rowie wymaga korekty

`widthAdjustment` jest przechowywany osobno i nigdy nie jest nadpisywany przez `applyDOMGapAdjustments`. System zawsze bierze aktualną wartość `widthAdjustment` i składa finalny `width` z wszystkich trzech części.

---

### Opcje gapu (GapControl)

**Reset auto margins (N)** — czyści `margin-left: auto` / `margin-right: auto` na wszystkich children które je mają. Auto marginy kolidują z gap — CSS gap nie może współpracować z auto marginesami w tym samym wymiarze. Liczba `(N)` pokazuje ile children wymaga resetu.

---

### Marginy auto a flex

Nowe bloki Constructor nie mają domyślnych marginesów auto. Problem może wystąpić przy starszych blokach lub gdy użytkownik ręcznie ustawił `margin: auto` dla centrowania. W flex kontenerze z gapem — użyj przycisku **Reset auto margins**.

---

### Performance

Cały algorytm obliczeniowy to **5 linijek matematyki** na cały kontener:

```js
const minPct      = Math.min( ...allPcts );
const slotsInGrid = 100 / minPct;
const gapPerSlot  = (slotsInGrid - 1) * gapNumber / slotsInGrid;

const slotCount = pct / minPct;
const offsetVal = gapPerSlot * slotCount - gapNumber * (slotCount - 1);
```

Obliczenia są trywialne — bottleneck to `wp.data.select` wywoływany dla każdego child żeby odczytać `widthBase` z atrybutów bloku. Jest to nieuniknione ale akceptowalne bo:

- `applyDOMGapAdjustments` jest debounced (200ms) — nie odpala przy każdym renderze
- wywoływany tylko przy zapisie/zmianie gap, nie przy scroll/resize
- wynik jest zapisywany do atrybutów bloku — przy froncie CSS jest już statyczny, zero JS

Na froncie nie ma żadnego JavaScript — tylko statyczne `calc()` w pliku `.css` wygenerowanym przez PHP przy zapisie strony.

---

Plugin używa `ArcanovWPEnhancer\Core\Logger`.

**Enable debug**:
```php
define('ACV_DEBUG', true);  // w wp-config.php
```

**Log files**:
```
/wp-content/uploads/acv-logs/constructor-YYYY-MM-DD.log
```

**Debug info**:
- CSS generation timing
- File save operations
- Enqueue operations
- Template scanning results
- Pattern updates

---

## Wymagania

- WordPress 6.0+
- PHP 7.4+
- Gutenberg (block editor enabled)

## Licencja

Free module - brak wymagań licencyjnych.

---

**Version**: 1.0.0
**Last updated**: 2026-05-30