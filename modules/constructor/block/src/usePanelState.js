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
		if ( ! isSelected ) return;

		const sidebar = getSidebar();
		if ( ! sidebar ) return;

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

	// panel open state
	const isOpen = useCallback( panelKey => {
		if (panels[panelKey] !== undefined) return panels[panelKey];
		return DEFAULT_OPEN.has(panelKey);
	}, [panels]);

	// panel open/close method
	const toggle = useCallback((panelKey) => () => {
		setPanels( prev => {
			const current = prev[panelKey] !== undefined
				? prev[panelKey]
				: DEFAULT_OPEN.has(panelKey);
			return { ...prev, [panelKey]: !current };
		});
	}, []);

	if ( !isSelected ) return { isOpen: () => true, toggle: () => () => {}, registerPanel: () => {} };

	// // Keep panels in a ref so saveAnchor can always access current state
	// const panelsRef = useRef(panels);
	// useEffect(() => {
	// 	panelsRef.current = panels;
	// }, [panels]);

	// // ── SAVE: Find which panel intersects sidebar top edge ─────────────────────
	// const saveAnchor = useCallback(() => {
	// 	const sidebar = getSidebar();
	// 	if (!sidebar) return;

	// 	const sidebarScrollTop = sidebar.scrollTop;
	// 	const sidebarRect = sidebar.getBoundingClientRect();
	// 	const sidebarTopEdge = sidebarRect.top;

	// 	// log('─────────────────────────────────────');
	// 	// log('SAVE ANCHOR');
	// 	// log('Sidebar scrollTop:', sidebarScrollTop);
	// 	// log('Sidebar top edge (viewport):', sidebarTopEdge);
	// 	// log('Registered panels:', Object.keys(panelEls.current));
	// 	// log('Panel count:', Object.keys(panelEls.current).length);

	// 	// Find panel that intersects the top edge
	// 	let bestPanel = null;
	// 	let bestOffset = 0;

	// 	Object.entries(panelEls.current).forEach(([key, el]) => {
	// 		if (!el) return;

	// 		const rect = el.getBoundingClientRect();
	// 		const panelTop = rect.top;
	// 		const panelBottom = rect.bottom;

	// 		// Check if this panel intersects the sidebar top edge
	// 		const intersects = panelTop <= sidebarTopEdge && panelBottom > sidebarTopEdge;

	// 		// log(`Panel "${key}":`, {
	// 		// 	top: panelTop,
	// 		// 	bottom: panelBottom,
	// 		// 	height: rect.height,
	// 		// 	intersects
	// 		// });

	// 		if (intersects) {
	// 			// Calculate offset from panel's top edge to sidebar's top edge
	// 			const offsetFromPanelTop = sidebarTopEdge - panelTop;
	// 			bestPanel = key;
	// 			bestOffset = offsetFromPanelTop;
	// 			// log(`  ✓ This panel intersects! Offset from panel top: ${offsetFromPanelTop}px`);
	// 		}
	// 	});

	// 	if (bestPanel) {
	// 		scrollAnchor.current = {
	// 			panelKey: bestPanel,
	// 			offsetInPanel: bestOffset
	// 		};
	// 		log('Saved anchor:', scrollAnchor.current);
	// 		writeState({ panels: panelsRef.current, scrollAnchor: scrollAnchor.current });
	// 	} else {
	// 		// log('No panel intersects the top edge');
	// 	}
	// }, []); // No dependencies - always uses current refs

	// // ── RESTORE: Scroll to saved position ───────────────────────────────────────
	// const restoreScroll = useCallback(() => {
	// 	const anchor = scrollAnchor.current;
	// 	if (!anchor) {
	// 		log('restoreScroll: no anchor to restore');
	// 		return;
	// 	}

	// 	const sidebar = getSidebar();
	// 	if (!sidebar) {
	// 		log('restoreScroll: no sidebar found');
	// 		return;
	// 	}

	// 	const panelEl = panelEls.current[anchor.panelKey];
	// 	if (!panelEl) {
	// 		log('restoreScroll: panel not found:', anchor.panelKey);
	// 		return;
	// 	}

	// 	// log('─────────────────────────────────────');
	// 	// log('RESTORE SCROLL');
	// 	// log('Target panel:', anchor.panelKey);
	// 	// log('Offset in panel:', anchor.offsetInPanel);

	// 	const sidebarRect = sidebar.getBoundingClientRect();
	// 	const panelRect = panelEl.getBoundingClientRect();

	// 	// Calculate how much to scroll:
	// 	// We want panelTop + offsetInPanel to align with sidebar top edge
	// 	// scrollTop = (panel position in document) - (sidebar position in document) - offsetInPanel
	// 	const currentScrollTop = sidebar.scrollTop;
	// 	const panelTopRelativeToSidebar = panelRect.top - sidebarRect.top + currentScrollTop;
	// 	const targetScrollTop = panelTopRelativeToSidebar - anchor.offsetInPanel;

	// 	// log('Panel top (relative to sidebar):', panelTopRelativeToSidebar);
	// 	// log('Target scrollTop:', targetScrollTop);
	// 	// log('Current scrollTop:', currentScrollTop);

	// 	sidebar.scrollTop = targetScrollTop;

	// 	// log('Scrolled to:', sidebar.scrollTop);
	// }, []);

	// // ── Attach scroll listener ──────────────────────────────────────────────────

	// const attachScrollListener = useCallback(() => {
	// 	const sidebar = getSidebar();

	// 	log('gaybar', sidebar)

	// 	if (!sidebar) return false;
	// 	if (sidebarRef.current === sidebar) return true; // Already attached to this sidebar

	// 	// Detach from old sidebar
	// 	if (sidebarRef.current && scrollHandlerRef.current) {
	// 		sidebarRef.current.removeEventListener('scroll', scrollHandlerRef.current);
	// 	}

	// 	const handler = () => {
	// 		clearTimeout(scrollTimer.current);
	// 		scrollTimer.current = setTimeout(saveAnchor, 150);
	// 	};

	// 	sidebar.addEventListener('scroll', handler, { passive: true });
	// 	sidebarRef.current = sidebar;
	// 	scrollHandlerRef.current = handler;

	// 	return true;
	// }, [saveAnchor]);

	// // // ── Initialize on mount ─────────────────────────────────────────────────────
	// useEffect(() => {
	// 	setTimeout(restoreScroll, 200);

	// 	return () => {
	// 		if (sidebarRef.current && scrollHandlerRef.current) {
	// 			sidebarRef.current.removeEventListener('scroll', scrollHandlerRef.current);
	// 		}
	// 		clearTimeout(scrollTimer.current);
	// 	};
	// }, []);

	// // ── Re-attach when saveAnchor changes ───────────────────────────────────────
	// useEffect(() => {
	// 	attachScrollListener();
	// }, [attachScrollListener]);

	// // ── Restore scroll when clientId changes (block selection changed) ──────────
	// const prevClientIdRef = useRef(clientId);
	// useEffect(() => {
	// 	// Only restore if clientId actually changed (block switched)
	// 	if (prevClientIdRef.current !== clientId && prevClientIdRef.current !== undefined) {
	// 		log('BLOCK CHANGED - clientId:', clientId);
	// 		log('Previous clientId:', prevClientIdRef.current);

	// 		// Wait for panels to render, then restore
	// 		setTimeout(() => restoreScroll(), 100);
	// 	}
	// 	prevClientIdRef.current = clientId;
	// }, [clientId]);

	// // ── Save panels state ───────────────────────────────────────────────────────
	// useEffect(() => {
	// 	writeState({ panels, scrollAnchor: scrollAnchor.current });
	// }, [panels]);

	return { isOpen, toggle, registerPanel };
}