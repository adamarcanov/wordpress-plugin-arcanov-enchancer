/**
 * Breakpoints — shared constants.
 * Imported by both index.js and helpers.js to avoid circular dependency.
 */

function getBreakpoints() {
    if ( typeof window.acvBreakpoints !== 'undefined' && window.acvBreakpoints.breakpoints ) {
        return window.acvBreakpoints.breakpoints;
    }
    return { Tablet: 1024, Mobile: 700 };
}

export const BREAKPOINT_MAX_WIDTH = getBreakpoints();