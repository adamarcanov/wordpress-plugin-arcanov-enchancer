<?php
/**
 * Core admin view — Dashboard
 *
 * Variables passed from AdminMenu::render_dashboard():
 *   $modules  ModuleInterface[]
 */

if ( ! defined( 'ABSPATH' ) ) exit;
?>
<div class="wrap acv-admin">
    <h1><?php esc_html_e( 'Arcanov Enhancer', 'arcanov-wp-enhancer' ); ?></h1>

    <div class="acv-dashboard">
        <div class="acv-dashboard__header">
            <p><?php esc_html_e( 'Modular WordPress enhancement suite.', 'arcanov-wp-enhancer' ); ?></p>
        </div>

        <div class="acv-dashboard__grid">
            <?php foreach ( $modules as $module ) :
                $is_free   = $module->is_free();
                $is_active = $is_free || \ArcanovWPEnhancer\Core\License::is_active( $module->get_id() );
            ?>
            <div class="acv-card <?php echo $is_active ? 'acv-card--active' : 'acv-card--inactive'; ?>">
                <div class="acv-card__header">
                    <h3 class="acv-card__title"><?php echo esc_html( $module->get_name() ); ?></h3>
                    <span class="acv-card__badge <?php echo $is_free ? 'acv-card__badge--free' : 'acv-card__badge--premium'; ?>">
                        <?php echo $is_free ? esc_html__( 'Free', 'arcanov-wp-enhancer' ) : esc_html__( 'Premium', 'arcanov-wp-enhancer' ); ?>
                    </span>
                </div>
                <div class="acv-card__body">
                    <p class="acv-card__meta">
                        <?php esc_html_e( 'Version', 'arcanov-wp-enhancer' ); ?>: <?php echo esc_html( $module->get_version() ); ?>
                    </p>
                    <?php if ( $is_active ) : ?>
                        <span class="acv-status acv-status--active">&#10003; <?php esc_html_e( 'Active', 'arcanov-wp-enhancer' ); ?></span>
                    <?php else : ?>
                        <span class="acv-status acv-status--inactive">&#10005; <?php esc_html_e( 'Inactive — license required', 'arcanov-wp-enhancer' ); ?></span>
                    <?php endif; ?>
                </div>
            </div>
            <?php endforeach; ?>
        </div>

        <p>
            <a href="<?php echo esc_url( admin_url( 'admin.php?page=arcanov-enhancer-license' ) ); ?>" class="button">
                <?php esc_html_e( 'Manage License', 'arcanov-wp-enhancer' ); ?>
            </a>
        </p>
    </div>
</div>
