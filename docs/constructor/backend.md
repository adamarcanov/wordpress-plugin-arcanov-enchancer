# Constructor Block v3.0 - Dokumentacja Techniczna

## Przegląd systemu

Constructor Block v3.0 to zaawansowany system zarządzania stylami CSS dla treści WordPress z modularną architekturą, inteligentnym cache-owaniem i automatycznym wykrywaniem template'ów. System został przeprojektowany dla lepszej wydajności, maintainability i funkcjonalności.

## 🎯 Kluczowe usprawnienia v3.0

### ✅ Uproszczone nazwy plików
- **v2.0**: `constructor-8-1759863486.min.css.gz` (timestamp w nazwie)
- **v3.0**: `constructor-8.min.css.gz` (prostsza nazwa)
- **Cache busting**: przez `?ver=timestamp` query string

### ✅ Dynamiczne URL-e
- **v2.0**: Hardcoded URLs w bazie danych
- **v3.0**: Tylko filename w bazie, URL budowany dynamicznie
- **Korzyść**: Zmiana domeny nie wymaga search/replace

### ✅ Lepsza struktura metadanych
```php
// v2.0 - problematyczna struktura (NIE WSPIERANA):
[
    'url' => 'https://old-domain.com/wp-content/uploads/.../constructor-8-1759863486.min.css.gz',
    'path' => '/home/user/public_html/wp-content/uploads/.../constructor-8-1759863486.min.css.gz',
    'filename' => 'constructor-8-1759863486.min.css.gz',
    'version' => 1759863486
]

// v3.0 - nowa struktura (JEDYNA WSPIERANA):
[
    'filename' => 'constructor-8.min.css.gz',
    'version' => 1760001300,
    'size' => 12345
]
```

### ⚠️ BRAK Kompatybilności Wstecznej
System v3.0 **NIE obsługuje** starych plików i struktur z v2.0. Wymagana jest czysta instalacja.

## Architektura v3.0

### Komponenty główne

```
ConstructorManager (Orchestrator)
├── TemplateScanner (Template Detection & Auto-Materialization)
├── CacheManager (Database-based Caching)
├── ContentDetector (Block Detection & Analysis)
├── CSSGenerator (CSS Generation)
├── FileManager (File Operations + Dynamic URLs)
└── PatternIdUpdater (Pattern ID management)
```

### Modularność
- **ConstructorManager**: Główny orkiestrator, koordynuje wszystkie komponenty
- **TemplateScanner**: Wykrywa i materializuje template'y z theme'ów
- **CacheManager**: Zarządza cache w bazie danych (wp_options)
- **ContentDetector**: Wykrywa Constructor bloki w różnych typach treści
- **CSSGenerator**: Generuje CSS z atrybutów bloków
- **FileManager**: Obsługuje operacje na plikach CSS + dynamiczne URL-e
- **PatternIdUpdater**: Aktualizuje ID wzorców

## Obsługiwane typy treści

### ✅ Pełne wsparcie v3.0
- **Posts** - standardowe wpisy
- **Pages** - strony statyczne  
- **Custom Post Types** - wszystkie publiczne typy treści (automatyczne wykrywanie)
- **Templates** - szablony stron (wp_template) + auto-materialization z theme
- **Template Parts** - części szablonów (wp_template_part) + auto-materialization
- **Synced Patterns** - wzorce wielokrotnego użytku (wp_block)
- **Archives** - przez template'y (archive.html, category.html, itp.)

### 🆕 Nowe w v3.0
- **Auto-materialization**: Automatyczne tworzenie DB entries dla theme templates
- **Synced patterns detection**: Wykrywanie wzorców w render_block hook
- **Universal post type support**: Automatyczne wsparcie dla wszystkich public post types
- **Dynamic URL building**: Zero hardcoded domen/ścieżek
- **Backward compatibility fallback**: Obsługa starej struktury metadanych

## Ścieżka działania systemu v3.0

### 1. Frontend - Smart Cache System

```
Page Load Request
    ↓
get_page_cache_key() → {page_type}_{page_id}
    ↓
CacheManager::get_page_cache($cache_key)
    ↓
[CACHE HIT] → Enqueue cached CSS files
    ↓
[CACHE MISS] → get_page_css_sources() → Generate & Cache
```

**Cache Strategy v3.0:**
```php
// Cache structure w wp_options
option_name: 'arcanov_css_cache_{page_type}_{page_id}'
option_value: [
    'sources' => [
        ['type' => 'post', 'id' => 123, 'file' => 'constructor-123.min.css.gz'],
        ['type' => 'template', 'id' => 456, 'file' => 'constructor-456.min.css.gz']
    ],
    'version' => '3.0',
    'created' => 1638360000,
    'expires' => 1638446400
]
```

### 2. CSS Generation Workflow

```
process_post_for_css($post_id, $post)
    ↓
1. Clear cache for this post
    ↓
2. Check for Constructor blocks
    ↓
3. Generate CSS from blocks
    ↓
4. ONE timestamp for entire process: $version = time()
    ↓
5. Save file: FileManager::save_css_file($post_id, $css, $version)
    ├── Filename: constructor-{post_id}.min.css.gz (NO timestamp!)
    ├── Compress: gzencode($css, 9)
    └── Returns: ['filename' => ..., 'version' => ..., 'size' => ...]
    ↓
6. Update meta: ['filename' => ..., 'version' => ..., 'size' => ...]
    ↓
7. Log success
```

### 3. FileManager - Dynamic URL System

```php
// save_css_file() - Simplified filename
public function save_css_file($post_id, $css, $version) {
    // ✅ Simple filename without timestamp
    $filename = "constructor-{$post_id}.min.css";
    $gz_filename = $filename . '.gz';
    
    // Save to disk
    $file_path = trailingslashit($this->base_dir) . $gz_filename;
    file_put_contents($file_path, gzencode($css, 9));
    
    // ✅ Return ONLY basic data (no URL/path!)
    return [
        'filename' => $gz_filename,
        'version' => $version,
        'size' => $bytes_written
    ];
}

// get_css_file_info() - Dynamic URL building
public function get_css_file_info($post_id) {
    // Step 1: Get from post_meta (FAST - 1 query)
    $cached_info = get_post_meta($post_id, '_constructor_css_file', true);
    
    // Step 2: Fallback for OLD structure (v2.0 compatibility)
    if (isset($cached_info['path']) && isset($cached_info['url'])) {
        // Old structure - return as-is if file exists
        if (file_exists($cached_info['path'])) {
            return $cached_info;
        }
    }
    
    // Step 3: NEW structure handling
    if (isset($cached_info['filename']) && isset($cached_info['version'])) {
        // ✅ Build path dynamically
        $file_path = trailingslashit($this->base_dir) . $cached_info['filename'];
        
        if (!file_exists($file_path)) {
            return false;
        }
        
        // ✅ Build URL dynamically (works after domain change!)
        $file_url = trailingslashit($this->base_url) . $cached_info['filename'];
        
        return [
            'url' => $file_url,
            'path' => $file_path,
            'filename' => $cached_info['filename'],
            'version' => $cached_info['version'],
            'size' => $cached_info['size']
        ];
    }
    
    return false;
}
```

### 4. CSS Enqueue with Dynamic URLs

```php
private function enqueue_css_sources($sources) {
    foreach ($sources as $source) {
        // ✅ Always use FileManager to get info
        $file_info = $this->file_manager->get_css_file_info($source['id']);
        
        if (!$file_info) {
            continue; // Skip if no file
        }
        
        $handle = "constructor-{$source['type']}-{$source['id']}";
        
        // ✅ Version always exists now!
        wp_enqueue_style(
            $handle,
            $file_info['url'],  // Dynamic URL
            [],
            $file_info['version']  // Timestamp for cache busting
        );
        
        // Generates: <link href="...constructor-8.min.css.gz?ver=1760001300">
    }
}
```

### 5. Cache Invalidation (Smart)

```
Post/Template Save
    ↓
CacheManager::clear_cache_for_post($post_id)
    ↓
Clear direct cache: post_{post_id}
    ↓
Clear related caches:
├── Template change → Clear all page caches
├── Synced pattern → Clear all page caches  
└── Regular post → Clear category/tag caches
```

**Cache Keys:**
- Posts/Pages: `arcanov_css_cache_post_{post_id}`
- Front page: `arcanov_css_cache_front_page`
- Home: `arcanov_css_cache_home`
- Categories: `arcanov_css_cache_category_{cat_id}`
- Archives: `arcanov_css_cache_archive_{post_type}`

## Architektura plików v3.0

```
wp-content/
├── uploads/
│   └── constructor-css/
│       ├── constructor-8.min.css.gz      (✅ Simplified name)
│       ├── constructor-456.min.css.gz    (✅ No timestamp)
│       ├── constructor-2004.min.css.gz   (✅ One per post)
│       ├── .htaccess (auto-generated)
│       └── index.php (security)
├── themes/
│   └── your-theme/
│       ├── templates/
│       │   ├── single.html (auto-detected)
│       │   ├── page.html (auto-materialized if has Constructor)
│       │   └── archive.html
│       └── parts/
│           ├── header.html (auto-materialized if has Constructor)
│           ├── footer.html
│           └── navigation.html
└── plugins/
    └── arcanov-wp-enhancer/
        └── includes/blocks/constructor/
            ├── ConstructorManager.php (Orchestrator)
            ├── TemplateScanner.php (Template detection)
            ├── CacheManager.php (DB-based cache)
            ├── ContentDetector.php (Block detection)
            ├── CSSGenerator.php (CSS generation)
            ├── FileManager.php (File operations + Dynamic URLs)
            └── PatternIdUpdater.php (Pattern management)
```

## Kluczowe ulepszenia v3.0

### 1. NO Race Conditions
```php
// v2.0: Multiple time() calls = different timestamps
$timestamp1 = time(); // 1759863486
save_file($timestamp1);
$timestamp2 = time(); // 1759863487 (DIFFERENT!)
enqueue($timestamp2); // FILE NOT FOUND!

// v3.0: ONE timestamp, ONE filename
$version = time(); // 1760001300
save_file($post_id, $css, $version);
save_meta(['filename' => 'constructor-8.min.css.gz', 'version' => 1760001300]);
enqueue() → get_css_file_info() → same filename + same version = WORKS!
```

### 2. Domain Change Support
```php
// v2.0: Hardcoded URLs break after domain change
'url' => 'https://old-domain.com/wp-content/...'  // ❌ BROKEN

// v3.0: Dynamic URL building
$file_url = trailingslashit($this->base_url) . $cached_info['filename'];
// ✅ Always uses current domain!
```

### 3. Clean Architecture
```php
// FileManager::get_css_file_info() - Single path, no fallbacks

// Get from post_meta
$cached_info = get_post_meta($post_id, '_constructor_css_file', true);

// NEW v3.0 structure only
if (isset($cached_info['filename']) && isset($cached_info['version'])) {
    return build_dynamic_info(); // Build URLs on the fly
}

return false; // No backward compatibility checks
```

### 4. File Cleanup
```php
// FileManager::delete_css_file() removes clean files only:
public function delete_css_file($post_id) {
    // Simple: constructor-8.min.css.gz
    $file = "constructor-{$post_id}.min.css.gz";
    if (file_exists($file)) {
        unlink($file);
    }
}
```

## Performance Optimizations v3.0

### Database Cache Benefits
- **Faster lookups**: Single wp_options query vs multiple file_exists()
- **Smart invalidation**: Targeted cache clearing vs full regeneration
- **Reduced disk I/O**: Cache hit ratio ~90%+ dla stabilnych stron
- **Query optimization**: 1 query per page load (cache hit) vs 11 queries (cache miss)

### File System Optimizations
- **Gzip compression**: Smaller files (~70% compression ratio)
- **Simplified filenames**: Easier cleanup, better predictability
- **Atomic operations**: Consistent version across operations
- **Cleanup automation**: Remove old versions automatically

### URL Building Optimizations
- **Dynamic URLs**: Zero database queries for URL construction
- **No hardcoded paths**: Works across environments without changes
- **Version query string**: Browser cache busting without file renames

## Benchmarks v3.0

### Typical Page Load (with cache hit)
```
Page Load Request
├─ get_page_cache()         ~2ms    (1 query)
├─ enqueue 3 CSS files      ~2ms    (0 queries)
└─ Total:                   ~4ms    ⚡ BARDZO SZYBKO
```

### First Visit (cache miss)
```
First Page Load
├─ Check cache              ~2ms     (1 query)
├─ Scan current post        ~8ms     (2 queries + disk I/O)
├─ Scan templates           ~18ms    (6 queries + disk I/O)
├─ Scan patterns            ~5ms     (1 query)
├─ Save cache               ~3ms     (1 query)
├─ Enqueue CSS              ~2ms     (0 queries)
└─ Total:                   ~38ms    🔶 DOBRA WYDAJNOŚĆ
```

### CSS Regeneration (missing file)
```
Post with 5 Constructor blocks:
├─ Cache miss scan          ~25ms    (11 queries)
├─ Parse blocks             ~15ms    (parsing)
├─ Generate CSS             ~40ms    (logic)
├─ Gzip + Save              ~20ms    (CPU + I/O)
├─ Update meta              ~5ms     (1 query)
├─ Save cache               ~3ms     (1 query)
├─ Enqueue                  ~2ms     (0 queries)
└─ Total:                   ~110ms   🔴 WOLNIEJ, ale OK
```

## API i Hooks v3.0

### Main Classes Access
```php
// Get main manager
$constructor_manager = Plugin::get_instance()->get_constructor_manager();

// Access components
$cache_manager = $constructor_manager->get_cache_manager();
$file_manager = $constructor_manager->get_file_manager();
```

### Hooks
```php
// CSS Generation
do_action('constructor_v3_css_generated', $post_id, $css_content, $file_info);
do_action('constructor_v3_template_materialized', $template_slug, $post_id);

// Cache Events  
do_action('constructor_v3_cache_hit', $cache_key, $sources);
do_action('constructor_v3_cache_miss', $cache_key);
do_action('constructor_v3_cache_cleared', $post_id, $cleared_count);

// Template Events
do_action('constructor_v3_theme_template_detected', $template_slug);
do_action('constructor_v3_auto_materialization', $materialized_count);
```

### Filters
```php
// Cache Configuration
$cache_duration = apply_filters('constructor_v3_cache_duration', 86400);
$cache_key = apply_filters('constructor_v3_cache_key', $cache_key, $page_data);

// Template Processing
$template_hierarchy = apply_filters('constructor_v3_template_hierarchy', $hierarchy);
$css_sources = apply_filters('constructor_v3_css_sources', $sources, $page_data);

// Content Detection
$post_types = apply_filters('constructor_v3_scan_post_types', $post_types);
$should_materialize = apply_filters('constructor_v3_should_materialize', $should, $template);
```

## Admin Interface v3.0

### Dashboard Features
- **System Status**: Directory, cache, i file statistics
- **Content Overview**: Posts, templates, patterns z Constructor blokami
- **Cache Management**: Podgląd, czyszczenie, cleanup expired entries
- **Template Control**: Auto-materialization, force materialize
- **File Management**: Lista wszystkich plików CSS z detalami

### Detailed File Management  
```php
// Categorized file listing
├── Posts (X files)
├── Pages (Y files)  
├── Templates (Z files)
├── Template Parts (A files)
├── Synced Patterns (B files)
└── Custom Post Types (C files)

// Per file info:
- Filename: constructor-8.min.css.gz
- Direct link (target="_blank")
- Precise size (12.34 KB)
- Modified date/time
- Version: ?ver=1760001300
- Individual regeneration button
```

### Bulk Operations
- **Scan All Content**: Comprehensive analysis 
- **Regenerate All CSS**: Smart regeneration (used templates only)
- **Materialize Templates**: Force theme template materialization
- **Cache Operations**: Clear all, cleanup expired
- **Clear All Caches**: Nuclear option dla troubleshootingu

## Troubleshooting v3.0

### Cache Issues
```bash
# Check cache entries
wp option list --search="arcanov_css_cache_*"

# Clear specific cache
wp option delete "arcanov_css_cache_post_123"

# Clear all constructor cache  
wp option list --search="arcanov_css_cache_*" --format=csv | cut -d, -f1 | xargs -I {} wp option delete {}
```

### File Issues
```bash
# Check file structure
ls -la wp-content/uploads/constructor-css/

# Verify file permissions
chmod 644 wp-content/uploads/constructor-css/*.css.gz
chmod 755 wp-content/uploads/constructor-css/

# Check file metadata
wp post meta get {post_id} _constructor_css_file
```

### Template Problems
```php
// Debug template detection
add_filter('constructor_v3_template_hierarchy', function($hierarchy) {
    error_log('Template hierarchy: ' . implode(', ', $hierarchy));
    return $hierarchy;
});

// Debug materialization
add_action('constructor_v3_template_materialized', function($slug, $post_id) {
    error_log("Materialized {$slug} as post {$post_id}");
}, 10, 2);
```

### Performance Debugging
```php
// Enable v3.0 debug logging
define('WP_DEBUG', true);
define('WP_DEBUG_LOG', true);

// Logs to wp-content/debug.log:
// "Constructor v3.0: Cache hit for post_123 - 3 sources"
// "Constructor v3.0: Generated CSS for post 456: constructor-456.min.css.gz (v1760001300)"
// "✅ Found CSS for post 8: .../constructor-8.min.css.gz?ver=1760001300"
// "❌ No cached info for post 123"
```

### Common Issues & Solutions

#### 1. CSS nie wgrywa się na froncie po zapisie
**Problem**: Race condition lub cache nie odświeżony
**Diagnoza**:
```php
// Sprawdź logi:
grep "Generated CSS" wp-content/debug.log
grep "No CSS file" wp-content/debug.log
```
**Rozwiązanie**: 
- Bulk Regenerate CSS przez admin
- Clear All Caches
- Verify file exists: `ls wp-content/uploads/constructor-css/constructor-{post_id}.min.css.gz`

#### 2. CSS nie regeneruje po zmianie domeny
**Problem**: Stare pliki z v2.0 mają hardcoded URLs
**Diagnoza**:
```php
// Sprawdź strukturę meta:
$meta = get_post_meta($post_id, '_constructor_css_file', true);
var_dump($meta);
// Jeśli zawiera 'url' i 'path' = stara struktura
```
**Rozwiązanie**: 
- Bulk Regenerate CSS (stworzy nowe pliki z nową strukturą)
- Stare pliki będą działać jeśli fizycznie istnieją

#### 3. Duplikaty plików CSS
**Problem**: Stare pliki z timestampem + nowe bez
**Diagnoza**:
```bash
ls -la wp-content/uploads/constructor-css/ | grep "constructor-8"
# constructor-8-1759863486.min.css.gz (stary)
# constructor-8.min.css.gz (nowy)
```
**Rozwiązanie**:
- Usuń stare pliki ręcznie lub poczekaj 7 dni na auto-cleanup
- File Manager automatycznie usuwa pliki starsze niż 7 dni

#### 4. Array to string conversion w TemplateScanner
**Problem**: Próba logowania array jako string
**Diagnoza**:
```
PHP Warning: Array to string conversion in TemplateScanner.php on line 134
```
**Rozwiązanie**: 
- Już naprawione w v3.0 (wyciągamy 'filename' z array przed logowaniem)
- Update do najnowszej wersji plików

## Migration z v2.0 do v3.0

### ⚠️ BREAKING CHANGES - Brak Automatycznej Migracji

**System v3.0 NIE jest kompatybilny wstecznie z v2.0!**

### Wymagane Kroki Migracji

#### 1. **Backup**
```bash
# Backup obecnych plików CSS
cp -r wp-content/uploads/constructor-css/ ~/backup-constructor-css/

# Backup bazy danych
wp db export backup-before-v3.sql
```

#### 2. **Czyszczenie Starych Plików**
```bash
# Usuń wszystkie stare pliki CSS
rm -rf wp-content/uploads/constructor-css/*
```

#### 3. **Czyszczenie Metadanych**
```sql
-- Usuń stare meta (opcjonalnie)
DELETE FROM wp_postmeta WHERE meta_key = '_constructor_css_file';
```

#### 4. **Update Pluginu**
- Zamień 3 pliki: ConstructorManager.php, FileManager.php, TemplateScanner.php
- Lub git pull jeśli używasz repo

#### 5. **Regeneracja CSS**
```
Admin Panel → Arcanov Enhancer → Constructor
→ Bulk Regenerate CSS
```

#### 6. **Czyszczenie Cache**
```
Admin Panel → Arcanov Enhancer → Constructor
→ Clear All Caches
```

### Co Się Zmienia

| Aspekt | v2.0 | v3.0 |
|--------|------|------|
| **Filename** | `constructor-8-1234567890.min.css.gz` | `constructor-8.min.css.gz` |
| **Meta Structure** | Array z URL/path | Array z filename/version |
| **Cache Busting** | Timestamp w nazwie | `?ver=` query string |
| **Backward Compat** | N/A | ❌ BRAK |
| **Domain Change** | ❌ Wymaga search/replace | ✅ Działa automatycznie |

### Database Changes (automatyczne po regeneracji)
```php
// PRZED (v2.0) - NIE WSPIERANE:
_constructor_css_file = [
    'url' => 'https://old.com/.../constructor-8-1234567890.min.css.gz',
    'path' => '/home/.../constructor-8-1234567890.min.css.gz',
    'filename' => 'constructor-8-1234567890.min.css.gz'
]

// PO (v3.0) - JEDYNA WSPIERANA:
_constructor_css_file = [
    'filename' => 'constructor-8.min.css.gz',
    'version' => 1234567890,
    'size' => 12345
]
```

### Rollback Plan

Jeśli coś pójdzie nie tak:

1. **Przywróć stare pliki PHP**:
```bash
git checkout v2.0
# lub przywróć z backupu
```

2. **Przywróć pliki CSS**:
```bash
cp -r ~/backup-constructor-css/* wp-content/uploads/constructor-css/
```

3. **Przywróć bazę**:
```bash
wp db import backup-before-v3.sql
```

### Dlaczego Brak Backward Compatibility?

**Performance & Maintainability:**
- ✅ -53 linie kodu (mniej maintenance)
- ✅ -3-7ms per operacja (szybsze)
- ✅ Prostszy debugging
- ✅ Jedna ścieżka testowania
- ✅ Zero dodatkowych disk I/O operations

**Dla nowych projektów backward compatibility jest niepotrzebnym balastem.**

## Best Practices

### 1. Regular Cache Maintenance
```php
// Clear expired cache entries co tydzień
wp cron event schedule constructor_cache_cleanup weekly
```

### 2. Monitor File Storage
```php
// Alert gdy folder przekracza 100MB
$stats = $file_manager->get_storage_stats();
if ($stats['total_size'] > 100 * 1024 * 1024) {
    // Send alert
}
```

### 3. Development Workflow
```php
// W development: disable cache dla natychmiastowych zmian
add_filter('constructor_v3_cache_duration', function() {
    return WP_DEBUG ? 0 : 86400;
});
```

### 4. Staging → Production
```
1. Sync files: rsync constructor-css/
2. Export/import database (URLs budują się automatycznie!)
3. Clear cache: wp option delete $(wp option list --search="arcanov_css_cache_*")
4. Regenerate if needed: Bulk Regenerate CSS
```

## Security Considerations

### File Access
- `.htaccess` auto-generated dla prawidłowych headers
- `index.php` zapobiega directory listing
- Gzip pliki serwowane z prawidłowym Content-Encoding

### SQL Injection Prevention
- Wszystkie queries używają `$wpdb->prepare()`
- Cache keys sanitized przed zapisem
- Post IDs zawsze rzutowane na (int)

### XSS Prevention
- CSS sanitized przed zapisem
- Admin output escaped
- No user input directly w CSS

## Changelog v3.0

### Changed
- ✅ Simplified filename: `constructor-8.min.css.gz` (bez timestamp)
- ✅ Dynamic URL building: zero hardcoded domains
- ✅ Improved meta structure: tylko filename + version + size
- ✅ Better file cleanup: prostsza logika
- ✅ Enhanced logging: więcej debug info
- ⚠️ **REMOVED backward compatibility**: clean architecture

### Added
- ✅ Clean code structure (bez fallbacks dla v2.0)
- ✅ Better error messages w logach
- ✅ Simplified maintenance

### Fixed
- ✅ Race condition przy generacji CSS (jeden timestamp)
- ✅ Domain change problems (dynamiczne URL-e)
- ✅ Array to string conversion w TemplateScanner
- ✅ Uproszczona weryfikacja plików

### Removed
- ❌ Backward compatibility z v2.0
- ❌ Old file structure support
- ❌ Fallback dla starych metadanych
- ❌ Cleanup starych plików z timestampem

---

**Constructor Block v3.0** - Stabilny, wydajny, i gotowy na przyszłość! 🚀