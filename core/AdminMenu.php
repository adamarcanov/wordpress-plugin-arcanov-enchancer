<?php

namespace ArcanovWPEnhancer\Core;

/**
 * Registers the top-level "Arcanov Enhancer" admin menu.
 *
 * Final menu structure:
 *
 *   Arcanov Enhancer              (position 80, dashicons-admin-tools)
 *   ├── Dashboard                 module cards + status
 *   ├── License                   enter / deactivate license key
 *   ├── Debug                     logs from all modules, filterable
 *   └── Constructor               added by Modules\Constructor\Admin\ConstructorAdminMenu
 */
class AdminMenu {

    private Loader $loader;

    public function __construct( Loader $loader ) {
        $this->loader = $loader;
        add_action( 'admin_menu', [ $this, 'register' ], 10 );
        add_action( 'admin_enqueue_scripts', [ $this, 'enqueue_assets' ] );
    }

    public function register(): void {
        add_menu_page(
            __( 'Arcanov Enhancer', 'arcanov-wp-enhancer' ),
            __( 'Arcanov Enhancer', 'arcanov-wp-enhancer' ),
            'manage_options',
            'arcanov-enhancer',
            [ $this, 'render_dashboard' ],
            'dashicons-admin-tools',
            81
        );

        // Rename the auto-generated first submenu entry
        add_submenu_page(
            'arcanov-enhancer',
            __( 'Dashboard', 'arcanov-wp-enhancer' ),
            __( 'Dashboard', 'arcanov-wp-enhancer' ),
            'manage_options',
            'arcanov-enhancer',
            [ $this, 'render_dashboard' ]
        );

        add_submenu_page(
            'arcanov-enhancer',
            __( 'License', 'arcanov-wp-enhancer' ),
            __( 'License', 'arcanov-wp-enhancer' ),
            'manage_options',
            'arcanov-enhancer-license',
            [ $this, 'render_license' ]
        );

        add_submenu_page(
            'arcanov-enhancer',
            __( 'Debug', 'arcanov-wp-enhancer' ),
            __( 'Debug', 'arcanov-wp-enhancer' ),
            'manage_options',
            'arcanov-enhancer-debug',
            [ $this, 'render_debug' ]
        );
    }

    public function enqueue_assets( string $hook ): void {
        if ( strpos( $hook, 'arcanov-enhancer' ) === false ) {
            return;
        }

        wp_enqueue_style(
            'acv-core-admin',
            ARCANOV_WP_ENHANCER_URL . 'build/core-admin.css',
            [],
            ARCANOV_WP_ENHANCER_VERSION
        );

        wp_enqueue_script(
            'acv-core-admin',
            ARCANOV_WP_ENHANCER_URL . 'build/core-admin.js',
            [],
            ARCANOV_WP_ENHANCER_VERSION,
            true
        );
    }

    public function render_dashboard(): void {
        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( esc_html__( 'Access denied.', 'arcanov-wp-enhancer' ) );
        }

        $modules = $this->loader->get_modules();
        include ARCANOV_WP_ENHANCER_DIR . 'admin/views/dashboard.php';
    }

    public function render_license(): void {
        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( esc_html__( 'Access denied.', 'arcanov-wp-enhancer' ) );
        }

        if (
            isset( $_POST['arcanov_license_key'] )
            && check_admin_referer( 'arcanov_save_license' )
        ) {
            $key = sanitize_text_field( wp_unslash( $_POST['arcanov_license_key'] ) );

            if ( $key === '' ) {
                License::deactivate();
                $saved = true;
            } else {
                License::save_key( $key );
                $saved = true;
            }
        }

        $license_key = License::get_key();
        include ARCANOV_WP_ENHANCER_DIR . 'admin/views/license.php';
    }

    public function render_debug(): void {
        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( esc_html__( 'Access denied.', 'arcanov-wp-enhancer' ) );
        }

        // Handle clear log action
        if (
            isset( $_POST['acv_clear_log'] )
            && check_admin_referer( 'acv_debug_action' )
        ) {
            $module_filter = sanitize_text_field( wp_unslash( $_POST['acv_clear_log'] ) );
            Logger::clear( $module_filter );
        }

        // Handle settings save
        if (
            isset( $_POST['acv_logger_settings'] )
            && check_admin_referer( 'acv_debug_action' )
        ) {
            $enabled = isset( $_POST['acv_enabled_modules'] )
                ? array_map( 'sanitize_text_field', (array) $_POST['acv_enabled_modules'] )
                : [];

            Logger::update_settings( [ 'enabled_modules' => $enabled ] );
        }

        $filter_module    = sanitize_text_field( $_GET['module'] ?? '' );
        $entries          = Logger::get_entries( $filter_module );
        $registered       = Logger::get_registered_modules();
        $logger_settings  = Logger::get_settings();

        include ARCANOV_WP_ENHANCER_DIR . 'admin/views/debug.php';
    }
}