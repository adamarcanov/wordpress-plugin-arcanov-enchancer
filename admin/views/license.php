<?php
/**
 * Core admin view — License
 *
 * Variables passed from AdminMenu::render_license():
 *   $license_key  string
 *   $saved        bool (optional)
 */

if ( ! defined( 'ABSPATH' ) ) exit;
?>
<div class="wrap acv-admin">
    <h1><?php esc_html_e( 'License', 'arcanov-wp-enhancer' ); ?></h1>

    <?php if ( ! empty( $saved ) ) : ?>
        <div class="notice notice-success is-dismissible">
            <p><?php esc_html_e( 'License key saved.', 'arcanov-wp-enhancer' ); ?></p>
        </div>
    <?php endif; ?>

    <div class="acv-dashboard">
        <p>
            <?php esc_html_e( 'Enter your license key from', 'arcanov-wp-enhancer' ); ?>
            <a href="https://accounts.arcanov.com" target="_blank" rel="noopener">accounts.arcanov.com</a>.
            <?php esc_html_e( 'The license is per user and can cover multiple domains based on your plan.', 'arcanov-wp-enhancer' ); ?>
        </p>

        <form method="post">
            <?php wp_nonce_field( 'arcanov_save_license' ); ?>
            <table class="form-table">
                <tr>
                    <th scope="row">
                        <label for="arcanov_license_key"><?php esc_html_e( 'License Key', 'arcanov-wp-enhancer' ); ?></label>
                    </th>
                    <td>
                        <input
                            type="text"
                            id="arcanov_license_key"
                            name="arcanov_license_key"
                            value="<?php echo esc_attr( $license_key ); ?>"
                            class="regular-text"
                            placeholder="xxxx-xxxx-xxxx-xxxx"
                        />
                        <p class="description">
                            <?php esc_html_e( 'Leave empty to deactivate the license on this site.', 'arcanov-wp-enhancer' ); ?>
                        </p>
                    </td>
                </tr>
            </table>
            <?php submit_button( __( 'Save License Key', 'arcanov-wp-enhancer' ) ); ?>
        </form>
    </div>
</div>
