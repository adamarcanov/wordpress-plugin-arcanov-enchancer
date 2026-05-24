<?php
/**
 * Constructor admin page view
 *
 * Variables passed from ConstructorAdminMenu::render_page():
 *   $manager          ConstructorManager
 *   $file_manager     FileManager
 *   $content_detector ContentDetector
 */

if ( ! defined( 'ABSPATH' ) ) exit;

use ArcanovWPEnhancer\Modules\Constructor\BreakpointSettings;

// ── Handle breakpoint save ────────────────────────────────────────────────────
$bp_saved = false;
$bp_error = '';

if (
    isset( $_POST['acv_save_breakpoints'] )
    && check_admin_referer( 'acv_constructor_settings' )
) {
    $tablet = isset( $_POST['tablet_breakpoint'] ) ? (int) $_POST['tablet_breakpoint'] : 0;
    $mobile = isset( $_POST['mobile_breakpoint'] ) ? (int) $_POST['mobile_breakpoint'] : 0;

    if ( $tablet < 300 || $tablet > 2000 ) {
        $bp_error = __( 'Tablet breakpoint must be between 300 and 2000 px.', 'arcanov-wp-enhancer' );
    } elseif ( $mobile < 200 || $mobile > 1200 ) {
        $bp_error = __( 'Mobile breakpoint must be between 200 and 1200 px.', 'arcanov-wp-enhancer' );
    } else {
        BreakpointSettings::update_settings( [
            'tablet_breakpoint' => $tablet,
            'mobile_breakpoint' => $mobile,
        ] );
        $bp_saved = true;
    }
}

// ── Data ──────────────────────────────────────────────────────────────────────
$raw_stats   = $file_manager->get_storage_stats();
$file_stats  = [
    'total_files'           => $raw_stats['file_count']          ?? 0,
    'total_size_formatted'  => $raw_stats['total_size_formatted'] ?? '0 B',
    'directory'             => $raw_stats['directory']            ?? '',
];

$base_dir         = $file_manager->get_base_dir();
$dir_exists       = file_exists( $base_dir );
$dir_writable     = $dir_exists && is_writable( $base_dir );

$usage_stats      = $content_detector->get_constructor_usage_stats();
$bp               = BreakpointSettings::get_current_settings();

// Detailed CSS files
global $wpdb;
$css_rows = $wpdb->get_results( "
    SELECT p.ID, p.post_type, p.post_title, p.post_name, pm.meta_value AS css_file_info
    FROM {$wpdb->posts} p
    INNER JOIN {$wpdb->postmeta} pm ON p.ID = pm.post_id
    WHERE pm.meta_key = '_constructor_css_file'
    AND p.post_status IN ('publish','private','draft','auto-draft')
    ORDER BY p.post_type, p.post_title
" );

$category_labels = [
    'post'             => __( 'Posts', 'arcanov-wp-enhancer' ),
    'page'             => __( 'Pages', 'arcanov-wp-enhancer' ),
    'wp_template'      => __( 'Templates', 'arcanov-wp-enhancer' ),
    'wp_template_part' => __( 'Template Parts', 'arcanov-wp-enhancer' ),
    'wp_block'         => __( 'Synced Patterns', 'arcanov-wp-enhancer' ),
];

$files_by_type = [];
foreach ( $css_rows as $row ) {
    $info     = maybe_unserialize( $row->css_file_info );
    $filename = is_array( $info ) ? ( $info['filename'] ?? '' ) : (string) $info;
    $size     = is_array( $info ) ? ( $info['size'] ?? 0 ) : 0;
    $path     = trailingslashit( $base_dir ) . $filename;

    $files_by_type[ $row->post_type ][] = [
        'post_id'            => $row->ID,
        'post_title'         => $row->post_title ?: $row->post_name,
        'filename'           => $filename,
        'file_exists'        => file_exists( $path ),
        'file_size_formatted'=> $size ? size_format( $size ) : '—',
        'file_url'           => $file_manager->get_base_url() . $filename,
    ];
}
?>

<div class="wrap acv-admin">
    <h1><?php esc_html_e( 'Constructor', 'arcanov-wp-enhancer' ); ?></h1>

    <?php if ( $bp_saved ) : ?>
        <div class="notice notice-success is-dismissible">
            <p><?php esc_html_e( 'Breakpoint settings saved.', 'arcanov-wp-enhancer' ); ?></p>
        </div>
    <?php elseif ( $bp_error ) : ?>
        <div class="notice notice-error is-dismissible">
            <p><?php echo esc_html( $bp_error ); ?></p>
        </div>
    <?php endif; ?>

    <!-- ═══════════════════════════════════════════════════════════════════════
         SECTION 1 — System Status
    ════════════════════════════════════════════════════════════════════════ -->
    <div class="acv-section">
        <h2><?php esc_html_e( 'System Status', 'arcanov-wp-enhancer' ); ?></h2>

        <div class="acv-status-grid">

            <!-- CSS Directory -->
            <div class="acv-status-item <?php echo ( $dir_exists && $dir_writable ) ? 'acv-status-item--success' : 'acv-status-item--error'; ?>">
                <span class="dashicons dashicons-portfolio acv-status-item__icon"></span>
                <div class="acv-status-item__body">
                    <strong><?php esc_html_e( 'CSS Directory', 'arcanov-wp-enhancer' ); ?></strong>
                    <p>
                        <?php if ( $dir_exists && $dir_writable ) : ?>
                            <?php esc_html_e( 'Ready and writable', 'arcanov-wp-enhancer' ); ?>
                        <?php elseif ( $dir_exists ) : ?>
                            <?php esc_html_e( 'Exists but not writable', 'arcanov-wp-enhancer' ); ?>
                        <?php else : ?>
                            <?php esc_html_e( 'Does not exist', 'arcanov-wp-enhancer' ); ?>
                        <?php endif; ?>
                    </p>
                    <code><?php echo esc_html( str_replace( ABSPATH, '/', $base_dir ) ); ?></code>
                </div>
            </div>

            <!-- CSS Files -->
            <div class="acv-status-item <?php echo $file_stats['total_files'] > 0 ? 'acv-status-item--success' : 'acv-status-item--warning'; ?>">
                <span class="dashicons dashicons-media-document acv-status-item__icon"></span>
                <div class="acv-status-item__body">
                    <strong><?php esc_html_e( 'CSS Files', 'arcanov-wp-enhancer' ); ?></strong>
                    <p>
                        <?php printf(
                            /* translators: 1: file count 2: formatted size */
                            esc_html__( '%1$d files (%2$s)', 'arcanov-wp-enhancer' ),
                            $file_stats['total_files'],
                            $file_stats['total_size_formatted']
                        ); ?>
                    </p>
                </div>
            </div>

            <!-- System info -->
            <div class="acv-status-item acv-status-item--info">
                <span class="dashicons dashicons-info acv-status-item__icon"></span>
                <div class="acv-status-item__body">
                    <strong><?php esc_html_e( 'System v1.0', 'arcanov-wp-enhancer' ); ?></strong>
                    <p><?php esc_html_e( 'Meta-based file verification. Cache-free operation.', 'arcanov-wp-enhancer' ); ?></p>
                </div>
            </div>

        </div><!-- /.acv-status-grid -->

        <h3><?php esc_html_e( 'Content Management', 'arcanov-wp-enhancer' ); ?></h3>
        <div class="acv-actions">
            <div class="acv-action-group">
                <strong><?php esc_html_e( 'Bulk Operations', 'arcanov-wp-enhancer' ); ?></strong>
                <p><?php esc_html_e( 'Regenerate CSS files for all content containing Constructor blocks.', 'arcanov-wp-enhancer' ); ?></p>
                <button type="button" class="button button-primary" id="acv-bulk-regenerate">
                    <span class="dashicons dashicons-update"></span>
                    <?php esc_html_e( 'Regenerate All CSS', 'arcanov-wp-enhancer' ); ?>
                </button>
            </div>
            <div class="acv-action-group">
                <strong><?php esc_html_e( 'File Maintenance', 'arcanov-wp-enhancer' ); ?></strong>
                <p><?php esc_html_e( 'Remove orphaned CSS files with no corresponding post meta.', 'arcanov-wp-enhancer' ); ?></p>
                <button type="button" class="button" id="acv-cleanup-orphaned">
                    <span class="dashicons dashicons-trash"></span>
                    <?php esc_html_e( 'Cleanup Orphaned Files', 'arcanov-wp-enhancer' ); ?>
                </button>
            </div>
        </div>

        <h3><?php esc_html_e( 'Constructor Block Usage', 'arcanov-wp-enhancer' ); ?></h3>
        <div class="acv-stats-grid">
            <div class="acv-stat">
                <span class="acv-stat__number"><?php echo esc_html( $usage_stats['posts_with_constructor'] ); ?></span>
                <span class="acv-stat__label"><?php esc_html_e( 'Posts', 'arcanov-wp-enhancer' ); ?></span>
            </div>
            <div class="acv-stat">
                <span class="acv-stat__number"><?php echo esc_html( $usage_stats['templates_with_constructor'] ); ?></span>
                <span class="acv-stat__label"><?php esc_html_e( 'Templates', 'arcanov-wp-enhancer' ); ?></span>
            </div>
            <div class="acv-stat">
                <span class="acv-stat__number"><?php echo esc_html( $usage_stats['template_parts_with_constructor'] ); ?></span>
                <span class="acv-stat__label"><?php esc_html_e( 'Template Parts', 'arcanov-wp-enhancer' ); ?></span>
            </div>
            <div class="acv-stat">
                <span class="acv-stat__number"><?php echo esc_html( $usage_stats['synced_patterns_with_constructor'] ); ?></span>
                <span class="acv-stat__label"><?php esc_html_e( 'Synced Patterns', 'arcanov-wp-enhancer' ); ?></span>
            </div>
            <div class="acv-stat acv-stat--highlight">
                <span class="acv-stat__number"><?php echo esc_html( $usage_stats['total_constructor_blocks'] ); ?></span>
                <span class="acv-stat__label"><?php esc_html_e( 'Total Constructor Blocks', 'arcanov-wp-enhancer' ); ?></span>
            </div>
        </div>

    </div><!-- /.acv-section System Status -->


    <!-- ═══════════════════════════════════════════════════════════════════════
         SECTION 2 — Responsive Breakpoints
    ════════════════════════════════════════════════════════════════════════ -->
    <div class="acv-section">
        <h2><?php esc_html_e( 'Responsive Breakpoints', 'arcanov-wp-enhancer' ); ?></h2>

        <form method="post">
            <?php wp_nonce_field( 'acv_constructor_settings' ); ?>

            <table class="form-table">
                <tr>
                    <th scope="row">
                        <label for="acv-tablet-bp"><?php esc_html_e( 'Tablet', 'arcanov-wp-enhancer' ); ?></label>
                    </th>
                    <td>
                        <input
                            type="number"
                            id="acv-tablet-bp"
                            name="tablet_breakpoint"
                            value="<?php echo esc_attr( $bp['tablet_breakpoint'] ); ?>"
                            min="300" max="2000" step="1"
                            style="width:90px"
                        /> px
                        <span class="description">(300–2000 px) — @media (max-width: <?php echo esc_html( $bp['tablet_breakpoint'] ); ?>px)</span>
                    </td>
                </tr>
                <tr>
                    <th scope="row">
                        <label for="acv-mobile-bp"><?php esc_html_e( 'Mobile', 'arcanov-wp-enhancer' ); ?></label>
                    </th>
                    <td>
                        <input
                            type="number"
                            id="acv-mobile-bp"
                            name="mobile_breakpoint"
                            value="<?php echo esc_attr( $bp['mobile_breakpoint'] ); ?>"
                            min="200" max="1200" step="1"
                            style="width:90px"
                        /> px
                        <span class="description">(200–1200 px) — @media (max-width: <?php echo esc_html( $bp['mobile_breakpoint'] ); ?>px)</span>
                    </td>
                </tr>
            </table>

            <p class="description" style="margin-bottom:12px;">
                <strong><?php esc_html_e( 'Desktop:', 'arcanov-wp-enhancer' ); ?></strong> <?php echo esc_html( $bp['tablet_breakpoint'] + 1 ); ?>px <?php esc_html_e( 'and above', 'arcanov-wp-enhancer' ); ?> &nbsp;|&nbsp;
                <strong><?php esc_html_e( 'Tablet:', 'arcanov-wp-enhancer' ); ?></strong> <?php echo esc_html( $bp['mobile_breakpoint'] + 1 ); ?>–<?php echo esc_html( $bp['tablet_breakpoint'] ); ?>px &nbsp;|&nbsp;
                <strong><?php esc_html_e( 'Mobile:', 'arcanov-wp-enhancer' ); ?></strong> <?php echo esc_html( $bp['mobile_breakpoint'] ); ?>px <?php esc_html_e( 'and below', 'arcanov-wp-enhancer' ); ?>
            </p>

            <?php submit_button( __( 'Save Breakpoints', 'arcanov-wp-enhancer' ), 'primary', 'acv_save_breakpoints' ); ?>
        </form>

    </div><!-- /.acv-section Breakpoints -->


    <!-- ═══════════════════════════════════════════════════════════════════════
         SECTION 3 — CSS Files Details
    ════════════════════════════════════════════════════════════════════════ -->
    <div class="acv-section">
        <h2><?php esc_html_e( 'CSS Files Details', 'arcanov-wp-enhancer' ); ?></h2>

        <?php if ( empty( $files_by_type ) ) : ?>
            <p style="padding:20px"><?php esc_html_e( 'No CSS files found.', 'arcanov-wp-enhancer' ); ?></p>
        <?php else : ?>
            <?php foreach ( $files_by_type as $post_type => $files ) : ?>
                <div class="acv-file-category">
                    <h3>
                        <?php echo esc_html( $category_labels[ $post_type ] ?? ucfirst( $post_type ) ); ?>
                        <span class="acv-file-category__count">(<?php echo count( $files ); ?>)</span>
                    </h3>

                    <table class="widefat striped">
                        <thead>
                            <tr>
                                <th><?php esc_html_e( 'Content', 'arcanov-wp-enhancer' ); ?></th>
                                <th><?php esc_html_e( 'Size', 'arcanov-wp-enhancer' ); ?></th>
                                <th><?php esc_html_e( 'Actions', 'arcanov-wp-enhancer' ); ?></th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ( $files as $file ) : ?>
                                <tr>
                                    <td>
                                        <strong><?php echo esc_html( $file['post_title'] ); ?></strong>
                                        <br><small>ID: <?php echo esc_html( $file['post_id'] ); ?></small>
                                        <?php if ( ! $file['file_exists'] ) : ?>
                                            <br><em style="color:var(--acv-color-danger)"><?php esc_html_e( 'File missing', 'arcanov-wp-enhancer' ); ?></em>
                                        <?php endif; ?>
                                    </td>
                                    <td><?php echo esc_html( $file['file_size_formatted'] ); ?></td>
                                    <td>
                                        <button
                                            type="button"
                                            class="button button-small acv-regenerate-single"
                                            data-post-id="<?php echo esc_attr( $file['post_id'] ); ?>"
                                        ><?php esc_html_e( 'Regenerate', 'arcanov-wp-enhancer' ); ?></button>

                                        <?php if ( $file['file_exists'] ) : ?>
                                            <a
                                                href="<?php echo esc_url( $file['file_url'] ); ?>"
                                                target="_blank"
                                                rel="noopener"
                                                class="button button-small"
                                            ><?php esc_html_e( 'View', 'arcanov-wp-enhancer' ); ?></a>

                                            <button
                                                type="button"
                                                class="button button-small acv-delete-css"
                                                data-post-id="<?php echo esc_attr( $file['post_id'] ); ?>"
                                                style="color:var(--acv-color-danger)"
                                            ><?php esc_html_e( 'Delete', 'arcanov-wp-enhancer' ); ?></button>
                                        <?php endif; ?>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            <?php endforeach; ?>
        <?php endif; ?>

    </div><!-- /.acv-section CSS Files -->

</div><!-- /.wrap -->
