import React, { useState, useEffect, useRef, useMemo, useCallback } from '@wordpress/element';
// import { useSelect, useDispatch } from '@wordpress/data';
// import { ToolbarGroup, ToolbarButton } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

let gapAnalysisTimeouts = new Map();

function matchProtocol(url) {
    if (!url) return url;
    
    // Sprawdź, czy obecna strona używa HTTPS
    const isHttps = typeof window !== 'undefined' && 
                   window.location.protocol === 'https:';
    
    // Jeśli strona jest na HTTPS, ale URL obrazu używa HTTP, zamień protokół
    if (isHttps && url.startsWith('http:')) {
        return url.replace(/^http:/i, 'https:');
    }
    
    return url;
}

import { BREAKPOINT_MAX_WIDTH } from './breakpoints';

/**
 * Hook for handling device type synchronization
 * Returns current device type and a function to change it
 */
export function useDeviceType() {
    // Helper do session storage (tylko window global)
    const getStoredDeviceType = () => {
        return window.constructorDeviceType || 'Desktop';
    };
    
    // State z session storage
    const [deviceType, setDeviceType] = useState(getStoredDeviceType);
    
    const deviceWidths = {
        'Desktop': null,
        'Tablet': `${BREAKPOINT_MAX_WIDTH.Tablet}px`,
        'Mobile': `${BREAKPOINT_MAX_WIDTH.Mobile}px`  
    };
    
    const applyDeviceCSS = useCallback((device) => {
        const existingStyle = document.getElementById('device-simulator-css');
        if (existingStyle) {
            existingStyle.remove();
        }
        
        if (device === 'Desktop') return;
        
        const width = deviceWidths[device];
        if (!width) return;
        
        const style = document.createElement('style');
        style.id = 'device-simulator-css';
        style.textContent = `
            .editor-styles-wrapper .is-root-container {
                padding: 0 !important;
                max-width: 100% !important;
            }
            .editor-styles-wrapper .is-root-container > * {
                margin-block-start: 0;
            }
            .interface-interface-skeleton__body {
                background-color: #DDD !important;
            }
            .interface-interface-skeleton__content {
                max-width: ${width} !important;
                margin: 0 auto !important;
                padding: 0 !important;
                border-left: 1px solid #DDD !important;
                border-right: 1px solid #DDD !important;
                overflow-x: clip !important;
            }
            .interface-interface-skeleton__content::before {
                content: "${device} (${width})" !important;
                position: sticky !important;
                top: 0 !important;
                background-color: var(--wp-admin-theme-color-darker-20, #183ad6) !important;
                color: #fff !important;
                padding: 8px 16px !important;
                font-size: 12px !important;
                text-align: center !important;
                display: block !important;
            }
        `;
        document.head.appendChild(style);
    }, [deviceWidths]);
    
    // Modified setDeviceType - zapisuje tylko w window (session only)
    const setDeviceTypeWithStorage = useCallback((type) => {
        setDeviceType(type);
        
        // ✅ TYLKO window global - nie localStorage
        window.constructorDeviceType = type;
        
        // Sync inne instancje
        window.dispatchEvent(new CustomEvent('constructor-device-changed', {
            detail: { deviceType: type }
        }));
        
        applyDeviceCSS(type);
    }, [applyDeviceCSS]);
    
    // Listen na sync z innych bloków
    useEffect(() => {
        const handleSync = (event) => {
            const newType = event.detail.deviceType;
            setDeviceType(newType);
            applyDeviceCSS(newType);
        };
        
        window.addEventListener('constructor-device-changed', handleSync);
        return () => window.removeEventListener('constructor-device-changed', handleSync);
    }, [applyDeviceCSS]);
    
    // Apply CSS on mount
    useEffect(() => {
        applyDeviceCSS(deviceType);
    }, []);
    
    // Cleanup CSS on unmount
    useEffect(() => {
        return () => {
            const existingStyle = document.getElementById('device-simulator-css');
            if (existingStyle) {
                existingStyle.remove();
            }
        };
    }, []);
    
    return [deviceType, setDeviceTypeWithStorage];
}

// Helper do sprawdzania czy wartość jest ustawiona
const hasValue = (value) => {
    return value !== null && value !== undefined && value !== '' && value !== 'auto' && value !== '0';
};

/**
 * DOM analysis for real gap calculations including margins
 */
function analyzeRealLayout(containerClientId, deviceType = 'Desktop') {
    if (!containerClientId || typeof window === 'undefined') return null;
    
    try {
        const containerElement = document.querySelector(`[data-block="${containerClientId}"].wp-block-arcanov-constructor`);    
        if (!containerElement) return null;
        
        const containerStyle = window.getComputedStyle(containerElement);
        if (containerStyle.display !== 'flex') return null;
        
        // gap from attributes
        const containerBlock = wp.data.select('core/block-editor').getBlock(containerClientId);
        if (!containerBlock) return null;
        
        const gapValue   = getResponsiveValue('gap',                   containerBlock.attributes, deviceType);
        const gapFixed   = getResponsiveValue('gapFixed',              containerBlock.attributes, deviceType);
        const gapAllRows = getResponsiveValue('gapAllRows',            containerBlock.attributes, deviceType);
        const hAlign     = getResponsiveValue('contentHorizontalAlign', containerBlock.attributes, deviceType) || 'flex-start';
        if (!gapValue || gapValue === '0') return null;

        // extract units and number
        const gapMatch = gapValue.match(/^([\d.]+)(.*)$/);
        if (!gapMatch) return null;
        
        const gapNumber = parseFloat(gapMatch[1]);
        const gapUnit = gapMatch[2] || 'px';
        
        const containerWidth = containerElement.getBoundingClientRect().width;
        
        const children = Array.from(containerElement.children).filter(child => 
            child.classList.contains('block-editor-block-list__block') && 
            child.getAttribute('data-block')
        );
        
        const childData = children.map(child => {
            const clientId = child.getAttribute('data-block');
            if (!clientId) return null;
            
            const blockData = wp.data.select('core/block-editor').getBlock(clientId);
            if (!blockData) return null;
            
            // width from size JSON — use attributes not DOM (DOM may be stale)
            const widthBase = getSizeField('widthBase', blockData.attributes, deviceType);
            const hasPercentageWidth = widthBase && (widthBase.includes('%') ||
                                      (widthBase.includes('calc') && widthBase.includes('%')));

            // Calculate effective width from widthBase + current gap
            // This avoids stale DOM values when gap just changed
            let effectiveWidth = 0;
            if ( widthBase ) {
                const pct = parseFloat( widthBase );
                if ( widthBase.includes('%') && ! isNaN( pct ) ) {
                    effectiveWidth = ( pct / 100 ) * containerWidth;
                } else {
                    // px or other unit — read from DOM as fallback
                    effectiveWidth = child.getBoundingClientRect().width || 0;
                }
            } else {
                effectiveWidth = child.getBoundingClientRect().width || 0;
            }

            return {
                clientId,
                effectiveWidth,
                originalWidth: widthBase,
                hasPercentageWidth
            };
        }).filter(Boolean);
        
        // Row detection
        const rows = [];
        let currentRow = [];
        let currentRowWidth = 0;
        
        childData.forEach(child => {
            const projectedWidth = currentRowWidth + child.effectiveWidth;
            
            if (currentRow.length > 0 && projectedWidth > containerWidth) {
                rows.push([...currentRow]);
                currentRow = [child];
                currentRowWidth = child.effectiveWidth;
            } else {
                currentRow.push(child);
                currentRowWidth += child.effectiveWidth;
            }
        });
        
        if (currentRow.length > 0) rows.push(currentRow);
        
        const adjustments = [];

        /**
         * For a lone element in a row, find the reference row (first full row above it)
         * and calculate its gap offset based on how many slots it occupies.
         * Handles alignment: flex-start/center/flex-end/space-between/space-around.
         */
        const calcLoneOffset = ( rowIndex, lonePct, gapPerEl ) => {
            if ( ! gapAllRows ) return ( lonePct > 50 ) ? '' : null; // null = use default

            // Find first full row above (searching upward from rowIndex-1)
            let refRow = null;
            for ( let i = rowIndex - 1; i >= 0; i-- ) {
                if ( rows[ i ].length > 1 ) { refRow = rows[ i ]; break; }
            }

            // Scenario 3: lone element above is also lone — copy its gapOffset
            if ( ! refRow ) {
                // No full row above — find previous lone row's offset
                for ( let i = rowIndex - 1; i >= 0; i-- ) {
                    if ( rows[ i ].length === 1 ) {
                        const prevItem = rows[ i ][ 0 ];
                        const prevBlock = wp.data.select('core/block-editor').getBlock( prevItem.clientId );
                        if ( ! prevBlock ) continue;
                        const prevGapOffsetKey = deviceType === 'Desktop' ? 'gapOffset'
                            : deviceType === 'Tablet' ? 'gapOffsetTablet' : 'gapOffsetMobile';
                        const prevOffset = prevBlock.attributes[ prevGapOffsetKey ];
                        if ( prevOffset ) return prevOffset;
                    }
                }
                return ''; // nothing found
            }

            // Scenario 1: calculate slotCount based on alignment
            const refSlotPct = parseFloat(
                getSizeField( 'widthBase',
                    wp.data.select('core/block-editor').getBlock( refRow[0].clientId )?.attributes || {},
                    deviceType ) || 0
            );
            if ( ! refSlotPct ) return `-${ gapPerEl }${ gapUnit }`;

            // Determine which elements from refRow align with our lone element
            // based on justify-content
            let slotCount;
            if ( hAlign === 'flex-end' ) {
                // Align from right — lone element aligns to rightmost slots
                slotCount = Math.round( lonePct / refSlotPct );
            } else if ( hAlign === 'center' ) {
                // Center — take middle slots
                slotCount = Math.round( lonePct / refSlotPct );
            } else {
                // flex-start / space-between / space-around — left-aligned reference
                slotCount = Math.round( lonePct / refSlotPct );
            }

            slotCount = Math.max( 1, slotCount );
            const offsetVal = gapPerEl * slotCount - gapNumber * ( slotCount - 1 );
            return `-${ offsetVal }${ gapUnit }`;
        };

        // FIXED GAP MODE: Use max row size for all calculations
        if (gapFixed) {
            const maxRowSize = Math.max(...rows.map(row => row.length));
            const maxRowGaps = maxRowSize - 1;
            const totalGapSpaceInMaxRow = maxRowGaps * gapNumber;
            const gapPerElementFixed = totalGapSpaceInMaxRow / maxRowSize;
            
            rows.forEach((row, rowIndex) => {
                const percentageElements = row.filter(item => item.hasPercentageWidth);
                if (percentageElements.length === 0) return;
                
                percentageElements.forEach(item => {
                    const blockData = wp.data.select('core/block-editor').getBlock(item.clientId);
                    const widthBase       = getSizeField('widthBase',       blockData.attributes, deviceType);
                    const widthAdjustment = getSizeField('widthAdjustment', blockData.attributes, deviceType);
                    const pct = parseFloat( widthBase );

                    let gapOffset;
                    if ( row.length === 1 ) {
                        const lone = calcLoneOffset( rowIndex, pct, gapPerElementFixed );
                        gapOffset = lone === null ? `-${ gapPerElementFixed }${ gapUnit }` : lone;
                    } else {
                        gapOffset = `-${ gapPerElementFixed }${ gapUnit }`;
                    }
                    adjustments.push({ clientId: item.clientId, widthBase, widthAdjustment: widthAdjustment || '', gapOffset });
                });
            });
            
        } else {
            rows.forEach((row, rowIndex) => {
                const percentageElements = row.filter(item => item.hasPercentageWidth);
                if (percentageElements.length === 0) return;
                
                const gapsInRow = row.length - 1;
                const totalGapValue = gapsInRow * gapNumber;
                const gapPerElement = totalGapValue / percentageElements.length;
                
                percentageElements.forEach(item => {
                    const blockData = wp.data.select('core/block-editor').getBlock(item.clientId);
                    const widthBase       = getSizeField('widthBase',       blockData.attributes, deviceType);
                    const widthAdjustment = getSizeField('widthAdjustment', blockData.attributes, deviceType);
                    const pct = parseFloat( widthBase );
                    
                    if (!widthBase) return;
                    
                    let gapOffset;
                    if ( row.length === 1 ) {
                        const lone = calcLoneOffset( rowIndex, pct, gapPerElement );
                        gapOffset = lone === null ? `-${ gapPerElement }${ gapUnit }` : lone;
                    } else {
                        gapOffset = `-${ gapPerElement }${ gapUnit }`;
                    }
                    adjustments.push({ clientId: item.clientId, widthBase, widthAdjustment: widthAdjustment || '', gapOffset });
                });
            });
        }
        
        return { adjustments, gapValue, rows: rows.length };
        
    } catch (error) {
        return null;
    }
}

/**
 * Apply DOM gap adjustments with debounce and loop protection
 */
let gapTimeout = null;
let isGapAnalysisRunning = false;

export function applyDOMGapAdjustments(containerClientId, deviceType = 'Desktop') {
    // ✅ LOOP PROTECTION
    if (isGapAnalysisRunning) {
        console.log('⏩ Gap analysis already running, skipping');
        return;
    }
    
    // ✅ DEBOUNCE
    if (gapTimeout) clearTimeout(gapTimeout);
    
    gapTimeout = setTimeout(() => {
        isGapAnalysisRunning = true;
        
        try {
            // ✅ FORCE REFRESH - wait for DOM updates
            setTimeout(() => {
                const analysis = analyzeRealLayout(containerClientId, deviceType);
                
                if (!analysis || !analysis.adjustments.length) {
                    console.log('⏩ No gap adjustments needed');
                    isGapAnalysisRunning = false;
                    return;
                }
                
                console.log('🔧 Applying DOM gap adjustments:', analysis.adjustments.length);
                
                // ✅ APPLY ADJUSTMENTS
                const { updateBlockAttributes } = wp.data.dispatch('core/block-editor');
                
                analysis.adjustments.forEach(({ clientId, widthBase, widthAdjustment, gapOffset }) => {
                    try {
                        const block = wp.data.select('core/block-editor').getBlock(clientId);
                        if (!block) return;

                        // Save gapOffset as block attribute (per deviceType)
                        const gapOffsetKey = deviceType === 'Desktop' ? 'gapOffset'
                            : deviceType === 'Tablet' ? 'gapOffsetTablet' : 'gapOffsetMobile';

                        // Build final width from three raw parts
                        const finalWidth = buildWidth( widthBase, widthAdjustment, gapOffset );

                        const sizeUpdate = buildSizeUpdate(block.attributes, deviceType, {
                            widthBase,
                            width: finalWidth,
                        });

                        wp.data.dispatch('core/block-editor').updateBlockAttributes(clientId, {
                            ...sizeUpdate,
                            [ gapOffsetKey ]: gapOffset,
                        });
                        
                    } catch (error) {
                        console.error('Constructor: gap adjust failed for', clientId.slice(-8), error);
                    }
                });
                
                isGapAnalysisRunning = false;
                
            }, 50); // 50ms delay for DOM updates
            
        } catch (error) {
            console.error('❌ Gap analysis error:', error);
            isGapAnalysisRunning = false;
        }
        
    }, 200); // 200ms debounce
}

/**
 * Gap Detection - Centralized Logic
 */
export function getGapInfo(parentBlock) {
    if (!parentBlock || parentBlock.name !== 'arcanov/constructor') {
        return { hasGap: false, gap: '' };
    }
    
    const { display, gap } = parentBlock.attributes;

    // console.log('gap 1', gap)
    
    // Ultra aggressive cleaning of gap value
    const ultraCleanGap = gap?.replace(/\s+0+\s*/g, '').trim() || '';
    const finalCleanGap = ultraCleanGap.split(' ')[0];
    
    const gapNumber = parseFloat(finalCleanGap?.match(/^([\d.]+)/)?.[1] || 0);
    const hasGap = display === 'flex' && finalCleanGap && finalCleanGap !== '0' && gapNumber > 0;
    
    if (!hasGap) {
        return { hasGap: false, gap: '' };
    }
    
    return { hasGap: true, gap: finalCleanGap };
}

/**
 * Block Relationships - Centralized Logic  
 */
export function getBlockRelationships(blockId) {
    if (typeof window === 'undefined' || !window.wp?.data) {
        return { parent: null, children: [], siblings: [] };
    }
    
    const { getBlock, getBlockParents } = wp.data.select('core/block-editor');
    
    try {
        // Get parent
        const parents = getBlockParents(blockId);
        const parentId = parents.length ? parents[parents.length - 1] : null;
        const parent = parentId ? getBlock(parentId) : null;
        
        // Get children  
        const currentBlock = getBlock(blockId);
        const children = currentBlock?.innerBlocks?.filter(
            block => block.name === 'arcanov/constructor' && block.attributes?.blockId
        ) || [];
        
        // Get siblings (if has parent)
        const siblings = parent?.innerBlocks?.filter(
            block => block.name === 'arcanov/constructor' && 
                     block.attributes?.blockId && 
                     block.clientId !== blockId
        ) || [];
        
        return { parent, children, siblings };
    } catch (error) {
        return { parent: null, children: [], siblings: [] };
    }
}

function hasActualValue(value) {
    if (value === null || value === undefined || value === '') {
        return false;
    }
    
    // Everything else (including 0, true, and any string) = is set
    return true;
}

function getResponsiveValue(attrName, attributes, deviceType) {
    if (deviceType !== 'Desktop') {
        const responsiveAttr = `${attrName}${deviceType}`;
        const value = attributes[responsiveAttr];
        
        if (hasActualValue(value)) {
            return value;
        }
        
        // For Mobile, try Tablet fallback
        if (deviceType === 'Mobile') {
            const tabletAttr = `${attrName}Tablet`;
            const tabletValue = attributes[tabletAttr];
            
            if (hasActualValue(tabletValue)) {
                return tabletValue;
            }
        }
    }
    
    // Return Desktop value
    return attributes[attrName];
}

/**
 * Read a field from size JSON attribute respecting device cascade.
 * size / sizeTablet / sizeMobile → parsed JSON → field
 */
function getSizeField(field, attributes, deviceType) {
    const sizeKey = deviceType === 'Desktop' ? 'size'
        : deviceType === 'Tablet' ? 'sizeTablet' : 'sizeMobile';

    // Try device-specific first, then cascade
    const keys = deviceType === 'Mobile'
        ? ['sizeMobile', 'sizeTablet', 'size']
        : deviceType === 'Tablet'
        ? ['sizeTablet', 'size']
        : ['size'];

    for (const key of keys) {
        const json = attributes[key];
        if (!json) continue;
        try {
            const parsed = JSON.parse(json);
            if (hasActualValue(parsed[field])) return parsed[field];
        } catch { continue; }
    }
    return null;
}

/**
 * Build updated size JSON for a given device, merging new fields.
 */
function buildSizeUpdate(attributes, deviceType, updates) {
    const sizeKey = deviceType === 'Desktop' ? 'size'
        : deviceType === 'Tablet' ? 'sizeTablet' : 'sizeMobile';

    let current = {};
    try { current = JSON.parse(attributes[sizeKey] || '{}'); } catch {}

    return { [sizeKey]: JSON.stringify({ ...current, ...updates }) };
}

/**
 * Build final width value from three raw parts.
 * Only set parts are included in calc().
 *
 * widthBase      — e.g. '66.6667%'
 * widthAdjustment — e.g. '+6px', '-19px'  (optional)
 * gapOffset      — e.g. '-13.333px'       (optional, always negative)
 */
export function buildWidth( widthBase, widthAdjustment, gapOffset ) {
    if ( ! widthBase ) return '';

    const hasAdj = widthAdjustment && widthAdjustment.trim();
    const hasGap = gapOffset && gapOffset.trim();

    if ( ! hasAdj && ! hasGap ) return widthBase;

    const parts = [ widthBase ];

    if ( hasAdj ) {
        const adj = widthAdjustment.trim();
        if ( adj.startsWith( '-' ) ) {
            parts.push( `- ${ adj.slice( 1 ).trim() }` );
        } else {
            parts.push( `+ ${ adj.startsWith( '+' ) ? adj.slice( 1 ).trim() : adj }` );
        }
    }

    if ( hasGap ) {
        const gap = gapOffset.trim();
        if ( gap.startsWith( '-' ) ) {
            parts.push( `- ${ gap.slice( 1 ).trim() }` );
        } else {
            parts.push( `+ ${ gap.startsWith( '+' ) ? gap.slice( 1 ).trim() : gap }` );
        }
    }

    return `calc(${ parts.join( ' ' ) })`;
}


/**
 * Helper: Compute Margin Attributes
 */
function computeMarginAttributes(side, inputMargin, parentGapInfo) {
    const baseProp = `margin${side === 'left' ? 'Left' : 'Right'}Base`;
    const finalProp = `margin${side === 'left' ? 'Left' : 'Right'}`;
    
    const result = { [baseProp]: inputMargin };
    result[finalProp] = inputMargin;
    
    return result;
}

/**
 * Helper: Compute Display Attributes
 */
function computeDisplayAttributes(newDisplay, currentAttrs) {
    const result = { display: newDisplay };
    
    // If there's a gap, recompute margins based on new display
    if (currentAttrs.gap && currentAttrs.gap !== '0') {
        // Create mock attributes with new display for gap computation
        const mockAttrs = { ...currentAttrs, display: newDisplay };
        const gapResult = computeGapAttributes(currentAttrs.gap, mockAttrs);
        
        // Merge gap results into display result
        Object.assign(result, {
            marginLeft: gapResult.marginLeft,
            marginRight: gapResult.marginRight
        });
    }
    
    return result;
}

/**
 * Helper: Compute Gap Attributes
 */
function computeGapAttributes(newGap, currentAttrs) {
    // Uproszczona wersja - DOM analysis robi resztę
    const result = {
        gap: newGap || null
    };
    
    // Zachowaj base margins bez manipulation
    result.marginLeft = currentAttrs?.marginLeft || null;
    result.marginRight = currentAttrs?.marginRight || null;
    
    return result;
}

export function triggerGapAnalysis(blockId, deviceType, delay = 100) {
    // Clear existing timeout for this block
    if (gapAnalysisTimeouts.has(blockId)) {
        clearTimeout(gapAnalysisTimeouts.get(blockId));
    }
    
    // Set new timeout with debounce
    const timeoutId = setTimeout(() => {
        applyDOMGapAdjustments(blockId, deviceType);
        gapAnalysisTimeouts.delete(blockId);
    }, delay);
    
    gapAnalysisTimeouts.set(blockId, timeoutId);
}

/**
 * Reset left/right margins if they are 'auto' — CSS gap handles spacing,
 * auto lateral margins cause cross-browser layout inconsistencies in flex.
 * Numeric margins (e.g. custom offsets) are preserved.
 */
export function resetLateralMargins( attributes, deviceType ) {
    const spacingKey = deviceType === 'Desktop' ? 'spacing'
        : deviceType === 'Tablet' ? 'spacingTablet' : 'spacingMobile';

    let current = {};
    try { current = JSON.parse( attributes[ spacingKey ] || '{}' ); } catch {}

    const margin = current.margin || {};
    const leftIsAuto  = margin.left  === 'auto';
    const rightIsAuto = margin.right === 'auto';

    if ( !leftIsAuto && !rightIsAuto ) return {};

    return {
        [ spacingKey ]: JSON.stringify({
            ...current,
            margin: {
                ...margin,
                left:  leftIsAuto  ? '' : margin.left,
                right: rightIsAuto ? '' : margin.right,
            },
        }),
    };
}

export function computeAllAttributes(blockId, changeType, newValue, deviceType = 'Desktop') {
    const relationships = getBlockRelationships(blockId);
    const { parent, children, siblings } = relationships;
    const parentGapInfo = getGapInfo(parent);
    
    const { getBlockParents } = wp.data.select('core/block-editor');
    const parents = getBlockParents(blockId);
    
    const currentBlock = wp.data.select('core/block-editor').getBlock(blockId);
    const currentAttrs = currentBlock?.attributes || {};
    
    const result = { self: {}, children: [], parent: null };
    
    switch (changeType) {
        case 'widthBase': {
            const adj       = getSizeField('widthAdjustment', currentAttrs, deviceType) || '';
            const gapOffset = getResponsiveValue('gapOffset', currentAttrs, deviceType) || '';
            const finalWidth = buildWidth( newValue, adj, gapOffset );

            result.self = buildSizeUpdate(currentAttrs, deviceType, {
                widthBase: newValue,
                width: finalWidth,
            });

            if (currentAttrs.display === 'flex' && currentAttrs.gap && currentAttrs.gap !== '0') {
                triggerGapAnalysis(blockId, deviceType);
            }
            if (parentGapInfo.hasGap && parents.length > 0) {
                triggerGapAnalysis(parents[parents.length - 1], deviceType);
            }
            break;
        }
            
        case 'gap': {
            result.self = computeGapAttributes(newValue, currentAttrs);

            const isEmpty = ! newValue || newValue === '' || newValue === '0';

            if ( isEmpty ) {
                // Reset all % children back to widthBase (remove calc)
                result.children = children.map( child => {
                    const b = wp.data.select('core/block-editor').getBlock(child.clientId);
                    if ( !b ) return null;
                    const wb = getSizeField('widthBase', b.attributes, deviceType);
                    if ( !wb ) return null;
                    return {
                        clientId: child.clientId,
                        attributes: buildSizeUpdate( b.attributes, deviceType, { widthBase: wb, width: wb } ),
                    };
                }).filter(Boolean);
            } else {
                triggerGapAnalysis(blockId, deviceType);
            }
            break;
        }

        case 'gapFixed':
            result.self = { gapFixed: newValue };
            if (currentAttrs.gap && currentAttrs.gap !== '0') {
                setTimeout(() => applyDOMGapAdjustments(blockId, deviceType), 100);
            }
            break;
            
        case 'display':
            result.self = computeDisplayAttributes(newValue, currentAttrs);

            if (currentAttrs.display === 'flex' && newValue !== 'flex') {
                result.children = children.map(child => {
                    const childBlock = wp.data.select('core/block-editor').getBlock(child.clientId);
                    if (!childBlock) return null;
                    const widthBase       = getSizeField('widthBase',       childBlock.attributes, deviceType);
                    const widthAdjustment = getSizeField('widthAdjustment', childBlock.attributes, deviceType);
                    
                    const cleanWidth = (widthAdjustment && widthAdjustment.trim())
                        ? `calc(${widthBase} + ${widthAdjustment})`
                        : widthBase;
                    
                    return {
                        clientId: child.clientId,
                        attributes: buildSizeUpdate(childBlock.attributes, deviceType, {
                            width: cleanWidth,
                        }),
                    };
                }).filter(Boolean);
            }
            
            if (newValue === 'flex' && currentAttrs.gap && currentAttrs.gap !== '0') {
                triggerGapAnalysis(blockId, deviceType);
            }
            break;
            
        case 'preview':
            result.self = {};
            break;
    }
    
    return result;
}

export { hasValue, matchProtocol };