<?php

namespace ArcanovWPEnhancer\Core;

/**
 * Contract that every module must implement.
 */
interface ModuleInterface {

    /**
     * Unique module identifier used for license checks and option keys.
     * Examples: 'constructor', 'security'
     */
    public function get_id(): string;

    /**
     * Human-readable module name shown in admin UI.
     */
    public function get_name(): string;

    /**
     * Semantic version string for this module.
     */
    public function get_version(): string;

    /**
     * Free modules always load regardless of license status.
     * Return false to require an active license before booting.
     */
    public function is_free(): bool;

    /**
     * Boot the module — register all WordPress hooks, actions, and filters here.
     * Called only after license check passes (or module is free).
     */
    public function boot(): void;
}
