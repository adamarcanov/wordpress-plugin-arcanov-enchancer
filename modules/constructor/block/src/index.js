/**
 * Positioning Block with Group Block Features
 * 
 * This is a combined implementation that takes the positioning functionality
 * from the Position Block and adds styling features from the Group Block
 * with full responsive support across all options.
 */

/**
 * WordPress dependencies
 */
import { cloneBlock, registerBlockType, createBlock, switchToBlockType } from '@wordpress/blocks';
import { 
    BlockControls,
    InnerBlocks, 
    useBlockProps, 
    useInnerBlocksProps,
    InspectorControls, 
    __experimentalPanelColorGradientSettings as PanelColorGradientSettings,
    __experimentalUseGradient as useGradient
} from '@wordpress/block-editor';
import { 
    PanelBody, 
    Button, 
    ToggleControl,
    ToolbarGroup, 
    ToolbarButton, 
    ToolbarDropdownMenu, 
    MenuGroup, 
    MenuItem 
} from '@wordpress/components';
import { createElement, Fragment, useState, useEffect, useRef, useMemo, useCallback } from '@wordpress/element';
import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter } from '@wordpress/hooks';
import { select, dispatch, useSelect, useDispatch } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import {
    useDebouncedAttribute,
    OptimizedRangeControl,
    OptimizedSelectControl,
    OptimizedDimensionControl,
    OptimizedColorPicker,
    parseValue
} from './optimized-components';

import {
    DeviceTypePanel,
    BackgroundPanel,
    TypographyPanel,
    PaddingPanel,
    BorderPanel,
    ShadowPanel,
    ContentAlignmentPanel,
    ExtendedWidthPanel,
} from './panels';

import { WidthTypePanel } from './width-controls'

import icons from './icons';

import {
    useDeviceType,
    quickControlIcons,
    getMarginStatus,
    getPaddingStatus,
    matchProtocol,
    computeWidthAttributes,
    computeAllAttributes,
    triggerGapAnalysis,
    applyDOMGapAdjustments
} from './helpers';

import {
    generateUniquePostId,
    isDuplicateId,
    initializeWrapUnwrap
} from './wrap-unwrap';

import metadata from './block.json';
import './style.scss';
import './admin.scss';

function getBreakpoints() {
    // Check if breakpoint settings were passed from PHP
    if (typeof window.arcanovBreakpoints !== 'undefined' && window.arcanovBreakpoints.breakpoints) {
        return window.arcanovBreakpoints.breakpoints;
    }
    
    // Fallback to default values if no settings from server
    return {
        'Tablet': 1024,
        'Mobile': 700
    };
}

export const BREAKPOINT_MAX_WIDTH = getBreakpoints();

const UNITS = [
    { value: '%', label: '%' },
    { value: 'px', label: 'px' },
    { value: 'vh', label: 'vh' },
    { value: 'vw', label: 'vw' },
    { value: 'rem', label: 'rem' },
    { value: 'em', label: 'em' }
];

export const UNITS_MARGIN_PADDING = [
    { value: '%', label: '%' },
    { value: 'px', label: 'px' },
    { value: 'em', label: 'em' },
    { value: 'rem', label: 'rem' }
];

/**
 * Enhanced Position Block Edit function
 */
function Edit({ attributes, setAttributes, clientId }) {   
    // Get current device type and setter function
    const [deviceType, setDeviceType] = useDeviceType();
    
    // Proste generowanie unikalnego ID z prostym logiem
    useEffect(() => {
        // Generate ID if missing
        if (!attributes.blockId || attributes.blockId === '') {
            const newId = generateUniquePostId();
            setAttributes({ blockId: newId });
            return;
        }
        
        // Auto-fix duplicates (from copy/paste or undo/redo)
        if (isDuplicateId(attributes.blockId, clientId)) {
            const newId = generateUniquePostId();
            setAttributes({ blockId: newId });
            
            // Optional: Log warning in console
            if (typeof console !== 'undefined' && console.warn) {
                console.warn(`Constructor: Auto-fixed duplicate ID "${attributes.blockId}" â†’ "${newId}"`);
            }
        }
    }, [attributes.blockId, clientId, setAttributes]);
    
    // Reference to block element and dragging state
    const blockRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    
    // Function to get property value based on current device type
    const getValue = useCallback((attr) => {
        // Helper function to get raw attribute value without special processing
        const getRawValue = (attrName) => {
            const responsiveAttr = `${attrName}${deviceType}`;
            
            // Helper function to check if value is actually set (has meaningful content)
            const hasActualValue = (value) => {
                // undefined, null, false = not set
                if (value === undefined || value === null || value === false) {
                    return false;
                }
                
                // Empty string = not set
                if (value === '') {
                    return false;
                }
                
                // Everything else (including 0, true, and any string) = is set
                return true;
            };
            
            // For non-Desktop devices, check if responsive attribute has actual value
            if (deviceType !== 'Desktop') {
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
            
            // Return Desktop value (whatever it is - including defaults)
            return attributes[attrName];
        };
        
        // Special handling for width when widthType is set
        if (attr === 'width') {
            const widthType = getRawValue('widthType');
            if (widthType && widthType !== 'custom') {
                switch (widthType) {
                    case 'content':
                        return 'var(--wp--style--global--content-size)';
                    case 'wide':
                        return 'var(--wp--style--global--wide-size)';
                    case 'full':
                        return '100%';
                    default:
                        break;
                }
            }
        }
        
        // Special handling for max-width when widthType is content or wide
        if (attr === 'maxWidth') {
            const widthType = getRawValue('widthType');
            if (widthType === 'content' || widthType === 'wide') {
                return '100%';
            }
            // Don't return hidden _previous attributes
            const rawMaxWidth = getRawValue('maxWidth');
            if (rawMaxWidth && !rawMaxWidth.toString().startsWith('_previous')) {
                return rawMaxWidth;
            }
            return rawMaxWidth;
        }

        if (attr === 'gap') {
            return getRawValue('gap');
        }
        
        // Default processing for all other attributes
        return getRawValue(attr);
    }, [attributes, deviceType]);
    
    // For toggle values (boolean)
    const getToggleValue = useCallback((attr) => {
        // For non-Desktop, check if device-specific value exists
        if (deviceType !== 'Desktop') {
            const responsiveAttr = `${attr}${deviceType}`;
            
            // If device-specific value is defined, use it
            if (attributes[responsiveAttr] !== undefined) {
                return attributes[responsiveAttr];
            }
            
            // For Mobile, try to get value from Tablet
            if (deviceType === 'Mobile') {
                const tabletAttr = `${attr}Tablet`;
                if (attributes[tabletAttr] !== undefined) {
                    return attributes[tabletAttr];
                }
            }
        }
        
        // Default to Desktop value
        return attributes[attr];
    }, [attributes, deviceType]);
    
    // Handler for attribute changes with debounce
    const handleAttributeChange = useCallback((attr, value) => {  
        // ✅ UNIFIED HANDLING dla zmian które wpływają na children
        const attributesAffectingChildren = ['gap', 'display', 'gapFixed', 'widthBase'];
        const marginAttributes = ['marginLeft', 'marginRight'];
        
        if (attributesAffectingChildren.includes(attr)) {           
            try {
                // Użyj centralized logic from helpers.js
                const result = computeAllAttributes(clientId, attr, value, deviceType);
                
                // console.log('📊 computeAllAttributes result:', result);
                
                // Update self attributes
                if (result.self && Object.keys(result.self).length > 0) {
                    // Handle responsive attributes
                    const selfAttrs = {};
                    Object.entries(result.self).forEach(([attrName, attrValue]) => {
                        if (deviceType === 'Desktop') {
                            selfAttrs[attrName] = attrValue;
                        } else {
                            const responsiveAttrName = `${attrName}${deviceType}`;
                            selfAttrs[responsiveAttrName] = attrValue;
                        }
                    });
                    
                    // console.log('🔧 Updating self attributes:', selfAttrs);
                    setAttributes(selfAttrs);
                }
                
                // Update children attributes
                if (result.children && result.children.length > 0) {
                    const { updateBlockAttributes } = wp.data.dispatch('core/block-editor');
                    
                    result.children.forEach(({ clientId: childClientId, attributes: childAttrs }) => {
                        // console.log(`🔧 Updating child ${childClientId}:`, childAttrs);
                        
                        // Handle responsive attributes for children
                        const processedChildAttrs = {};
                        Object.entries(childAttrs).forEach(([attrName, attrValue]) => {
                            if (deviceType === 'Desktop') {
                                processedChildAttrs[attrName] = attrValue;
                            } else {
                                const responsiveAttrName = `${attrName}${deviceType}`;
                                processedChildAttrs[responsiveAttrName] = attrValue;
                            }
                        });
                        
                        updateBlockAttributes(childClientId, processedChildAttrs);
                    });
                }
                
            } catch (error) {
                console.error(`Error in computeAllAttributes for ${attr}:`, error);
                
                // Fallback to simple attribute setting
                if (deviceType === 'Desktop') {
                    setAttributes({ [attr]: value });
                } else {
                    const responsiveAttr = `${attr}${deviceType}`;
                    setAttributes({ [responsiveAttr]: value });
                }
            }
            
            return;
        } else if (marginAttributes.includes(attr)) {
            // Quick gap analysis trigger only
            const { getBlockParents } = wp.data.select('core/block-editor');
            const parents = getBlockParents(clientId);
            if (parents.length > 0) {
                triggerGapAnalysis(parents[parents.length - 1], deviceType, 150);
            }
        }
        
        // Default handling for all other attributes
        if (deviceType === 'Desktop') {
            setAttributes({ [attr]: value });
        } else {
            const responsiveAttr = `${attr}${deviceType}`;
            setAttributes({ [responsiveAttr]: value });
        }
    }, [deviceType, setAttributes, clientId]);

    const handleWidthCalculationChange = useCallback((attr, value) => {
        if (attr === 'widthBase') {
            const attrs = computeWidthAttributes(value, clientId, deviceType, attributes);

            handleAttributeChange('widthBase', attrs.widthBase);
            handleAttributeChange('width', attrs.width);
            handleAttributeChange('widthType', '');
            
        } else if (attr === 'widthAdjustment') {
            const currentBase = getValue('widthBase');
            const attrs = computeWidthAttributes(currentBase, clientId, deviceType, {
                ...attributes,
                widthAdjustment: value
            });

            handleAttributeChange('widthAdjustment', value);
            handleAttributeChange('width', attrs.width);
        }
    }, [clientId, deviceType, attributes, getValue, setAttributes]);
    
    /**
     * Handle width type change with gap logic - FOR TOOLBAR
     */
    const handleWidthTypeChange = useCallback((widthType) => {
        let newWidth = '';
        
        switch (widthType) {
            case 'content':
                newWidth = 'var(--wp--style--global--content-size)';
                break;
            case 'wide':
                newWidth = 'var(--wp--style--global--wide-size)';
                break;
            case 'full':
                newWidth = '100%';
                break;
            case 'custom':
                // Keep current width value, just switch to custom type
                newWidth = getValue('widthBase') || getValue('width') || '';
                break;
            default:
                newWidth = '';
                break;
        }
        
        // Use centralized logic with gap calculations
        const attrs = computeWidthAttributes(newWidth, clientId, deviceType, attributes);
        
        // Update width type + all computed attributes
        handleAttributeChange('widthType', widthType);
        handleAttributeChange('widthBase', attrs.widthBase);
        handleAttributeChange('width', attrs.width);
        
        if (widthType === 'content' || widthType === 'wide') {
            handleAttributeChange('maxWidth', '100%');
        }
        
    }, [clientId, deviceType, handleAttributeChange, getValue, attributes]);

    const triggerParentGapAnalysis = () => {
        const { getBlockParents } = wp.data.select('core/block-editor');
        const parents = getBlockParents(clientId);
        if (parents.length > 0) {
            setTimeout(() => {
                applyDOMGapAdjustments(parents[parents.length - 1], deviceType);
            }, 150);
        }
    };

    const handleMarginLeftChange = useCallback((newMargin) => {
        handleAttributeChange('marginLeft', newMargin);
        triggerParentGapAnalysis();
    }, [clientId, deviceType, handleAttributeChange]);
    
    const handleMarginRightChange = useCallback((newMargin) => {
        handleAttributeChange('marginRight', newMargin);
        triggerParentGapAnalysis();
    }, [clientId, deviceType, handleAttributeChange, getValue, attributes]);
    
    // Generate shadow style if enabled
    const generateShadowStyle = useCallback(() => {
        if (!getToggleValue('enableShadow')) return '';
        
        const color = getValue('shadowColor') || 'rgba(0,0,0,0.5)';
        const h = getValue('shadowHorizontal') || 0;
        const v = getValue('shadowVertical') || 0;
        const blur = getValue('shadowBlur') || 5;
        const spread = getValue('shadowSpread') || 0;
        
        return `${h}px ${v}px ${blur}px ${spread}px ${color}`;
    }, [getValue, getToggleValue]);
    
    // Generate editor styles with memoization
    const editorStyles = useMemo(() => {
        // Use direct data-block selector for editor
        const blockSelector = `.wp-block[data-block="${clientId}"]`;
        
        let styles = '';
        
        // Base styles
        const baseStyles = [
            `position: ${getValue('keepRelativeInEditor') ? 'relative' : getValue('position')};`
        ];
        
        // Display style - dodane!
        const displayValue = getValue('display');
        if (displayValue) {
            baseStyles.push(`display: ${displayValue};`);
        }
        
        if (getValue('leftValue')) {
            baseStyles.push(`left: ${getValue('leftValue')};`);
        }
        if (getValue('topValue')) {
            baseStyles.push(`top: ${getValue('topValue')};`);
        }
        if (getValue('rightValue')) {
            baseStyles.push(`right: ${getValue('rightValue')};`);
        }
        if (getValue('bottomValue')) {
            baseStyles.push(`bottom: ${getValue('bottomValue')};`);
        }
        
        if (typeof getValue('zIndex') === 'number') {
            baseStyles.push(`z-index: ${getValue('zIndex')};`);
        }

        const overflowValue = getValue('overflow');
        if (overflowValue) {
            baseStyles.push(`overflow: ${overflowValue};`);
        }
        
        // width
        const computedWidth = getValue('width');
        if (computedWidth && computedWidth !== 'auto' && computedWidth !== '') {
            baseStyles.push(`width: ${computedWidth};`);
        }

        // width and height
        if (getValue('minWidth')) baseStyles.push(`min-width: ${getValue('minWidth')};`);
        if (getValue('maxWidth')) baseStyles.push(`max-width: ${getValue('maxWidth')};`);
        if (getValue('height')) baseStyles.push(`height: ${getValue('height')};`);
        if (getValue('minHeight')) baseStyles.push(`min-height: ${getValue('minHeight')};`);
        if (getValue('maxHeight')) baseStyles.push(`max-height: ${getValue('maxHeight')};`);
        
        // Get final margin values from centralized logic  
        const computedMarginLeft = getValue('marginLeft');
        const computedMarginRight = getValue('marginRight');

        if (computedMarginLeft) baseStyles.push(`margin-left: ${computedMarginLeft} !important;`);
        if (computedMarginRight) baseStyles.push(`margin-right: ${computedMarginRight} !important;`);

        // Top/Bottom margins - always normal
        if (getValue('marginTop')) baseStyles.push(`margin-top: ${getValue('marginTop')} !important;`);
        if (getValue('marginBottom')) baseStyles.push(`margin-bottom: ${getValue('marginBottom')} !important;`);
        

        // Padding
        if (getValue('paddingTop')) baseStyles.push(`padding-top: ${getValue('paddingTop')};`);
        if (getValue('paddingRight')) baseStyles.push(`padding-right: ${getValue('paddingRight')};`);
        if (getValue('paddingBottom')) baseStyles.push(`padding-bottom: ${getValue('paddingBottom')};`);
        if (getValue('paddingLeft')) baseStyles.push(`padding-left: ${getValue('paddingLeft')};`);
        
        // ENHANCED BACKGROUND HANDLING WITH GRADIENT SUPPORT
        const backgroundColor = getValue('backgroundColor');
        const gradient = getValue('gradient');
        const customGradient = getValue('customGradient');
        const backgroundImage = getValue('backgroundImage');
        
        // Handle background layers
        const backgroundLayers = [];
        
        // Background image (top layer)
        if (backgroundImage) {
            backgroundLayers.push(`url(${matchProtocol(backgroundImage)})`);
            baseStyles.push(`background-size: ${getValue('backgroundSize') || 'cover'};`);
            baseStyles.push(`background-position: ${getValue('backgroundPosition') || 'center center'};`);
            baseStyles.push(`background-repeat: ${getValue('backgroundRepeat') || 'no-repeat'};`);
        }
        
        // Gradient handling (custom takes priority over theme)
        let activeGradient = null;
        if (customGradient && customGradient.trim()) {
            activeGradient = customGradient;
        } else if (gradient && gradient.trim()) {
            activeGradient = gradient;
        }
        
        if (activeGradient) {
            backgroundLayers.push(activeGradient);
        } else if (backgroundColor) {
            baseStyles.push(`background-color: ${backgroundColor};`);
        }
        
        // Combine background layers
        if (backgroundLayers.length > 0) {
            baseStyles.push(`background-image: ${backgroundLayers.join(', ')};`);
        }
        
        // Typography
        const textColor = getValue('textColor');
        if (textColor) baseStyles.push(`color: ${textColor};`);
        
        const fontSize = getValue('fontSize');
        if (fontSize) {
            baseStyles.push(`font-size: ${fontSize};`);
        }
        
        const fontWeight = getValue('fontWeight');
        if (fontWeight) baseStyles.push(`font-weight: ${fontWeight};`);
        
        const textAlign = getValue('textAlign');
        if (textAlign) baseStyles.push(`text-align: ${textAlign};`);
        
        const lineHeight = getValue('lineHeight');
        if (lineHeight) baseStyles.push(`line-height: ${lineHeight};`);
        
        const letterSpacing = getValue('letterSpacing');
        if (letterSpacing) baseStyles.push(`letter-spacing: ${letterSpacing};`);
        
        // Border
        const borderStyle = getValue('borderStyle');
        if (borderStyle && borderStyle !== 'none') {
            baseStyles.push(`border-style: ${borderStyle};`);
            
            const borderColor = getValue('borderColor');
            if (borderColor) baseStyles.push(`border-color: ${borderColor};`);
            
            if (getValue('borderWidthTop')) baseStyles.push(`border-top-width: ${getValue('borderWidthTop')};`);
            if (getValue('borderWidthRight')) baseStyles.push(`border-right-width: ${getValue('borderWidthRight')};`);
            if (getValue('borderWidthBottom')) baseStyles.push(`border-bottom-width: ${getValue('borderWidthBottom')};`);
            if (getValue('borderWidthLeft')) baseStyles.push(`border-left-width: ${getValue('borderWidthLeft')};`);
            
            const borderRadius = getValue('borderRadius');
            if (borderRadius) baseStyles.push(`border-radius: ${borderRadius};`);
        }
        
        // Shadow
        if (getToggleValue('enableShadow')) {
            const shadowStyle = generateShadowStyle();
            if (shadowStyle) baseStyles.push(`box-shadow: ${shadowStyle};`);
        }
        
        // Content alignment
        const displayVal = getValue('display');
        const verticalAlign = getValue('contentVerticalAlign');
        const horizontalAlign = getValue('contentHorizontalAlign');
        const flexWrapVal = getValue('flexWrap') || 'wrap';
        const flexDirectionVal = getValue('flexDirection') || 'row';
        const gapVal = getValue('gap');

        if (displayVal === 'flex') {            
            baseStyles.push(`flex-direction: ${flexDirectionVal};`);
            baseStyles.push(`flex-wrap: ${flexWrapVal};`);

            if (gapVal) {
                baseStyles.push(`gap: ${gapVal};`);
            }
            
            // Helper function to sanitize align-items values (no space-* allowed)
            const sanitizeAlignItems = (value) => {
                if (['space-between', 'space-around', 'space-evenly'].includes(value)) {
                    return 'flex-start'; // Fallback for invalid align-items values
                }
                return value;
            };
            
            // Dynamic axis mapping based on flex-direction
            if (flexDirectionVal === 'column' || flexDirectionVal === 'column-reverse') {
                // Column: Main axis = vertical, Cross axis = horizontal
                if (verticalAlign) {
                    baseStyles.push(`justify-content: ${verticalAlign};`); // Main axis (vertical) - all values OK
                }
                if (horizontalAlign) {
                    baseStyles.push(`align-items: ${sanitizeAlignItems(horizontalAlign)};`); // Cross axis (horizontal) - sanitize space-*
                }
            } else {
                // Row: Main axis = horizontal, Cross axis = vertical
                if (horizontalAlign) {
                    baseStyles.push(`justify-content: ${horizontalAlign};`); // Main axis (horizontal) - all values OK
                }
                if (verticalAlign) {
                    baseStyles.push(`align-items: ${sanitizeAlignItems(verticalAlign)};`); // Cross axis (vertical) - sanitize space-*
                }
            }
        }
        
        styles += `
            ${blockSelector} {
                ${baseStyles.join('\n')}
            }
        `;
        
        return styles;
    }, [getValue, getToggleValue, clientId, isDragging, generateShadowStyle, deviceType]);

    const quickControlsSettings = useMemo(() => (
        <PanelBody title={__('Quick Controls')} initialOpen={false}>
            <div className="block-quick-controls">
                {/* Width Type Panel */}
                <WidthTypePanel
                    currentWidthType={getValue('widthType')}
                    currentWidth={getValue('width')}
                    onWidthTypeChange={handleWidthTypeChange}
                    onWidthChange={(value) => handleAttributeChange('width', value)}
                    deviceType={deviceType}
                />
                
                {/* Quick Margin Controls */}
                <div className="quick-margin-controls" style={{ marginTop: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                        <p className="components-base-control__label" style={{ margin: 0 }}>
                            {__('Quick Margin')}
                        </p>
                        {getMarginStatus(getValue) !== 'default' && (
                            <span className={`margin-status-indicator status-${getMarginStatus(getValue)}`}>
                                {getMarginStatus(getValue) === 'auto' && 'ðŸŽ¯ Auto'}
                                {getMarginStatus(getValue) === 'custom' && 'âš™ï¸ Custom'}
                            </span>
                        )}
                    </div>
                    <div className="quick-controls-buttons">
                        <Button
                            isSmall
                            isPrimary={getMarginStatus(getValue) === 'auto'}
                            isSecondary={getMarginStatus(getValue) !== 'auto'}
                            onClick={() => {
                                handleAttributeChange('marginLeft', 'auto');
                                handleAttributeChange('marginRight', 'auto');
                            }}
                            title={__('Auto margins: Centers the content horizontally within its container')}
                        >
                            {quickControlIcons.marginAuto}
                            <span style={{ marginLeft: '4px' }}>{__('Auto')}</span>
                        </Button>
                        <Button
                            isSmall
                            isSecondary
                            onClick={() => {
                                handleAttributeChange('marginLeft', null);
                                handleAttributeChange('marginRight', null);
                                handleAttributeChange('marginTop', null);
                                handleAttributeChange('marginBottom', null);
                            }}
                            title={__('Reset all margins to browser defaults')}
                        >
                            {quickControlIcons.reset}
                            <span style={{ marginLeft: '4px' }}>{__('Reset')}</span>
                        </Button>
                    </div>
                    <div className="quick-controls-description">
                        <span style={{ fontSize: '11px', color: '#666', fontStyle: 'italic' }}>
                            {__('Auto centers content | Reset clears all')}
                        </span>
                    </div>
                </div>
                
                {/* Quick Padding Controls */}
                <div className="quick-padding-controls" style={{ marginTop: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                        <p className="components-base-control__label" style={{ margin: 0 }}>
                            {__('Quick Padding')}
                        </p>
                        {getPaddingStatus(getValue) !== 'default' && (
                            <span className={`padding-status-indicator status-${getPaddingStatus(getValue)}`}>
                                {getPaddingStatus(getValue) === 'content' && 'ðŸ“„ Content'}
                                {getPaddingStatus(getValue) === 'full' && 'ðŸ“ Full'}
                                {getPaddingStatus(getValue) === 'box' && 'ðŸ“¦ Box'}
                                {getPaddingStatus(getValue) === 'custom' && 'âš™ï¸ Custom'}
                            </span>
                        )}
                    </div>
                    <div className="quick-controls-buttons">
                        <Button
                            isSmall
                            isPrimary={getPaddingStatus(getValue) === 'content'}
                            isSecondary={getPaddingStatus(getValue) !== 'content'}
                            onClick={() => {
                                handleAttributeChange('paddingLeft', '1rem');
                                handleAttributeChange('paddingRight', '1rem');
                            }}
                            title={__('Content padding: 1rem left and right for comfortable reading')}
                        >
                            {quickControlIcons.paddingContent}
                            <span style={{ marginLeft: '4px' }}>{__('Content')}</span>
                        </Button>
                        <Button
                            isSmall
                            isPrimary={getPaddingStatus(getValue) === 'full'}
                            isSecondary={getPaddingStatus(getValue) !== 'full'}
                            onClick={() => {
                                handleAttributeChange('paddingLeft', '0');
                                handleAttributeChange('paddingRight', '0');
                            }}
                            title={__('Full width: Remove left and right padding for edge-to-edge content')}
                        >
                            {quickControlIcons.paddingFull}
                            <span style={{ marginLeft: '4px' }}>{__('Full')}</span>
                        </Button>
                        <Button
                            isSmall
                            isPrimary={getPaddingStatus(getValue) === 'box'}
                            isSecondary={getPaddingStatus(getValue) !== 'box'}
                            onClick={() => {
                                handleAttributeChange('paddingTop', '2rem');
                                handleAttributeChange('paddingRight', '2rem');
                                handleAttributeChange('paddingBottom', '2rem');
                                handleAttributeChange('paddingLeft', '2rem');
                            }}
                            title={__('Box padding: 2rem on all sides for contained content')}
                        >
                            {quickControlIcons.paddingBox}
                            <span style={{ marginLeft: '4px' }}>{__('Box')}</span>
                        </Button>
                        <Button
                            isSmall
                            isSecondary
                            onClick={() => {
                                handleAttributeChange('paddingTop', null);
                                handleAttributeChange('paddingRight', null);
                                handleAttributeChange('paddingBottom', null);
                                handleAttributeChange('paddingLeft', null);
                            }}
                            title={__('Reset all padding to browser defaults')}
                        >
                            {quickControlIcons.reset}
                            <span style={{ marginLeft: '4px' }}>{__('Reset')}</span>
                        </Button>
                    </div>
                    <div className="quick-controls-description">
                        <span style={{ fontSize: '11px', color: '#666', fontStyle: 'italic' }}>
                            {__('Content for text | Full for media | Box for cards | Reset clears all')}
                        </span>
                    </div>
                </div>
                
                {/* Responsive Reset for Quick Controls */}
                {deviceType !== 'Desktop' && (
                    <div className="responsive-reset-control" style={{ marginTop: '20px' }}>
                        <Button 
                            isSecondary
                            isSmall
                            onClick={() => {
                                // Reset all margin and padding attributes for current device
                                const suffix = deviceType;
                                setAttributes({
                                    [`marginTop${suffix}`]: null,
                                    [`marginRight${suffix}`]: null,
                                    [`marginBottom${suffix}`]: null,
                                    [`marginLeft${suffix}`]: null,
                                    [`paddingTop${suffix}`]: null,
                                    [`paddingRight${suffix}`]: null,
                                    [`paddingBottom${suffix}`]: null,
                                    [`paddingLeft${suffix}`]: null,
                                });
                            }}
                        >
                            {quickControlIcons.reset}
                            <span style={{ marginLeft: '4px' }}>{__('Reset Margin & Padding')}</span>
                        </Button>
                        <span className="responsive-reset-help">
                            {deviceType === 'Tablet' ? 
                                __('Use desktop values') : 
                                __('Use tablet/desktop values')}
                        </span>
                    </div>
                )}
            </div>
        </PanelBody>
    ), [deviceType, getValue, handleAttributeChange, handleWidthTypeChange, setAttributes]);
    
    // Render position settings panel with memoization
    const positionSettings = useMemo(() => (
        <PanelBody title={__('Position Settings')} initialOpen={false}>
            <div className="block-position">
                <OptimizedSelectControl
                    label={__('Position Type')}
                    value={getValue('position')}
                    options={[
                        { label: 'Relative', value: 'relative' },
                        { label: 'Absolute', value: 'absolute' },
                        { label: 'Fixed', value: 'fixed' },
                        { label: 'Sticky', value: 'sticky' },
                    ]}
                    onChange={(value) => handleAttributeChange('position', value)}
                />

                <ToggleControl
                    label={__('Keep relative in editor')}
                    checked={getValue('keepRelativeInEditor')}
                    onChange={value => handleAttributeChange('keepRelativeInEditor', value)}
                />
                
                {deviceType !== 'Desktop' && (
                    <div className="responsive-reset-control">
                        <Button 
                            isSecondary
                            isSmall
                            onClick={() => {
                                const attr = `position${deviceType}`;
                                setAttributes({ [attr]: '' });
                            }}
                        >
                            {__('Reset Position Type')}
                        </Button>
                        <span className="responsive-reset-help">
                            {deviceType === 'Tablet' ? 
                                __('Use desktop value') : 
                                __('Use tablet/desktop value')}
                        </span>
                    </div>
                )}
    
                <OptimizedRangeControl
                    label={__('Z-Index')}
                    value={typeof getValue('zIndex') === 'number' ? getValue('zIndex') : ''}
                    onChange={(value) => handleAttributeChange('zIndex', value === '' ? false : parseInt(value, 10))}
                    min={-10}
                    max={1000}
                    allowReset={true}
                    resetFallbackValue={false}
                    withInputField={true}
                />
    
                {deviceType !== 'Desktop' && (
                    <div className="responsive-reset-control">
                        <Button 
                            isSecondary
                            isSmall
                            onClick={() => {
                                const attr = `zIndex${deviceType}`;
                                setAttributes({ [attr]: false });
                            }}
                        >
                            {__('Reset Z-Index')}
                        </Button>
                        <span className="responsive-reset-help">
                            {deviceType === 'Tablet' ? 
                                __('Use desktop value') : 
                                __('Use tablet/desktop value')}
                        </span>
                    </div>
                )}
    
                <OptimizedDimensionControl
                    label={__('Left Position')}
                    value={getValue('leftValue')}
                    onChange={(value) => handleAttributeChange('leftValue', value)}
                    min={getValue('leftUnit') === '%' ? -300 : -1000}
                    max={getValue('leftUnit') === '%' ? 300 : 2000}
                    units={UNITS}
                    fullWidthUnitSelector={true}
                    allowAuto={true}
                />
                <OptimizedDimensionControl
                    label={__('Right Position')}
                    value={getValue('rightValue')}
                    onChange={(value) => handleAttributeChange('rightValue', value)}
                    min={getValue('rightUnit') === '%' ? -300 : -1000}
                    max={getValue('rightUnit') === '%' ? 300 : 2000}
                    units={UNITS}
                    fullWidthUnitSelector={true}
                    allowAuto={true}
                />
                <OptimizedDimensionControl
                    label={__('Top Position')}
                    value={getValue('topValue')}
                    onChange={(value) => handleAttributeChange('topValue', value)}
                    min={getValue('topUnit') === '%' ? -300 : -1000}
                    max={getValue('topUnit') === '%' ? 300 : 2000}
                    units={UNITS}
                    fullWidthUnitSelector={true}
                    allowAuto={true}
                />
                <OptimizedDimensionControl
                    label={__('Bottom Position')}
                    value={getValue('bottomValue')}
                    onChange={(value) => handleAttributeChange('bottomValue', value)}
                    min={getValue('bottomUnit') === '%' ? -300 : -1000}
                    max={getValue('bottomUnit') === '%' ? 300 : 2000}
                    units={UNITS}
                    fullWidthUnitSelector={true}
                    allowAuto={true}
                />
            </div>
        </PanelBody>
    ), [deviceType, getValue, handleAttributeChange, setAttributes]);
    
    const dimensionsSettings = useMemo(() => (
        <PanelBody title={__('Dimensions')} initialOpen={false}>
            <div className="block-dimensions">
                
                <ExtendedWidthPanel 
                    getValue={getValue}
                    handleWidthCalculationChange={handleWidthCalculationChange}
                    deviceType={deviceType}
                    setAttributes={setAttributes}
                />
                
                <OptimizedDimensionControl
                    label={'Min ' + __('Width')}
                    value={getValue('minWidth')}
                    onChange={(value) => handleAttributeChange('minWidth', value)}
                    units={UNITS}
                    fullWidthUnitSelector={true}
                    allowAuto={false}
                    min={0}
                    placeholder={__('0 for no minimum')}
                    help={__('Enter 0 for no minimum width')}
                />
                
                {/* Max Width Control - hide when using content or wide size */}
                {(!getValue('widthType') || (getValue('widthType') !== 'content' && getValue('widthType') !== 'wide')) && (
                    <OptimizedDimensionControl
                        label={'Max ' + __('Width')}
                        value={getValue('maxWidth')}
                        onChange={(value) => handleAttributeChange('maxWidth', value)}
                        units={UNITS}
                        fullWidthUnitSelector={true}
                        allowAuto={false}
                        allowNone={true}
                    />
                )}
                
                {/* Show info when max-width is auto-set */}
                {(getValue('widthType') === 'content' || getValue('widthType') === 'wide') && (
                    <div className="max-width-auto-info">
                        <strong>Max Width:</strong> Automatically set to 100% for {getValue('widthType')} size
                        {(() => {
                            const previousMaxWidthAttr = deviceType === 'Desktop' ? '_previousMaxWidth' : `_previousMaxWidth${deviceType}`;
                            const previousValue = attributes[previousMaxWidthAttr];
                            return previousValue && (
                                <div style={{ fontSize: '10px', marginTop: '4px', opacity: 0.8 }}>
                                    Previous value: {previousValue}
                                </div>
                            );
                        })()}
                    </div>
                )}
                
                <OptimizedDimensionControl
                    label={__('Height')}
                    value={getValue('height')}
                    onChange={(value) => handleAttributeChange('height', value)}
                    units={UNITS}
                    fullWidthUnitSelector={true}
                    allowAuto={true}
                />
                <OptimizedDimensionControl
                    label={'Min ' + __('Height')}
                    value={getValue('minHeight')}
                    onChange={(value) => handleAttributeChange('minHeight', value)}
                    units={UNITS}
                    min={0}
                    fullWidthUnitSelector={true}
                    allowAuto={false}
                />
                <OptimizedDimensionControl
                    label={'Max ' + __('Height')}
                    value={getValue('maxHeight')}
                    onChange={(value) => handleAttributeChange('maxHeight', value)}
                    units={UNITS}
                    fullWidthUnitSelector={true}
                    allowAuto={false}
                    allowNone={true}
                />
                
                {/* Responsive Reset Button */}
                {deviceType !== 'Desktop' && (
                    <div className="responsive-reset-control" style={{ marginTop: '16px' }}>
                        <Button 
                            isSecondary
                            isSmall
                            onClick={() => {
                                if (deviceType === 'Desktop') {
                                    setAttributes({
                                        widthType: '',
                                        width: null,
                                        minWidth: null,
                                        maxWidth: null,
                                        _previousMaxWidth: null, // Clear hidden attribute
                                        height: null,
                                        minHeight: null,
                                        maxHeight: null
                                    });
                                } else {
                                    const suffix = deviceType;
                                    setAttributes({
                                        [`widthType${suffix}`]: '',
                                        [`width${suffix}`]: null,
                                        [`minWidth${suffix}`]: null,
                                        [`maxWidth${suffix}`]: null,
                                        [`_previousMaxWidth${suffix}`]: null, // Clear hidden attribute
                                        [`height${suffix}`]: null,
                                        [`minHeight${suffix}`]: null,
                                        [`maxHeight${suffix}`]: null
                                    });
                                }
                            }}
                        >
                            {__('Reset All Dimensions')}
                        </Button>
                        <span className="responsive-reset-help">
                            {deviceType === 'Tablet' ? 
                                __('Use desktop values') : 
                                __('Use tablet/desktop values')}
                        </span>
                    </div>
                )}
            </div>
        </PanelBody>
    ), [deviceType, getValue, handleAttributeChange, handleWidthTypeChange, setAttributes]);
    
    // Modify margins settings panel
    const marginsSettings = useMemo(() => (
        <PanelBody title={__('Margin')} initialOpen={false}>
            <div className="block-margin">
                <OptimizedDimensionControl
                    label={__('Margin Top')}
                    value={getValue('marginTop')}
                    onChange={(value) => handleAttributeChange('marginTop', value)}
                    units={UNITS_MARGIN_PADDING}
                    min={-2000}
                    fullWidthUnitSelector={true}
                    allowAuto={true}
                />
                <OptimizedDimensionControl
                    label={__('Margin Right')}
                    value={getValue('marginRight')}
                    onChange={(value) => handleMarginRightChange(value)}  
                    units={UNITS_MARGIN_PADDING}
                    min={-2000}
                    fullWidthUnitSelector={true}
                    allowAuto={true}
                />
                <OptimizedDimensionControl
                    label={__('Margin Bottom')}
                    value={getValue('marginBottom')}
                    onChange={(value) => handleAttributeChange('marginBottom', value)}
                    units={UNITS_MARGIN_PADDING}
                    min={-2000}
                    fullWidthUnitSelector={true}
                    allowAuto={true}
                />
                <OptimizedDimensionControl
                    label={__('Margin Left')}
                    value={getValue('marginLeftBase') || getValue('marginLeft')}
                    onChange={(value) => handleMarginLeftChange(value)}  
                    units={UNITS_MARGIN_PADDING}
                    min={-2000}
                    fullWidthUnitSelector={true}
                    allowAuto={true}
                />
            </div>
        </PanelBody>
    ), [deviceType, getValue, handleAttributeChange]);

    let classNames = []
    if ( getValue('fontSize') !== '' ) classNames.push( `has-font-size` );
    if ( getValue('fontWeight') !== '' ) classNames.push( `has-font-weight` );
    
    // Block properties
    // useInnerBlocksProps - nie ma top bara oraz atrybutu data-block
    const blockProps = useBlockProps({
        ref: blockRef,
        // id: attributes.blockId || `constructor-${clientId.slice(0, 8)}`,
        // className: `device-${deviceType.toLowerCase()}`
        className: `device-${deviceType.toLowerCase()} ${attributes.blockId || 'temp'} ${classNames.join(' ')}`
    });

    return (
        <>           
            <InspectorControls>
                {/* Device type panel */}
                <DeviceTypePanel 
                    deviceType={deviceType} 
                    onDeviceTypeChange={setDeviceType} 
                />

                { quickControlsSettings }
                
                {/* Content alignment panel */}
                <ContentAlignmentPanel
                    attributes={attributes}
                    setAttributes={setAttributes}
                    deviceType={deviceType}
                    getValue={getValue}
                    handleAttributeChange={handleAttributeChange}
                    initialOpen={true}
                    clientId={clientId}
                />

                { positionSettings }
                { dimensionsSettings }
                { marginsSettings }

                {/* Add new panels for Group Block style features */}
                <PaddingPanel
                    attributes={attributes}
                    setAttributes={setAttributes}
                    deviceType={deviceType}
                    getValue={getValue}
                    handleAttributeChange={handleAttributeChange}
                />
                
                <BackgroundPanel
                    attributes={attributes}
                    setAttributes={setAttributes}
                    deviceType={deviceType}
                    getValue={getValue}
                    handleAttributeChange={handleAttributeChange}
                />
                
                <TypographyPanel
                    attributes={attributes}
                    setAttributes={setAttributes}
                    deviceType={deviceType}
                    getValue={getValue}
                    handleAttributeChange={handleAttributeChange}
                />
                
                <BorderPanel
                    attributes={attributes}
                    setAttributes={setAttributes}
                    deviceType={deviceType}
                    getValue={getValue}
                    handleAttributeChange={handleAttributeChange}
                />
                
                <ShadowPanel
                    attributes={attributes}
                    setAttributes={setAttributes}
                    deviceType={deviceType}
                    getValue={getValue}
                    handleAttributeChange={handleAttributeChange}
                />
            </InspectorControls>
            
            <style>
                {editorStyles}
            </style>
            
            <div {...useInnerBlocksProps({})} {...blockProps}></div>
        </>
    );
}

/**
 * Enhanced Position Block Save function
 */
function Save({ attributes }) {
    const { blockId } = attributes;
    
    // Fallback for edge cases
    const finalId = blockId || `cnstr-${Date.now()}`;
    
    // Get standard blockProps (includes wp-block-arcanov-constructor)
    const blockProps = useBlockProps.save();

    let classNames = []
    const devices = ['Desktop', 'Tablet', 'Mobile'];
    devices.map( device => {
        const suffix = device === 'Desktop' ? '' : device;
        if ( attributes[`fontSize${suffix}`] !== '' ) classNames.push( `has-font-size${suffix === '' ? '' : '-' + suffix.toLocaleLowerCase()}` );
        if ( attributes[`fontWeight${suffix}`] !== '' ) classNames.push( `has-font-weight${suffix === '' ? '' : '-' + suffix.toLocaleLowerCase()}` );
    })
    
    // Add unique block identifier to className
    const optimizedProps = {
        ...blockProps,
        className: `${blockProps.className || ''} ${finalId} ${classNames.join(' ')}`.trim()
    };
    
    return (
        <div {...optimizedProps}>
            <InnerBlocks.Content />
        </div>
    );
}

/**
 * Registration of Enhanced Position Block
 */
registerBlockType(metadata.name, {
    // Attributes are defined in block.json
    edit: Edit,
    save: Save,
    icon: icons.main,
});

// Initialize wrap/unwrap functionality
initializeWrapUnwrap();