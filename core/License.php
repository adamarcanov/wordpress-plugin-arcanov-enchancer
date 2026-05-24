<?php

namespace ArcanovWPEnhancer\Core;

/**
 * License manager — stub for accounts.arcanov.com integration.
 *
 * License model:
 * - Per user (email on accounts.arcanov.com)
 * - User manages a list of domains per plan
 * - Plugin sends: license key + current domain
 * - Server responds: valid yes/no + list of unlocked module IDs
 * - Constructor is always free — never hits the API
 *
 * TODO: implement real validation when accounts.arcanov.com endpoint is live:
 *   POST https://accounts.arcanov.com/api/v1/license/validate
 *   Body: { key: string, domain: string }
 *   Response: { valid: bool, modules: string[] }
 *   Cache response for 24h in wp_options key ARCANOV_WP_ENHANCER_LICENSE_CACHE
 */
class License {

    const OPTION_KEY = 'arcanov_wp_enhancer_license';
    const CACHE_KEY  = 'arcanov_wp_enhancer_license_cache';
    const CACHE_TTL  = 86400; // 24 hours
    const API_URL    = 'https://accounts.arcanov.com/api/v1/license/validate';

    /**
     * Check if a specific module is licensed on this site.
     * Constructor is always free — returns true without any API call.
     *
     * @param string $module_id
     * @return bool
     */
    public static function is_active( string $module_id ): bool {
        if ( $module_id === 'constructor' ) {
            return true;
        }

        // TODO: replace with real HTTP validation against accounts.arcanov.com
        // All premium modules treated as unlicensed until API integration is complete.
        return false;
    }

    /**
     * Return stored license key entered by the user.
     */
    public static function get_key(): string {
        return (string) get_option( self::OPTION_KEY, '' );
    }

    /**
     * Save license key and clear cached validation result.
     */
    public static function save_key( string $key ): void {
        update_option( self::OPTION_KEY, sanitize_text_field( $key ) );
        delete_option( self::CACHE_KEY );
    }

    /**
     * Remove license key and cached status from this site.
     */
    public static function deactivate(): void {
        delete_option( self::OPTION_KEY );
        delete_option( self::CACHE_KEY );
    }
}
