<?php

namespace ArcanovWPEnhancer\Modules\Constructor;
use ArcanovWPEnhancer\Core\Logger;

/**
 * File Manager v3.1
 */
class FileManager {
    
    private $base_dir;
    private $base_url;
    
    public function __construct() {
        $upload_dir = wp_upload_dir();
        $this->base_dir = trailingslashit( $upload_dir['basedir'] ) . 'constructor-css/';
        $this->base_url = trailingslashit( $upload_dir['baseurl'] ) . 'constructor-css/';
        
        $this->ensure_directory_exists();
    }
    
    /**
     * Get base directory
     */
    public function get_base_dir() {
        return $this->base_dir;
    }
    
    /**
     * Get base URL
     */
    public function get_base_url() {
        return $this->base_url;
    }
    
    /**
     * Ensure directory exists and is writable
     */
    private function ensure_directory_exists() {
        if (!file_exists($this->base_dir)) {
            wp_mkdir_p($this->base_dir);
            
            // Add index.php for security
            file_put_contents(
                trailingslashit($this->base_dir) . 'index.php',
                '<?php // Silence is golden'
            );
            
            // Add .htaccess for direct access
            $htaccess_content = "# Constructor CSS Files\n";
            $htaccess_content .= "<FilesMatch \"\\.css\\.gz$\">\n";
            $htaccess_content .= "    Header set Content-Encoding gzip\n";
            $htaccess_content .= "    Header set Content-Type text/css\n";
            $htaccess_content .= "</FilesMatch>\n";
            
            file_put_contents(
                trailingslashit($this->base_dir) . '.htaccess',
                $htaccess_content
            );
        }
    }
    
    /**
     * Save CSS file - ATOMIC OPERATIONS
     */
    public function save_css_file($post_id, $css, $version) {
        if (empty($css)) {
            return false;
        }
        
        $filename = "constructor-{$post_id}.min.css";
        $gz_filename = $filename . '.gz';
        $file_path = trailingslashit($this->base_dir) . $gz_filename;
        
        // Compress CSS
        $compressed_css = gzencode($css, 9);
        if ($compressed_css === false) {
            Logger::error("Constructor v3.1: Failed to compress CSS for post {$post_id}", 'constructor');
            return false;
        }
        
        // ATOMIC: Write to temporary file first
        $temp_file = $file_path . '.tmp.' . uniqid();
        $bytes_written = file_put_contents($temp_file, $compressed_css);
        
        if ($bytes_written === false) {
            Logger::error("Constructor v3.1: Failed to write temp file for post {$post_id}: {$temp_file}", 'constructor');
            return false;
        }
        
        // ATOMIC: Move temp file to final location
        if (!rename($temp_file, $file_path)) {
            // Cleanup temp file
            if (file_exists($temp_file)) {
                unlink($temp_file);
            }
            Logger::error("Constructor v3.1: Failed to move temp file to final location for post {$post_id}", 'constructor');
            return false;
        }
        
        // not needed anymore cuz new files have same name like old ones
        // // Now remove old files (after successful write)
        // $this->cleanup_old_files($post_id, $gz_filename);
        
        Logger::debug("Constructor v3.1: Successfully saved CSS file for post {$post_id}: {$gz_filename} ({$bytes_written} bytes)", 'constructor');
        
        return [
            'filename' => $gz_filename,
            'version' => $version,
            'size' => $bytes_written,
            'original_size' => strlen($css)
        ];
    }
    
    /**
     * Delete CSS file for post
     */
    public function delete_css_file($post_id) {
        if (!$post_id) {
            return false;
        }
        
        $filename = "constructor-{$post_id}.min.css.gz";
        $file_path = trailingslashit($this->base_dir) . $filename;
        if (file_exists($file_path)) {
            unlink($file_path);
        }

        Logger::debug("Constructor v3.1: Deleted CSS file for post {$post_id}", 'constructor');
        
        return true;
    }
    
    // not needed anymore cuz new files have same name like old ones
    // /**
    //  * Cleanup old files for specific post (keep only current)
    //  */
    // private function cleanup_old_files($post_id, $current_filename) {
    //     $pattern = trailingslashit($this->base_dir) . "constructor-{$post_id}*.css.gz";
    //     $files = glob($pattern);
        
    //     foreach ($files as $file) {
    //         $filename = basename($file);
    //         if ($filename !== $current_filename) {
    //             unlink($file);
    //             Logger::debug("Constructor v3.1: Cleaned up old file: {$filename}", 'constructor');
    //         }
    //     }
    // }
    
    /**
     * Get storage stats for admin
     */
    public function get_storage_stats() {
        $pattern = trailingslashit($this->base_dir) . "constructor-*.css.gz";
        $files = glob($pattern);
        
        $total_size = 0;
        $file_count = count($files);
        
        foreach ($files as $file) {
            $total_size += filesize($file);
        }
        
        return [
            'file_count' => $file_count,
            'total_size' => $total_size,
            'total_size_formatted' => size_format($total_size),
            'directory' => $this->base_dir
        ];
    }
    
    /**
     * Clean up orphaned files (files without corresponding post meta)
     */
    public function cleanup_orphaned_files() {
        $pattern = trailingslashit($this->base_dir) . "constructor-*.css.gz";
        $files = glob($pattern);
        
        $orphaned_count = 0;
        
        foreach ($files as $file) {
            $filename = basename($file);
            
            // Extract post ID from filename
            if (preg_match('/constructor-(\d+)\.min\.css\.gz/', $filename, $matches)) {
                $post_id = intval($matches[1]);
                
                // Check if post meta exists
                $file_info = get_post_meta($post_id, '_constructor_css_file', true);
                
                if (!$file_info || !isset($file_info['filename']) || $file_info['filename'] !== $filename) {
                    // Orphaned file - no corresponding meta
                    unlink($file);
                    $orphaned_count++;
                    
                    Logger::debug("Constructor v3.1: Removed orphaned file: {$filename}", 'constructor');
                }
            }
        }
        
        return $orphaned_count;
    }
    
    /**
     * Force regenerate CSS file (for admin interface)
     */
    public function force_regenerate($post_id) {
        $post = get_post($post_id);
        if (!$post) {
            return false;
        }
        
        // Use ConstructorManager to regenerate
        $constructor_manager = new ConstructorManager();
        return $constructor_manager->process_post_for_css($post_id, $post);
    }
}