<?php

namespace ArcanovWPEnhancer\Core;

/**
 * Discovers modules and boots them after license check.
 */
class Loader {

    /** @var ModuleInterface[] */
    private array $modules = [];

    /**
     * Register a module instance.
     */
    public function register( ModuleInterface $module ): void {
        $this->modules[ $module->get_id() ] = $module;
    }

    /**
     * Boot all registered modules that pass the license check.
     */
    public function boot(): void {
        foreach ( $this->modules as $module ) {
            if ( $module->is_free() || License::is_active( $module->get_id() ) ) {
                $module->boot();
            }
        }
    }

    /**
     * Return all registered modules — used by admin dashboard to show status.
     *
     * @return ModuleInterface[]
     */
    public function get_modules(): array {
        return $this->modules;
    }

    /**
     * Check whether a specific module is loaded and licensed.
     */
    public function is_active( string $module_id ): bool {
        if ( ! isset( $this->modules[ $module_id ] ) ) {
            return false;
        }

        $module = $this->modules[ $module_id ];

        return $module->is_free() || License::is_active( $module_id );
    }
}
