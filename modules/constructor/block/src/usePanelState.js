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
	if (DEBUG) console.log(`[usePanelState] ${new Date().toLocaleTimeString()}`, ...args);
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

let prevClientId = null;
let animation;

export function usePanelState(clientId, isSelected) {
	const saved = readState();
	const [panels, setPanels] = useState(saved?.panels ?? {});

	const scrollAnchor = useRef(saved?.scrollAnchor ?? null);
	const panelEls = useRef({});
	// const scrollTimer = useRef(null);
	const panelsRef = useRef(panels);
	const isRestoring = useRef(false);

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
		if ( isRestoring.current ) return;
		const sidebar = getSidebar();
		if ( !sidebar ) return;

		const sidebarTopEdge = sidebar.getBoundingClientRect().top;
		let bestPanel = null;
		let bestOffset = 0;

		Object.entries( panelEls.current ).forEach( ( [ key, el ] ) => {
			if ( !el ) return;
			const rect = el.getBoundingClientRect();
			if ( rect.top <= sidebarTopEdge && rect.bottom > sidebarTopEdge ) {
				bestPanel = key;
				bestOffset = sidebarTopEdge - rect.top;
			}
		} );

		if ( !bestPanel ) return;

		scrollAnchor.current = { panelKey: bestPanel, offsetInPanel: bestOffset };
		writeState( { panels: panelsRef.current, scrollAnchor: scrollAnchor.current } );
		log( 'SAVE', scrollAnchor.current );
	}, [] );

	// ── Attach scroll listener when selected ────────────────────────────────
	useEffect( () => {
		if ( !isSelected ) return;

		const sidebar = getSidebar();
		if ( !sidebar ) return;
	
		cancelAnimationFrame(animation); // Stop tracking scroll of previous sidebar

		let lastScrollY = sidebar.scrollTop;
		const trackScroll = () => {
			const currentScrollY = sidebar.scrollTop;
			if (currentScrollY !== lastScrollY) {
				saveAnchor();
				lastScrollY = currentScrollY;
			}
			animation = requestAnimationFrame(trackScroll);
		};
		animation = requestAnimationFrame(trackScroll);

	}, [ isSelected ] );

	// ── Restore scroll ──────────────────────────────────────────────────────
	const restoreScroll = useCallback( () => {
		const state = readState();
		const anchor = state?.scrollAnchor;
		if ( !anchor ) { log( 'restore: no anchor' ); return }

		const sidebar = getSidebar();
		if ( !sidebar ) { log( 'restore: no sidebar' ); return }

		const panelEl = panelEls.current[ anchor.panelKey ];
		if ( !panelEl ) { log( 'restore: panel not found', anchor.panelKey ); return }

		const sidebarRect = sidebar.getBoundingClientRect();
		const panelRect = panelEl.getBoundingClientRect();
		const panelTopRelativeToSidebar = panelRect.top - sidebarRect.top + sidebar.scrollTop;
		const targetScrollTop = parseInt(panelTopRelativeToSidebar - anchor.offsetInPanel);

		// widthout sidebar.scrollTop
		// const targetScrollTop = parseInt( panelRect.top - sidebarRect.top + anchor.offsetInPanel );

		log( 'sidebarRect', sidebarRect.top )
		log( 'panelRect', panelRect.top, panelEl.getAttribute('data-panel') )

		log( 'sidebar.scrollTop', sidebar.scrollTop )
		log( 'panelTopRelativeToSidebar', panelTopRelativeToSidebar )
		log( 'anchor.offsetInPanel', anchor.offsetInPanel )

		log( 'RESTORE', anchor, '->', targetScrollTop );

		isRestoring.current = true;
		sidebar.scrollTop = targetScrollTop;
		setTimeout( () => { isRestoring.current = false; }, 300 );

	}, [ prevClientId ] );

	// ── Detect clientId change ───────────────────────────────────────────────
	useEffect( () => {
		if ( !isSelected ) return;
		if ( prevClientId === clientId ) return;
		log( 'clientId changed:', prevClientId, '->', clientId );
		prevClientId = clientId;
		restoreScroll()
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