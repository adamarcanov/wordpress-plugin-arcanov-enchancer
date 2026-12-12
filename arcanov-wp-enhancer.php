<?php
/**
 * Plugin Name: Arcanov WP Enhancer
 * Plugin URI:  https://arcanov.com/wp-enhancer
 * Description: Modular WordPress enhancement suite — Constructor Block and more.
 * Version:     1.0.0
 * Author:      Adam Arcanov
 * Author URI:  https://arcanov.com
 * License:     GPL v2 or later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: arcanov-wp-enhancer
 * Domain Path: /languages
 * Requires at least: 6.0
 * Requires PHP: 8.0
 */

namespace ArcanovWPEnhancer;

if ( ! defined( 'ABSPATH' ) ) exit;

define( 'ARCANOV_WP_ENHANCER_VERSION', '1.0.0' );
define( 'ARCANOV_WP_ENHANCER_FILE',    __FILE__ );
define( 'ARCANOV_WP_ENHANCER_DIR',     plugin_dir_path( __FILE__ ) );
define( 'ARCANOV_WP_ENHANCER_URL',     plugin_dir_url( __FILE__ ) );

/**
 * PSR-4-style autoloader
 *
 * Namespace map:
 *   Core\Foo                          → core/Foo.php
 *   Modules\Constructor\Module        → modules/constructor/Module.php
 *   Modules\Constructor\Foo           → modules/constructor/includes/Foo.php
 *   Modules\Constructor\Admin\Foo     → modules/constructor/admin/Foo.php
 *   Modules\Security\Module           → modules/security/Module.php
 *   Modules\Security\Foo              → modules/security/includes/Foo.php
 *   Modules\Security\Admin\Foo        → modules/security/admin/Foo.php
 */
spl_autoload_register( function ( string $class ): void {
    if ( strpos( $class, 'ArcanovWPEnhancer\\' ) !== 0 ) {
        return;
    }

    $relative = substr( $class, strlen( 'ArcanovWPEnhancer\\' ) );
    $parts     = explode( '\\', $relative );

    if ( $parts[0] === 'Core' ) {
        // Core\Foo → core/Foo.php
        $file = ARCANOV_WP_ENHANCER_DIR . 'core/' . $parts[1] . '.php';

    } elseif ( $parts[0] === 'Modules' && isset( $parts[1] ) ) {
        $module = strtolower( $parts[1] );

        if ( ! isset( $parts[2] ) ) {
            return; // malformed
        }

        if ( $parts[2] === 'Admin' && isset( $parts[3] ) ) {
            // Modules\Constructor\Admin\Foo → modules/constructor/admin/Foo.php
            $file = ARCANOV_WP_ENHANCER_DIR . "modules/{$module}/admin/{$parts[3]}.php";

        } elseif ( $parts[2] === 'Module' ) {
            // Modules\Constructor\Module → modules/constructor/Module.php
            $file = ARCANOV_WP_ENHANCER_DIR . "modules/{$module}/Module.php";

        } else {
            // Modules\Constructor\Foo → modules/constructor/includes/Foo.php
            $file = ARCANOV_WP_ENHANCER_DIR . "modules/{$module}/includes/{$parts[2]}.php";
        }
    } else {
        return;
    }

    if ( file_exists( $file ) ) {
        require_once $file;
    }
} );

add_action( 'plugins_loaded', function (): void {
    $loader = new Core\Loader();
    $loader->register( new Modules\Constructor\Module() );
    // future: $loader->register( new Modules\Security\Module() );
    $loader->boot();

    if ( is_admin() ) {
        new Core\AdminMenu( $loader );
    }
} );
