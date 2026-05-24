# Arcanov WP Enhancer

> Profesjonalny plugin WordPress dostarczający zaawansowane bloki Gutenberga z pełnym systemem zarządzania CSS i wydajnościową optymalizacją.

[![WordPress](https://img.shields.io/badge/WordPress-6.3+-blue.svg)](https://wordpress.org/)
[![PHP](https://img.shields.io/badge/PHP-8.0+-purple.svg)](https://php.net/)
[![License](https://img.shields.io/badge/License-Proprietary-red.svg)]()

---

## 📋 Spis treści

- [O projekcie](#-o-projekcie)
- [Constructor Block](#-constructor-block-v32)
- [Architektura](#-architektura)
- [Instalacja](#-instalacja)
- [Dokumentacja](#-dokumentacja)
- [Performance](#-performance)
- [Changelog](#-changelog)

---

## 🎯 O projekcie

**Arcanov WP Enhancer** to modularny plugin WordPress, który rozszerza możliwości edytora Gutenberga o profesjonalne narzędzia do precyzyjnego pozycjonowania, stylowania i optymalizacji wydajności.

### Główne funkcje

✅ **Constructor Block** - zaawansowany blok z pełną kontrolą CSS i responsywnością
✅ **Automatyczna optymalizacja CSS** - minifikacja, kompresja gzip, smart caching
✅ **Template Scanner v3.2** - natywne wsparcie dla WordPress template hierarchy + WooCommerce
✅ **Panel administracyjny** - kompleksowe zarządzanie wszystkimi komponentami
✅ **PSR-4 autoloading** - modułowa architektura PHP
✅ **Performance monitoring** - szczegółowe logi i analiza wydajności

### Dla kogo?

- 🎨 **Projektanci** - precyzyjna kontrola layoutu bez page builderów
- 💻 **Deweloperzy** - czysta architektura, łatwa rozbudowa
- 🏢 **Agencje** - skalowalne rozwiązanie dla wielu projektów
- ⚡ **Performance-focused teams** - optymalizacja każdego aspektu

---

## 🎨 Constructor Block v3.2

**Zaawansowany blok Gutenberga z pełną kontrolą pozycjonowania i stylowania.**

### Funkcjonalności

#### 🎯 Pozycjonowanie i Layout
- **Typy pozycjonowania**: relative, absolute, fixed, sticky
- **Precyzyjna kontrola**: margin, padding, width, height, z-index
- **Flexbox & Grid**: pełne wsparcie modern layout
- **Overflow control**: visible, hidden, scroll, auto

#### 📱 Responsywność
- **Device breakpoints**: Desktop (>1024px), Tablet (768-1024px), Mobile (<768px)
- **Inteligentne dziedziczenie**: wartości kaskadują między urządzeniami
- **Live preview**: dynamiczne przełączanie podglądu urządzeń w edytorze

#### 🎨 Stylowanie
- **Backgrounds**: kolory, gradienty, obrazy z kontrolą pozycji
- **Borders**: wszystkie strony niezależnie, zaokrąglenia rogów
- **Shadows**: box-shadow z pełną kontrolą parametrów
- **Display modes**: block, inline-block, flex, grid

#### ⚡ Wydajność
- **Smart CSS generation**: automatyczne przy zapisie contentu
- **Gzip compression**: ~70% redukcja rozmiaru plików
- **Intelligent caching**: regeneracja tylko gdy potrzeba
- **Lazy loading**: ładowanie tylko aktywnych templates

### Architektura Constructor

```
Constructor Block
├── Frontend (JavaScript/React)
│   ├── Editor Controls          # Panele kontrolne w Gutenbergu
│   ├── Device Management        # Przełączanie urządzeń
│   ├── CSS Serialization        # Konwersja atrybutów → CSS
│   └── Wrap/Unwrap System       # Zarządzanie zagnieżdżeniem
│
└── Backend (PHP)
    ├── ConstructorManager       # Główny orchestrator
    ├── TemplateScanner v3.2     # WordPress native template hierarchy
    ├── CSSGenerator            # Generowanie i minifikacja CSS
    ├── FileManager             # Zarządzanie plikami w uploads/
    └── ContentDetector         # Wykrywanie bloków Constructor
```

### Template Scanner v3.2 - NOWE! 🆕

**Używa WordPress native `get_template_hierarchy()` dla automatycznego wsparcia:**

✅ **WooCommerce** - automatyczne wykrywanie `single-product`, `archive-product`, taxonomies
✅ **Custom Post Types** - wszystkie CPT automatycznie
✅ **Custom Taxonomies** - pełne wsparcie
✅ **Plugin Filters** - każdy plugin używający WordPress template hierarchy

```php
// Przykład: Single Product (WooCommerce)
get_template_hierarchy('single-product')
↓
['single-product', 'single', 'singular', 'index']
// WooCommerce automatycznie dodał 'single-product' przez filtry!
```

**Przed v3.2**: Ręczna lista ~160 linii hardcoded logic ❌
**Po v3.2**: WordPress native functions ~90 linii kodu ✅

---

## 🏗️ Architektura

### Struktura projektu

```
arcanov-wp-enhancer/
├── arcanov-wp-enchancer.php        # Main plugin file
├── composer.json                   # PHP dependencies
├── readme.md                       # Ten plik
│
├── blocks/                         # Bloki Gutenberga
│   └── constructor/
│       ├── src/                   # TypeScript/React źródła
│       ├── build/                 # Skompilowane przez webpack
│       ├── package.json           # NPM dependencies
│       └── node_modules/          # NPM packages
│
├── includes/                       # PHP Backend
│   ├── admin/                     # Panel administracyjny
│   │   ├── AdminDashboard.php
│   │   └── sections/
│   │       └── ConstructorSection.php
│   │
│   ├── blocks/
│   │   └── constructor/           # Constructor Block backend
│   │       ├── ConstructorManager.php    # Orchestrator
│   │       ├── TemplateScanner.php       # v3.2 - WP native
│   │       ├── CSSGenerator.php          # CSS generation
│   │       ├── FileManager.php           # File operations
│   │       ├── ContentDetector.php       # Block detection
│   │       └── PatternIdUpdater.php      # Pattern sync
│   │
│   └── modules/                   # Standalone modules
│       └── RemoveWPVersion.php
│
├── assets/                         # Global assets
│   ├── css/
│   │   └── admin.css
│   └── js/
│       └── admin.js
│
└── docs/                          # Dokumentacja
    ├── basic.md                   # Podstawy
    ├── constructor-backend.md     # Dokumentacja techniczna
    ├── 2026-fixes.md             # Historia zmian
    ├── clearing-db.md            # Maintenance
    └── product-description.md    # Opis produktu
```

### PSR-4 Autoloading

Plugin wykorzystuje inteligentny autoloader konwertujący namespace na ścieżki:

```php
// Namespace → File path mapping
ArcanovWPEnhancer\Admin\AdminDashboard
→ includes/admin/AdminDashboard.php

ArcanovWPEnhancer\Blocks\Constructor\ConstructorManager
→ includes/blocks/constructor/ConstructorManager.php

ArcanovWPEnhancer\Modules\RemoveWPVersion
→ includes/modules/RemoveWPVersion.php
```

### Flow działania

```
WordPress Init
    ↓
Plugin Activation
    ↓
PSR-4 Autoloader Registration
    ↓
Main Plugin Class Init
    ↓
┌──────────────────────────────────┐
│ Block Managers                   │
│ ├── Constructor Manager          │
│ └── Future Blocks               │
├──────────────────────────────────┤
│ Modules                          │
│ ├── RemoveWPVersion             │
│ └── Future Modules              │
├──────────────────────────────────┤
│ Admin Dashboard (if is_admin())  │
│ ├── Constructor Section          │
│ └── Future Sections             │
└──────────────────────────────────┘
```

---

## 💾 Instalacja

### Wymagania

- **WordPress**: 6.3 lub nowszy
- **PHP**: 8.0 lub nowszy
- **Node.js**: 18+ (tylko dla development)
- **Composer**: 2.0+ (opcjonalne)

### Instalacja pluginu

1. **Sklonuj repozytorium**
   ```bash
   cd wp-content/plugins/
   git clone [repository-url] arcanov-wp-enhancer
   ```

2. **Zainstaluj dependencies (opcjonalnie)**
   ```bash
   cd arcanov-wp-enhancer
   composer install
   ```

3. **Aktywuj plugin**
   - WordPress Admin → Plugins → Arcanov WP Enhancer → Activate

4. **Wygeneruj CSS dla istniejących treści**
   - Admin Panel → Arcanov WP Enhancer → Bulk Regenerate CSS

### Development Setup

```bash
# Przejdź do folderu bloku
cd blocks/constructor/

# Zainstaluj NPM dependencies
npm install

# Development mode (watch)
npm run start

# Production build
npm run build
```

---

## 📊 Performance

### Optymalizacje Constructor v3.2

| Aspekt | Optymalizacja | Wynik |
|--------|---------------|-------|
| **Template scanning** | WordPress native functions + lazy loading | **30x szybciej** |
| **CSS generation** | Smart caching, regeneracja tylko gdy potrzeba | **Zero redundant operations** |
| **File size** | Gzip compression | **~70% redukcja** |
| **Database queries** | Intelligent caching, lock protection | **Minimal DB load** |
| **Concurrent safety** | MySQL GET_LOCK() | **100% race condition free** |

### Benchmarki (średnia z 100 requestów)

```
Frontend Page Load (with Constructor blocks):
├── Template resolution:     ~2ms
├── CSS file loading:        ~5ms (gzipped)
├── Block rendering:         ~3ms
└── Total Constructor:       ~10ms
```

### Monitoring

Plugin automatycznie loguje do `wp-content/debug.log`:
- ✅ CSS generation events
- ✅ Template scanning operations
- ✅ Cache hits/misses
- ✅ Performance timings
- ✅ Error tracking

**Włącz debug logging:**
```php
// wp-config.php
define('WP_DEBUG', true);
define('WP_DEBUG_LOG', true);
```

---

## 🛠️ Development

### Dodawanie nowego bloku

1. **Utwórz strukturę**
   ```bash
   mkdir -p blocks/new-block/src
   cd blocks/new-block
   npm init -y
   npm install --save-dev @wordpress/scripts
   ```

2. **Dodaj pliki źródłowe**
   ```
   blocks/new-block/
   ├── src/
   │   ├── index.js         # Entry point
   │   ├── edit.js          # Editor component
   │   ├── save.js          # Frontend output
   │   └── block.json       # Block definition
   └── package.json
   ```

3. **Konfiguruj build**
   ```json
   {
     "scripts": {
       "build": "wp-scripts build",
       "start": "wp-scripts start"
     }
   }
   ```

4. **Rejestruj blok w PHP**
   ```php
   // W głównym pliku pluginu
   register_block_type(
       ARCANOV_WP_ENHANCER_DIR . 'blocks/new-block/build/'
   );
   ```

### Workflow development

```bash
# 1. Frontend (JavaScript/React)
cd blocks/constructor/
npm run start              # Watch mode

# 2. Backend (PHP)
# Edytuj pliki w includes/
# Autoloader automatycznie ładuje

# 3. Test w WordPress
# Plugin reloaduje się automatycznie

# 4. Production build
npm run build
git commit -m "feat: new feature"
git push
```

---

## 📚 Dokumentacja

### Dostępne dokumenty

| Dokument | Opis | Lokalizacja |
|----------|------|-------------|
| **Basic Guide** | Podstawy systemu, architektura | `docs/basic.md` |
| **Constructor Backend** | Szczegóły techniczne Constructor | `docs/constructor-backend.md` |
| **2026 Fixes** | Historia zmian i bugfixes | `docs/2026-fixes.md` |
| **Performance Report** | Analiza wydajności | `docs/consructor-performance-report.md` |
| **Product Description** | Funkcjonalności i use cases | `docs/product-description.md` |
| **Clearing Database** | Maintenance i cleanup | `docs/clearing-db.md` |

---

## 🔧 Maintenance

### Czyszczenie bazy danych

Jeśli system się rozjechał (testy, konflikty, duplikaty):

**Opcja 1: SQL Script**
```sql
-- Usuń zmaterializowane templates
DELETE FROM wp_posts
WHERE post_type IN ('wp_template', 'wp_template_part');

-- Usuń meta Constructor
DELETE FROM wp_postmeta
WHERE meta_key LIKE '_constructor%';

-- Usuń transients
DELETE FROM wp_options
WHERE option_name LIKE '_transient_%constructor%';
```

**Opcja 2: PHP Script** (bezpieczniejszy)

Zobacz: `docs/clearing-db.md` dla gotowego scriptu z zabezpieczeniami.

### Bulk Regeneration

1. Admin Panel → Arcanov WP Enhancer
2. Constructor Section
3. Kliknij **"Bulk Regenerate CSS"**
4. System przeskanuje wszystkie templates, template parts, synced patterns
5. Wygeneruje fresh CSS dla wszystkich z constructor blocks

---

## 🚀 Changelog

### v3.2 (February 2026)

#### ✨ NEW - Template Scanner Native
- **WordPress native template hierarchy** - `get_template_hierarchy()`
- **Automatyczne wsparcie WooCommerce** - single-product, archive-product, taxonomies
- **Custom Post Types** - wszystkie CPT automatycznie
- **Custom Taxonomies** - pełne wsparcie
- **Kod: -50 linii** - 144 usunięte, 94 dodane

#### 🐛 FIXES
- Fixed single-product template detection
- Fixed template slug construction
- Removed hardcoded template prefix logic

### v3.1 (January 2026)

#### 🐛 CRITICAL FIXES
- **Fixed WooCommerce template deletion bug** - cleanup_old_files() pattern matching
- **Performance boost** - lazy loading templates (30x faster)
- **Database lock protection** - MySQL GET_LOCK() prevents race conditions
- **Removed legacy cleanup** - stałe nazwy plików, zero conflicts

#### ⚡ PERFORMANCE
- Template scanning: 100+ templates → 2-3 templates (**30x faster**)
- Concurrent safety: Database lock protection (**100% safe**)
- CSS operations: Direct operations (**No conflicts**)

### v3.0 (2025)

#### 🎉 MAJOR RELEASE
- **Simplified filenames** - `constructor-8.min.css.gz` (no timestamps)
- **Version tracking** - Query string `?ver=` for cache busting
- **Dynamic URLs** - Zero hardcoded domains/paths
- **Clean architecture** - No backward compatibility legacy
- **Smart caching** - Regeneration only when needed

---

## 🔒 Bezpieczeństwo

- ✅ **PSR-4 namespacing** - zero global scope pollution
- ✅ **Direct access protection** - all files check `ABSPATH`
- ✅ **CSS sanitization** - strip_tags, safe CSS generation
- ✅ **User permissions** - capability checks on all admin operations
- ✅ **Output escaping** - esc_html, esc_attr in admin
- ✅ **Dynamic URLs** - zero hardcoded sensitive data
- ✅ **SQL injection protection** - prepared statements, wpdb
- ✅ **XSS prevention** - sanitized inputs, escaped outputs

---

## 📄 License

**Proprietary** - Arcanov WP Enhancer © 2024-2026

Wszelkie prawa zastrzeżone. Plugin jest dostępny dla klientów Arcanov i partnerów zgodnie z umową licencyjną.

---

**Arcanov WP Enhancer v3.2** - Profesjonalne rozszerzenia WordPress dla wymagających deweloperów i agencji.

Made with ❤️ by Arcanov
