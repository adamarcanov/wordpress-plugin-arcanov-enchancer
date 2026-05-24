/**
 * Width Controls Components
 * Similar to WordPress Group block width controls
 */

import { __ } from '@wordpress/i18n';
import { 
    ToolbarGroup, 
    ToolbarButton, 
    ToolbarDropdownMenu,
    MenuGroup,
    MenuItem,
    Button,
    Icon
} from '@wordpress/components';
import { Fragment } from '@wordpress/element';

/**
 * Width Type Panel Display
 * Shows in the Inspector Controls
 */
export function WidthTypePanel({ 
    currentWidthType, 
    currentWidth, 
    onWidthTypeChange, 
    onWidthChange,
    deviceType = 'Desktop' 
}) {
    
    // Get current width type with fallback logic
    const getEffectiveWidthType = () => {
        if (currentWidthType) return currentWidthType;
        if (currentWidth === '100%') return 'full';
        if (currentWidth === 'var(--wp--style--global--content-size)') return 'content';
        if (currentWidth === 'var(--wp--style--global--wide-size)') return 'wide';
        return 'custom';
    };

    const effectiveWidthType = getEffectiveWidthType();

    // Width options with descriptions
    const widthOptions = [
        {
            name: 'content',
            title: __('Content Size'),
            description: __('Uses theme content width (--wp--style--global--content-size)'),
            cssValue: 'var(--wp--style--global--content-size)',
            className: 'is-content'
        },
        {
            name: 'wide',
            title: __('Wide Size'),
            description: __('Uses theme wide width (--wp--style--global--wide-size)'),
            cssValue: 'var(--wp--style--global--wide-size)',
            className: 'is-wide'
        },
        {
            name: 'full',
            title: __('Full Width'),
            description: __('Uses 100% of the parent container'),
            cssValue: '100%',
            className: 'is-full'
        }
    ];

    // Get current option details
    const getCurrentOption = () => {
        return widthOptions.find(opt => opt.name === effectiveWidthType);
    };

    const currentOption = getCurrentOption();

    return (
        <div className="width-type-panel">
            {/* Current width type display */}
            {currentOption && (
                <div className="width-type-option">
                    <div className="width-type-title">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <strong>{currentOption.title}</strong>
                            <span className={`width-type-indicator ${currentOption.className}`}>
                                {currentOption.name.toUpperCase()}
                            </span>
                        </div>
                        <Button
                            isSmall
                            isSecondary
                            onClick={() => onWidthTypeChange('')}
                        >
                            {__('Customize')}
                        </Button>
                    </div>
                    <p className="width-type-description">
                        {currentOption.description}
                    </p>
                    <p className="width-type-css">
                        CSS: {currentOption.cssValue}
                    </p>
                </div>
            )}

            {/* Quick width type buttons */}
            {effectiveWidthType === 'custom' && (
                <div style={{ marginBottom: '16px' }}>
                    <p className="components-base-control__label">{__('Quick Width Options')}</p>
                    <div className="width-quick-options">
                        {widthOptions.map((option) => (
                            <Button
                                key={option.name}
                                isSmall
                                isSecondary
                                onClick={() => onWidthTypeChange(option.name)}
                            >
                                {option.name === 'content' ? __('Content') : 
                                 option.name === 'wide' ? __('Wide') : 
                                 __('Full')}
                            </Button>
                        ))}
                    </div>
                </div>
            )}

            {/* Reset button for responsive */}
            {deviceType !== 'Desktop' && (currentWidthType || currentWidth) && (
                <div className="responsive-reset-control">
                    <Button 
                        isSecondary
                        isSmall
                        onClick={() => {
                            onWidthTypeChange('');
                            onWidthChange('');
                        }}
                    >
                        {__('Reset Width')}
                    </Button>
                    <span className="responsive-reset-help">
                        {deviceType === 'Tablet' ? 
                            __('Use desktop width') : 
                            __('Use tablet/desktop width')}
                    </span>
                </div>
            )}
        </div>
    );
}
