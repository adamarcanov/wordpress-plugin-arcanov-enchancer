const icons = {
    main: (
        <svg 
            version="1.1"
            x="0px" 
            y="0px"
            width="32px" 
            height="32px" 
            viewBox="0 0 32 32" 
            enable-background="new 0 0 32 32"
        >
            <g>
                <polygon points="4.58,2.656 2.679,2.656 2.679,4.557 2.679,27.348 2.679,29.248 2.679,29.25 19.758,29.25 19.758,27.348 
                    4.58,27.348 4.58,4.557 29.266,4.557 29.266,2.656 	"/>
                <polygon points="8.38,8.357 25.48,8.357 25.48,6.457 8.38,6.457 6.518,6.457 6.518,8.357 6.518,23.548 6.518,25.448 8.38,25.448 
                    25.48,25.448 25.48,23.548 8.38,23.548 	"/>
                <polygon points="12.15,12.155 19.77,12.155 19.77,10.254 12.15,10.254 10.288,10.254 10.288,12.155 10.288,19.748 10.288,21.648 
                    12.15,21.648 29.25,21.648 29.25,19.748 12.15,19.748 	"/>
            </g>
        </svg>
    ),
    wrap: (
        <svg 
            version="1.1"
            x="0px" 
            y="0px"
            width="32px" 
            height="32px" 
            viewBox="0 0 32 32" 
            enable-background="new 0 0 32 32"
        >
            <g>
                <polygon points="8.271,6.965 6.987,6.965 6.987,8.25 6.987,23.655 6.987,24.939 6.987,24.941 18.531,24.941 18.531,23.655 
                    8.271,23.655 8.271,8.25 24.958,8.25 24.958,6.965 	"/>
                <polygon points="10.84,10.818 22.399,10.818 22.399,9.534 10.84,9.534 9.582,9.534 9.582,10.818 9.582,21.087 9.582,22.371 
                    10.84,22.371 22.399,22.371 22.399,21.087 10.84,21.087 	"/>
                <polygon points="13.389,13.386 18.539,13.386 18.539,12.101 13.389,12.101 12.13,12.101 12.13,13.386 12.13,18.519 12.13,19.803 
                    13.389,19.803 24.947,19.803 24.947,18.519 13.389,18.519 	"/>
            </g>

            <polygon points="22.75,1.647 22.75,3.647 28.353,3.647 28.353,28.353 22.75,28.353 22.75,30.353 30.353,30.353 30.353,1.647 "/>
            <polygon points="3.647,28.353 3.647,3.647 9.25,3.647 9.25,1.647 1.647,1.647 1.647,30.353 9.25,30.353 9.25,28.353 "/>
        </svg>
    ),
    unwrap: (
        <svg 
            version="1.1"
            x="0px" 
            y="0px"
            width="32px" 
            height="32px" 
            viewBox="0 0 32 32" 
            enable-background="new 0 0 32 32"
        >
            <g>
                <polygon points="8.271,6.965 6.987,6.965 6.987,8.25 6.987,23.655 6.987,24.939 6.987,24.941 18.531,24.941 18.531,23.655 
                    8.271,23.655 8.271,8.25 24.958,8.25 24.958,6.965 	"/>
                <polygon points="10.84,10.818 22.399,10.818 22.399,9.534 10.84,9.534 9.582,9.534 9.582,10.818 9.582,21.087 9.582,22.371 
                    10.84,22.371 22.399,22.371 22.399,21.087 10.84,21.087 	"/>
                <polygon points="13.389,13.386 18.539,13.386 18.539,12.101 13.389,12.101 12.13,12.101 12.13,13.386 12.13,18.519 12.13,19.803 
                    13.389,19.803 24.947,19.803 24.947,18.519 13.389,18.519 	"/>
            </g>
            <g>
		        <rect x="15.06" y="-3.018" transform="matrix(0.7071 0.7071 -0.7071 0.7071 15.9222 -6.709)" fill="#ED1966" width="2" height="37.767"/>
            </g>
        </svg>
    ),

    // ── Flex direction + wrap icons ───────────────────────────────────────────

    dirRow: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="2" y="7" width="4" height="6" fill="currentColor" rx="1"/>
            <rect x="8" y="7" width="4" height="6" fill="currentColor" rx="1"/>
            <rect x="14" y="7" width="4" height="6" fill="currentColor" rx="1"/>
            <path d="M2 4 L18 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M15 2 L18 4 L15 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        </svg>
    ),
    dirRowWrap: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="2" y="4" width="3" height="4" fill="currentColor" rx="1"/>
            <rect x="7" y="4" width="3" height="4" fill="currentColor" rx="1"/>
            <rect x="12" y="4" width="3" height="4" fill="currentColor" rx="1"/>
            <rect x="2" y="12" width="3" height="4" fill="currentColor" rx="1"/>
            <path d="M17 4 L17 9 L5 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M7 7 L5 9 L7 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        </svg>
    ),
    dirColumn: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="7" y="2" width="6" height="4" fill="currentColor" rx="1"/>
            <rect x="7" y="8" width="6" height="4" fill="currentColor" rx="1"/>
            <rect x="7" y="14" width="6" height="4" fill="currentColor" rx="1"/>
            <path d="M4 2 L4 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M2 15 L4 18 L6 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        </svg>
    ),
    dirColumnWrap: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="2" y="2" width="4" height="3" fill="currentColor" rx="1"/>
            <rect x="2" y="7" width="4" height="3" fill="currentColor" rx="1"/>
            <rect x="2" y="12" width="4" height="3" fill="currentColor" rx="1"/>
            <rect x="10" y="2" width="4" height="3" fill="currentColor" rx="1"/>
            <path d="M8 17 L13 17 L13 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M11 3 L13 5 L15 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        </svg>
    ),
    dirRowReverse: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="2" y="7" width="4" height="6" fill="currentColor" rx="1"/>
            <rect x="8" y="7" width="4" height="6" fill="currentColor" rx="1"/>
            <rect x="14" y="7" width="4" height="6" fill="currentColor" rx="1"/>
            <path d="M2 4 L18 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M5 2 L2 4 L5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        </svg>
    ),
    dirRowReverseWrap: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="2" y="4" width="3" height="4" fill="currentColor" rx="1"/>
            <rect x="7" y="4" width="3" height="4" fill="currentColor" rx="1"/>
            <rect x="12" y="4" width="3" height="4" fill="currentColor" rx="1"/>
            <rect x="14" y="12" width="3" height="4" fill="currentColor" rx="1"/>
            <path d="M3 4 L3 9 L15 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M13 7 L15 9 L13 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        </svg>
    ),
    dirColumnReverse: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="7" y="2" width="6" height="4" fill="currentColor" rx="1"/>
            <rect x="7" y="8" width="6" height="4" fill="currentColor" rx="1"/>
            <rect x="7" y="14" width="6" height="4" fill="currentColor" rx="1"/>
            <path d="M4 2 L4 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M2 5 L4 2 L6 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        </svg>
    ),
    dirColumnReverseWrap: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="2" y="2" width="4" height="3" fill="currentColor" rx="1"/>
            <rect x="2" y="7" width="4" height="3" fill="currentColor" rx="1"/>
            <rect x="2" y="12" width="4" height="3" fill="currentColor" rx="1"/>
            <rect x="10" y="14" width="4" height="3" fill="currentColor" rx="1"/>
            <path d="M8 3 L13 3 L13 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M11 13 L13 15 L15 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        </svg>
    ),

    // ── Alignment icons ───────────────────────────────────────────────────────

    alignLeft: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="3" width="14" height="2" fill="currentColor" rx="1" opacity="0.3"/>
            <rect x="1" y="7" width="9" height="2" fill="currentColor" rx="1"/>
            <rect x="1" y="11" width="12" height="2" fill="currentColor" rx="1" opacity="0.6"/>
        </svg>
    ),
    alignCenter: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="3" width="14" height="2" fill="currentColor" rx="1" opacity="0.3"/>
            <rect x="3.5" y="7" width="9" height="2" fill="currentColor" rx="1"/>
            <rect x="2" y="11" width="12" height="2" fill="currentColor" rx="1" opacity="0.6"/>
        </svg>
    ),
    alignRight: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="3" width="14" height="2" fill="currentColor" rx="1" opacity="0.3"/>
            <rect x="6" y="7" width="9" height="2" fill="currentColor" rx="1"/>
            <rect x="3" y="11" width="12" height="2" fill="currentColor" rx="1" opacity="0.6"/>
        </svg>
    ),
    alignTop: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="1" width="14" height="1.5" fill="currentColor" rx="0.5"/>
            <rect x="3" y="3.5" width="4" height="9" fill="currentColor" rx="1"/>
            <rect x="9" y="3.5" width="4" height="6" fill="currentColor" rx="1" opacity="0.6"/>
        </svg>
    ),
    alignMiddle: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="7.25" width="14" height="1.5" fill="currentColor" rx="0.5"/>
            <rect x="3" y="3" width="4" height="10" fill="currentColor" rx="1"/>
            <rect x="9" y="5" width="4" height="6" fill="currentColor" rx="1" opacity="0.6"/>
        </svg>
    ),
    alignBottom: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="13.5" width="14" height="1.5" fill="currentColor" rx="0.5"/>
            <rect x="3" y="3.5" width="4" height="10" fill="currentColor" rx="1"/>
            <rect x="9" y="7.5" width="4" height="6" fill="currentColor" rx="1" opacity="0.6"/>
        </svg>
    ),
    alignStretch: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="1" width="14" height="1.5" fill="currentColor" rx="0.5"/>
            <rect x="1" y="13.5" width="14" height="1.5" fill="currentColor" rx="0.5"/>
            <rect x="3" y="3.5" width="4" height="9" fill="currentColor" rx="1"/>
            <rect x="9" y="3.5" width="4" height="9" fill="currentColor" rx="1" opacity="0.6"/>
        </svg>
    ),
    spaceBetween: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            {/* Space Between (poziomo): elementy na krańcach, równe odstępy między */}
            <rect x="2" y="7" width="3" height="6" fill="currentColor" rx="1"/>
            <rect x="8.5" y="7" width="3" height="6" fill="currentColor" rx="1"/>
            <rect x="15" y="7" width="3" height="6" fill="currentColor" rx="1"/>
            {/* Strzałki pokazujące poziome spacing */}
            <path d="M5.5 10 L7.5 10 M12 10 L14 10" stroke="currentColor" strokeWidth="1" opacity="0.6"/>
            <circle cx="6.5" cy="10" r="0.5" fill="currentColor" opacity="0.6"/>
            <circle cx="13" cy="10" r="0.5" fill="currentColor" opacity="0.6"/>
        </svg>
    ),
    spaceAround: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            {/* Space Around (poziomo): równe przestrzenie wokół każdego elementu */}
            <rect x="3.5" y="7" width="3" height="6" fill="currentColor" rx="1"/>
            <rect x="8.5" y="7" width="3" height="6" fill="currentColor" rx="1"/>
            <rect x="13.5" y="7" width="3" height="6" fill="currentColor" rx="1"/>
            {/* Dodatkowe linie pokazujące równe spacing wokół */}
            <path d="M1.5 4 L1.5 16 M18.5 4 L18.5 16" stroke="currentColor" strokeWidth="1" opacity="0.3"/>
            <path d="M2.5 10 L3 10 M7 10 L7.5 10 M12 10 L12.5 10 M17 10 L17.5 10" stroke="currentColor" strokeWidth="1" opacity="0.6"/>
        </svg>
    ),
    spaceEvenly: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            {/* Space Evenly (poziomo): wszystkie odstępy równe */}
            <rect x="3" y="7" width="3" height="6" fill="currentColor" rx="1"/>
            <rect x="8.5" y="7" width="3" height="6" fill="currentColor" rx="1"/>
            <rect x="14" y="7" width="3" height="6" fill="currentColor" rx="1"/>
            {/* Równe odstępy - wszystkie takie same */}
            <circle cx="1.5" cy="10" r="0.5" fill="currentColor" opacity="0.6"/>
            <circle cx="7.25" cy="10" r="0.5" fill="currentColor" opacity="0.6"/>
            <circle cx="12.75" cy="10" r="0.5" fill="currentColor" opacity="0.6"/>
            <circle cx="18.5" cy="10" r="0.5" fill="currentColor" opacity="0.6"/>
        </svg>
    ),
    spaceBetweenVertical: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            {/* Vertical Space Between: elementy na górze i dole, równe odstępy w pionie */}
            <rect x="7" y="2" width="6" height="2.5" fill="currentColor" rx="1"/>
            <rect x="7" y="8.75" width="6" height="2.5" fill="currentColor" rx="1"/>
            <rect x="7" y="15.5" width="6" height="2.5" fill="currentColor" rx="1"/>
            {/* Pionowe strzałki/linie pokazujące spacing */}
            <path d="M10 5 L10 8.25 M10 11.75 L10 15" stroke="currentColor" strokeWidth="1" opacity="0.6"/>
            <circle cx="10" cy="6.5" r="0.5" fill="currentColor" opacity="0.6"/>
            <circle cx="10" cy="13.25" r="0.5" fill="currentColor" opacity="0.6"/>
        </svg>
    ),
    spaceAroundVertical: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            {/* Vertical Space Around: równe przestrzenie wokół w pionie */}
            <rect x="7" y="3" width="6" height="2.5" fill="currentColor" rx="1"/>
            <rect x="7" y="8.75" width="6" height="2.5" fill="currentColor" rx="1"/>
            <rect x="7" y="14.5" width="6" height="2.5" fill="currentColor" rx="1"/>
            {/* Pionowe linie i markery */}
            <path d="M4 1.5 L16 1.5 M4 18.5 L16 18.5" stroke="currentColor" strokeWidth="1" opacity="0.3"/>
            <path d="M10 1.5 L10 2.5 M10 6 L10 8.25 M10 11.75 L10 14 M10 17.5 L10 18.5" stroke="currentColor" strokeWidth="1" opacity="0.6"/>
        </svg>
    ),
    spaceEvenlyVertical: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            {/* Vertical Space Evenly: wszystkie odstępy pionowe równe */}
            <rect x="7" y="2.5" width="6" height="2.5" fill="currentColor" rx="1"/>
            <rect x="7" y="8.75" width="6" height="2.5" fill="currentColor" rx="1"/>
            <rect x="7" y="15" width="6" height="2.5" fill="currentColor" rx="1"/>
            {/* Równe pionowe odstępy */}
            <circle cx="10" cy="1" r="0.5" fill="currentColor" opacity="0.6"/>
            <circle cx="10" cy="6.5" r="0.5" fill="currentColor" opacity="0.6"/>
            <circle cx="10" cy="12.25" r="0.5" fill="currentColor" opacity="0.6"/>
            <circle cx="10" cy="19" r="0.5" fill="currentColor" opacity="0.6"/>
        </svg>
    ),

    // ── Position type icons ───────────────────────────────────────────────────

    posRelative: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            {/* Relative: element przesunięty względem własnego miejsca (przerywany obrys) */}
            <rect x="2.75" y="2.75" width="9" height="9" rx="1" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 1.5" opacity="0.5"/>
            <rect x="8" y="8" width="10" height="10" fill="currentColor" rx="1"/>
        </svg>
    ),
    posAbsolute: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            {/* Absolute: przypięty do rodzica - odległości od jego krawędzi */}
            <rect x="1.75" y="1.75" width="16.5" height="16.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" opacity="0.5"/>
            <rect x="10" y="6" width="5" height="5" fill="currentColor" rx="1"/>
            <path d="M12.5 2.5 L12.5 5 M15.75 8.5 L17.5 8.5" stroke="currentColor" strokeWidth="1" strokeDasharray="1 1"/>
        </svg>
    ),
    posFixed: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            {/* Fixed: przypięty do okna przeglądarki */}
            <rect x="1.75" y="2.75" width="16.5" height="14.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" opacity="0.5"/>
            <path d="M1.75 6.25 L18.25 6.25" stroke="currentColor" strokeWidth="1.5" opacity="0.5"/>
            <circle cx="4" cy="4.5" r="0.6" fill="currentColor" opacity="0.6"/>
            <circle cx="6" cy="4.5" r="0.6" fill="currentColor" opacity="0.6"/>
            <rect x="10.5" y="10.5" width="5.5" height="4.5" fill="currentColor" rx="1"/>
        </svg>
    ),
    posSticky: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            {/* Sticky: przykleja się do góry, treść przewija się pod nim */}
            <rect x="1.75" y="1.75" width="16.5" height="16.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" opacity="0.5"/>
            <rect x="4" y="4" width="12" height="3.5" fill="currentColor" rx="1"/>
            <path d="M5 11 L15 11 M5 14.5 L12 14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
        </svg>
    )
}

export default icons;