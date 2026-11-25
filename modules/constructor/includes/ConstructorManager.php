<?php

namespace ArcanovWPEnhancer\Modules\Constructor;
use ArcanovWPEnhancer\Core\Logger;

/**
 * Constructor Manager v3.0 - ONLY REMOVED CACHE MANAGER
 * 
 * MINIMAL CHANGE: Just removed $this->cache_manager and related logic
 * Everything else exactly the same
 */
class ConstructorManager {
    
    private $template_scanner;
    private $css_generator;
    private $file_manager;
    // REMOVED: private $cache_manager;
    private $content_detector;
    private $pattern_id_updater;
    
    private static $enqueued = false;

    /** blockId => classes of constructor blocks in templates and parts, see template_block_classes(). */
    private static $template_block_classes = null;
    
    public function __construct() {
        $this->template_scanner = new TemplateScanner();
        $this->css_generator = new CSSGenerator();
        $this->file_manager = new FileManager();
        // REMOVED: $this->cache_manager = new CacheManager();
        $this->content_detector = new ContentDetector();
        $this->pattern_id_updater = new PatternIdUpdater();
        
        $this->init_hooks();
    }
    
    /**
     * Initialize WordPress hooks
     */
    private function init_hooks() {
        // Frontend CSS enqueue
        add_action('wp_enqueue_scripts', [$this, 'enqueue_css'], 15);
        
        // Post save handlers
        add_action('save_post', [$this, 'handle_post_save'], 20, 2);
        add_action('rest_after_insert_wp_template', [$this, 'handle_template_save'], 10, 3);
        add_action('rest_after_insert_wp_template_part', [$this, 'handle_template_save'], 10, 3);

        // Hook for synced patterns
        add_action('rest_after_insert_wp_block', [$this, 'handle_synced_pattern_save'], 10, 3);
        
        // Template materialization (early hook)
        add_action('template_redirect', [$this, 'auto_materialize_templates'], 1);
        
        // Cleanup
        add_action('before_delete_post', [$this, 'cleanup_post_files']);
        
        // Block render filters
        add_filter('render_block', [$this, 'handle_synced_pattern_render'], 10, 2);
        add_filter('render_block', [$this, 'add_shared_classes_to_block'], 20, 2);
    }
    
    /**
     * Main CSS enqueue - NO CACHE VERSION
     */
    public function enqueue_css() {
        Logger::debug("=== ENQUEUE START - WordPress was working during " . round(microtime(true) - $_SERVER['REQUEST_TIME_FLOAT'], 3) * 1000 . "ms", 'constructor');

        // Prevent duplicate CSS enqueues from multiple WordPress hooks
        if (self::$enqueued) {
            Logger::debug("Constructor v3.0: Skipped duplicate enqueue call", 'constructor');
            return;
        }

        Logger::debug("Constructor v3.0: Starting CSS enqueue", 'constructor');
        
        // Mark as enqueued immediately to prevent race conditions
        self::$enqueued = true;
        
        // REMOVED CACHE - direct scan for CSS sources
        $css_sources = $this->get_page_css_sources();
        
        if (!empty($css_sources)) {
            // Enqueue CSS
            $this->enqueue_css_sources($css_sources);
            
            Logger::debug("Constructor v3.0: Found " . count($css_sources) . " sources", 'constructor');
        }
    }
    
    /**
     * Get all CSS sources for current page
     */
    private function get_page_css_sources() {
        $sources = [];
        
        // 1. Current post/page
        $current_post_id = $this->get_current_page_id();
        if ($current_post_id) {
            $post = get_post($current_post_id);
            if ($post && $this->content_detector->has_constructor_blocks($post)) {
                $css_file = $this->get_css_file($current_post_id);
                
                // Check if CSS exists (meta-based)
                $css_meta = get_post_meta($current_post_id, '_constructor_css_file', true);
                if ($css_file && $css_meta && isset($css_meta['filename'])) {
                    // CSS exists - add to sources
                    $sources[] = [
                        'type' => 'post',
                        'id' => $current_post_id,
                        'file' => $css_file
                    ];
                } else {
                    // CSS missing - generate it now
                    Logger::debug("Constructor v3.0: CSS missing for post {$current_post_id}, generating...", 'constructor');
                    
                    $generated = $this->process_post_for_css($current_post_id, $post);
                    if ($generated) {
                        $css_file = $this->get_css_file($current_post_id);
                        if ($css_file) {
                            $sources[] = [
                                'type' => 'post',
                                'id' => $current_post_id,
                                'file' => $css_file
                            ];
                            
                            Logger::debug("Constructor v3.0: Generated CSS for post {$current_post_id}: {$css_file}", 'constructor');
                        }
                    }
                }
            }
        }
        
        // 2. Templates + Template Parts
        if (function_exists('wp_is_block_theme') && wp_is_block_theme()) {
            $template_sources = $this->get_current_page_template_sources();
            $sources = array_merge($sources, $template_sources);
        }
        
        // 3. Synced patterns
        $synced_sources = $this->content_detector->get_synced_pattern_sources();
        $sources = array_merge($sources, $synced_sources);
        
        return $sources;
    }

    /**
     * Enqueue CSS sources (enhanced for fresh files)
     */
    private function enqueue_css_sources($sources) {
        foreach ($sources as $source) {
            // Get file info from meta
            $css_meta = get_post_meta($source['id'], '_constructor_css_file', true);
            
            // If no meta, skip (don't generate here!)
            if (!$css_meta || !isset($css_meta['filename'])) {
                Logger::debug("Constructor v3.0: No CSS meta for {$source['type']} {$source['id']}", 'constructor');
                continue;
            }
            
            $handle = "constructor-{$source['type']}-{$source['id']}";
            $file_url = $this->file_manager->get_base_url() . $css_meta['filename'];
            
            wp_enqueue_style(
                $handle,
                $file_url,
                [],
                $css_meta['version']
            );
            
            Logger::debug("Constructor v3.0: Enqueued {$handle} - {$file_url}?ver={$css_meta['version']}", 'constructor');
        }
    }
    
    /**
     * Handle post save
     */
    private static $processing_posts = [];
    public function handle_post_save($post_id, $post) {
        // Skip autosave and revisions
        if (wp_is_post_autosave($post_id) || wp_is_post_revision($post_id)) {
            return;
        }

        // Skip auto-drafts (WordPress creates and deletes them automatically)
        if ($post->post_status === 'auto-draft') {
            return;
        }

        // GUARD: Prevent re-entry
        if (isset(self::$processing_posts[$post_id])) {
            Logger::debug("Constructor: Prevented re-entry for post {$post_id}", 'constructor');
            return;
        }
        
        self::$processing_posts[$post_id] = true;
        
        try {
            // Skip templates - handled by separate hook
            if (in_array($post->post_type, ['wp_template', 'wp_template_part'])) {
                return;
            }

            if ($post->post_type === 'wp_block') {
                return;
            }
            
            $this->process_post_for_css($post_id, $post);
            
        } finally {
            // Always cleanup, even if exception
            unset(self::$processing_posts[$post_id]);
        }
    }
    
    /**
     * Handle template save from REST API
     */
    public function handle_template_save($post, $request, $creating) {
        Logger::debug("Constructor v3.0: Processing template save: {$post->ID}", 'constructor');
        
        if (in_array($post->post_type, ['wp_template', 'wp_template_part'])) {
            $this->process_post_for_css($post->ID, $post);
        }
    }

    /**
     * Handle synced pattern save from REST API
     */
    public function handle_synced_pattern_save($post, $request, $creating) {
        if ($post->post_type === 'wp_block') {
            Logger::debug("Constructor v3.0: Processing synced pattern save: {$post->ID}", 'constructor');
            $this->process_post_for_css($post->ID, $post);
        }
    }
    
    /**
     * Process post for CSS generation
     */
    public function process_post_for_css($post_id, $post) {
        if (in_array($post->post_type, ['wp_template', 'wp_template_part'])) {
            $this->cleanup_duplicate_template_css($post_id, $post->post_name, $post->post_type);
        }

        // Check if post has constructor blocks
        if (!$this->content_detector->has_constructor_blocks($post)) {
            // No constructor blocks - cleanup old CSS
            $this->file_manager->delete_css_file($post_id);
            delete_post_meta($post_id, '_constructor_css_file');
            return false;
        }
        
        // Find constructor blocks
        $blocks = parse_blocks($post->post_content);
        $constructor_blocks = $this->content_detector->find_constructor_blocks($blocks);
        
        if (empty($constructor_blocks)) {
            $this->file_manager->delete_css_file($post_id);
            delete_post_meta($post_id, '_constructor_css_file');
            return false;
        }
        
        // Generate CSS (v4.0 returns array with css and block_classes)
        $result = $this->css_generator->generate_css($constructor_blocks, $post_id);
        $css = $result['css'] ?? $result; // Backwards compatibility if string returned
        $block_classes = $result['block_classes'] ?? [];

        if (empty($css)) {
            Logger::debug("Constructor v4.0: Empty CSS generated for post {$post_id}", 'constructor');
            return false;
        }

        // One timestamp for entire process
        $version = time();

        // Save CSS file
        $file_info = $this->file_manager->save_css_file($post_id, $css, $version);
        
        if (!$file_info) {
            Logger::debug("Constructor v3.0: Failed to save CSS file for post {$post_id}", 'constructor');
            return false;
        }
        
        // Save filename, version and size (NOT just version!)
        update_post_meta($post_id, '_constructor_css_file', [
            'filename' => $file_info['filename'],
            'version' => $file_info['version'],
            'size' => $file_info['size']
        ]);

        // Save block classes map (for future HTML class optimization)
        if (!empty($block_classes)) {
            update_post_meta($post_id, '_constructor_block_classes', $block_classes);
        }

        Logger::debug("Constructor v4.0: Generated CSS for post {$post_id}: {$file_info['filename']} (v{$file_info['version']})", 'constructor');

        return true;
    }

    /**
     * Cleanup duplicate CSS files for same template slug
     * Dodaj tę nową funkcję do ConstructorManager
     */
    private function cleanup_duplicate_template_css($current_post_id, $template_slug, $post_type) {
        global $wpdb;

        // Only cleanup duplicates for templates, NOT for regular posts/pages
        // Regular posts/pages can have same slug without being duplicates
        if (!in_array($post_type, ['wp_template', 'wp_template_part'])) {
            return;
        }

        // Znajdź wszystkie posty o tym samym slug i post_type
        $duplicate_posts = $wpdb->get_results($wpdb->prepare("
            SELECT p.ID, pm.meta_value as css_file_data
            FROM {$wpdb->posts} p
            LEFT JOIN {$wpdb->postmeta} pm ON p.ID = pm.post_id AND pm.meta_key = '_constructor_css_file'
            WHERE p.post_type = %s 
            AND p.post_name = %s 
            AND p.post_status = 'publish'
            AND p.ID != %d
            ORDER BY p.post_date DESC
        ", $post_type, $template_slug, $current_post_id));
        
        if (empty($duplicate_posts)) {
            return; // Brak duplikatów
        }
        
        $cleanup_count = 0;
        
        foreach ($duplicate_posts as $duplicate) {
            // Usuń CSS file jeśli istnieje
            if ($duplicate->css_file_data) {
                $this->file_manager->delete_css_file($duplicate->ID);
                $cleanup_count++;
            }
            
            // Usuń meta
            delete_post_meta($duplicate->ID, '_constructor_css_file');
            
            Logger::debug("Constructor: Cleaned up duplicate CSS for template slug '{$template_slug}' (ID: {$duplicate->ID})", 'constructor');
        }
        
        if ($cleanup_count > 0) {
            Logger::debug("Constructor: Cleaned up {$cleanup_count} duplicate CSS files for template slug '{$template_slug}'", 'constructor');
        }
    }
    
    /**
     * Auto-materialize theme templates with constructor blocks
     */
    public function auto_materialize_templates() {
        if (!function_exists('wp_is_block_theme') || !wp_is_block_theme()) {
            return;
        }
        
        // Only run once per request
        static $materialized = false;
        if ($materialized) {
            return;
        }
        
        $this->template_scanner->auto_materialize_theme_templates();
        $materialized = true;
    }
    
    /**
     * Handle synced pattern rendering
     */
    public function handle_synced_pattern_render($block_content, $block) {
        // Check if this is a synced pattern reference
        if (isset($block['attrs']['ref']) && is_numeric($block['attrs']['ref'])) {
            $pattern_id = intval($block['attrs']['ref']);
            $pattern_post = get_post($pattern_id);
            
            if ($pattern_post && $pattern_post->post_type === 'wp_block') {
                $this->process_synced_pattern($pattern_post);
            }
        }
        
        return $block_content;
    }
    
    /**
     * Process synced pattern for CSS
     */
    private function process_synced_pattern($pattern_post) {
        if (!$this->content_detector->has_constructor_blocks($pattern_post)) {
            return;
        }
        
        // Check if CSS already exists (meta-based)
        $css_file = $this->get_css_file($pattern_post->ID);
        $css_meta = get_post_meta($pattern_post->ID, '_constructor_css_file', true);
        if ($css_file && $css_meta && isset($css_meta['filename'])) {
            return; // CSS exists
        }
        
        // Generate CSS for pattern
        $this->process_post_for_css($pattern_post->ID, $pattern_post);
    }
    
    /**
     * Get CSS file for post - simple approach, no fallbacks
     */
    private function get_css_file($post_id) {
        $css_file = get_post_meta($post_id, '_constructor_css_file', true);
        
        // Simple validation - if file info exists, return filename
        if ($css_file) {
            if (is_array($css_file) && isset($css_file['filename'])) {
                return $css_file['filename'];
            } elseif (is_string($css_file)) {
                return $css_file;
            }
        }
        
        return null;
    }
    
    /**
     * Repair missing meta when file exists (simplified)
     */
    private function repair_missing_meta($post_id) {
        // log that repair is needed
        Logger::debug("Constructor v3.0: Meta repair needed for post {$post_id} - regenerating CSS", 'constructor');
        
        // Trigger regeneration instead of trying to repair
        $post = get_post($post_id);
        if ($post) {
            $this->process_post_for_css($post_id, $post);
        }
    }
    
    /**
     * Cleanup when post is deleted
     */
    public function cleanup_post_files($post_id) {
        // Skip revisions - WordPress handles their cleanup automatically
        // Deleting meta from revisions can affect parent post meta
        $post = get_post($post_id);
        if ($post && $post->post_type === 'revision') {
            Logger::debug("Constructor: Skipping cleanup for revision {$post_id}", 'constructor');
            return;
        }

        $this->file_manager->delete_css_file($post_id);
        delete_post_meta($post_id, '_constructor_css_file');
    }
    
    /**
     * Get current page ID
     */
    private function get_current_page_id() {
        global $post;
        
        if (is_singular() && $post && !empty($post->ID)) {
            return $post->ID;
        }
        
        return get_queried_object_id();
    }
    
    /**
     * Get cache key for current page - REMOVED IMPLEMENTATION
     */
    private function get_page_cache_key() {
        // REMOVED: cache key logic
        return '';
    }
    
    /**
     * Get cache manager (for admin interface) - MOCK VERSION
     */
    public function get_cache_manager() {
        return new class {
            public function get_cache_stats() {
                return [
                    'total_entries' => 0,
                    'total_size' => 0,
                    'expired_entries' => 0, // NO MORE EXPIRED ENTRIES!
                    'cache_types' => [],
                    'total_size_formatted' => '0 B',
                    'average_size' => 0,
                    'average_size_formatted' => '0 B'
                ];
            }
        };
    }
    
    /**
     * Get file manager (for admin interface)
     */
    public function get_file_manager() {
        return $this->file_manager;
    }

    /**
     * Get CSS sources for current page only - COMPLETE VERSION
     * Handles: templates, template parts (but NOT synced patterns - they're handled separately)
     */
    private function get_current_page_template_sources() {
        $sources = [];
        
        Logger::debug("Constructor: Starting complete lazy template loading", 'constructor');
        
        // 1. Find active template for current page
        $template_hierarchy = $this->template_scanner->get_template_hierarchy();
        Logger::debug("Constructor: Template hierarchy: " . implode(', ', $template_hierarchy), 'constructor');
        
        // Process only templates that might be used on this page
        foreach ($template_hierarchy as $template_slug) {
            Logger::debug("Constructor: Checking template: {$template_slug}", 'constructor');
            
            $template = $this->find_template_by_slug($template_slug);
            if ($template) {
                Logger::debug("Constructor: Found template: {$template_slug}", 'constructor');
                
                $template_source = $this->template_scanner->process_template($template, 'wp_template');
                if ($template_source) {
                    Logger::debug("Constructor: Template {$template_slug} has constructor blocks - USING IT!", 'constructor');
                    $sources[] = $template_source;
                    break; // Found template for this page - stop looking
                } else {
                    Logger::debug("Constructor: Template {$template_slug} has no constructor blocks - skipping", 'constructor');
                }
            } else {
                Logger::debug("Constructor: Template {$template_slug} not found", 'constructor');
            }
        }
        
        // 2. ALL Template parts
        Logger::debug("Constructor: Loading all template parts", 'constructor');
        $template_part_sources = $this->template_scanner->get_template_part_sources();
        $sources = array_merge($sources, $template_part_sources);
        
        Logger::debug("Constructor: Complete lazy loading found " . count($sources) . " template sources", 'constructor');
        
        return $sources;
    }

    private function find_template_by_slug($slug) {
        $all_templates = get_block_templates(['slug__in' => [$slug]], 'wp_template');
        return !empty($all_templates) ? $all_templates[0] : null;
    }

    /**
     * Add shared classes to constructor blocks
     * Called via render_block filter
     */
    public function add_shared_classes_to_block($block_content, $block) {
        // Only process constructor blocks
        if ($block['blockName'] !== 'arcanov/constructor') {
            return $block_content;
        }

        // Get blockId from attributes
        $block_id = $block['attrs']['blockId'] ?? null;
        if (!$block_id) {
            return $block_content;
        }

        // Try to get post ID from multiple sources
        $post_id = get_the_ID();

        // If no post ID (e.g., in FSE template), try to extract from blockId
        // Format: cnstr-{postId}-{index}
        if (!$post_id && preg_match('/^cnstr-(\d+)-/', $block_id, $matches)) {
            $post_id = (int) $matches[1];
        }

        if (!$post_id && !isset($this->template_block_classes()[$block_id])) {
            return $block_content;
        }

        // Get block classes mapping from post meta
        $block_classes_map = get_post_meta($post_id, '_constructor_block_classes', true);
        if (empty($block_classes_map) || !isset($block_classes_map[$block_id])) {
            // A block of a template or template part: get_the_ID() is the post
            // being shown, not the template, and the template's blockIds carry
            // no post ID - its shared classes never reached the HTML (25.11.2026).
            $block_classes_map = $this->template_block_classes();
            if (!isset($block_classes_map[$block_id])) {
                return $block_content;
            }
        }

        $classes_data = $block_classes_map[$block_id];
        $shared_classes = $classes_data['shared'] ?? [];

        if (empty($shared_classes)) {
            return $block_content;
        }

        // Add shared classes to the HTML
        // Find the first occurrence of class=" and add our classes
        $additional_classes = ' ' . implode(' ', $shared_classes);

        // Pattern to match class attribute
        if (preg_match('/class="([^"]*)"/', $block_content, $matches)) {
            $existing_classes = $matches[1];
            $new_classes = $existing_classes . $additional_classes;
            $block_content = preg_replace(
                '/class="' . preg_quote($existing_classes, '/') . '"/',
                'class="' . $new_classes . '"',
                $block_content,
                1
            );
        }

        return $block_content;
    }

    /**
     * Block classes of all templates and template parts stored in the database,
     * blockId => ['unique' => ..., 'shared' => [...]]. Read once per request.
     *
     * Block themes render the template before wp_enqueue_scripts, so the list
     * of this page's template sources (get_current_page_template_sources) is
     * not known yet when render_block runs. Template blockIds are unique per
     * template slug (cnstr-main-<slug>-N); for older copies of the same slug the
     * most recently modified one wins.
     */
    private function template_block_classes() {
        if (self::$template_block_classes !== null) {
            return self::$template_block_classes;
        }
        self::$template_block_classes = [];
        $ids = get_posts([
            'post_type'      => ['wp_template', 'wp_template_part'],
            'post_status'    => 'any',
            'posts_per_page' => -1,
            'fields'         => 'ids',
            'meta_key'       => '_constructor_block_classes',
            'orderby'        => 'modified',
            'order'          => 'ASC',
            'no_found_rows'  => true,
        ]);
        foreach ($ids as $id) {
            $map = get_post_meta($id, '_constructor_block_classes', true);
            if (is_array($map)) {
                self::$template_block_classes = array_merge(self::$template_block_classes, $map);
            }
        }
        return self::$template_block_classes;
    }
}
