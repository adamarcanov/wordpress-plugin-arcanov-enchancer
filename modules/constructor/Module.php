<?php

namespace ArcanovWPEnhancer\Modules\Constructor;

use ArcanovWPEnhancer\Core\Logger;
use ArcanovWPEnhancer\Core\ModuleInterface;

/**
 * Constructor module entry point.
 *
 * Free module — always active, no license required.
 * Boots ConstructorManager (CSS generation), registers Gutenberg block,
 * enqueues breakpoints for editor and frontend, mounts admin menu.
 */
class Module implements ModuleInterface {

    private static ?ConstructorManager $manager = null;

    /**
     * The ConstructorManager booted by this module, or null before boot().
     * The one way for the constructor's own classes to reach it - they used
     * to call \ArcanovWPEnhancer\Plugin::get_instance(), a class that does
     * not exist, which ended in a fatal error the first time a theme template
     * with constructor blocks was copied to the database (25.11.2026).
     */
    public static function manager(): ?ConstructorManager {
        return self::$manager;
    }

    public function get_id(): string {
        return 'constructor';
    }

    public function get_name(): string {
        return 'Constructor Block';
    }

    public function get_version(): string {
        return '1.0.0';
    }

    public function is_free(): bool {
        return true;
    }

    public function boot(): void {
        Logger::register_module( 'constructor', 'Constructor Block' );

        // Boot CSS manager — registers all WP hooks internally
        self::$manager = new ConstructorManager();

        // Register Gutenberg block
        add_action( 'init', [ $this, 'register_block' ] );

        // Pass breakpoints to block editor and frontend
        add_action( 'admin_enqueue_scripts',       [ $this, 'enqueue_breakpoints' ], 5 );
        add_action( 'enqueue_block_editor_assets', [ $this, 'enqueue_breakpoints' ], 5 );
        add_action( 'wp_head', [ $this, 'output_breakpoint_css_vars' ], 1 );

        // Mount admin menu
        if ( is_admin() ) {
            new Admin\ConstructorAdminMenu( self::$manager );
        }
    }

    public function register_block(): void {
        register_block_type( __DIR__ . '/block/build' );
    }

    public function enqueue_breakpoints(): void {
        wp_add_inline_script(
            'wp-element',
            'window.acvBreakpoints = ' . wp_json_encode( [
                'breakpoints' => [
                    'Tablet' => BreakpointSettings::get_tablet(),
                    'Mobile' => BreakpointSettings::get_mobile(),
                ],
            ] ) . ';',
            'before'
        );
    }

    public function output_breakpoint_css_vars(): void {
        $tablet_bp = BreakpointSettings::get_tablet();
        $mobile_bp = BreakpointSettings::get_mobile();

        echo "<style id='acv-breakpoints'>\n";
        echo "@media screen and (max-width: {$tablet_bp}px) {\n";
        echo "    .wp-block-arcanov-constructor.has-font-size-tablet *:not(.wp-block-arcanov-constructor) { font-size: inherit !important; }\n";
        echo "    .wp-block-arcanov-constructor.has-font-weight-tablet *:not(.wp-block-arcanov-constructor) { font-weight: inherit !important; }\n";
        echo "}\n";
        echo "@media screen and (max-width: {$mobile_bp}px) {\n";
        echo "    .wp-block-arcanov-constructor.has-font-size-mobile *:not(.wp-block-arcanov-constructor) { font-size: inherit !important; }\n";
        echo "    .wp-block-arcanov-constructor.has-font-weight-mobile *:not(.wp-block-arcanov-constructor) { font-weight: inherit !important; }\n";
        echo "}\n";
        echo "</style>\n";
    }

    /**
     * Return the ConstructorManager instance — used by admin AJAX handlers.
     */
    public static function get_manager(): ?ConstructorManager {
        return self::$manager;
    }
}
