<?php

namespace ArcanovWPEnhancer\Modules\Constructor;

/**
 * Breakpoint settings for Constructor blocks.
 *
 * Stored in wp_options as a single array under OPTION_KEY:
 * [
 *     'tablet' => 1024,
 *     'mobile' => 700,
 *     // future optional breakpoints:
 *     // 'wide'   => 1400,  (null = disabled)
 * ]
 *
 * Semantic keys — named by what they represent, not by position.
 * Adding a new breakpoint = add a key here and a default below.
 */
class BreakpointSettings {

    const OPTION_KEY = 'arcanov_wp_enhancer_breakpoints';

    const DEFAULTS = [
        'tablet' => 1024,
        'mobile' => 700,
    ];

    const LIMITS = [
        'tablet' => [ 'min' => 300,  'max' => 2000 ],
        'mobile' => [ 'min' => 200,  'max' => 1200 ],
    ];

    private static ?array $settings = null;

    /**
     * Return all breakpoint settings with defaults applied.
     *
     * @return array<string, int>
     */
    public static function get_settings(): array {
        if ( self::$settings === null ) {
            self::$settings = wp_parse_args(
                get_option( self::OPTION_KEY, [] ),
                self::DEFAULTS
            );
        }

        return self::$settings;
    }

    /**
     * Return tablet breakpoint value in px.
     */
    public static function get_tablet(): int {
        return (int) self::get_settings()['tablet'];
    }

    /**
     * Return mobile breakpoint value in px.
     */
    public static function get_mobile(): int {
        return (int) self::get_settings()['mobile'];
    }

    /**
     * Save breakpoint settings with validation.
     * Only known keys are saved. Unknown keys are ignored.
     *
     * @param array<string, int> $new_settings
     * @return array<string, int> Validated and saved settings
     */
    public static function update_settings( array $new_settings ): array {
        $current  = self::get_settings();
        $validated = $current;

        foreach ( self::LIMITS as $key => $limits ) {
            if ( isset( $new_settings[ $key ] ) ) {
                $value = (int) $new_settings[ $key ];
                $validated[ $key ] = max( $limits['min'], min( $limits['max'], $value ) );
            }
        }

        update_option( self::OPTION_KEY, $validated );
        self::$settings = null;

        return $validated;
    }

    /**
     * Return breakpoints as a JS-ready array for the block editor.
     * Keys are capitalised to match existing editor convention.
     *
     * @return array<string, int>
     */
    public static function get_js_breakpoints(): array {
        $settings = self::get_settings();

        return [
            'Tablet' => $settings['tablet'],
            'Mobile' => $settings['mobile'],
        ];
    }
}
