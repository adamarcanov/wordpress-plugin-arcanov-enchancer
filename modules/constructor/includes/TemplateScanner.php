<?php

namespace ArcanovWPEnhancer\Modules\Constructor;
use ArcanovWPEnhancer\Core\Logger;

/**
 * Template Scanner v3.2 - WordPress Native Template Hierarchy
 *
 * Uses WordPress native get_*_template_hierarchy() functions which automatically:
 * - Include WooCommerce template hierarchy (single-product, archive-product, etc.)
 * - Include all custom post types and taxonomies
 * - Include all plugin filters and modifications
 * - Return complete hierarchy just as WordPress uses internally
 *
 * Handles: Templates, Template Parts, and Synced Patterns
 */
class TemplateScanner {
    
    private $content_detector;
    private static $materialized_cache = [];
    
    public function __construct() {
        $this->content_detector = new ContentDetector();
    }
    
    /**
     * Get all template sources for current page
     */
    public function get_all_template_sources() {
        $sources = [];
        
        if (!function_exists('get_block_templates')) {
            return $sources;
        }
        
        // 1. Find active template for current page
        $template_hierarchy = $this->get_template_hierarchy();
        $active_template = $this->find_active_template($template_hierarchy);
        
        if ($active_template) {
            $sources[] = $active_template;
        }
        
        // 2. Find template parts (independent of template hierarchy)
        $template_part_sources = $this->get_template_part_sources();
        $sources = array_merge($sources, $template_part_sources);
        
        return $sources;
    }
    
    /**
     * Find active template for current page
     *
     * Uses template hierarchy from get_template_hierarchy() which includes
     * all WordPress and plugin filters (WooCommerce, etc.)
     */
    private function find_active_template($template_hierarchy) {
        $all_templates = get_block_templates([], 'wp_template');

        // Check templates in hierarchy order (most specific first)
        foreach ($template_hierarchy as $template_slug) {
            foreach ($all_templates as $template) {
                if ($template->slug !== $template_slug) {
                    continue;
                }

                // Found matching template - check if it has CSS
                $template_source = $this->process_template($template, 'wp_template');
                if ($template_source) {
                    Logger::debug("Constructor v3.2: Found active template: {$template_slug}", 'constructor');
                    return $template_source;
                }

                break; // Found template but no CSS, continue to next in hierarchy
            }
        }

        return null;
    }
    
    /**
     * Get template part sources
     */
    public function get_template_part_sources() {
        $sources = [];
        $all_template_parts = get_block_templates([], 'wp_template_part');
        
        foreach ($all_template_parts as $template_part) {
            $template_part_source = $this->process_template($template_part, 'wp_template_part');
            if ($template_part_source) {
                $sources[] = $template_part_source;
            }
        }
        
        return $sources;
    }
    
    /**
     * Process individual template (template or template part)
     */
    public function process_template($template, $post_type) {
        // Check if template exists in database
        if (property_exists($template, 'wp_id') && $template->wp_id) {
            // Database template
            return $this->process_database_template($template->wp_id, $template->slug);
        } else {
            // Theme-based template - check if needs materialization
            return $this->process_theme_template($template, $post_type);
        }
    }
    
    /**
     * Process database template - SIMPLIFIED
     */
    private function process_database_template($template_id, $template_slug) {
        $post = get_post($template_id);
        if (!$post || !$this->content_detector->has_constructor_blocks($post)) {
            return null;
        }
        
        // Check if CSS file exists via meta
        $file_info = get_post_meta($template_id, '_constructor_css_file', true);
        if (!$file_info || !isset($file_info['filename'])) {
            // CSS missing - REGENERATE IT NOW
            Logger::debug("Constructor v3.1: CSS missing for template {$template_slug} (ID: {$template_id}), generating...", 'constructor');
            
            // Generate CSS for this template
            $generated = $this->generate_template_css($template_id);
            
            if ($generated) {
                // Get newly generated CSS file info
                $file_info = get_post_meta($template_id, '_constructor_css_file', true);
                
                if ($file_info && isset($file_info['filename'])) {
                    Logger::debug("Constructor v3.1: Generated CSS for template {$template_slug}: {$file_info['filename']}", 'constructor');
                    
                    return [
                        'type' => 'template',
                        'id' => $template_id,
                        'file_info' => $file_info
                    ];
                }
            }
            
            // Generation failed
            Logger::debug("Constructor v3.1: Failed to generate CSS for template {$template_slug} (ID: {$template_id})", 'constructor');
            return null;
        }
        
        // CSS exists
        return [
            'type' => 'template',
            'id' => $template_id,
            'file_info' => $file_info
        ];
    }
    
    /**
     * Process theme-based template - Z DETEKCJĄ ZMIAN
     * Zastąp funkcję process_theme_template() w TemplateScanner.php
     */
    private function process_theme_template($template, $post_type) {
        // Check if template has constructor blocks
        if (!$template->content || !has_blocks($template->content)) {
            return null;
        }
        
        $blocks = parse_blocks($template->content);
        if (!$this->content_detector->has_constructor_blocks_in_array($blocks)) {
            return null;
        }
        
        // Calculate current content hash
        $current_hash = md5($template->content);
        
        // Template has constructor blocks - check for existing materialized version
        $materialized_id = $this->find_materialized_template($template->slug, $post_type);
        
        if ($materialized_id) {
            // Check if theme content changed by comparing hashes
            $stored_hash = get_post_meta($materialized_id, '_theme_content_hash', true);
            
            if ($stored_hash !== $current_hash) {
                // CONTENT CHANGED! Regenerate CSS
                Logger::debug("Constructor: Theme template {$template->slug} content changed, regenerating CSS", 'constructor');
                
                // Update stored hash
                update_post_meta($materialized_id, '_theme_content_hash', $current_hash);
                
                // Update post content in database
                wp_update_post([
                    'ID' => $materialized_id,
                    'post_content' => wp_slash($template->content)
                ]);
                
                // Force regenerate CSS
                $this->generate_template_css($materialized_id);
                
                // Get updated CSS file info
                $file_info = get_post_meta($materialized_id, '_constructor_css_file', true);
                
                if ($file_info && isset($file_info['filename'])) {
                    Logger::debug("Constructor: Regenerated CSS for changed theme template {$template->slug}: {$file_info['filename']}", 'constructor');
                    
                    return [
                        'type' => 'template',
                        'id' => $materialized_id,
                        'file_info' => $file_info
                    ];
                }
            } else {
                // Content unchanged - check if CSS exists
                $file_info = get_post_meta($materialized_id, '_constructor_css_file', true);
                if ($file_info && isset($file_info['filename'])) {
                    return [
                        'type' => 'template',
                        'id' => $materialized_id,
                        'file_info' => $file_info
                    ];
                }
            }
        }
        
        // Materialize template if needed (first time or missing)
        if (!$materialized_id) {
            $materialized_id = $this->materialize_theme_template($template, $post_type);
            
            if ($materialized_id) {
                // Generate CSS for newly materialized template
                $css_generated = $this->generate_template_css($materialized_id);
                if ($css_generated) {
                    $file_info = get_post_meta($materialized_id, '_constructor_css_file', true);
                    if ($file_info && isset($file_info['filename'])) {
                        Logger::debug("Constructor: Generated CSS for new theme template {$template->slug}: {$file_info['filename']}", 'constructor');
                        
                        return [
                            'type' => 'template',
                            'id' => $materialized_id,
                            'file_info' => $file_info
                        ];
                    }
                }
            }
        }
        
        return null;
    }

    /**
     * Bulk check for theme template changes
     * Dodaj nową funkcję do TemplateScanner.php
     */
    public function check_theme_templates_for_changes() {
        if (!function_exists('get_block_templates')) {
            return false;
        }
        
        $changes_detected = 0;
        
        // Check templates
        $theme_templates = get_block_templates([], 'wp_template');
        foreach ($theme_templates as $template) {
            if ($this->content_detector->content_has_constructor_blocks($template->content)) {
                $materialized_id = $this->find_materialized_template($template->slug, 'wp_template');
                
                if ($materialized_id) {
                    $stored_hash = get_post_meta($materialized_id, '_theme_content_hash', true);
                    $current_hash = md5($template->content);
                    
                    if ($stored_hash !== $current_hash) {
                        Logger::debug("Constructor: Detected change in theme template: {$template->slug}", 'constructor');
                        $changes_detected++;
                        
                        // Update and regenerate
                        update_post_meta($materialized_id, '_theme_content_hash', $current_hash);
                        wp_update_post([
                            'ID' => $materialized_id,
                            'post_content' => wp_slash($template->content)
                        ]);
                        $this->generate_template_css($materialized_id);
                    }
                }
            }
        }
        
        // Check template parts
        $theme_template_parts = get_block_templates([], 'wp_template_part');
        foreach ($theme_template_parts as $template_part) {
            if ($this->content_detector->content_has_constructor_blocks($template_part->content)) {
                $materialized_id = $this->find_materialized_template($template_part->slug, 'wp_template_part');
                
                if ($materialized_id) {
                    $stored_hash = get_post_meta($materialized_id, '_theme_content_hash', true);
                    $current_hash = md5($template_part->content);
                    
                    if ($stored_hash !== $current_hash) {
                        Logger::debug("Constructor: Detected change in theme template part: {$template_part->slug}", 'constructor');
                        $changes_detected++;
                        
                        // Update and regenerate
                        update_post_meta($materialized_id, '_theme_content_hash', $current_hash);
                        wp_update_post([
                            'ID' => $materialized_id,
                            'post_content' => wp_slash($template_part->content)
                        ]);
                        $this->generate_template_css($materialized_id);
                    }
                }
            }
        }
        
        if ($changes_detected > 0) {
            Logger::debug("Constructor: Detected and processed {$changes_detected} theme template changes", 'constructor');
        }
        
        return $changes_detected;
    }

    /**
     * AJAX endpoint dla manual check
     * Dodaj do AdminDashboard.php
     */
    public function ajax_check_theme_changes() {
        check_ajax_referer('arcanov_admin_nonce', 'nonce');
        
        if (!current_user_can('manage_options')) {
            wp_die(__('Insufficient permissions.', 'arcanov-wp-enhancer'));
        }
        
        try {
            $template_scanner = new \ArcanovWPEnhancer\Modules\Constructor\TemplateScanner();
            $changes_count = $template_scanner->check_theme_templates_for_changes();
            
            wp_send_json_success([
                'message' => sprintf(__('%d theme template changes detected and processed', 'arcanov-wp-enhancer'), $changes_count),
                'changes_count' => $changes_count
            ]);
            
        } catch (Exception $e) {
            wp_send_json_error(['message' => $e->getMessage()]);
        }
    }
    
    /**
     * Find materialized template in database
     */
    private function find_materialized_template($template_slug, $post_type) {
        // Check cache first
        $cache_key = "{$post_type}_{$template_slug}";
        if (isset(self::$materialized_cache[$cache_key])) {

            // CLEANUP: check if cached ID is still valid
            $cached_id = self::$materialized_cache[$cache_key];
            $post = get_post($cached_id);
            if (!$post) {
                unset(self::$materialized_cache[$cache_key]);
                Logger::debug("Constructor: Cleared invalid cache for {$template_slug}", 'constructor');
            } else {
                return $cached_id; // Cache valid
            }
        }

        Logger::debug("Constructor v3.1: Searching for materialized template: {$template_slug}", 'constructor');
        
        // Search in database
        $args = [
            'post_type' => $post_type,
            'post_status' => 'publish',
            'name' => $template_slug,
            'posts_per_page' => 1,
            'fields' => 'ids'
        ];
        
        $posts = get_posts($args);
        
        if (!empty($posts)) {
            $template_id = $posts[0];
            // Cache the result
            self::$materialized_cache[$cache_key] = $template_id;
            return $template_id;
        }
        
        return false;
    }

    /**
     * Materialize theme template to database - WITH DATABASE LOCK
     */
    public function materialize_theme_template($template, $post_type) {
        global $wpdb;
        
        // LOCK: Prevent concurrent materialization of same template
        $lock_name = "constructor_mat_{$post_type}_{$template->slug}";
        $lock_acquired = $wpdb->get_var($wpdb->prepare("SELECT GET_LOCK(%s, 2)", $lock_name)); // 2 sec timeout
        
        if (!$lock_acquired) {
            Logger::debug("Constructor: Failed to acquire lock for template {$template->slug} - timeout after 2s", 'constructor');
            return false;
        }
        
        try {
            // DOUBLE-CHECK after acquiring lock - maybe someone else already created it
            $existing_id = $this->find_materialized_template($template->slug, $post_type);
            if ($existing_id) {
                Logger::debug("Constructor: Found existing template after lock: {$template->slug} (ID: {$existing_id}) - using it", 'constructor');
                return $existing_id;
            }
            
            // Safe to create - we have the lock
            $post_data = [
                'post_name' => $template->slug,
                'post_title' => $template->title ?? $template->slug,
                // wp_insert_post / wp_update_post unslash their input: without wp_slash()
                // the backslashes of block attributes (\u0022 in JSON-in-JSON values
                // of the constructor) were lost and the copy broke (25.11.2026).
                'post_content' => wp_slash($template->content),
                'post_type' => $post_type,
                'post_status' => 'publish',
                'comment_status' => 'closed',
                'ping_status' => 'closed',
                'menu_order' => 1,
                'meta_input' => [
                    'origin' => $template->source ?? 'theme',
                    'is_custom' => true,
                    '_constructor_source' => 'theme_materialized',
                    '_theme_content_hash' => md5($template->content)
                ]
            ];
            
            $post_id = wp_insert_post($post_data, true);
            
            if (is_wp_error($post_id)) {
                Logger::debug("Constructor v3.1: Failed to materialize template {$template->slug}: " . $post_id->get_error_message(), 'constructor');
                return false;
            }
            
            // Cache the result
            $cache_key = "{$post_type}_{$template->slug}";
            self::$materialized_cache[$cache_key] = $post_id;
            
            Logger::debug("Constructor v3.1: Successfully materialized template: {$template->slug} (ID: {$post_id}) with 2s lock protection", 'constructor');
            
            return $post_id;
            
        } finally {
            // ALWAYS release lock - even if exception occurs
            $wpdb->query($wpdb->prepare("SELECT RELEASE_LOCK(%s)", $lock_name));
            Logger::debug("Constructor: Released lock for template {$template->slug}", 'constructor');
        }
    }
    
    /**
     * Auto-materialize theme templates with constructor blocks
     */
    public function auto_materialize_theme_templates() {
        // Use transient to avoid running multiple times
        $cache_key = 'constructor_materialization_' . md5(get_template() . get_stylesheet());
        
        if (get_transient($cache_key)) {
            return; // Already ran recently
        }
        
        // Materialize templates that need it
        $this->get_all_template_sources(); // This will auto-materialize as needed
        
        // Set transient for 5 minutes
        set_transient($cache_key, true, 5 * MINUTE_IN_SECONDS);
    }
    
    /**
     * Generate CSS for template
     */
    private function generate_template_css($template_id) {
        $post = get_post($template_id);
        if (!$post) {
            return false;
        }
        
        // The ConstructorManager booted by the module (Module::manager()).
        $constructor_manager = Module::manager();
        
        if ($constructor_manager) {
            return $constructor_manager->process_post_for_css($template_id, $post);
        }
        
        return false;
    }
    
    /**
     * Get template hierarchy for current page
     *
     * Uses WordPress native get_template_hierarchy() function for Block Themes.
     * This automatically includes ALL plugin filters (WooCommerce, etc.)
     * and returns the complete template hierarchy WordPress would use.
     *
     * @link https://developer.wordpress.org/reference/functions/get_template_hierarchy/
     */
    public function get_template_hierarchy() {
        global $post;

        // Build full template slug based on current page context
        // We construct complete slugs like 'single-product', 'archive-product', etc.
        $slug = '';

        switch (true) {
            case is_embed():
                $slug = 'embed-' . get_post_type();
                break;

            case is_404():
                $slug = '404';
                break;

            case is_search():
                $slug = 'search';
                break;

            case is_front_page():
                $slug = 'front-page';
                break;

            case is_home():
                $slug = 'home';
                break;

            case is_privacy_policy():
                $slug = 'privacy-policy';
                break;

            case is_post_type_archive():
                $post_type = get_query_var('post_type');
                if (is_array($post_type)) {
                    $post_type = reset($post_type);
                }
                $slug = $post_type ? 'archive-' . $post_type : 'archive';
                break;

            case is_tax():
                $term = get_queried_object();
                $slug = $term ? 'taxonomy-' . $term->taxonomy : 'taxonomy';
                break;

            case is_attachment():
                $slug = 'attachment-' . get_post_type();
                break;

            case is_single():
                // Build full slug as 'single-{post_type}' to get proper hierarchy
                // This ensures WooCommerce gets 'single-product' not just 'product'
                $slug = 'single-' . get_post_type();
                break;

            case is_page():
                $slug = 'page';
                break;

            case is_singular():
                $slug = 'singular-' . get_post_type();
                break;

            case is_category():
                $slug = 'category';
                break;

            case is_tag():
                $slug = 'tag';
                break;

            case is_author():
                $slug = 'author';
                break;

            case is_date():
                $slug = 'date';
                break;

            case is_archive():
                $slug = 'archive';
                break;

            default:
                $slug = 'index';
                break;
        }

        // Use WordPress native function - includes plugin filters automatically
        // We pass empty template_prefix since we built the full slug above (e.g., 'single-product')
        $templates = get_template_hierarchy($slug, false, '');

        // Debug logging
        Logger::debug("Constructor: get_template_hierarchy('{$slug}') returned: " . implode(', ', $templates), 'constructor');

        // Ensure index is always last fallback
        if (!in_array('index', $templates)) {
            $templates[] = 'index';
        }

        return $templates;
    }
    
    /**
     * Get sources for bulk regeneration (avoiding duplicates)
     *
     * Finds ALL templates and template parts with constructor blocks,
     * regardless of page context. Simpler and more complete than
     * trying to simulate different page contexts.
     */
    public function get_bulk_regeneration_sources() {
        $used_sources = [];
        $collected_ids = [];

        // 1. Get ALL templates with constructor blocks
        $all_templates = get_block_templates([], 'wp_template');

        foreach ($all_templates as $template) {
            $template_source = $this->process_template($template, 'wp_template');
            if ($template_source && !in_array($template_source['id'], $collected_ids)) {
                $used_sources[] = $template_source;
                $collected_ids[] = $template_source['id'];
            }
        }

        // 2. Get ALL template parts with constructor blocks
        $all_template_parts = get_block_templates([], 'wp_template_part');

        foreach ($all_template_parts as $template_part) {
            $template_part_source = $this->process_template($template_part, 'wp_template_part');
            if ($template_part_source && !in_array($template_part_source['id'], $collected_ids)) {
                $used_sources[] = $template_part_source;
                $collected_ids[] = $template_part_source['id'];
            }
        }

        // 3. Get ALL synced patterns with constructor blocks
        $synced_patterns = $this->content_detector->get_synced_pattern_sources();
        foreach ($synced_patterns as $pattern) {
            if (!in_array($pattern['id'], $collected_ids)) {
                $used_sources[] = $pattern;
                $collected_ids[] = $pattern['id'];
            }
        }

        Logger::debug("Constructor v3.1: Bulk regeneration - found " . count($used_sources) . " total sources with constructor blocks", 'constructor');

        return $used_sources;
    }
}