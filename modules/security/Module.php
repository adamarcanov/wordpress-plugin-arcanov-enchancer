<?php

namespace ArcanovWPEnhancer\Modules\Security;

use ArcanovWPEnhancer\Core\ModuleInterface;

/**
 * Security module — stub.
 *
 * Premium module: requires active license to boot.
 * Full implementation follows after v1.0.0 release.
 */
class Module implements ModuleInterface {

    public function get_id(): string {
        return 'security';
    }

    public function get_name(): string {
        return 'Arcanov Security';
    }

    public function get_version(): string {
        return '0.1.0';
    }

    public function is_free(): bool {
        return false;
    }

    public function boot(): void {
        // TODO: implement security module boot
        // register_activation_hook, boot ArcanovSecurity, mount SecurityAdminMenu
    }
}
