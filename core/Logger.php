<?php

namespace ArcanovWPEnhancer\Core;

/**
 * Shared logger — all modules write here.
 *
 * Each module registers itself on boot via Logger::register_module().
 * Logging only happens when WP_DEBUG and WP_DEBUG_LOG are both enabled,
 * and the specific module is enabled in logger settings.
 *
 * Settings stored in wp_options key: arcanov_wp_enhancer_logger
 * Log entries stored in wp_options key: arcanov_wp_enhancer_log (capped at 500 per module)
 */
class Logger {

    const SETTINGS_KEY = 'arcanov_wp_enhancer_logger';
    const LOG_KEY      = 'arcanov_wp_enhancer_log';
    const MAX_ENTRIES  = 500;

    /** @var array<string, string> module_id => label */
    private static array $registered_modules = [];

    private static ?array $settings     = null;
    private static ?float $request_start = null;

    /**
     * Register a module so it appears in the debug admin UI.
     * Call this from Module::boot().
     *
     * @param string $module_id  e.g. 'constructor'
     * @param string $label      e.g. 'Constructor Block'
     */
    public static function register_module( string $module_id, string $label ): void {
        self::$registered_modules[ $module_id ] = $label;

        if ( self::$request_start === null ) {
            self::$request_start = microtime( true );
        }
    }

    /**
     * Log a debug-level message for a module.
     */
    public static function debug( string $message, string $module_id = 'core' ): void {
        if ( ! self::should_log( $module_id ) ) {
            return;
        }

        self::write( $message, $module_id, 'debug' );
    }

    /**
     * Log a warning-level message for a module.
     */
    public static function warning( string $message, string $module_id = 'core' ): void {
        if ( ! self::should_log( $module_id ) ) {
            return;
        }

        self::write( $message, $module_id, 'warning' );
    }

    /**
     * Log an error-level message — always written when WP_DEBUG + WP_DEBUG_LOG are on,
     * regardless of per-module enabled setting.
     */
    public static function error( string $message, string $module_id = 'core' ): void {
        if ( ! defined( 'WP_DEBUG' ) || ! WP_DEBUG ) {
            return;
        }

        if ( ! defined( 'WP_DEBUG_LOG' ) || ! WP_DEBUG_LOG ) {
            return;
        }

        self::write( $message, $module_id, 'error' );
    }

    /**
     * Return log entries, optionally filtered by module.
     *
     * @param string $module_id  Empty string = all modules.
     * @return array<int, array{module: string, level: string, message: string, time: float, ms: float}>
     */
    public static function get_entries( string $module_id = '' ): array {
        $all = (array) get_option( self::LOG_KEY, [] );

        if ( $module_id === '' ) {
            return $all;
        }

        return array_values(
            array_filter( $all, fn( $entry ) => $entry['module'] === $module_id )
        );
    }

    /**
     * Clear log entries, optionally for a specific module only.
     */
    public static function clear( string $module_id = '' ): void {
        if ( $module_id === '' ) {
            delete_option( self::LOG_KEY );
            return;
        }

        $all = (array) get_option( self::LOG_KEY, [] );
        $filtered = array_values(
            array_filter( $all, fn( $entry ) => $entry['module'] !== $module_id )
        );
        update_option( self::LOG_KEY, $filtered );
    }

    /**
     * Return all registered modules: [ module_id => label ]
     *
     * @return array<string, string>
     */
    public static function get_registered_modules(): array {
        return self::$registered_modules;
    }

    /**
     * Return current logger settings.
     */
    public static function get_settings(): array {
        if ( self::$settings === null ) {
            self::$settings = wp_parse_args(
                get_option( self::SETTINGS_KEY, [] ),
                [ 'enabled_modules' => [] ]
            );
        }

        return self::$settings;
    }

    /**
     * Save logger settings and reset in-memory cache.
     */
    public static function update_settings( array $new_settings ): void {
        update_option( self::SETTINGS_KEY, $new_settings );
        self::$settings = null;
    }

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

    private static function should_log( string $module_id ): bool {
        if ( ! defined( 'WP_DEBUG' ) || ! WP_DEBUG ) {
            return false;
        }

        if ( ! defined( 'WP_DEBUG_LOG' ) || ! WP_DEBUG_LOG ) {
            return false;
        }

        $settings = self::get_settings();

        return in_array( $module_id, $settings['enabled_modules'], true );
    }

    private static function write( string $message, string $module_id, string $level ): void {
        $now = microtime( true );
        $ms  = self::$request_start !== null
            ? round( ( $now - self::$request_start ) * 1000, 1 )
            : 0.0;

        // Write to WP debug log
        error_log( sprintf(
            'Arcanov WP Enhancer [%s][%s][%sms]: %s',
            $module_id,
            strtoupper( $level ),
            $ms,
            $message
        ) );

        // Store in wp_options for admin debug page
        $all = (array) get_option( self::LOG_KEY, [] );

        $all[] = [
            'module'  => $module_id,
            'level'   => $level,
            'message' => $message,
            'time'    => $now,
            'ms'      => $ms,
        ];

        // Cap total entries to MAX_ENTRIES
        if ( count( $all ) > self::MAX_ENTRIES ) {
            $all = array_slice( $all, -self::MAX_ENTRIES );
        }

        update_option( self::LOG_KEY, $all );
    }
}
