# Arcanov WP Enhancer

**Plugin WordPress do rozszerzania funkcjonalności Gutenberga i dodawania zaawansowanych modułów PHP**

## 🎯 Cel projektu

Arcanov WP Enhancer to modularny plugin WordPress, który dostarcza:
- **Zaawansowane bloki Gutenberga** z kompletnymi systemami zarządzania
- **Moduły PHP** rozszerzające funkcjonalność WordPress
- **Zintegrowany panel administracyjny** do zarządzania wszystkimi komponentami
- **System automatycznego cache'owania i optymalizacji**

## 📁 Architektura projektu

```
arcanov-wp-enhancer/
├── arcanov-wp-enchancer.php        # Główny plik pluginu
├── composer.json                   # Composer dependencies
├── notes.md                        # Notatki deweloperskie
├── readme.md                       # Ten plik
├── .gitignore                      # Git ignore file
│
├── docs/                           # 📚 Dokumentacja
│   ├── basic.md                   # Podstawy systemu
│   ├── constructor-backend.md     # Constructor Block - dokumentacja techniczna
│   ├── constructor-performance-report.md  # Analiza wydajności
│   └── constructor-enhanced-css-arch.md   # Planowana architektura CSS v3.1
│
├── assets/                         # Zasoby globalne
│   ├── css/
│   │   └── admin.css              # Style admin panelu
│   └── js/
│       └── admin.js               # JavaScript admin panelu
│
├── blocks/                         # Bloki Gutenberga z build system
│   ├── constructor/                # Constructor Block
│   │   ├── src/                   # Źródła TypeScript/JavaScript
│   │   ├── build/                 # Skompilowane pliki (webpack)
│   │   ├── node_modules/          # Dependencies npm
│   │   ├── package.json           # Konfiguracja npm
│   │   └── package-lock.json      # Lock file npm
│   │
│   └── motion/                     # Motion Block (w przygotowaniu)
│
├── includes/                       # Klasy PHP (backend)
│   ├── admin/                      # Panel administracyjny
│   │   ├── AdminDashboard.php     # Główny dashboard
│   │   └── sections/              # Sekcje dashboardu
│   │       └── ConstructorSection.php
│   │
│   ├── blocks/                     # Logika PHP dla bloków
│   │   └── constructor/           # Constructor Block backend
│   │       ├── ConstructorManager.php    # Główny orchestrator
│   │       ├── CSSGenerator.php          # Generowanie CSS
│   │       ├── FileManager.php           # Zarządzanie plikami
│   │       ├── TemplateScanner.php       # Wykrywanie templates
│   │       ├── CacheManager.php          # Cache w bazie danych
│   │       ├── ContentDetector.php       # Wykrywanie bloków
│   │       └── PatternIdUpdater.php      # Aktualizacja ID wzorców
│   │
│   └── modules/                    # Niezależne moduły PHP
│       └── RemoveWPVersion.php     # Moduł usuwający wersję WP
```

## 🔧 System autoloadingu

Plugin wykorzystuje **inteligentny autoloader PSR-4**, który automatycznie ładuje klasy na podstawie namespace i struktury folderów:

```php
// Namespace: ArcanovWPEnhancer\Admin\AdminDashboard
// Plik: includes/admin/AdminDashboard.php

// Namespace: ArcanovWPEnhancer\Blocks\Constructor\ConstructorManager  
// Plik: includes/blocks/constructor/ConstructorManager.php

// Namespace: ArcanovWPEnhancer\Modules\RemoveWPVersion
// Plik: includes/modules/RemoveWPVersion.php
```

### Konwencje nazewnictwa:
- **Namespace root**: `ArcanovWPEnhancer`
- **Klasy**: PascalCase (np. `ConstructorManager`)
- **Pliki**: PascalCase.php (np. `ConstructorManager.php`)
- **Foldery**: lowercase (np. `constructor/`, `admin/`)
- **Sekcje admin**: foldery lowercase, klasy PascalCase

## 🎨 Bloki Gutenberga

### Constructor Block v3.0
**Zaawansowany blok do pozycjonowania i stylowania elementów**

**Funkcjonalności:**
- ✅ Kompleksowe pozycjonowanie (absolute, relative, fixed, sticky)
- ✅ Responsywny design z kontrolą urządzeń
- ✅ Automatyczne generowanie i cache'owanie CSS
- ✅ Zarządzanie plikami CSS w uploads
- ✅ Panel administracyjny z podglądem
- ✅ Funkcjonalność wrap/unwrap bloków
- ✅ Skanowanie templates i template parts
- ✅ System Design Tokens (CSS Custom Properties)
- ✅ Optymalizacja nazw plików (bez timestamp w nazwie)
- ✅ Dynamiczne URL-e (wsparcie zmiany domeny)

**Pliki CSS są automatycznie:**
- Generowane przy zapisie posta jako `constructor-{post_id}.min.css.gz`
- Cache'owane w `/wp-content/uploads/constructor-css/`
- Minifikowane i kompresowane (gzip)
- Ładowane z version query string dla cache busting: `?ver={timestamp}`
- Budowane dynamicznie (zero hardcoded URL/path)

**Nowe w v3.0:**
- Uproszczona nazwa pliku: `constructor-8.min.css.gz` zamiast `constructor-8-1234567890.min.css.gz`
- Version tracking przez `?ver=` query string
- Dynamiczne URL-e (zero hardcoded domen/ścieżek)
- Clean architecture (bez backward compatibility)

### Motion Block *(w przygotowaniu)*
**Animacje i efekty ruchu dla elementów**

**Planowane funkcjonalności:**
- Animacje CSS3 i JavaScript
- Timeline animations
- Scroll-triggered effects
- Particle systems

**Status:** Folder utworzony, oczekuje na implementację

## 📌 Moduły PHP

### RemoveWP Version
**Usuwa informacje o wersji WordPress z head**

```php
// Automatycznie ładowany przez autoloader
class RemoveWPVersion {
    public function __construct() {
        remove_action('wp_head', 'wp_generator');
    }
}
```

### Dodawanie nowych modułów

1. **Utwórz plik**: `includes/modules/NewModule.php`
2. **Użyj namespace**: `ArcanovWPEnhancer\Modules`
3. **Zainicjalizuj w głównym pliku**:

```php
// W arcanov-wp-enchancer.php
private function init_modules() {
    new Modules\RemoveWPVersion();
    new Modules\NewModule();
}
```

## 🎛️ Panel administracyjny

### Struktura dashboardu

```php
// Główny dashboard
class AdminDashboard {
    private $sections = [];
    
    public function __construct() {
        $this->init_sections();
    }
    
    private function init_sections() {
        $this->sections['constructor'] = new Sections\ConstructorSection();
        // Dodaj nowe sekcje tutaj
    }
}
```

### Dodawanie nowych sekcji

1. **Utwórz klasę**: `includes/admin/sections/NewSection.php`
2. **Implementuj interface**: `SectionInterface`
3. **Zarejestruj w dashboard**:

```php
// W AdminDashboard.php
private function init_sections() {
    $this->sections['constructor'] = new Sections\ConstructorSection();
    $this->sections['new_feature'] = new Sections\NewSection();
}
```

## 🚀 Rozwój pluginu

### Dodawanie nowego bloku Gutenberga

1. **Utwórz folder**: `blocks/new-block/`
2. **Zainicjalizuj npm projekt**:
   ```bash
   cd blocks/new-block/
   npm init -y
   npm install --save-dev @wordpress/scripts
   ```

3. **Dodaj pliki źródłowe**:
   ```
   blocks/new-block/
   ├── src/
   │   ├── index.js           # Edit i Save functions
   │   ├── block.json         # Definicja bloku
   │   ├── style.css          # Style bloku
   │   └── icons.js           # Ikony (opcjonalne)
   ├── build/                 # Skompilowane pliki (auto)
   ├── package.json           # NPM config
   └── package-lock.json      # NPM lock file
   ```

4. **Skonfiguruj build script** w `package.json`:
   ```json
   {
     "scripts": {
       "build": "wp-scripts build",
       "start": "wp-scripts start"
     }
   }
   ```

5. **Utwórz backend**: `includes/blocks/new-block/NewBlockManager.php`
6. **Zarejestruj blok**:
   ```php
   // W głównym pliku Plugin::register_blocks()
   register_block_type(ARCANOV_WP_ENHANCER_DIR . 'blocks/new-block/build/');
   ```

### Dodawanie funkcjonalności backend

1. **Utwórz manager**: `includes/blocks/new-block/NewBlockManager.php`
2. **Użyj namespace**: `ArcanovWPEnhancer\Blocks\NewBlock`
3. **Zainicjalizuj w Plugin::init()**:
   ```php
   $this->new_block_manager = new Blocks\NewBlock\NewBlockManager();
   ```

## 📄 Flow działania pluginu

### Inicjalizacja
```
WordPress Load
    ↓
Plugin Activation
    ↓
Autoloader Registration
    ↓
Main Plugin Class Init
    ↓
├── Block Managers Init
    ├── Constructor Manager
    └── Future Block Managers
    ↓
├── Modules Init
    ├── RemoveWPVersion
    └── Future Modules
    ↓
└── Admin Dashboard Init (if is_admin())
    ├── Constructor Section
    └── Future Sections
```

### Block Workflow (Constructor v3.0)
```
Development
    ↓
blocks/constructor/src/ (edycja źródeł)
    ↓
npm run build/start (webpack compilation)
    ↓
blocks/constructor/build/ (skompilowane pliki)
    ↓
Gutenberg Editor (ładuje build/index.js)
    ↓
Block Edit & Save (JavaScript)
    ↓
Post Save (WordPress)
    ↓
ConstructorManager::process_post_for_css() (PHP)
    ├── Generate: constructor-{post_id}.min.css.gz
    ├── Save version: time()
    └── Update meta: ['filename' => ..., 'version' => ..., 'size' => ...]
    ↓
Frontend Rendering
    ↓
CSS Enqueue: file.css?ver={version}
```

## 📊 System plików CSS v3.0

### Struktura metadanych
```php
// W wp_postmeta (_constructor_css_file):
[
    'filename' => 'constructor-8.min.css.gz',  // Prosta nazwa
    'version' => 1760001300,                    // Timestamp dla ?ver=
    'size' => 12345                             // Rozmiar w bajtach
]

// Generowany URL:
// https://domain.com/wp-content/uploads/constructor-css/constructor-8.min.css.gz?ver=1760001300
```

### Kompatybilność wsteczna
```php
// ⚠️ BRAK backward compatibility w tej wersji!
// System wymaga czystej instalacji:
// 1. Usuń wszystkie pliki z /wp-content/uploads/constructor-css/
// 2. Wykonaj Bulk Regenerate CSS przez admin panel
// 3. Wszystko wygeneruje się automatycznie
```

## 📊 Monitoring i debugging

### Logi systemowe
```php
// Włącz debug w wp-config.php
define('WP_DEBUG', true);
define('WP_DEBUG_LOG', true);

// Plugin loguje automatycznie:
// - Generowanie plików CSS
// - Błędy autoloadera
// - Proces skanowania templates
// - Cache hits/misses
// - Weryfikację plików
```

### Admin panel dashboard
- 📈 Statystyki wykorzystania bloków
- 📄 Lista wygenerowanych plików CSS
- 🔄 Funkcje regeneracji cache
- 🧹 Narzędzia czyszczenia

## 🛠️ Narzędzia deweloperskie

### Build system dla bloków
```bash
# Przejdź do folderu bloku
cd blocks/constructor/

# Instalacja dependencies
npm install

# Development build (watch mode)
npm run start

# Production build
npm run build
```

### Composer dependencies
```bash
composer install      # Instalacja dependencies
composer dump-autoload # Regeneracja autoloadera
```

### Development workflow
```bash
# 1. Praca nad blokiem
cd blocks/constructor/
npm run start          # Watch mode dla zmian JS/CSS

# 2. Praca nad PHP backend
# Edytuj pliki w includes/
# Autoloader automatycznie ładuje zmiany

# 3. Testowanie w WordPress
# Plugin automatycznie przeładowuje zmiany
# Admin panel pokazuje aktualny status

# 4. Build production
cd blocks/constructor/
npm run build          # Minified bundle

# 5. Deploy
git add .
git commit -m "feat: update constructor block"
git push
```

## 📚 Dokumentacja szczegółowa

**Struktura dokumentacji w folderze `docs/`:**

```
docs/
├── basic.md                           # Podstawy systemu (TEN PLIK)
├── constructor-backend.md             # Constructor Block - techniczne szczegóły
├── constructor-performance-report.md  # Analiza wydajności systemu
└── constructor-enhanced-css-arch.md   # Planowana architektura v3.1
```

**Dostępne dokumenty:**
- **Podstawy systemu**: `/docs/basic.md` *(zaktualizowany)*
- **Constructor Block**: `/docs/constructor-backend.md` *(szczegółowa dokumentacja techniczna)*
- **Performance Report**: `/docs/constructor-performance-report.md` *(analiza wydajności)*
- **Enhanced CSS Architecture**: `/docs/constructor-enhanced-css-arch.md` *(roadmapa v3.1)*

## 🔒 Bezpieczeństwo

- ✅ Wszystkie klasy używają namespace
- ✅ Zabezpieczenie przed direct access
- ✅ Sanityzacja CSS przed zapisem
- ✅ Weryfikacja uprawnień użytkowników
- ✅ Escape'owanie output w admin
- ✅ Dynamiczne URL-e (zero hardcoded domen)

## 🚀 Roadmapa

### Wersja 3.1 (Planowana)
- [ ] Enhanced CSS Architecture (Design Tokens + Component Classes)
- [ ] Component Class Generator
- [ ] Style Optimizer
- [ ] CSS Layer Management
- [ ] Admin interface dla design tokens

### Wersja 3.2
- [ ] Motion Block - animacje i efekty
- [ ] API endpoint dla zewnętrznych integracji
- [ ] Eksport/import konfiguracji
- [ ] Performance Analytics Dashboard

### Wersja 4.0
- [ ] Visual Page Builder Integration
- [ ] Multi-site Network Management
- [ ] Advanced Caching Layer (Redis/Memcached)
- [ ] Kompleta dokumentacja dla developerów

## 📞 Support

- **GitHub Issues**: [Link do repozytorium]
- **Documentation**: [Link do dokumentacji]
- **Email**: adam@arcanov.com

---

**Arcanov WP Enhancer v3.0** - Profesjonalne rozszerzenia WordPress dla wymagających deweloperów i agencji.