<?php

namespace ArcanovWPEnhancer\Modules\Constructor;
use ArcanovWPEnhancer\Core\Logger;

/**
 * Pattern ID Updater
 * Custom REST endpoint to update Constructor block IDs in patterns without validation
 */
class PatternIdUpdater {
    
    public function __construct() {
        add_action('rest_api_init', [$this, 'register_constructor_rest_route']);
    }
    
    /**
     * Register custom REST endpoint
     */
    public function register_constructor_rest_route() {        
        register_rest_route('arcanov-constructor/v1', '/update-pattern-ids', [
            'methods' => 'POST',
            'callback' => [$this, 'update_pattern_ids'],
            'permission_callback' => [$this, 'check_permissions'],
            'args' => [
                'pattern_id' => [
                    'required' => true,
                    'type' => 'integer',
                    'validate_callback' => function($param) {
                        return is_numeric($param) && $param > 0;
                    }
                ],
                'old_ids' => [
                    'required' => true,
                    'type' => 'array',
                    'validate_callback' => function($param) {
                        return is_array($param) && !empty($param);
                    }
                ]
            ]
        ]);
    }
    
    /**
     * Check if user has permission to update patterns
     */
    public function check_permissions() {
        return current_user_can('edit_posts');
    }
    
    /**
     * Update Constructor block IDs in pattern content
     */
    public function update_pattern_ids($request) {
        global $wpdb;
        
        $pattern_id = $request->get_param('pattern_id');
        $old_ids = $request->get_param('old_ids');
        
        // Get pattern post directly from database
        $pattern = $wpdb->get_row($wpdb->prepare(
            "SELECT ID, post_content, post_type FROM {$wpdb->posts} WHERE ID = %d",
            $pattern_id
        ));
        
        if (!$pattern || $pattern->post_type !== 'wp_block') {
            return new \WP_Error(
                'invalid_pattern',
                'Pattern not found or invalid post type',
                ['status' => 404]
            );
        }
        
        // Get current content
        $content = $pattern->post_content;
        
        if (empty($content)) {
            return new \WP_Error(
                'empty_content',
                'Pattern has no content',
                ['status' => 400]
            );
        }
        
        // Sanitize pattern ID for use in blockId
        $sanitized_pattern_id = preg_replace('/[^a-z0-9-]+/i', '-', (string)$pattern_id);
        
        // Update IDs in content
        $updated_content = $content;
        $update_count = 0;
        
        foreach ($old_ids as $index => $old_id) {
            $new_id = "cnstr-{$sanitized_pattern_id}-{$index}";
            
            // Escape special regex characters in old_id
            $old_id_escaped = preg_quote($old_id, '/');
            
            // Pattern 1: Replace in JSON attributes {"blockId":"old-id"}
            $pattern1 = '/"blockId"\s*:\s*"' . $old_id_escaped . '"/';
            $replacement1 = '"blockId":"' . $new_id . '"';
            $updated_content = preg_replace($pattern1, $replacement1, $updated_content);
            
            // Pattern 2: Replace in className (HTML class attribute)
            $pattern2 = '/class="([^"]*)\b' . $old_id_escaped . '\b([^"]*)"/';
            $replacement2 = 'class="$1' . $new_id . '$2"';
            $updated_content = preg_replace($pattern2, $replacement2, $updated_content);
            
            // Pattern 3: Replace standalone in className without quotes (edge case)
            $pattern3 = '/\b' . $old_id_escaped . '\b/';
            $replacement3 = $new_id;
            $updated_content = preg_replace($pattern3, $replacement3, $updated_content);
            
            $update_count++;
            
            Logger::debug("Updated ID in pattern {$pattern_id}: {$old_id} -> {$new_id}", 'constructor');
        }
        
        if ($update_count === 0) {
            return new \WP_Error(
                'no_updates',
                'No IDs were updated in content',
                ['status' => 400]
            );
        }
        
        // Update directly in database - bypasses ALL WordPress validation
        $result = $wpdb->update(
            $wpdb->posts,
            ['post_content' => $updated_content],
            ['ID' => $pattern_id],
            ['%s'],
            ['%d']
        );
        
        if ($result === false) {
            return new \WP_Error(
                'update_failed',
                'Database update failed',
                ['status' => 500]
            );
        }
        
        // Clear caches
        clean_post_cache($pattern_id);
        wp_cache_delete($pattern_id, 'posts');
        wp_cache_delete($pattern_id, 'post_meta');
        
        // CRITICAL: Regenerate CSS with new IDs
        $this->regenerate_pattern_css($pattern_id);

        Logger::debug("Pattern {$pattern_id} updated with {$update_count} new Constructor IDs via direct DB update", 'constructor');
        
        return rest_ensure_response([
            'success' => true,
            'pattern_id' => $pattern_id,
            'updated_count' => $update_count,
            'message' => "Updated {$update_count} Constructor block IDs"
        ]);
    }
    
    /**
     * Regenerate CSS for pattern after ID update
     */
    private function regenerate_pattern_css($pattern_id) {
        // Get fresh post from database with updated IDs
        $pattern = get_post($pattern_id);
        
        if (!$pattern || $pattern->post_type !== 'wp_block') {
            return false;
        }
        
        // Access ConstructorManager to regenerate CSS
        $plugin = \ArcanovWPEnhancer\Plugin::get_instance();
        $constructor_manager = $plugin->get_constructor_manager();
        
        if ($constructor_manager) {
            // Force regenerate CSS with new IDs
            $constructor_manager->process_post_for_css($pattern_id, $pattern);

            Logger::debug("Regenerated CSS for pattern {$pattern_id} with new IDs", 'constructor');
            
            return true;
        }
        
        return false;
    }
}