# Logger Module

Simple debug logging system for Arcanov WP Enhancer with module-specific control.

## 🚀 Quick Start

### Import and Usage

```php
use ArcanovWPEnhancer\Modules\Logger;

// Errors (always logged if WP_DEBUG enabled)
Logger::error("Failed to save CSS file", 'constructor');
Logger::error("", 'constructor');

// Debug info (logged only when module enabled in admin panel)
Logger::debug("Processing 5 constructor blocks", 'constructor');
Logger::debug("", 'constructor');
```

### Available Modules

- `constructor` - Constructor Block (ConstructorManager, FileManager, CSS generation)
- `admin` - Admin Panel (AdminDashboard, settings, AJAX handlers)

### Admin Configuration

Go to **Arcanov Enhancer → Debug** to select which modules to debug.

## 📖 How It Works

### Two Types of Logging

#### 1. Error Logging (Always Active)
- **Purpose**: Critical issues that need attention
- **When logged**: Always when `WP_DEBUG` and `WP_DEBUG_LOG` are enabled
- **Usage**: `Logger::error($message, $module)`

#### 2. Debug Logging (Selective)
- **Purpose**: Development insights and process tracking
- **When logged**: Only when module is selected in admin panel + `WP_DEBUG` enabled
- **Usage**: `Logger::debug($message, $module)`

### Logging Logic

```php
// Error logging (production-ready)
if (WP_DEBUG && WP_DEBUG_LOG) {
    error_log("Arcanov WP Enhancer [module] ERROR: message");
}

// Debug logging (development only)
if (WP_DEBUG && WP_DEBUG_LOG && module_enabled_in_admin) {
    error_log("Arcanov WP Enhancer [module]: message");
}
```

### Configuration Storage

Settings stored in WordPress option: `arcanov_logger_settings`

```php
[
    'enabled_modules' => ['constructor', 'admin']  // Selected debug modules
]
```

## 💡 Best Practices

### When to Use Error vs Debug

**Use `Logger::error()` for:**
- File operation failures
- Database errors  
- Permission issues
- Critical problems in production

**Use `Logger::debug()` for:**
- Process flow information
- Step-by-step operations
- Performance insights
- Development tracking

### Example Usage

```php
// In ConstructorManager.php
use ArcanovWPEnhancer\Modules\Logger;

public function process_post_for_css($post_id, $post) {
    Logger::debug("Starting CSS processing for post {$post_id}", 'constructor');
    
    if (!$this->content_detector->has_constructor_blocks($post)) {
        Logger::debug("No constructor blocks found in post {$post_id}", 'constructor');
        return false;
    }
    
    $css = $this->css_generator->generate_css($constructor_blocks);
    
    if (empty($css)) {
        Logger::error("Empty CSS generated for post {$post_id}", 'constructor');
        return false;
    }
    
    $file_info = $this->file_manager->save_css_file($post_id, $css, $version);
    
    if (!$file_info) {
        Logger::error("Failed to save CSS file for post {$post_id}", 'constructor');
        return false;
    }
    
    Logger::debug("Successfully saved CSS: {$file_info['filename']}", 'constructor');
    return true;
}
```

```php
// In AdminDashboard.php
use ArcanovWPEnhancer\Modules\Logger;

public function ajax_regenerate_css() {
    Logger::debug("AJAX CSS regeneration started", 'admin');
    
    try {
        // ... regeneration logic ...
        Logger::debug("Regenerated {$count} CSS files", 'admin');
        wp_send_json_success(['count' => $count]);
        
    } catch (Exception $e) {
        Logger::error("CSS regeneration failed: " . $e->getMessage(), 'admin');
        wp_send_json_error(['message' => $e->getMessage()]);
    }
}
```

### Module Organization

Modules are defined in main plugin file:

```php
// arcanov-wp-enhancer.php
Logger::init([
    'constructor' => 'Constructor Block',
    'admin' => 'Admin Panel'
]);
```

To add new modules:
1. Update the array in main plugin file
2. Use the module key in your code
3. Configure in admin panel

## 🔧 Technical Details

### File Structure

```
/includes/
  /modules/
    Logger.php              # Single-file logger module
  /admin/
    /sections/
      LoggerSection.php     # Admin interface for debug settings
```

### Dependencies

- WordPress `WP_DEBUG` and `WP_DEBUG_LOG` constants
- WordPress `get_option()` / `update_option()` for settings
- Standard PHP `error_log()` function

### Performance

- **Minimal overhead** when debugging disabled
- **Settings cached** in static variable during request
- **No file operations** - uses WordPress native logging
- **Conditional execution** - debug checks happen before string formatting

### Debug Output Format

```
// Error format
[timestamp] Arcanov WP Enhancer [constructor] ERROR: Failed to save CSS file

// Debug format  
[timestamp] Arcanov WP Enhancer [constructor]: Processing 5 constructor blocks
```

### WordPress Integration

- Respects `WP_DEBUG` and `WP_DEBUG_LOG` settings
- Uses WordPress options API for persistence
- Integrates with WordPress admin interface
- Follows WordPress coding standards

## 🛠️ Development Workflow

### 1. Development Phase
```php
// Enable debug modules in admin panel
// constructor: ✅ enabled
// admin: ✅ enabled

// Your code will log debug info
Logger::debug("Detailed process info", 'constructor');
```

### 2. Production Phase  
```php
// Disable debug modules in admin panel
// constructor: ❌ disabled  
// admin: ❌ disabled

// Only errors will be logged
Logger::error("Critical issues only", 'constructor');
```

### 3. Troubleshooting
- Check `WP_DEBUG` and `WP_DEBUG_LOG` in wp-config.php
- Verify module selection in admin panel
- Check log file location (usually wp-content/debug.log)
- Use admin panel status section for diagnostics