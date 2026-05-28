import React, { useState, useEffect, useRef, useMemo, useCallback } from '@wordpress/element';
import { useSelect, useDispatch } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { ToolbarGroup, ToolbarButton } from '@wordpress/components';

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
                background-color: var(--arcanov-motion-editor-dark) !important;
            }
            .interface-interface-skeleton__content {
                max-width: ${width} !important;
                margin: 0 auto !important;
                padding: 0 !important;
                border-left: 1px solid var(--arcanov-motion-editor-dark) !important;
                border-right: 1px solid var(--arcanov-motion-editor-dark) !important;
                overflow-x: clip !important;
            }
            .interface-interface-skeleton__content::before {
                content: "${device} (${width})" !important;
                position: sticky !important;
                top: 0 !important;
                background-color: var(--arcanov-motion-editor-dark) !important;
                color: white !important;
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

// Ikony dla Quick Controls
const quickControlIcons = {
    marginAuto: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <rect x="8" y="8" width="8" height="8" stroke="currentColor" strokeWidth="1.5" fill="none"/>
            <path d="M4 12H8M16 12H20" stroke="currentColor" strokeWidth="1.5"/>
            <circle cx="6" cy="12" r="1" fill="currentColor"/>
            <circle cx="18" cy="12" r="1" fill="currentColor"/>
        </svg>
    ),
    paddingContent: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <rect x="4" y="4" width="16" height="16" stroke="currentColor" strokeWidth="1.5" fill="none"/>
            <rect x="6" y="6" width="12" height="12" stroke="currentColor" strokeWidth="1" strokeDasharray="2,2" fill="none"/>
        </svg>
    ),
    paddingFull: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <rect x="2" y="6" width="20" height="12" stroke="currentColor" strokeWidth="1.5" fill="none"/>
            <path d="M2 6V18M22 6V18" stroke="currentColor" strokeWidth="2"/>
        </svg>
    ),
    paddingBox: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="18" height="18" stroke="currentColor" strokeWidth="1.5" fill="none"/>
            <rect x="7" y="7" width="10" height="10" stroke="currentColor" strokeWidth="1" fill="rgba(76, 175, 80, 0.2)"/>
        </svg>
    ),
    reset: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M3 12a9 9 0 019-9 9.75 9.75 0 016.74 2.74L21 8" stroke="currentColor" strokeWidth="1.5" fill="none"/>
            <path d="M21 3v5h-5" stroke="currentColor" strokeWidth="1.5" fill="none"/>
        </svg>
    ),
    livePreview: (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="3" fill="#4caf50"/>
            <circle cx="12" cy="12" r="3" fill="#4caf50" opacity="0.3">
                <animate attributeName="r" values="3;6;3" dur="2s" repeatCount="indefinite"/>
                <animate attributeName="opacity" values="0.3;0;0.3" dur="2s" repeatCount="indefinite"/>
            </circle>
        </svg>
    )
};

// Helper do sprawdzania status marginesów
const getMarginStatus = (getValue) => {
    const left = getValue('marginLeft');
    const right = getValue('marginRight');
    
    if (left === 'auto' && right === 'auto') return 'auto';
    if (!left && !right) return 'default';
    return 'custom';
};

// Helper do sprawdzania status paddingu
const getPaddingStatus = (getValue) => {
    const left = getValue('paddingLeft');
    const right = getValue('paddingRight');
    const top = getValue('paddingTop');
    const bottom = getValue('paddingBottom');
    
    if (left === '1rem' && right === '1rem' && !top && !bottom) return 'content';
    if (left === '0' && right === '0' && !top && !bottom) return 'full';
    if (left === '2rem' && right === '2rem' && top === '2rem' && bottom === '2rem') return 'box';
    if (!left && !right && !top && !bottom) return 'default';
    return 'custom';
};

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
        
        const gapValue = getResponsiveValue('gap', containerBlock.attributes, deviceType);
        const gapFixed = getResponsiveValue('gapFixed', containerBlock.attributes, deviceType);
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
        
        // FIXED GAP MODE: Use max row size for all calculations
        if (gapFixed) {
            const maxRowSize = Math.max(...rows.map(row => row.length));
            const maxRowGaps = maxRowSize - 1;
            const totalGapSpaceInMaxRow = maxRowGaps * gapNumber;
            const gapPerElementFixed = totalGapSpaceInMaxRow / maxRowSize;
            
            rows.forEach(row => {
                const percentageElements = row.filter(item => item.hasPercentageWidth);
                if (percentageElements.length === 0) return;
                
                percentageElements.forEach(item => {
                    const blockData = wp.data.select('core/block-editor').getBlock(item.clientId);
                    const widthBase       = getSizeField('widthBase',       blockData.attributes, deviceType);
                    const widthAdjustment = getSizeField('widthAdjustment', blockData.attributes, deviceType);

                    let finalWidth;
                    if ( row.length === 1 ) {
                        finalWidth = widthAdjustment
                            ? `calc(${widthBase} + ${widthAdjustment})`
                            : widthBase;
                    } else if (widthAdjustment) {
                        finalWidth = `calc((${widthBase} + ${widthAdjustment}) - ${gapPerElementFixed}${gapUnit})`;
                    } else {
                        finalWidth = `calc(${widthBase} - ${gapPerElementFixed}${gapUnit})`;
                    }
                    
                    adjustments.push({ clientId: item.clientId, widthBase, finalWidth });
                });
            });
            
        } else {
            rows.forEach(row => {
                const percentageElements = row.filter(item => item.hasPercentageWidth);
                if (percentageElements.length === 0) return;
                
                const gapsInRow = row.length - 1;
                const totalGapValue = gapsInRow * gapNumber;
                const gapPerElement = totalGapValue / percentageElements.length;
                
                percentageElements.forEach(item => {
                    const blockData = wp.data.select('core/block-editor').getBlock(item.clientId);
                    const widthBase       = getSizeField('widthBase',       blockData.attributes, deviceType);
                    const widthAdjustment = getSizeField('widthAdjustment', blockData.attributes, deviceType);
                    
                    if (!widthBase) return;
                    
                    let finalWidth;
                    if ( row.length === 1 ) {
                        finalWidth = widthAdjustment
                            ? `calc(${widthBase} + ${widthAdjustment})`
                            : widthBase;
                    } else if (widthAdjustment) {
                        finalWidth = `calc((${widthBase} + ${widthAdjustment}) - ${gapPerElement}${gapUnit})`;
                    } else {
                        finalWidth = `calc(${widthBase} - ${gapPerElement}${gapUnit})`;
                    }
                    
                    adjustments.push({ clientId: item.clientId, widthBase, finalWidth });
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
                
                analysis.adjustments.forEach(({ clientId, widthBase, finalWidth }) => {
                    try {
                        const block = wp.data.select('core/block-editor').getBlock(clientId);
                        if (!block) return;
                        
                        const sizeUpdate = buildSizeUpdate(block.attributes, deviceType, {
                            widthBase,
                            width: finalWidth,
                        });
                        
                        wp.data.dispatch('core/block-editor').updateBlockAttributes(clientId, sizeUpdate);
                        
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

/**
 * Helper: Combine margins with gap
 */
function combineMargin(userMargin, gapMargin, operation) {
    if (!gapMargin) return userMargin || null;
    
    // Clean both values of any " 0" suffixes
    const cleanGapMargin = gapMargin.split(' ')[0];
    
    if (!userMargin || userMargin.trim() === '') {
        return operation === '+' ? cleanGapMargin : `-${cleanGapMargin}`;
    }
    
    const cleanUser = userMargin.split(' ')[0];
    return `calc(${cleanUser} ${operation} ${cleanGapMargin})`;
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

export function getParentGapInfoFromClientId(clientId, deviceType = 'Desktop') {
    if (typeof window === 'undefined' || !window.wp?.data) {
        return { hasGap: false, gap: '' };
    }
    
    const { getBlockParents, getBlock } = wp.data.select('core/block-editor');
    
    try {
        const parents = getBlockParents(clientId);
        if (!parents.length) return { hasGap: false, gap: '' };
        
        const parentId = parents[parents.length - 1];
        const parentBlock = getBlock(parentId);
        
        if (!parentBlock || parentBlock.name !== 'arcanov/constructor') {
            return { hasGap: false, gap: '' };
        }
        
        const { attributes } = parentBlock;
        
        // responsive attribute retrieval
        const display = getResponsiveValue('display', attributes, deviceType);
        const gap = getResponsiveValue('gap', attributes, deviceType);
        
        // console.log('gap 2', gap)

        // Ultra aggressive cleaning of gap value
        const ultraCleanGap = gap?.replace(/\s+0+\s*/g, '').trim() || '';
        const finalCleanGap = ultraCleanGap.split(' ')[0];
        
        const gapNumber = parseFloat(finalCleanGap?.match(/^([\d.]+)/)?.[1] || 0);
        const hasGap = display === 'flex' && finalCleanGap && finalCleanGap !== '0' && gapNumber > 0;
        
        if (!hasGap) return { hasGap: false, gap: '' };
        
        return { hasGap: true, gap: finalCleanGap };
    } catch (error) {
        console.error('Error in getParentGapInfoFromClientId:', error);
        return { hasGap: false, gap: ''};
    }
}

export function computeWidthAttributes(inputWidth, clientIdOrParentGapInfo, deviceTypeOrCurrentAttrs, attributesOrNull = null) {
    // Sprawdzamy czy to wywołanie z index.js (string clientId) czy z helpers.js (object parentGapInfo)
    let parentGapInfo;
    let currentAttrs;
    let deviceType;
    
    if (typeof clientIdOrParentGapInfo === 'string') {
        // Wywołanie z index.js: (inputWidth, clientId, deviceType, attributes)
        const clientId = clientIdOrParentGapInfo;
        deviceType = deviceTypeOrCurrentAttrs;
        const attributes = attributesOrNull;
        
        parentGapInfo = getParentGapInfoFromClientId(clientId, deviceType);
        currentAttrs = attributes;
    } else {
        // Wywołanie z helpers.js: (inputWidth, parentGapInfo, currentAttrs)
        parentGapInfo = clientIdOrParentGapInfo;
        currentAttrs = deviceTypeOrCurrentAttrs;
        deviceType = 'Desktop'; // Default for helpers.js calls
    }
    
    // Get widthAdjustment if available
    const widthAdjustment = deviceType && currentAttrs ? 
        getResponsiveValue('widthAdjustment', currentAttrs, deviceType) : 
        currentAttrs?.widthAdjustment;
    
    // Handle empty/auto width
    if (!inputWidth || inputWidth === 'auto' || inputWidth === '') {      
        return {
            widthBase: inputWidth || null,
            widthAdjustment: widthAdjustment || null,
            width: inputWidth || null,
        };
    }
    
    // ✅ CALCULATE WIDTH - build calc() parts
    const calcParts = [];
    
    // 1. Base width (always first if present)
    calcParts.push(inputWidth);
    
    // 2. Gap logic - ✅ DLA WSZYSTKICH UNITS (nie tylko %)
    if (parentGapInfo.hasGap) {
        calcParts.push(`- ${parentGapInfo.gap}`);
    }
    
    // 3. Width adjustment
    if (widthAdjustment && widthAdjustment.trim() !== '') {
        const cleanAdjustment = widthAdjustment.trim();
        
        if (cleanAdjustment.startsWith('+')) {
            calcParts.push(`+ ${cleanAdjustment.substring(1)}`);
        } else if (cleanAdjustment.startsWith('-')) {
            calcParts.push(`- ${cleanAdjustment.substring(1)}`);
        } else {
            // Assume positive if no sign
            calcParts.push(`+ ${cleanAdjustment}`);
        }
    }
    
    // Build final width value
    let finalWidth;
    
    if (calcParts.length === 1) {
        // Single value - no calc needed
        finalWidth = calcParts[0];
    } else {
        // Multiple parts - use calc()
        finalWidth = `calc(${calcParts.join(' ')})`;
    }
    
    return {
        widthBase: inputWidth,
        widthAdjustment: widthAdjustment || null,
        width: finalWidth,
    };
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
            // widthBase is now stored inside size JSON
            const adj = getSizeField('widthAdjustment', currentAttrs, deviceType) || '';
            let finalWidth = newValue;
            if (adj.trim()) {
                finalWidth = adj.startsWith('-')
                    ? `calc(${newValue} - ${adj.slice(1).trim()})`
                    : `calc(${newValue} + ${adj.startsWith('+') ? adj.slice(1).trim() : adj.trim()})`;
            }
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
            
        case 'marginLeft':
        case 'marginRight':
            result.self = computeMarginAttributes(
                changeType === 'marginLeft' ? 'left' : 'right', 
                newValue, 
                parentGapInfo
            );
            if (parents.length > 0) {
                triggerGapAnalysis(parents[parents.length - 1], deviceType, 150);
            }
            break;
            
        case 'gap':
            result.self = computeGapAttributes(newValue, currentAttrs);
            if (newValue && newValue !== '0') {
                triggerGapAnalysis(blockId, deviceType);
            }
            break;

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

export {
    quickControlIcons,
    getMarginStatus,
    getPaddingStatus,
    hasValue,
    matchProtocol
};