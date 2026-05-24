<?php

namespace ArcanovWPEnhancer\Modules\Constructor;
use ArcanovWPEnhancer\Core\Logger;

/**
 * Content Detector v3.1 - SIMPLIFIED
 * 
 * Removed cache dependencies - direct meta and DB queries
 * Cleaner detection of Constructor blocks
 */
class ContentDetector {
    
    /**
     * Check if post has constructor blocks
     */
    public function has_constructor_blocks($post) {
        if (!$post || !has_blocks($post->post_content)) {
            return false;
        }
        
        $blocks = parse_blocks($post->post_content);
        return $this->has_constructor_blocks_in_array($blocks);
    }
    
    /**
     * Check if blocks array contains constructor blocks (recursive)
     */
    public function has_constructor_blocks_in_array($blocks) {
        if (empty($blocks)) {
            return false;
        }
        
        foreach ($blocks as $block) {
            // Check if this is a constructor block
            if ($block['blockName'] === 'arcanov/constructor') {
                return true;
            }
            
            // Check inner blocks recursively
            if (!empty($block['innerBlocks'])) {
                if ($this->has_constructor_blocks_in_array($block['innerBlocks'])) {
                    return true;
                }
            }
        }
        
        return false;
    }
    
    /**
     * Find all constructor blocks in array (recursive)
     */
    public function find_constructor_blocks($blocks) {
        $constructor_blocks = [];
        
        if (empty($blocks)) {
            return $constructor_blocks;
        }
        
        foreach ($blocks as $block) {
            // Check if this is a constructor block
            if ($block['blockName'] === 'arcanov/constructor') {
                // Validate block has required attributes
                if ($this->validate_constructor_block($block)) {
                    $constructor_blocks[] = $block;
                }
            }
            
            // Find constructor blocks in inner blocks
            if (!empty($block['innerBlocks'])) {
                $inner_constructor = $this->find_constructor_blocks($block['innerBlocks']);
                $constructor_blocks = array_merge($constructor_blocks, $inner_constructor);
            }
        }
        
        return $constructor_blocks;
    }
    
    /**
     * Validate constructor block has required attributes
     */
    private function validate_constructor_block($block) {
        // Must have attributes
        if (empty($block['attrs'])) {
            return false;
        }
        
        // Must have blockId (if missing, it will be generated later)
        // We don't enforce it here to allow for block recovery
        
        return true;
    }
    
    /**
     * Get synced pattern sources that have constructor blocks - SIMPLIFIED
     */
    public function get_synced_pattern_sources() {
        global $wpdb;
        
        // Get all published synced patterns with constructor CSS
        $synced_patterns = $wpdb->get_results("
            SELECT p.ID, p.post_title, pm.meta_value as css_file_data
            FROM {$wpdb->posts} p
            INNER JOIN {$wpdb->postmeta} pm ON p.ID = pm.post_id
            WHERE p.post_type = 'wp_block'
            AND p.post_status = 'publish'
            AND pm.meta_key = '_constructor_css_file'
        ");
        
        $sources = [];
        
        foreach ($synced_patterns as $pattern) {
            // Verify the pattern still has constructor blocks
            $pattern_post = get_post($pattern->ID);
            if ($pattern_post && $this->has_constructor_blocks($pattern_post)) {
                // Parse the CSS file data
                $css_file_data = maybe_unserialize($pattern->css_file_data);
                
                if ($css_file_data && isset($css_file_data['filename'])) {
                    $sources[] = [
                        'type' => 'synced_pattern',
                        'id' => $pattern->ID,
                        'file_info' => $css_file_data,
                        'title' => $pattern->post_title ?: ('Synced Pattern ' . $pattern->ID)
                    ];
                }
            }
        }
        
        Logger::debug("Constructor v3.1: Found " . count($sources) . " synced patterns with constructor blocks", 'constructor');
        
        return $sources;
    }
    
    /**
     * Scan all posts for constructor blocks
     */
    public function scan_all_posts_for_constructor_blocks($post_types = ['post', 'page']) {
        $results = [];
        
        $args = [
            'post_type' => $post_types,
            'post_status' => 'publish',
            'posts_per_page' => -1,
            'fields' => 'ids'
        ];
        
        $posts = get_posts($args);
        
        foreach ($posts as $post_id) {
            $post = get_post($post_id);
            if ($post && $this->has_constructor_blocks($post)) {
                $results[] = [
                    'post_id' => $post_id,
                    'post_type' => $post->post_type,
                    'post_title' => $post->post_title
                ];
            }
        }
        
        return $results;
    }
    
    /**
     * Scan synced patterns for constructor blocks
     */
    public function scan_synced_patterns_for_constructor_blocks() {
        $results = [];
        
        $args = [
            'post_type' => 'wp_block',
            'post_status' => 'publish',
            'posts_per_page' => -1,
            'fields' => 'ids'
        ];
        
        $patterns = get_posts($args);
        
        foreach ($patterns as $pattern_id) {
            $pattern = get_post($pattern_id);
            if ($pattern && $this->has_constructor_blocks($pattern)) {
                $results[] = [
                    'pattern_id' => $pattern_id,
                    'pattern_title' => $pattern->post_title
                ];
            }
        }
        
        return $results;
    }
    
    /**
     * Scan templates for constructor blocks - POPRAWIONA WERSJA
     * Zastąp tę funkcję w ContentDetector.php
     */
    public function scan_templates_for_constructor_blocks() {
        $results = [];
        $processed_slugs = [];
        
        // 1. Skanuj templates z bazy danych (materializowane)
        $args = [
            'post_type' => ['wp_template', 'wp_template_part'],
            'post_status' => 'publish',
            'posts_per_page' => -1,
            'fields' => 'ids'
        ];
        
        $database_templates = get_posts($args);
        
        foreach ($database_templates as $template_id) {
            $template = get_post($template_id);
            if ($template && $this->has_constructor_blocks($template)) {

                // normalize slug for duplicate checking
                $slug_lower = strtolower($template->post_name);

                Logger::debug("Processing template-part: {$template->post_name} (lowercase: {$slug_lower}), ID: {$template_id}", 'constructor');
                Logger::debug("Processed slugs so far: " . implode(',', $processed_slugs), 'constructor');
                
                // check duplicates by slug
                if (in_array($slug_lower, $processed_slugs)) {
                    continue; // skip duplicates
                }
                
                $results[] = [
                    'post_id' => $template_id,
                    'template_id' => $template_id,
                    'template_type' => $template->post_type,
                    'template_slug' => $template->post_name,
                    'template_title' => $template->post_title,
                    'source' => 'database'
                ];
                
                $processed_slugs[] = $slug_lower;
            }
        }
        
        // 2. Skanuj templates z theme (nie-materializowane)
        if (function_exists('get_block_templates')) {
            
            // Templates
            $theme_templates = get_block_templates([], 'wp_template');
            foreach ($theme_templates as $template) {

                // normalize slug for duplicate checking
                $slug_lower = strtolower($template->slug);

                Logger::debug("Processing template: {$template->slug} (lowercase: {$slug_lower}), ID: {$template_id}", 'constructor');
                Logger::debug("Processed slugs so far: " . implode(',', $processed_slugs), 'constructor');

                // check duplicates by slug
                if (in_array($slug_lower, $processed_slugs)) {
                    continue; // skip duplicates
                }
                
                // Sprawdź content z theme
                if ($this->content_has_constructor_blocks($template->content)) {
                    $results[] = [
                        'post_id' => 'theme_' . $template->slug,
                        'template_id' => 'theme_' . $template->slug,
                        'template_type' => 'wp_template',
                        'template_slug' => $template->slug,
                        'template_title' => $template->title ?? $template->slug,
                        'source' => 'theme'
                    ];
                    
                    $processed_slugs[] = $slug_lower;
                }
            }
            
            // Template Parts
            $theme_template_parts = get_block_templates([], 'wp_template_part');
            foreach ($theme_template_parts as $template_part) {
            
                // normalize slug for duplicate checking
                $slug_lower = strtolower($template_part->slug);

                Logger::debug("Processing template-part: {$template_part->slug} (lowercase: {$slug_lower}), ID: {$template_id}", 'constructor');
                Logger::debug("Processed slugs so far: " . implode(',', $processed_slugs), 'constructor');

                // check duplicates by slug
                if (in_array($slug_lower, $processed_slugs)) {
                    continue; // skip duplicates
                }
                
                // Sprawdź content z theme
                if ($this->content_has_constructor_blocks($template_part->content)) {
                    $results[] = [
                        'post_id' => 'theme_' . $template_part->slug,
                        'template_id' => 'theme_' . $template_part->slug,
                        'template_type' => 'wp_template_part',
                        'template_slug' => $template_part->slug,
                        'template_title' => $template_part->title ?? $template_part->slug,
                        'source' => 'theme'
                    ];
                    
                    $processed_slugs[] = $slug_lower;
                }
            }
        }
        
        return $results;
    }
    
    /**
     * Find constructor blocks in content and fix missing blockIds
     */
    public function find_and_fix_constructor_blocks($post_id, $content) {
        if (!has_blocks($content)) {
            return [];
        }
        
        $blocks = parse_blocks($content);
        $constructor_blocks = $this->find_constructor_blocks($blocks);
        
        if (empty($constructor_blocks)) {
            return [];
        }
        
        $fixed_blocks = [];
        $needs_content_update = false;
        
        foreach ($constructor_blocks as $block) {
            // Check if block has valid blockId
            if (empty($block['attrs']['blockId'])) {
                // Generate new blockId
                $new_id = $this->generate_block_id($post_id);
                $block['attrs']['blockId'] = $new_id;
                $needs_content_update = true;

                Logger::debug("Constructor v3.1: Generated missing blockId for post {$post_id}: {$new_id}", 'constructor');
            }
            
            $fixed_blocks[] = $block;
        }
        
        // Update post content if any blockIds were added
        if ($needs_content_update) {
            $this->update_post_content_with_fixed_blocks($post_id, $content, $constructor_blocks, $fixed_blocks);
        }
        
        return $fixed_blocks;
    }
    
    /**
     * Get constructor blocks count for statistics
     */
    public function get_constructor_blocks_count() {
        global $wpdb;
        
        // Count all posts with constructor CSS files as proxy for constructor blocks
        $count = $wpdb->get_var("
            SELECT COUNT(DISTINCT post_id) 
            FROM {$wpdb->postmeta} 
            WHERE meta_key = '_constructor_css_file'
        ");
        
        return intval($count);
    }
    
    /**
     * Check if content has constructor blocks (for theme templates)
     */
    public function content_has_constructor_blocks($content) {
        if (!$content || !has_blocks($content)) {
            return false;
        }
        
        $blocks = parse_blocks($content);
        return $this->has_constructor_blocks_in_array($blocks);
    }
    
    /**
     * Get constructor usage statistics
     */
    public function get_constructor_usage_stats() {
        global $wpdb;
        
        // Get posts with constructor blocks
        $posts_with_constructor = $this->scan_all_posts_for_constructor_blocks(['post', 'page']);
        $posts_with_css = $wpdb->get_var("
            SELECT COUNT(DISTINCT pm.post_id) 
            FROM {$wpdb->postmeta} pm
            INNER JOIN {$wpdb->posts} p ON pm.post_id = p.ID
            WHERE pm.meta_key = '_constructor_css_file'
            AND p.post_type IN ('post', 'page')
            AND p.post_status = 'publish'
        ");
        
        // Get templates with constructor blocks
        $templates_with_constructor = $this->scan_templates_for_constructor_blocks();
        $templates_with_css = $wpdb->get_var("
            SELECT COUNT(DISTINCT pm.post_id) 
            FROM {$wpdb->postmeta} pm
            INNER JOIN {$wpdb->posts} p ON pm.post_id = p.ID
            WHERE pm.meta_key = '_constructor_css_file'
            AND p.post_type IN ('wp_template', 'wp_template_part')
            AND p.post_status = 'publish'
        ");
        
        // Get template parts with constructor blocks
        $template_parts_with_constructor = array_filter($templates_with_constructor, function($template) {
            return $template['template_type'] === 'wp_template_part';
        });
        
        // Get synced patterns with constructor blocks
        $synced_patterns_with_constructor = $this->scan_synced_patterns_for_constructor_blocks();
        
        // Calculate total constructor blocks (approximate)
        $total_constructor_blocks = 0;
        
        // Count blocks in posts
        foreach ($posts_with_constructor as $post_result) {
            $post = get_post($post_result['post_id']);
            if ($post && has_blocks($post->post_content)) {
                $blocks = parse_blocks($post->post_content);
                $constructor_blocks = $this->find_constructor_blocks($blocks);
                $total_constructor_blocks += count($constructor_blocks);
            }
        }
        
        // Count blocks in templates (limit to avoid performance issues)
        $template_count = 0;
        foreach (array_slice($templates_with_constructor, 0, 20) as $template_result) {
            $template = get_post($template_result['template_id']);
            if ($template && has_blocks($template->post_content)) {
                $blocks = parse_blocks($template->post_content);
                $constructor_blocks = $this->find_constructor_blocks($blocks);
                $total_constructor_blocks += count($constructor_blocks);
                $template_count++;
            }
        }
        
        // Count blocks in synced patterns (limit to avoid performance issues)
        foreach (array_slice($synced_patterns_with_constructor, 0, 10) as $pattern_result) {
            $pattern = get_post($pattern_result['pattern_id']);
            if ($pattern && has_blocks($pattern->post_content)) {
                $blocks = parse_blocks($pattern->post_content);
                $constructor_blocks = $this->find_constructor_blocks($blocks);
                $total_constructor_blocks += count($constructor_blocks);
            }
        }
        
        return [
            'posts_with_constructor' => count($posts_with_constructor),
            'posts_with_css' => intval($posts_with_css),
            'templates_with_constructor' => count(array_filter($templates_with_constructor, function($template) {
                return $template['template_type'] === 'wp_template';
            })),
            'templates_with_css' => intval($templates_with_css),
            'template_parts_with_constructor' => count($template_parts_with_constructor),
            'synced_patterns_with_constructor' => count($synced_patterns_with_constructor),
            'total_constructor_blocks' => $total_constructor_blocks
        ];
    }
}