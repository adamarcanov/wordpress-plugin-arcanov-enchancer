<?php
/**
 * Core admin view — Debug
 *
 * Variables passed from AdminMenu::render_debug():
 *   $entries          array   log entries (filtered or all)
 *   $registered       array   module_id => label
 *   $logger_settings  array   current settings
 *   $filter_module    string  current module filter
 */

if ( ! defined( 'ABSPATH' ) ) exit;
?>
<div class="wrap acv-admin">
    <h1><?php esc_html_e( 'Debug', 'arcanov-wp-enhancer' ); ?></h1>

    <div class="acv-dashboard">

        <form method="post" style="margin-bottom: 20px;">
            <?php wp_nonce_field( 'acv_debug_action' ); ?>

            <h2><?php esc_html_e( 'Logger Settings', 'arcanov-wp-enhancer' ); ?></h2>
            <p><?php esc_html_e( 'Select which modules to log. Requires WP_DEBUG and WP_DEBUG_LOG to be enabled.', 'arcanov-wp-enhancer' ); ?></p>

            <?php foreach ( $registered as $module_id => $label ) : ?>
                <label style="display:block; margin-bottom:6px;">
                    <input
                        type="checkbox"
                        name="acv_enabled_modules[]"
                        value="<?php echo esc_attr( $module_id ); ?>"
                        <?php checked( in_array( $module_id, $logger_settings['enabled_modules'] ?? [], true ) ); ?>
                    />
                    <?php echo esc_html( $label ); ?>
                </label>
            <?php endforeach; ?>

            <p>
                <button type="submit" name="acv_logger_settings" value="1" class="button button-primary">
                    <?php esc_html_e( 'Save Settings', 'arcanov-wp-enhancer' ); ?>
                </button>
            </p>
        </form>

        <hr />

        <h2><?php esc_html_e( 'Log Entries', 'arcanov-wp-enhancer' ); ?></h2>

        <!-- Module filter -->
        <form method="get" style="margin-bottom:12px;">
            <input type="hidden" name="page" value="arcanov-enhancer-debug" />
            <select name="module">
                <option value=""><?php esc_html_e( 'All modules', 'arcanov-wp-enhancer' ); ?></option>
                <?php foreach ( $registered as $module_id => $label ) : ?>
                    <option value="<?php echo esc_attr( $module_id ); ?>" <?php selected( $filter_module, $module_id ); ?>>
                        <?php echo esc_html( $label ); ?>
                    </option>
                <?php endforeach; ?>
            </select>
            <button type="submit" class="button"><?php esc_html_e( 'Filter', 'arcanov-wp-enhancer' ); ?></button>
        </form>

        <!-- Clear log -->
        <form method="post" style="margin-bottom:12px;">
            <?php wp_nonce_field( 'acv_debug_action' ); ?>
            <button type="submit" name="acv_clear_log" value="<?php echo esc_attr( $filter_module ); ?>" class="button">
                <?php echo $filter_module
                    ? esc_html__( 'Clear filtered entries', 'arcanov-wp-enhancer' )
                    : esc_html__( 'Clear all entries', 'arcanov-wp-enhancer' ); ?>
            </button>
        </form>

        <?php if ( empty( $entries ) ) : ?>
            <p><?php esc_html_e( 'No log entries found.', 'arcanov-wp-enhancer' ); ?></p>
        <?php else : ?>
            <table class="widefat striped">
                <thead>
                    <tr>
                        <th><?php esc_html_e( 'Module', 'arcanov-wp-enhancer' ); ?></th>
                        <th><?php esc_html_e( 'Level', 'arcanov-wp-enhancer' ); ?></th>
                        <th><?php esc_html_e( 'ms', 'arcanov-wp-enhancer' ); ?></th>
                        <th><?php esc_html_e( 'Message', 'arcanov-wp-enhancer' ); ?></th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ( array_reverse( $entries ) as $entry ) : ?>
                        <tr class="acv-log-row acv-log-row--<?php echo esc_attr( $entry['level'] ); ?>">
                            <td><?php echo esc_html( $entry['module'] ); ?></td>
                            <td><?php echo esc_html( strtoupper( $entry['level'] ) ); ?></td>
                            <td><?php echo esc_html( $entry['ms'] ); ?></td>
                            <td><?php echo esc_html( $entry['message'] ); ?></td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        <?php endif; ?>

    </div>
</div>
