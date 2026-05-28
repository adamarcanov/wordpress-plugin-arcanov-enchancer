import { 
    PanelColorSettings, 
    MediaUpload, 
    MediaUploadCheck,
    __experimentalPanelColorGradientSettings as PanelColorGradientSettings,
    __experimentalUseGradient as useGradient,
    getColorObjectByColorValue,
    useSetting
} from '@wordpress/block-editor';
import { PanelBody, Button, ButtonGroup, ToggleControl, Tooltip } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { useEffect, useState } from '@wordpress/element';

import {
    useDebouncedAttribute,
    OptimizedRangeControl,
    OptimizedSelectControl,
    OptimizedDimensionControl,
    OptimizedColorPicker,
    parseValue
} from './optimized-components';

import { GapControl } from './gap-control';

import { CustomGradientBuilder, GradientQuickPresets } from './custom-gradient-builder';

import { BREAKPOINT_MAX_WIDTH } from './breakpoints';

const UNITS_MARGIN_PADDING = [
    { value: '%',   label: '%'   },
    { value: 'px',  label: 'px'  },
    { value: 'em',  label: 'em'  },
    { value: 'rem', label: 'rem' },
];
import icons from './icons';

const flexDirectionOptions = [
    { value: 'row', label: __('Row'), icon: 'arrow-right-alt' },
    { value: 'row-reverse', label: __('Row Reverse'), icon: 'arrow-left-alt' },
    { value: 'column', label: __('Column'), icon: 'arrow-down-alt' },
    { value: 'column-reverse', label: __('Column Reverse'), icon: 'arrow-up-alt' }
];

const BORDER_STYLE_OPTIONS = [
    { value: 'none', label: __('None') },
    { value: 'solid', label: __('Solid') },
    { value: 'dashed', label: __('Dashed') },
    { value: 'dotted', label: __('Dotted') },
    { value: 'double', label: __('Double') }
];

export function DeviceTypePanel({ deviceType, onDeviceTypeChange }) {
    return (
        <div className="editor-section device-control-view">
            <div className="editor-section__buttons">
                <Button 
                    isPrimary={deviceType === 'Desktop'}
                    isSecondary={deviceType !== 'Desktop'}
                    isSmall
                    onClick={() => onDeviceTypeChange('Desktop')}
                    icon="desktop"
                    aria-label="Desktop"
                />
                <Button 
                    isPrimary={deviceType === 'Tablet'}
                    isSecondary={deviceType !== 'Tablet'}
                    isSmall
                    onClick={() => onDeviceTypeChange('Tablet')}
                    icon="tablet"
                    aria-label="Tablet"
                />
                <Button 
                    isPrimary={deviceType === 'Mobile'}
                    isSecondary={deviceType !== 'Mobile'}
                    isSmall
                    onClick={() => onDeviceTypeChange('Mobile')}
                    icon="smartphone"
                    aria-label="Mobile"
                />
            </div>
            <div className="editor-section__description editor-section__description--textcenter">
                {deviceType === 'Desktop' && (
                    <span>Screens (above {BREAKPOINT_MAX_WIDTH['Tablet']}px)</span>
                )}
                {deviceType === 'Tablet' && (
                    <span>Tablets ({BREAKPOINT_MAX_WIDTH['Mobile'] + 1}px - {BREAKPOINT_MAX_WIDTH['Tablet']}px)</span>
                )}
                {deviceType === 'Mobile' && (
                    <span>Mobile devices (below {BREAKPOINT_MAX_WIDTH['Mobile']}px)</span>
                )}
            </div>
        </div>
    );
}

export function ExtendedWidthPanel({ getValue, handleWidthCalculationChange, deviceType, setAttributes }) {
    const widthBase = getValue('widthBase');
    const widthAdjustment = getValue('widthAdjustment');
    const computedWidth = getValue('width');
    
    return (
        <PanelBody title={__('Width Controls')} initialOpen={true}>
            
            {/* Base Width */}
            <OptimizedDimensionControl
                label={__('Base Width')}
                value={widthBase}
                onChange={(value) => handleWidthCalculationChange('widthBase', value)}
                units={[
                    { value: '%', label: '%' },
                    { value: 'px', label: 'px' },
                    { value: 'em', label: 'em' },
                    { value: 'rem', label: 'rem' },
                    { value: 'vw', label: 'vw' },
                    { value: 'vh', label: 'vh' },
                    { value: 'auto', label: 'auto' }
                ]}
                min={0}
                allowAuto={true}
                placeholder={__('e.g. 80%')}
            />
            
            {/* Width Adjustment */}
            <OptimizedDimensionControl
                label={__('Width Adjustment')}
                value={widthAdjustment}
                onChange={(value) => handleWidthCalculationChange('widthAdjustment', value)}
                units={[
                    { value: 'px', label: 'px' },
                    { value: 'rem', label: 'rem' },
                    { value: 'em', label: 'em' },
                    { value: '%', label: '%' },
                    { value: 'vw', label: 'vw' }
                ]}
                min={-2000}
                max={2000}
                placeholder={__('e.g. +20px or -1rem')}
                help={__('Additional value added to width calculation')}
            />
            
            {/* CSS Preview */}
            {computedWidth && (
                <div className="width-preview" style={{ 
                    marginTop: '12px',
                    padding: '8px 12px',
                    background: '#f6f7f7',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontFamily: 'Menlo, Monaco, monospace'
                }}>
                    <div style={{ color: '#666', marginBottom: '2px' }}>
                        {__('CSS Output:')}
                    </div>
                    <div style={{ color: '#0073aa', fontWeight: '500' }}>
                        width: {computedWidth};
                    </div>
                </div>
            )}
            
            {/* Responsive Reset */}
            {deviceType !== 'Desktop' && (widthBase || widthAdjustment) && (
                <div className="responsive-reset-control">
                    <Button 
                        isSecondary
                        isSmall
                        onClick={() => {
                            if (deviceType === 'Tablet') {
                                setAttributes({ 
                                    widthBaseTablet: undefined,
                                    widthAdjustmentTablet: undefined,
                                    widthTablet: undefined
                                });
                            } else if (deviceType === 'Mobile') {
                                setAttributes({ 
                                    widthBaseMobile: undefined,
                                    widthAdjustmentMobile: undefined,
                                    widthMobile: undefined
                                });
                            }
                        }}
                    >
                        {__('Reset Width')}
                    </Button>
                    <span className="responsive-reset-help">
                        {deviceType === 'Tablet' ? 
                            __('Use desktop values') : 
                            __('Use tablet/desktop values')}
                    </span>
                </div>
            )}
        </PanelBody>
    );
}

function BackgroundImageControl({ value, onChange, deviceType, label = __('Background Image') }) {
    return (
        <div className="background-image-control">
            <p className="components-base-control__label">{label}</p>
            
            <MediaUploadCheck>
                <MediaUpload
                    onSelect={(media) => {
                        onChange(media.url);
                    }}
                    allowedTypes={['image']}
                    value={value}
                    render={({ open }) => (
                        <div className="background-image-buttons">
                            {value ? (
                                <div className="background-image-preview-container">
                                    <img 
                                        src={value} 
                                        alt={__('Background')}
                                        className="background-image-preview"
                                    />
                                    <div className="background-image-actions">
                                        <Button 
                                            isSecondary
                                            isSmall
                                            onClick={open}
                                        >
                                            {__('Replace')}
                                        </Button>
                                        <Button 
                                            isDestructive
                                            isSmall
                                            onClick={() => onChange('')}
                                        >
                                            {__('Remove')}
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <Button
                                    isPrimary
                                    onClick={open}
                                >
                                    {__('Select Image')}
                                </Button>
                            )}
                        </div>
                    )}
                />
            </MediaUploadCheck>
            
            {deviceType !== 'Desktop' && value && (
                <div className="responsive-reset-control">
                    <Button 
                        isSecondary
                        isSmall
                        onClick={() => onChange('')}
                    >
                        {__('Reset Background Image')}
                    </Button>
                    <span className="responsive-reset-help">
                        {deviceType === 'Tablet' ? 
                            __('Use desktop image') : 
                            __('Use tablet/desktop image')}
                    </span>
                </div>
            )}
        </div>
    );
}

export function BackgroundPanel({ attributes, setAttributes, deviceType, getValue, handleAttributeChange }) {
    // Get theme colors and gradients
    const colors = useSetting('color.palette') || [];
    const gradients = useSetting('color.gradients') || [];
    const hasGradientSupport = gradients && gradients.length > 0;
    
    // Convert hex value to color object from palette
    const getColorObjectByValue = (colorValue) => {
        return getColorObjectByColorValue(colors, colorValue);
    };
    
    // Handle background color change
    const handleBackgroundColorChange = (colorValue, colorObject) => {
        // Store both the color class name and the color value
        if (colorObject && colorObject.slug) {
            handleAttributeChange('backgroundColorSlug', colorObject.slug);
            handleAttributeChange('backgroundColor', colorValue);
        } else {
            handleAttributeChange('backgroundColor', colorValue);
            handleAttributeChange('backgroundColorSlug', '');
        }
        
        // Clear gradients when setting solid color
        handleAttributeChange('gradient', '');
        handleAttributeChange('customGradient', '');
    };
    
    // Handle theme gradient change
    const handleThemeGradientChange = (gradientValue) => {
        handleAttributeChange('gradient', gradientValue);
        
        // Clear background color and custom gradient when setting theme gradient
        if (gradientValue) {
            handleAttributeChange('backgroundColor', '');
            handleAttributeChange('backgroundColorSlug', '');
            handleAttributeChange('customGradient', '');
        }
    };
    
    // Handle custom gradient change
    const handleCustomGradientChange = (gradientValue) => {
        handleAttributeChange('customGradient', gradientValue);
        
        // Clear background color and theme gradient when setting custom gradient
        if (gradientValue) {
            handleAttributeChange('backgroundColor', '');
            handleAttributeChange('backgroundColorSlug', '');
            handleAttributeChange('gradient', '');
        }
    };
    
    // Current values
    const currentBackgroundColor = getValue('backgroundColor');
    const currentGradient = getValue('gradient');
    const currentCustomGradient = getValue('customGradient');
    const currentBackgroundImage = getValue('backgroundImage');
    
    // Check what background type is currently active
    const hasBackgroundColor = currentBackgroundColor && !currentGradient && !currentCustomGradient;
    const hasThemeGradient = currentGradient && !currentBackgroundColor && !currentCustomGradient;
    const hasCustomGradient = currentCustomGradient && !currentBackgroundColor && !currentGradient;
    const hasBackgroundImage = currentBackgroundImage;
                
    return (
        <PanelBody title={__('Background')} initialOpen={false}>
            <div className="background-controls">
                
                {/* Background Type Selector */}
                <div style={{ marginBottom: '16px' }}>
                    <p className="components-base-control__label">{__('Background Type')}</p>
                    <ButtonGroup>
                        <Button
                            isSecondary={!hasBackgroundColor}
                            isPrimary={hasBackgroundColor}
                            onClick={() => {
                                // Set to solid color mode
                                handleAttributeChange('backgroundColor', colors[0]?.color || '#ffffff');
                                handleAttributeChange('gradient', '');
                                handleAttributeChange('customGradient', '');
                            }}
                        >
                            {__('Solid Color')}
                        </Button>
                        <Button
                            isSecondary={!hasThemeGradient}
                            isPrimary={hasThemeGradient}
                            onClick={() => {
                                // Set to theme gradient mode
                                if (gradients.length > 0) {
                                    handleThemeGradientChange(gradients[0].gradient);
                                }
                            }}
                        >
                            {__('Theme Gradient')}
                        </Button>
                        <Button
                            isSecondary={!hasCustomGradient}
                            isPrimary={hasCustomGradient}
                            onClick={() => {
                                // Set to custom gradient mode
                                const defaultGradient = `linear-gradient(135deg, ${colors[0]?.color || '#000'} 0%, ${colors[1]?.color || '#fff'} 100%)`;
                                handleCustomGradientChange(defaultGradient);
                            }}
                        >
                            {__('Custom Gradient')}
                        </Button>
                    </ButtonGroup>
                </div>
                
                {/* Solid Color Controls */}
                {hasBackgroundColor && (
                    <div style={{ marginBottom: '16px' }}>
                        <PanelColorGradientSettings
                            title={__('Background Color')}
                            initialOpen={true}
                            settings={[
                                {
                                    colorValue: currentBackgroundColor,
                                    onColorChange: (colorValue) => {
                                        const colorObject = getColorObjectByValue(colorValue);
                                        handleBackgroundColorChange(colorValue, colorObject);
                                    },
                                    label: __('Background Color'),
                                },
                            ]}
                            colors={colors}
                            __experimentalIsRenderedInSidebar={true}
                            enableAlpha={true}
                        />
                    </div>
                )}
                
                {/* Theme Gradient Controls */}
                {hasThemeGradient && hasGradientSupport && (
                    <div style={{ marginBottom: '16px' }}>
                        <p className="components-base-control__label">{__('Theme Gradients')}</p>
                        <div style={{ 
                            display: 'grid', 
                            gridTemplateColumns: 'repeat(auto-fit, minmax(40px, 1fr))', 
                            gap: '8px',
                            marginBottom: '12px'
                        }}>
                            {gradients.map((gradientOption, index) => (
                                <Tooltip text={gradientOption.name} key={index}>
                                    <button
                                        className={`gradient-option ${currentGradient === gradientOption.gradient ? 'is-active' : ''}`}
                                        style={{
                                            background: gradientOption.gradient,
                                            height: '40px',
                                            border: currentGradient === gradientOption.gradient ? '2px solid #007cba' : '1px solid #ddd',
                                            borderRadius: '4px',
                                            cursor: 'pointer',
                                            padding: 0
                                        }}
                                        onClick={() => handleThemeGradientChange(gradientOption.gradient)}
                                    />
                                </Tooltip>
                            ))}
                        </div>
                    </div>
                )}
                
                {/* Custom Gradient Controls */}
                {hasCustomGradient && (
                    <div style={{ marginBottom: '16px' }}>
                        <CustomGradientBuilder
                            value={currentCustomGradient}
                            onChange={handleCustomGradientChange}
                            colors={colors}
                            label={__('Custom Gradient')}
                            onClear={() => handleCustomGradientChange('')}
                        />
                        
                        {/* Quick Presets for Custom Gradients */}
                        <div style={{ marginTop: '16px' }}>
                            <GradientQuickPresets
                                colors={colors}
                                onSelect={handleCustomGradientChange}
                            />
                        </div>
                    </div>
                )}
                
                {/* Responsive Reset for Background */}
                {deviceType !== 'Desktop' && (currentBackgroundColor || currentGradient || currentCustomGradient) && (
                    <div className="responsive-reset-control">
                        <Button 
                            isSecondary
                            isSmall
                            onClick={() => {
                                handleAttributeChange('backgroundColor', '');
                                handleAttributeChange('backgroundColorSlug', '');
                                handleAttributeChange('gradient', '');
                                handleAttributeChange('customGradient', '');
                            }}
                        >
                            {__('Reset Background')}
                        </Button>
                        <span className="responsive-reset-help">
                            {deviceType === 'Tablet' ? 
                                __('Use desktop background') : 
                                __('Use tablet/desktop background')}
                        </span>
                    </div>
                )}
                
                {/* Background Type Info */}
                {(hasBackgroundColor || hasThemeGradient || hasCustomGradient || hasBackgroundImage) && (
                    <div style={{ 
                        padding: '8px', 
                        background: '#f0f0f0', 
                        borderRadius: '4px', 
                        marginBottom: '16px',
                        fontSize: '12px'
                    }}>
                        <strong>{__('Current Background:')}</strong>
                        <ul style={{ margin: '4px 0 0 0', paddingLeft: '16px' }}>
                            {hasBackgroundColor && <li>{__('Solid Color')}</li>}
                            {hasThemeGradient && <li>{__('Theme Gradient')}</li>}
                            {hasCustomGradient && <li>{__('Custom Gradient')}</li>}
                            {hasBackgroundImage && <li>{__('Background Image')}</li>}
                        </ul>
                        {(hasBackgroundColor || hasThemeGradient || hasCustomGradient) && hasBackgroundImage && (
                            <p style={{ margin: '4px 0 0 0', fontStyle: 'italic' }}>
                                {__('Image will be layered on top of background')}
                            </p>
                        )}
                    </div>
                )}
                
                {/* Background Image Settings */}
                <BackgroundImageControl
                    value={currentBackgroundImage}
                    onChange={(value) => handleAttributeChange('backgroundImage', value)}
                    deviceType={deviceType}
                />
                
                {/* Background Image Properties */}
                {currentBackgroundImage && (
                    <>
                        <OptimizedSelectControl
                            label={__('Background Size')}
                            value={getValue('backgroundSize')}
                            options={[
                                { value: 'auto', label: __('Auto') },
                                { value: 'cover', label: __('Cover') },
                                { value: 'contain', label: __('Contain') },
                                { value: '100% 100%', label: __('Stretch') }
                            ]}
                            onChange={(value) => handleAttributeChange('backgroundSize', value)}
                        />
                        
                        <OptimizedSelectControl
                            label={__('Background Position')}
                            value={getValue('backgroundPosition')}
                            options={[
                                { value: 'center center', label: __('Center Center') },
                                { value: 'center top', label: __('Center Top') },
                                { value: 'center bottom', label: __('Center Bottom') },
                                { value: 'left top', label: __('Left Top') },
                                { value: 'left center', label: __('Left Center') },
                                { value: 'left bottom', label: __('Left Bottom') },
                                { value: 'right top', label: __('Right Top') },
                                { value: 'right center', label: __('Right Center') },
                                { value: 'right bottom', label: __('Right Bottom') }
                            ]}
                            onChange={(value) => handleAttributeChange('backgroundPosition', value)}
                        />
                        
                        <OptimizedSelectControl
                            label={__('Background Repeat')}
                            value={getValue('backgroundRepeat')}
                            options={[
                                { value: 'no-repeat', label: __('No Repeat') },
                                { value: 'repeat', label: __('Repeat') },
                                { value: 'repeat-x', label: __('Repeat X') },
                                { value: 'repeat-y', label: __('Repeat Y') }
                            ]}
                            onChange={(value) => handleAttributeChange('backgroundRepeat', value)}
                        />
                        
                        {/* Responsive Reset for Background Image Properties */}
                        {deviceType !== 'Desktop' && (
                            <div className="responsive-reset-control">
                                <Button 
                                    isSecondary
                                    isSmall
                                    onClick={() => {
                                        handleAttributeChange('backgroundSize', '');
                                        handleAttributeChange('backgroundPosition', '');
                                        handleAttributeChange('backgroundRepeat', '');
                                    }}
                                >
                                    {__('Reset Image Properties')}
                                </Button>
                                <span className="responsive-reset-help">
                                    {deviceType === 'Tablet' ? 
                                        __('Use desktop properties') : 
                                        __('Use tablet/desktop properties')}
                                </span>
                            </div>
                        )}
                    </>
                )}
                
                {/* Quick Background Actions */}
                <div style={{ marginTop: '16px' }}>
                    <p className="components-base-control__label">{__('Quick Actions')}</p>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <Button 
                            isSecondary
                            isSmall
                            onClick={() => {
                                handleAttributeChange('backgroundColor', '');
                                handleAttributeChange('backgroundColorSlug', '');
                                handleAttributeChange('gradient', '');
                                handleAttributeChange('customGradient', '');
                                handleAttributeChange('backgroundImage', '');
                            }}
                        >
                            {__('Clear All')}
                        </Button>
                        
                        <Button 
                            isSecondary
                            isSmall
                            onClick={() => {
                                handleAttributeChange('backgroundColor', 'transparent');
                                handleAttributeChange('gradient', '');
                                handleAttributeChange('customGradient', '');
                                handleAttributeChange('backgroundColorSlug', '');
                            }}
                        >
                            {__('Transparent')}
                        </Button>
                        
                        {colors.length >= 2 && (
                            <Button 
                                isSecondary
                                isSmall
                                onClick={() => {
                                    const randomGradient = `linear-gradient(135deg, ${colors[0].color} 0%, ${colors[1].color} 100%)`;
                                    handleCustomGradientChange(randomGradient);
                                }}
                            >
                                {__('Primary Gradient')}
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </PanelBody>
    );
}

export function TypographyPanel({ attributes, setAttributes, deviceType, getValue, handleAttributeChange }) {
    // Get theme colors
    const colors = useSetting('color.palette') || [];
    
    // Convert hex value to color object from palette
    const getColorObjectByValue = (colorValue) => {
        return getColorObjectByColorValue(colors, colorValue);
    };
    
    // Handle text color change
    const handleTextColorChange = (colorValue, colorName) => {
        // Store both the color class name and the color value
        if (colorName) {
            handleAttributeChange('textColorSlug', colorName);
            handleAttributeChange('textColor', colorValue);
        } else {
            handleAttributeChange('textColor', colorValue);
            handleAttributeChange('textColorSlug', '');
        }
    };
    
    return (
        <PanelBody title={__('Typography')} initialOpen={false}>
            <div className="typography-controls">
                <PanelColorSettings
                    title={__('Text Color')}
                    initialOpen={false}
                    colorSettings={[
                        {
                            value: getValue('textColor'),
                            onChange: (colorValue) => {
                                const colorObject = getColorObjectByValue(colorValue);
                                handleTextColorChange(colorValue, colorObject?.slug);
                            },
                            label: __('Text Color'),
                        }
                    ]}
                    colors={colors}
                />
                
                <OptimizedDimensionControl
                    label={__('Font Size')}
                    value={getValue('fontSize')}
                    onChange={(value) => handleAttributeChange('fontSize', value)}
                    units={[
                        { value: 'px', label: 'px' },
                        { value: 'em', label: 'em' },
                        { value: 'rem', label: 'rem' }
                    ]}
                    fullWidthUnitSelector={true}
                />
                
                <OptimizedSelectControl
                    label={__('Font Weight')}
                    value={getValue('fontWeight')}
                    options={[
                        { value: '', label: __('Default') },
                        { value: '300', label: __('Light (300)') },
                        { value: '400', label: __('Regular (400)') },
                        { value: '500', label: __('Medium (500)') },
                        { value: '600', label: __('Semi-Bold (600)') },
                        { value: '700', label: __('Bold (700)') },
                        { value: '800', label: __('Extra-Bold (800)') }
                    ]}
                    onChange={(value) => handleAttributeChange('fontWeight', value)}
                />
                
                <OptimizedSelectControl
                    label={__('Text Align')}
                    value={getValue('textAlign')}
                    options={[
                        { value: '', label: __('Default') },
                        { value: 'left', label: __('Left') },
                        { value: 'center', label: __('Center') },
                        { value: 'right', label: __('Right') },
                        { value: 'justify', label: __('Justify') }
                    ]}
                    onChange={(value) => handleAttributeChange('textAlign', value)}
                />
                
                <OptimizedDimensionControl
                    label={__('Line Height')}
                    value={getValue('lineHeight')}
                    onChange={(value) => handleAttributeChange('lineHeight', value)}
                    step={.1}
                    units={[
                        { value: '', label: 'x' },
                        { value: 'px', label: 'px' },
                        { value: 'em', label: 'em' },
                        { value: 'rem', label: 'rem' }
                    ]}
                    fullWidthUnitSelector={true}
                />
                
                <OptimizedDimensionControl
                    label={__('Letter Spacing')}
                    value={getValue('letterSpacing')}
                    onChange={(value) => handleAttributeChange('letterSpacing', value)}
                    units={[
                        { value: 'px', label: 'px' },
                        { value: 'em', label: 'em' }
                    ]}
                    fullWidthUnitSelector={true}
                />
            </div>
        </PanelBody>
    );
}

export function PaddingPanel({ attributes, setAttributes, deviceType, getValue, handleAttributeChange }) {
    return (
        <PanelBody title={__('Padding')} initialOpen={false}>
            <div className="padding-controls">
                <OptimizedDimensionControl
                    label={__('Padding Top')}
                    value={getValue('paddingTop')}
                    onChange={(value) => handleAttributeChange('paddingTop', value)}
                    units={UNITS_MARGIN_PADDING}
                    min={0}
                    fullWidthUnitSelector={true}
                />
                
                <OptimizedDimensionControl
                    label={__('Padding Right')}
                    value={getValue('paddingRight')}
                    onChange={(value) => handleAttributeChange('paddingRight', value)}
                    units={UNITS_MARGIN_PADDING}
                    min={0}
                    fullWidthUnitSelector={true}
                />
                
                <OptimizedDimensionControl
                    label={__('Padding Bottom')}
                    value={getValue('paddingBottom')}
                    onChange={(value) => handleAttributeChange('paddingBottom', value)}
                    units={UNITS_MARGIN_PADDING}
                    min={0}
                    fullWidthUnitSelector={true}
                />
                
                <OptimizedDimensionControl
                    label={__('Padding Left')}
                    value={getValue('paddingLeft')}
                    onChange={(value) => handleAttributeChange('paddingLeft', value)}
                    units={UNITS_MARGIN_PADDING}
                    min={0}
                    fullWidthUnitSelector={true}
                />
            </div>
        </PanelBody>
    );
}

/**
 * Border Settings Panel Component
 */
export function BorderPanel({ attributes, setAttributes, deviceType, getValue, handleAttributeChange }) {
    // Get theme colors
    const colors = useSetting('color.palette') || [];
    
    // Convert hex value to color object from palette
    const getColorObjectByValue = (colorValue) => {
        return getColorObjectByColorValue(colors, colorValue);
    };
    
    // Handle border color change
    const handleBorderColorChange = (colorValue, colorName) => {
        // Store both the color class name and the color value
        if (colorName) {
            handleAttributeChange('borderColorSlug', colorName);
            handleAttributeChange('borderColor', colorValue);
        } else {
            handleAttributeChange('borderColor', colorValue);
            handleAttributeChange('borderColorSlug', '');
        }
    };
    
    return (
        <PanelBody title={__('Border')} initialOpen={false}>
            <div className="border-controls">
                <OptimizedSelectControl
                    label={__('Border Style')}
                    value={getValue('borderStyle')}
                    options={BORDER_STYLE_OPTIONS}
                    onChange={(value) => handleAttributeChange('borderStyle', value)}
                />
                
                {getValue('borderStyle') !== 'none' && (
                    <>
                        <PanelColorSettings
                            title={__('Border Color')}
                            initialOpen={false}
                            colorSettings={[
                                {
                                    value: getValue('borderColor'),
                                    onChange: (colorValue) => {
                                        const colorObject = getColorObjectByValue(colorValue);
                                        handleBorderColorChange(colorValue, colorObject?.slug);
                                    },
                                    label: __('Border Color'),
                                }
                            ]}
                            colors={colors}
                        />
                        
                        <OptimizedDimensionControl
                            label={__('Border Width Top')}
                            value={getValue('borderWidthTop')}
                            onChange={(value) => handleAttributeChange('borderWidthTop', value)}
                            units={[{ value: 'px', label: 'px' }]}
                            min={0}
                            max={20}
                            fullWidthUnitSelector={false}
                        />
                        
                        <OptimizedDimensionControl
                            label={__('Border Width Right')}
                            value={getValue('borderWidthRight')}
                            onChange={(value) => handleAttributeChange('borderWidthRight', value)}
                            units={[{ value: 'px', label: 'px' }]}
                            min={0}
                            max={20}
                            fullWidthUnitSelector={false}
                        />
                        
                        <OptimizedDimensionControl
                            label={__('Border Width Bottom')}
                            value={getValue('borderWidthBottom')}
                            onChange={(value) => handleAttributeChange('borderWidthBottom', value)}
                            units={[{ value: 'px', label: 'px' }]}
                            min={0}
                            max={20}
                            fullWidthUnitSelector={false}
                        />
                        
                        <OptimizedDimensionControl
                            label={__('Border Width Left')}
                            value={getValue('borderWidthLeft')}
                            onChange={(value) => handleAttributeChange('borderWidthLeft', value)}
                            units={[{ value: 'px', label: 'px' }]}
                            min={0}
                            max={20}
                            fullWidthUnitSelector={false}
                        />
                        
                        <OptimizedDimensionControl
                            label={__('Border Radius')}
                            value={getValue('borderRadius')}
                            onChange={(value) => handleAttributeChange('borderRadius', value)}
                            units={[
                                { value: 'px', label: 'px' },
                                { value: '%', label: '%' }
                            ]}
                            min={0}
                            fullWidthUnitSelector={true}
                        />
                    </>
                )}
            </div>
        </PanelBody>
    );
}

/**
 * Shadow Settings Panel Component
 */
export function ShadowPanel({ attributes, setAttributes, deviceType, getValue, handleAttributeChange }) {
    // Get theme colors
    const colors = useSetting('color.palette') || [];
    
    // Convert hex value to color object from palette
    const getColorObjectByValue = (colorValue) => {
        return getColorObjectByColorValue(colors, colorValue);
    };
    
    // Handle shadow color change
    const handleShadowColorChange = (colorValue, colorName) => {
        // Store both the color class name and the color value
        if (colorName) {
            handleAttributeChange('shadowColorSlug', colorName);
            handleAttributeChange('shadowColor', colorValue);
        } else {
            handleAttributeChange('shadowColor', colorValue);
            handleAttributeChange('shadowColorSlug', '');
        }
    };
    
    return (
        <PanelBody title={__('Shadow')} initialOpen={false}>
            <div className="shadow-controls">
                <ToggleControl
                    label={__('Enable Shadow')}
                    checked={getValue('enableShadow')}
                    onChange={(value) => handleAttributeChange('enableShadow', value)}
                />
                
                {getValue('enableShadow') && (
                    <>
                        <PanelColorSettings
                            title={__('Shadow Color')}
                            initialOpen={false}
                            colorSettings={[
                                {
                                    value: getValue('shadowColor'),
                                    onChange: (colorValue) => {
                                        const colorObject = getColorObjectByValue(colorValue);
                                        handleShadowColorChange(colorValue, colorObject?.slug);
                                    },
                                    label: __('Shadow Color'),
                                }
                            ]}
                            colors={colors}
                        />
                        
                        <OptimizedRangeControl
                            label={__('Shadow Horizontal Offset')}
                            value={getValue('shadowHorizontal')}
                            onChange={(value) => handleAttributeChange('shadowHorizontal', value)}
                            min={-50}
                            max={50}
                            allowReset={true}
                            resetFallbackValue={0}
                            withInputField={true}
                        />
                        
                        <OptimizedRangeControl
                            label={__('Shadow Vertical Offset')}
                            value={getValue('shadowVertical')}
                            onChange={(value) => handleAttributeChange('shadowVertical', value)}
                            min={-50}
                            max={50}
                            allowReset={true}
                            resetFallbackValue={0}
                            withInputField={true}
                        />
                        
                        <OptimizedRangeControl
                            label={__('Shadow Blur')}
                            value={getValue('shadowBlur')}
                            onChange={(value) => handleAttributeChange('shadowBlur', value)}
                            min={0}
                            max={100}
                            allowReset={true}
                            resetFallbackValue={5}
                            withInputField={true}
                        />
                        
                        <OptimizedRangeControl
                            label={__('Shadow Spread')}
                            value={getValue('shadowSpread')}
                            onChange={(value) => handleAttributeChange('shadowSpread', value)}
                            min={-50}
                            max={50}
                            allowReset={true}
                            resetFallbackValue={0}
                            withInputField={true}
                        />
                    </>
                )}
            </div>
        </PanelBody>
    );
}

/**
 * Content Alignment Panel Component
 */
export function ContentAlignmentPanel({ attributes, setAttributes, deviceType, getValue, handleAttributeChange, initialOpen = false, clientId }) {
    // ===== AUTOMATIC SWAP LOGIC =====
    const [previousFlexDirection, setPreviousFlexDirection] = useState(null);

    // Display options
    const displayOptions = [
        { value: 'block', label: __('Block'), icon: 'block-default' },
        { value: 'flex', label: __('Flex'), icon: 'layout' },
        { value: 'none', label: __('None'), icon: 'hidden' }
    ];

    // Flex Wrap options
    const flexWrapOptions = [
        { value: 'wrap', label: __('Wrap'), icon: 'editor-justify' },
        { value: 'nowrap', label: __('No Wrap'), icon: 'minus' }
    ];

    // Overflow options
    const overflowOptions = [
        { value: 'visible', label: __('Visible') },
        { value: 'hidden', label: __('Hidden') },
        { value: 'clip', label: __('Clip') },
    ];

    const currentDisplay = getValue('display');
    const currentFlexWrap = getValue('flexWrap');
    const currentFlexDirection = getValue('flexDirection');
    const currentVertical = getValue('contentVerticalAlign');
    const currentHorizontal = getValue('contentHorizontalAlign');
    const currentOverflow = getValue('overflow');

    // Determine axis mapping for intelligent option filtering
    const isHorizontalMainAxis = currentDisplay === 'flex' && 
        (currentFlexDirection === 'row' || currentFlexDirection === 'row-reverse' || !currentFlexDirection);
    const isVerticalMainAxis = currentDisplay === 'flex' && 
        (currentFlexDirection === 'column' || currentFlexDirection === 'column-reverse');

    // ===== AUTOMATIC SWAP + INTELLIGENT VALUE RESET =====
    
    // Track flex-direction changes and automatically swap alignment values + reset invalid ones
    useEffect(() => {
        if (previousFlexDirection === null) {
            // First render - just store current direction
            setPreviousFlexDirection(currentFlexDirection);
            return;
        }
        
        if (previousFlexDirection !== currentFlexDirection) {
            const wasRowBased = !previousFlexDirection || previousFlexDirection === 'row' || previousFlexDirection === 'row-reverse';
            const isNowRowBased = !currentFlexDirection || currentFlexDirection === 'row' || currentFlexDirection === 'row-reverse';
            
            // Only process when switching between row-based and column-based
            if (wasRowBased !== isNowRowBased) {
                console.log(`[Swap] Flex direction changed: ${previousFlexDirection} → ${currentFlexDirection}`);
                
                // Get current values
                const currentHorizontal = getValue('contentHorizontalAlign');
                const currentVertical = getValue('contentVerticalAlign');
                
                console.log(`[Swap] Before: horizontal(${currentHorizontal}) + vertical(${currentVertical})`);
                
                // Define valid values for main axis (can have space-*) and cross axis (can have stretch)
                const spaceValues = ['space-between', 'space-around', 'space-evenly'];
                const stretchValue = 'stretch';
                const basicValues = ['flex-start', 'center', 'flex-end'];
                
                // Determine new values based on new axis roles
                let newHorizontalValue = currentVertical;
                let newVerticalValue = currentHorizontal;
                
                // Reset invalid values for new axis roles
                if (isNowRowBased) {
                    // Now row-based: horizontal = main axis, vertical = cross axis
                    if (spaceValues.includes(newVerticalValue)) {
                        console.log(`[Reset] Vertical ${newVerticalValue} invalid for cross axis → flex-start`);
                        newVerticalValue = 'flex-start';
                    }
                    if (newHorizontalValue === stretchValue) {
                        console.log(`[Reset] Horizontal ${newHorizontalValue} invalid for main axis → flex-start`);
                        newHorizontalValue = 'flex-start';
                    }
                } else {
                    // Now column-based: vertical = main axis, horizontal = cross axis
                    if (spaceValues.includes(newHorizontalValue)) {
                        console.log(`[Reset] Horizontal ${newHorizontalValue} invalid for cross axis → flex-start`);
                        newHorizontalValue = 'flex-start';
                    }
                    if (newVerticalValue === stretchValue) {
                        console.log(`[Reset] Vertical ${newVerticalValue} invalid for main axis → flex-start`);
                        newVerticalValue = 'flex-start';
                    }
                }
                
                console.log(`[Swap] After: horizontal(${newHorizontalValue}) + vertical(${newVerticalValue})`);
                
                // Apply the swapped and validated values
                handleAttributeChange('contentHorizontalAlign', newHorizontalValue);
                handleAttributeChange('contentVerticalAlign', newVerticalValue);
            }
            
            // Update previous direction
            setPreviousFlexDirection(currentFlexDirection);
        }
    }, [currentFlexDirection, previousFlexDirection]);

    // Horizontal options - intelligent filtering based on axis role
    const getHorizontalAlignOptions = () => {
        const baseOptions = [
            { value: 'flex-start', label: __('Left'), icon: 'align-left' },
            { value: 'center', label: __('Center'), icon: 'align-center' },
            { value: 'flex-end', label: __('Right'), icon: 'align-right' },
        ];

        if (isHorizontalMainAxis) {
            // Horizontal is main axis (row direction) - add space-* options
            baseOptions.push(
                { value: 'space-between', label: __('Space Between'), icon: icons.spaceBetween },
                { value: 'space-around', label: __('Space Around'), icon: icons.spaceAround },
                { value: 'space-evenly', label: __('Space Evenly'), icon: icons.spaceEvenly }
            );
        } else if (currentDisplay === 'flex') {
            // Horizontal is cross axis (column direction) - add stretch
            baseOptions.push(
                { value: 'stretch', label: __('Stretch'), icon: 'editor-expand' }
            );
        }

        return baseOptions;
    };

    // Vertical options - intelligent filtering based on axis role
    const getVerticalAlignOptions = () => {
        const baseOptions = [
            { value: 'flex-start', label: __('Top'), icon: 'arrow-up-alt2' },
            { value: 'center', label: __('Center'), icon: 'minus' },
            { value: 'flex-end', label: __('Bottom'), icon: 'arrow-down-alt2' },
        ];

        if (isVerticalMainAxis) {
            // Vertical is main axis (column direction) - add space-* options with vertical icons
            baseOptions.push(
                { value: 'space-between', label: __('Space Between'), icon: icons.spaceBetweenVertical },
                { value: 'space-around', label: __('Space Around'), icon: icons.spaceAroundVertical },
                { value: 'space-evenly', label: __('Space Evenly'), icon: icons.spaceEvenlyVertical }
            );
        } else if (currentDisplay === 'flex') {
            // Vertical is cross axis (row direction) - add stretch
            baseOptions.push(
                { value: 'stretch', label: __('Stretch'), icon: 'editor-expand' }
            );
        }

        return baseOptions;
    };

    const horizontalAlignOptions = getHorizontalAlignOptions();
    const verticalAlignOptions = getVerticalAlignOptions();

    return (
        <PanelBody 
            title={__('Content Alignment')} 
            initialOpen={initialOpen}
        >
            {/* Display Type */}
            <div style={{ marginBottom: '16px' }}>
                <label style={{ 
                    display: 'block', 
                    marginBottom: '8px', 
                    fontSize: '11px',
                    fontWeight: '500',
                    textTransform: 'uppercase'
                }}>
                    {__('Display Type')}
                </label>
                <div style={{ display: 'flex', gap: '4px' }}>
                    {displayOptions.map(option => (
                        <Button
                            key={option.value}
                            icon={option.icon}
                            label={option.label}
                            isPressed={currentDisplay === option.value}
                            onClick={() => handleAttributeChange('display', option.value)}
                            style={{ flex: 1 }}
                        />
                    ))}
                </div>
            </div>

            {/* Flex Direction and Wrap */}
            {currentDisplay === 'flex' && (
                <>
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ 
                            display: 'block', 
                            marginBottom: '8px', 
                            fontSize: '11px',
                            fontWeight: '500',
                            textTransform: 'uppercase'
                        }}>
                            {__('Flex Direction')}
                        </label>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                            {flexDirectionOptions.map(option => (
                                <Button
                                    key={option.value}
                                    icon={option.icon}
                                    label={option.label}
                                    isPressed={currentFlexDirection === option.value}
                                    onClick={() => handleAttributeChange('flexDirection', option.value)}
                                    style={{ flex: '1 1 calc(50% - 2px)', minWidth: '80px' }}
                                />
                            ))}
                        </div>
                        <p style={{ 
                            fontSize: '11px', 
                            color: '#757575', 
                            fontStyle: 'italic',
                            marginTop: '8px',
                            marginBottom: '0'
                        }}>
                            {currentFlexDirection === 'row' && __('Elements flow left to right')}
                            {currentFlexDirection === 'row-reverse' && __('Elements flow right to left')}
                            {currentFlexDirection === 'column' && __('Elements flow top to bottom')}
                            {currentFlexDirection === 'column-reverse' && __('Elements flow bottom to top')}
                        </p>
                    </div>
                    
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ 
                            display: 'block', 
                            marginBottom: '8px', 
                            fontSize: '11px',
                            fontWeight: '500',
                            textTransform: 'uppercase'
                        }}>
                            {__('Flex Wrap')}
                        </label>
                        <div style={{ display: 'flex', gap: '4px' }}>
                            {flexWrapOptions.map(option => (
                                <Button
                                    key={option.value}
                                    icon={option.icon}
                                    label={option.label}
                                    isPressed={currentFlexWrap === option.value}
                                    onClick={() => handleAttributeChange('flexWrap', option.value)}
                                    style={{ flex: 1 }}
                                />
                            ))}
                        </div>
                        <p style={{ 
                            fontSize: '11px', 
                            color: '#757575', 
                            fontStyle: 'italic',
                            marginTop: '8px',
                            marginBottom: '0'
                        }}>
                            {currentFlexWrap === 'nowrap' 
                                ? __('Elements will not wrap to new line')
                                : __('Elements will wrap to new line when needed')
                            }
                        </p>
                    </div>

                    <GapControl
                        value={getValue('gap')}
                        onChange={(value) => handleAttributeChange('gap', value)}
                        clientId={clientId}
                        getValue={getValue}
                        handleAttributeChange={handleAttributeChange}
                    />
                </>
            )}

            {/* Vertical Alignment - pokazuje siÄ™ tylko gdy display === 'flex' */}
            {currentDisplay === 'flex' && (
                <div style={{ marginBottom: '16px' }}>
                    <label style={{ 
                        display: 'block', 
                        marginBottom: '8px', 
                        fontSize: '11px',
                        fontWeight: '500',
                        textTransform: 'uppercase'
                    }}>
                        {__('Vertical Align')}
                    </label>
                    <div style={{ display: 'flex', gap: '4px' }}>
                        {verticalAlignOptions.map(option => (
                            <Button
                                key={option.value}
                                icon={option.icon}
                                label={option.label}
                                isPressed={currentVertical === option.value}
                                onClick={() => handleAttributeChange('contentVerticalAlign', option.value)}
                                style={{ flex: 1 }}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Horizontal Alignment - pokazuje siÄ™ tylko gdy display === 'flex' */}
            {currentDisplay === 'flex' && (
                <div style={{ marginBottom: '16px' }}>
                    <label style={{ 
                        display: 'block', 
                        marginBottom: '8px', 
                        fontSize: '11px',
                        fontWeight: '500',
                        textTransform: 'uppercase'
                    }}>
                        {__('Horizontal Align')}
                    </label>
                    <div style={{ display: 'flex', gap: '4px' }}>
                        {horizontalAlignOptions.map(option => (
                            <Button
                                key={option.value}
                                icon={option.icon}
                                label={option.label}
                                isPressed={currentHorizontal === option.value}
                                onClick={() => handleAttributeChange('contentHorizontalAlign', option.value)}
                                style={{ flex: 1 }}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Overflow */}
            <div style={{ marginBottom: '16px' }}>
                <label style={{ 
                    display: 'block', 
                    marginBottom: '8px', 
                    fontSize: '11px',
                    fontWeight: '500',
                    textTransform: 'uppercase'
                }}>
                    {__('Overflow')}
                </label>
                <OptimizedSelectControl
                    value={currentOverflow}
                    onChange={(value) => handleAttributeChange('overflow', value)}
                    options={overflowOptions}
                />
            </div>
        </PanelBody>
    );
}