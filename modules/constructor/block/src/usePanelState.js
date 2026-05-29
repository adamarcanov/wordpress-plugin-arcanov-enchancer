/**
 * usePanelState — persists Inspector panel open/closed state + scroll position
 * across block selection changes, using sessionStorage.
 */

import { useState, useRef, useCallback, useEffect } from '@wordpress/element';

const STORAGE_KEY = 'acv_constructor_panel_state';

const DEFAULT_OPEN = new Set([
    'alignment',
    'sizing',
    'spacing',
]);

function readState() {
    try {
        const raw = sessionStorage.getItem( STORAGE_KEY );
        return raw ? JSON.parse( raw ) : null;
    } catch { return null; }
}

function writeState( state ) {
    try {
        sessionStorage.setItem( STORAGE_KEY, JSON.stringify( state ) );
    } catch {}
}

function getInitialPanels() {
    const saved = readState();
    return saved?.panels ?? {};
}

function getInitialScroll() {
    const saved = readState();
    return saved?.scroll ?? 0;
}

export function usePanelState() {
    const [ panels, setPanels ] = useState( getInitialPanels );
    const scrollRef  = useRef( null );
    const scrollTimer = useRef( null );
    const scrollPos  = useRef( getInitialScroll() );

    // Restore scroll on mount
    useEffect( () => {
        const el = scrollRef.current;
        if ( ! el || ! scrollPos.current ) return;
        const t = setTimeout( () => { el.scrollTop = scrollPos.current; }, 80 );
        return () => clearTimeout( t );
    }, [] );

    // Track scroll — debounced save
    useEffect( () => {
        const el = scrollRef.current;
        if ( ! el ) return;

        const onScroll = () => {
            clearTimeout( scrollTimer.current );
            scrollTimer.current = setTimeout( () => {
                scrollPos.current = el.scrollTop;
                writeState( { panels, scroll: el.scrollTop } );
            }, 150 );
        };

        el.addEventListener( 'scroll', onScroll, { passive: true } );
        return () => {
            el.removeEventListener( 'scroll', onScroll );
            clearTimeout( scrollTimer.current );
        };
    }, [ panels ] );

    const isOpen = useCallback( ( panelKey ) => {
        if ( panels[ panelKey ] !== undefined ) return panels[ panelKey ];
        return DEFAULT_OPEN.has( panelKey );
    }, [ panels ] );

    const toggle = useCallback( ( panelKey ) => () => {
        setPanels( prev => {
            const current = prev[ panelKey ] !== undefined
                ? prev[ panelKey ]
                : DEFAULT_OPEN.has( panelKey );
            const next = { ...prev, [ panelKey ]: ! current };
            writeState( { panels: next, scroll: scrollPos.current } );
            return next;
        } );
    }, [] );

    return { isOpen, toggle, scrollRef };
}