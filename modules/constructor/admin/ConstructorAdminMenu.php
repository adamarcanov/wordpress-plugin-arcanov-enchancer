<?php

namespace ArcanovWPEnhancer\Modules\Constructor\Admin;

use ArcanovWPEnhancer\Modules\Constructor\ConstructorManager;
use ArcanovWPEnhancer\Modules\Constructor\ContentDetector;
use ArcanovWPEnhancer\Modules\Constructor\BreakpointSettings;
use ArcanovWPEnhancer\Modules\Constructor\TemplateScanner;

/**
 * Registers "Constructor" submenu under "Arcanov Enhancer".
 *
 * Arcanov Enhancer
 * └── Constructor  (single page, three sections)
 *
 * Also owns all constructor-related AJAX handlers.
 */
class ConstructorAdminMenu {

    private ConstructorManager $manager;

    public function __construct( ConstructorManager $manager ) {
        $this->manager = $manager;

        // AJAX handlers must be registered outside is_admin()
        add_action( 'wp_ajax_arcanov_regenerate_css',         [ $this, 'ajax_regenerate_css' ] );
        add_action( 'wp_ajax_arcanov_regenerate_single',      [ $this, 'ajax_regenerate_single' ] );
        add_action( 'wp_ajax_arcanov_delete_css_file',        [ $this, 'ajax_delete_css_file' ] );
        add_action( 'wp_ajax_arcanov_cleanup_orphaned_files', [ $this, 'ajax_cleanup_orphaned_files' ] );
        add_action( 'wp_ajax_arcanov_get_constructor_stats',  [ $this, 'ajax_get_constructor_stats' ] );
        add_action( 'wp_ajax_arcanov_materialize_templates',  [ $this, 'ajax_materialize_templates' ] );

        if ( ! is_admin() ) {
            return;
        }

        add_action( 'admin_menu',            [ $this, 'register' ], 20 );
        add_action( 'admin_enqueue_scripts', [ $this, 'enqueue_assets' ] );
    }

    public function register(): void {
        add_submenu_page(
            'arcanov-enhancer',
            __( 'Constructor', 'arcanov-wp-enhancer' ),
            __( 'Constructor', 'arcanov-wp-enhancer' ),
            'manage_options',
            'arcanov-constructor',
            [ $this, 'render_page' ]
        );
    }

    public function enqueue_assets( string $hook ): void {
        if ( strpos( $hook, 'arcanov-constructor' ) === false ) {
            return;
        }

        wp_enqueue_style(
            'acv-constructor-admin',
            ARCANOV_WP_ENHANCER_URL . 'build/constructor-admin.css',
            [],
            ARCANOV_WP_ENHANCER_VERSION
        );

        wp_enqueue_script(
            'acv-constructor-admin',
            ARCANOV_WP_ENHANCER_URL . 'build/constructor-admin.js',
            [],
            ARCANOV_WP_ENHANCER_VERSION,
            true
        );

        wp_localize_script( 'acv-constructor-admin', 'acvConstructor', [
            'ajax_url' => admin_url( 'admin-ajax.php' ),
            'nonce'    => wp_create_nonce( 'arcanov_admin_nonce' ),
            'i18n'     => [
                'regenerating'   => __( 'Regenerating CSS files...', 'arcanov-wp-enhancer' ),
                'cleaning'       => __( 'Cleaning up files...', 'arcanov-wp-enhancer' ),
                'success'        => __( 'Operation completed successfully!', 'arcanov-wp-enhancer' ),
                'error'          => __( 'Error occurred during operation.', 'arcanov-wp-enhancer' ),
                'confirm_delete' => __( 'Are you sure you want to delete this CSS file?', 'arcanov-wp-enhancer' ),
            ],
        ] );
    }

    public function render_page(): void {
        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( esc_html__( 'Access denied.', 'arcanov-wp-enhancer' ) );
        }

        $manager          = $this->manager;
        $file_manager     = $manager->get_file_manager();
        $content_detector = new ContentDetector();

        include __DIR__ . '/views/page.php';
    }

    // -------------------------------------------------------------------------
    // AJAX handlers
    // -------------------------------------------------------------------------

    public function ajax_regenerate_css(): void {
        check_ajax_referer( 'arcanov_admin_nonce', 'nonce' );

        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( esc_html__( 'Insufficient permissions.', 'arcanov-wp-enhancer' ) );
        }

        $content_detector  = new ContentDetector();
        $regenerated_count = 0;
        $processed_ids     = [];

        // Posts and pages
        foreach ( $content_detector->scan_all_posts_for_constructor_blocks( [ 'post', 'page' ] ) as $result ) {
            $post_id = $result['post_id'];
            if ( in_array( $post_id, $processed_ids, true ) ) continue;
            $post = get_post( $post_id );
            if ( $post && $this->manager->process_post_for_css( $post_id, $post ) ) {
                $regenerated_count++;
                $processed_ids[] = $post_id;
            }
        }

        // Templates
        foreach ( $content_detector->scan_templates_for_constructor_blocks() as $result ) {
            $post_id = $result['post_id'];
            if ( in_array( $post_id, $processed_ids, true ) ) continue;
            $post = get_post( $post_id );
            if ( $post && $this->manager->process_post_for_css( $post_id, $post ) ) {
                $regenerated_count++;
                $processed_ids[] = $post_id;
            }
        }

        // Synced patterns
        foreach ( $content_detector->scan_synced_patterns_for_constructor_blocks() as $result ) {
            $post_id = $result['pattern_id'];
            if ( in_array( $post_id, $processed_ids, true ) ) continue;
            $post = get_post( $post_id );
            if ( $post && $this->manager->process_post_for_css( $post_id, $post ) ) {
                $regenerated_count++;
                $processed_ids[] = $post_id;
            }
        }

        wp_send_json_success( [
            'message'           => sprintf(
                /* translators: %d number of regenerated files */
                __( '%d CSS files regenerated successfully!', 'arcanov-wp-enhancer' ),
                $regenerated_count
            ),
            'regenerated_count' => $regenerated_count,
        ] );
    }

    public function ajax_regenerate_single(): void {
        check_ajax_referer( 'arcanov_admin_nonce', 'nonce' );

        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( esc_html__( 'Insufficient permissions.', 'arcanov-wp-enhancer' ) );
        }

        $post_id = (int) ( $_POST['post_id'] ?? 0 );
        if ( ! $post_id ) {
            wp_send_json_error( [ 'message' => __( 'Invalid post ID.', 'arcanov-wp-enhancer' ) ] );
        }

        $post = get_post( $post_id );
        if ( ! $post ) {
            wp_send_json_error( [ 'message' => __( 'Post not found.', 'arcanov-wp-enhancer' ) ] );
        }

        $result = $this->manager->process_post_for_css( $post_id, $post );

        if ( $result ) {
            wp_send_json_success( [ 'message' => __( 'CSS file regenerated successfully.', 'arcanov-wp-enhancer' ) ] );
        } else {
            wp_send_json_error( [ 'message' => __( 'CSS generation failed — no Constructor blocks found.', 'arcanov-wp-enhancer' ) ] );
        }
    }

    public function ajax_delete_css_file(): void {
        check_ajax_referer( 'arcanov_admin_nonce', 'nonce' );

        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( esc_html__( 'Insufficient permissions.', 'arcanov-wp-enhancer' ) );
        }

        $post_id = (int) ( $_POST['post_id'] ?? 0 );
        if ( ! $post_id ) {
            wp_send_json_error( [ 'message' => __( 'Invalid post ID.', 'arcanov-wp-enhancer' ) ] );
        }

        $post       = get_post( $post_id );
        $post_title = $post ? $post->post_title : "ID: {$post_id}";

        $deleted = $this->manager->get_file_manager()->delete_css_file( $post_id );

        if ( $deleted ) {
            wp_send_json_success( [
                'message' => sprintf(
                    /* translators: %s post title */
                    __( 'CSS file deleted for: %s', 'arcanov-wp-enhancer' ),
                    $post_title
                ),
            ] );
        } else {
            wp_send_json_error( [
                'message' => sprintf(
                    /* translators: %s post title */
                    __( 'No CSS file found for: %s', 'arcanov-wp-enhancer' ),
                    $post_title
                ),
            ] );
        }
    }

    public function ajax_cleanup_orphaned_files(): void {
        check_ajax_referer( 'arcanov_admin_nonce', 'nonce' );

        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( esc_html__( 'Insufficient permissions.', 'arcanov-wp-enhancer' ) );
        }

        $count = $this->manager->get_file_manager()->cleanup_orphaned_files();

        wp_send_json_success( [
            'message' => sprintf(
                /* translators: %d number of removed files */
                __( '%d orphaned files removed.', 'arcanov-wp-enhancer' ),
                $count
            ),
            'cleared_count' => $count,
        ] );
    }

    public function ajax_get_constructor_stats(): void {
        check_ajax_referer( 'arcanov_admin_nonce', 'nonce' );

        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( esc_html__( 'Insufficient permissions.', 'arcanov-wp-enhancer' ) );
        }

        $stats = ( new ContentDetector() )->get_constructor_usage_stats();
        wp_send_json_success( [ 'stats' => $stats ] );
    }

    public function ajax_materialize_templates(): void {
        check_ajax_referer( 'arcanov_admin_nonce', 'nonce' );

        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( esc_html__( 'Insufficient permissions.', 'arcanov-wp-enhancer' ) );
        }

        $count = ( new TemplateScanner() )->materialize_all_theme_templates();

        wp_send_json_success( [
            'message' => sprintf(
                /* translators: %d number of materialized templates */
                __( '%d templates materialized successfully!', 'arcanov-wp-enhancer' ),
                $count
            ),
            'materialized_count' => $count,
        ] );
    }
}