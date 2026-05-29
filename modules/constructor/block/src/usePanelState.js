/**
 * usePanelState — persists Inspector panel state + scroll position
 *
 * Goal: When block is active, track which panel intersects the top edge of the sidebar
 * and at what offset, so when switching blocks we can restore to the same visual position.
 */

import { useState, useRef, useCallback, useEffect } from '@wordpress/element';

const STORAGE_KEY = 'acv_constructor_panel_state';
const DEBUG = true; // Set to false to disable logs

function log(...args) {
	if (DEBUG) console.log('[usePanelState]', ...args);
}

const DEFAULT_OPEN = new Set([
	'alignment', 'position', 'sizing', 'spacing',
	'background', 'typography', 'shadow',
]);

function readState() {
	try {
		const raw = sessionStorage.getItem(STORAGE_KEY);
		return raw ? JSON.parse(raw) : {};
	} catch {
		return null;
	}
}

function writeState(state) {
	try {
		sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
	} catch {}
}

const SIDEBAR_SEL = '.interface-complementary-area.editor-sidebar';

function getSidebar() {
	return document.querySelector(SIDEBAR_SEL);
}

export function usePanelState(clientId, isSelected) {
	const saved = readState();
	const [panels, setPanels] = useState(saved?.panels ?? {});

	const scrollAnchor = useRef(saved?.scrollAnchor ?? null);
	const panelEls = useRef({});
	const scrollTimer = useRef(null);
	const sidebarRef = useRef(null);
	const scrollHandlerRef = useRef(null);
	const panelsRef = useRef(panels);
	const prevClientId = useRef(clientId);

	useEffect( () => { panelsRef.current = panels; }, [ panels ] );

	const registerPanel = useCallback( (panelKey, el) => {
		if (el) {
			panelEls.current[panelKey] = el;
		} else {
			delete panelEls.current[panelKey];
		}
	}, []);

	// ── Save anchor ──────────────────────────────────────────────────────────

	const saveAnchor = useCallback( () => {
		const sidebar = getSidebar();
		if ( ! sidebar ) return;

		const sidebarTopEdge = sidebar.getBoundingClientRect().top;
		let bestPanel = null;
		let bestOffset = 0;

		Object.entries( panelEls.current ).forEach( ( [ key, el ] ) => {
			if ( ! el ) return;
			const rect = el.getBoundingClientRect();
			if ( rect.top <= sidebarTopEdge && rect.bottom > sidebarTopEdge ) {
				bestPanel = key;
				bestOffset = sidebarTopEdge - rect.top;
			}
		} );

		if ( ! bestPanel ) return;

		scrollAnchor.current = { panelKey: bestPanel, offsetInPanel: bestOffset };
		writeState( { panels: panelsRef.current, scrollAnchor: scrollAnchor.current } );
		log( 'SAVE', scrollAnchor.current );
	}, [] );

	// ── Attach scroll listener when selected ────────────────────────────────

	useEffect( () => {
		if ( !isSelected ) return;

		const sidebar = getSidebar();
		if ( !sidebar ) return;

		const handler = () => {
			clearTimeout( scrollTimer.current );
			scrollTimer.current = setTimeout( saveAnchor, 150 );
		};

		sidebar.addEventListener( 'scroll', handler, { passive: true } );
		log( 'scroll listener attached' );

		return () => {
			sidebar.removeEventListener( 'scroll', handler );
			clearTimeout( scrollTimer.current );
		};
	}, [ isSelected, saveAnchor ] );

	// ── Detect clientId change ───────────────────────────────────────────────

	if ( isSelected ) console.log( clientId )

	useEffect( () => {
		if ( !isSelected ) return;
		log( prevClientId.current, clientId )
		
		if ( prevClientId.current === clientId ) return;
		prevClientId.current = clientId;
		log( 'clientId changed:', clientId );
	}, [ isSelected ] );

	// ── Panel open state ─────────────────────────────────────────────────────

	const isOpen = useCallback( panelKey => {
		if (panels[panelKey] !== undefined) return panels[panelKey];
		return DEFAULT_OPEN.has(panelKey);
	}, [panels]);

	// ── Panel open/close method ──────────────────────────────────────────────

	const toggle = useCallback((panelKey) => () => {
		setPanels( prev => {
			const current = prev[panelKey] !== undefined
				? prev[panelKey]
				: DEFAULT_OPEN.has(panelKey);
			return { ...prev, [panelKey]: !current };
		});
	}, []);

	return { isOpen, toggle, registerPanel };
}