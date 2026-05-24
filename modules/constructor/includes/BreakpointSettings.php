<?php

namespace ArcanovWPEnhancer\Modules\Constructor;

/**
 * Breakpoint Settings Module
 * 
 * Manages responsive breakpoint settings for Constructor blocks
 */
class BreakpointSettings {
    
    const OPTION_KEY = 'arcanov_breakpoint_settings';
    
    private static $settings = null;
    
    /**
     * Get breakpoint settings
     */
    public static function get_settings() {
        if (self::$settings === null) {
            $defaults = [
                'tablet_breakpoint' => 1024,    // Default tablet breakpoint
                'mobile_breakpoint' => 700      // Default mobile breakpoint
            ];
            
            self::$settings = wp_parse_args(
                get_option(self::OPTION_KEY, []),
                $defaults
            );
        }
        
        return self::$settings;
    }
    
    /**
     * Get tablet breakpoint
     */
    public static function get_tablet_breakpoint() {
        $settings = self::get_settings();
        return (int) $settings['tablet_breakpoint'];
    }
    
    /**
     * Get mobile breakpoint
     */
    public static function get_mobile_breakpoint() {
        $settings = self::get_settings();
        return (int) $settings['mobile_breakpoint'];
    }
    
    /**
     * Update settings
     */
    public static function update_settings($new_settings) {
        // Validate and sanitize breakpoint values
        $validated_settings = [];
        
        if (isset($new_settings['tablet_breakpoint'])) {
            $tablet = (int) $new_settings['tablet_breakpoint'];
            $validated_settings['tablet_breakpoint'] = max(300, min(2000, $tablet)); // Between 300-2000px
        }
        
        if (isset($new_settings['mobile_breakpoint'])) {
            $mobile = (int) $new_settings['mobile_breakpoint'];
            $validated_settings['mobile_breakpoint'] = max(200, min(1200, $mobile)); // Between 200-1200px
        }
        
        update_option(self::OPTION_KEY, $validated_settings);
        self::$settings = null; // Reset cache
        
        return $validated_settings;
    }
    
    /**
     * Get current settings for admin
     */
    public static function get_current_settings() {
        return self::get_settings();
    }
    
    /**
     * Get breakpoints as JavaScript object for editor
     */
    public static function get_js_breakpoints() {
        $settings = self::get_settings();
        
        return [
            'Tablet' => $settings['tablet_breakpoint'],
            'Mobile' => $settings['mobile_breakpoint']
        ];
    }
}