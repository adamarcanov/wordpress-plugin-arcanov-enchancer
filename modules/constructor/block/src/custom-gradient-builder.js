import React, { useState, useCallback, useMemo } from 'react';
import { 
    PanelBody, 
    Button, 
    ButtonGroup, 
    RangeControl, 
    SelectControl,
    ColorPalette,
    Tooltip,
    Icon,
    __experimentalHStack as HStack,
    __experimentalVStack as VStack
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { plus, close } from '@wordpress/icons';

/**
 * Custom Gradient Builder Component
 * Allows creating gradients using theme colors
 */
export function CustomGradientBuilder({ 
    value, 
    onChange, 
    colors = [], 
    label = __('Custom Gradient'),
    onClear
}) {
    // Parse existing gradient or create default
    const parseGradient = useCallback((gradientString) => {
        if (!gradientString) {
            return {
                type: 'linear',
                angle: 90,
                stops: [
                    { color: colors[0]?.color || '#000000', position: 0 },
                    { color: colors[1]?.color || '#ffffff', position: 100 }
                ]
            };
        }

        // Try to parse existing gradient
        const linearMatch = gradientString.match(/linear-gradient\((\d+)deg,\s*(.+)\)/);
        const radialMatch = gradientString.match(/radial-gradient\((.+)\)/);
        
        if (linearMatch) {
            const angle = parseInt(linearMatch[1]);
            const stopsString = linearMatch[2];
            const stops = parseColorStops(stopsString);
            
            return {
                type: 'linear',
                angle: angle,
                stops: stops
            };
        } else if (radialMatch) {
            const stopsString = radialMatch[1];
            const stops = parseColorStops(stopsString);
            
            return {
                type: 'radial',
                angle: 90,
                stops: stops
            };
        }

        // Default fallback
        return {
            type: 'linear',
            angle: 90,
            stops: [
                { color: colors[0]?.color || '#000000', position: 0 },
                { color: colors[1]?.color || '#ffffff', position: 100 }
            ]
        };
    }, [colors]);

    // Parse color stops from gradient string
    const parseColorStops = (stopsString) => {
        const stops = [];
        const matches = stopsString.match(/([^,]+(?:\([^)]*\))?[^,]*)/g);
        
        if (matches) {
            matches.forEach((match, index) => {
                const trimmed = match.trim();
                const percentMatch = trimmed.match(/(.+?)\s+(\d+)%/);
                
                if (percentMatch) {
                    stops.push({
                        color: percentMatch[1].trim(),
                        position: parseInt(percentMatch[2])
                    });
                } else {
                    // If no percentage, distribute evenly
                    const position = matches.length > 1 ? (index / (matches.length - 1)) * 100 : 0;
                    stops.push({
                        color: trimmed,
                        position: Math.round(position)
                    });
                }
            });
        }

        return stops.length > 0 ? stops : [
            { color: colors[0]?.color || '#000000', position: 0 },
            { color: colors[1]?.color || '#ffffff', position: 100 }
        ];
    };

    const gradient = useMemo(() => parseGradient(value), [value, parseGradient]);

    // Generate CSS gradient string
    const generateGradientString = useCallback((gradientData) => {
        const { type, angle, stops } = gradientData;
        
        // Sort stops by position
        const sortedStops = [...stops].sort((a, b) => a.position - b.position);
        
        // Generate stop strings
        const stopStrings = sortedStops.map(stop => `${stop.color} ${stop.position}%`);
        
        if (type === 'radial') {
            return `radial-gradient(circle, ${stopStrings.join(', ')})`;
        } else {
            return `linear-gradient(${angle}deg, ${stopStrings.join(', ')})`;
        }
    }, []);

    // Update gradient
    const updateGradient = useCallback((newGradientData) => {
        const gradientString = generateGradientString(newGradientData);
        onChange(gradientString);
    }, [onChange, generateGradientString]);

    // Update gradient type
    const updateType = useCallback((newType) => {
        updateGradient({ ...gradient, type: newType });
    }, [gradient, updateGradient]);

    // Update angle
    const updateAngle = useCallback((newAngle) => {
        updateGradient({ ...gradient, angle: newAngle });
    }, [gradient, updateGradient]);

    // Update color stop
    const updateStop = useCallback((index, newStop) => {
        const newStops = [...gradient.stops];
        newStops[index] = { ...newStops[index], ...newStop };
        updateGradient({ ...gradient, stops: newStops });
    }, [gradient, updateGradient]);

    // Add color stop
    const addStop = useCallback(() => {
        const newStops = [...gradient.stops];
        const newPosition = newStops.length > 0 ? 
            Math.round((newStops[newStops.length - 1].position + 100) / 2) : 50;
        
        newStops.push({
            color: colors[0]?.color || '#808080',
            position: Math.min(newPosition, 100)
        });
        
        updateGradient({ ...gradient, stops: newStops });
    }, [gradient, updateGradient, colors]);

    // Remove color stop
    const removeStop = useCallback((index) => {
        if (gradient.stops.length <= 2) return; // Keep at least 2 stops
        
        const newStops = gradient.stops.filter((_, i) => i !== index);
        updateGradient({ ...gradient, stops: newStops });
    }, [gradient, updateGradient]);

    // Preset angles for linear gradients
    const anglePresets = [
        { label: '↑', value: 0, tooltip: __('To Top') },
        { label: '↗', value: 45, tooltip: __('To Top Right') },
        { label: '→', value: 90, tooltip: __('To Right') },
        { label: '↘', value: 135, tooltip: __('To Bottom Right') },
        { label: '↓', value: 180, tooltip: __('To Bottom') },
        { label: '↙', value: 225, tooltip: __('To Bottom Left') },
        { label: '←', value: 270, tooltip: __('To Left') },
        { label: '↖', value: 315, tooltip: __('To Top Left') }
    ];

    // Current gradient preview style
    const previewStyle = {
        background: value || generateGradientString(gradient),
        height: '40px',
        borderRadius: '4px',
        border: '1px solid #ddd',
        marginBottom: '16px'
    };

    return (
        <div className="custom-gradient-builder">
            {label && <p className="components-base-control__label">{label}</p>}
            
            {/* Gradient Preview */}
            <div style={previewStyle} />
            
            {/* Gradient Type Selection */}
            <VStack spacing={3}>
                <div>
                    <p className="components-base-control__label">{__('Gradient Type')}</p>
                    <ButtonGroup>
                        <Button
                            isSecondary={gradient.type !== 'linear'}
                            isPrimary={gradient.type === 'linear'}
                            onClick={() => updateType('linear')}
                        >
                            {__('Linear')}
                        </Button>
                        <Button
                            isSecondary={gradient.type !== 'radial'}
                            isPrimary={gradient.type === 'radial'}
                            onClick={() => updateType('radial')}
                        >
                            {__('Radial')}
                        </Button>
                    </ButtonGroup>
                </div>

                {/* Angle Controls for Linear Gradients */}
                {gradient.type === 'linear' && (
                    <div>
                        <p className="components-base-control__label">{__('Direction')}</p>
                        
                        {/* Angle Presets */}
                        <div style={{ 
                            display: 'grid', 
                            gridTemplateColumns: 'repeat(4, 1fr)', 
                            gap: '4px', 
                            marginBottom: '12px' 
                        }}>
                            {anglePresets.map((preset) => (
                                <Tooltip text={preset.tooltip} key={preset.value}>
                                    <Button
                                        isSecondary={gradient.angle !== preset.value}
                                        isPrimary={gradient.angle === preset.value}
                                        onClick={() => updateAngle(preset.value)}
                                        style={{ 
                                            fontSize: '16px',
                                            height: '32px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                    >
                                        {preset.label}
                                    </Button>
                                </Tooltip>
                            ))}
                        </div>

                        {/* Custom Angle Input */}
                        <RangeControl
                            label={__('Custom Angle')}
                            value={gradient.angle}
                            onChange={updateAngle}
                            min={0}
                            max={360}
                            step={1}
                            withInputField={true}
                        />
                    </div>
                )}

                {/* Color Stops */}
                <div>
                    <HStack justify="space-between" alignment="center">
                        <p className="components-base-control__label">{__('Colors')}</p>
                        <Button
                            isSecondary
                            isSmall
                            icon={plus}
                            onClick={addStop}
                            disabled={gradient.stops.length >= 5} // Limit to 5 stops
                        >
                            {__('Add Color')}
                        </Button>
                    </HStack>

                    {gradient.stops.map((stop, index) => (
                        <div key={index} className="gradient-color-stop">
                            <HStack justify="space-between" alignment="top">
                                <div style={{ flex: 1 }}>
                                    <p className="components-base-control__label">
                                        {__('Color')} {index + 1}
                                    </p>
                                    <ColorPalette
                                        colors={colors}
                                        value={stop.color}
                                        onChange={(newColor) => 
                                            updateStop(index, { color: newColor })
                                        }
                                        clearable={false}
                                        disableCustomColors={false}
                                    />
                                </div>
                                
                                <div style={{ width: '80px', marginLeft: '12px' }}>
                                    <RangeControl
                                        label={__('Position')}
                                        value={stop.position}
                                        onChange={(newPosition) => 
                                            updateStop(index, { position: newPosition })
                                        }
                                        min={0}
                                        max={100}
                                        step={1}
                                        withInputField={false}
                                    />
                                </div>

                                {gradient.stops.length > 2 && (
                                    <Button
                                        isDestructive
                                        isSmall
                                        icon={close}
                                        onClick={() => removeStop(index)}
                                        style={{ marginTop: '24px' }}
                                    />
                                )}
                            </HStack>
                        </div>
                    ))}
                </div>

                {/* Quick Actions */}
                <HStack justify="flex-start">
                    <Button
                        isSecondary
                        isSmall
                        onClick={() => {
                            // Reset to default gradient
                            const defaultGradient = {
                                type: 'linear',
                                angle: 90,
                                stops: [
                                    { color: colors[0]?.color || '#000000', position: 0 },
                                    { color: colors[1]?.color || '#ffffff', position: 100 }
                                ]
                            };
                            updateGradient(defaultGradient);
                        }}
                    >
                        {__('Reset')}
                    </Button>
                    
                    {onClear && (
                        <Button
                            isSecondary
                            isSmall
                            onClick={onClear}
                        >
                            {__('Clear Gradient')}
                        </Button>
                    )}
                </HStack>
            </VStack>
        </div>
    );
}

/**
 * Gradient Quick Presets Component
 */
export function GradientQuickPresets({ colors = [], onSelect }) {
    const presets = useMemo(() => {
        if (colors.length < 2) return [];

        return [
            {
                name: __('Primary to Secondary'),
                gradient: `linear-gradient(135deg, ${colors[0]?.color || '#000'} 0%, ${colors[1]?.color || '#fff'} 100%)`
            },
            {
                name: __('Vertical Primary'),
                gradient: `linear-gradient(180deg, ${colors[0]?.color || '#000'} 0%, ${colors[1]?.color || '#fff'} 100%)`
            },
            {
                name: __('Horizontal Primary'),
                gradient: `linear-gradient(90deg, ${colors[0]?.color || '#000'} 0%, ${colors[1]?.color || '#fff'} 100%)`
            },
            {
                name: __('Radial Primary'),
                gradient: `radial-gradient(circle, ${colors[0]?.color || '#000'} 0%, ${colors[1]?.color || '#fff'} 100%)`
            },
            ...(colors.length >= 3 ? [{
                name: __('Three Color Blend'),
                gradient: `linear-gradient(135deg, ${colors[0]?.color || '#000'} 0%, ${colors[1]?.color || '#666'} 50%, ${colors[2]?.color || '#fff'} 100%)`
            }] : [])
        ];
    }, [colors]);

    if (presets.length === 0) return null;

    return (
        <div className="gradient-quick-presets">
            <p className="components-base-control__label">{__('Quick Presets')}</p>
            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))', 
                gap: '8px' 
            }}>
                {presets.map((preset, index) => (
                    <Tooltip text={preset.name} key={index}>
                        <button
                            className="gradient-preset-button"
                            style={{
                                background: preset.gradient,
                                height: '32px',
                                border: '1px solid #ddd',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                padding: 0
                            }}
                            onClick={() => onSelect(preset.gradient)}
                        />
                    </Tooltip>
                ))}
            </div>
        </div>
    );
}