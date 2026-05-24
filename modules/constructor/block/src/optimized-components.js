/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { useState, useEffect, useRef, useMemo, useCallback } from '@wordpress/element';
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';

import { 
    PanelBody, 
    RangeControl, 
    SelectControl, 
    TextControl, 
    ToggleControl, 
    ColorPicker,
    Button
} from '@wordpress/components';

/**
 * Custom hook for debounced attribute updates
 * 
 * @param {Object} attributes Current block attributes
 * @param {Function} setAttributes setAttributes function
 * @param {string} attributeName Name of the attribute to update
 * @param {number} delay Debounce delay in milliseconds
 * @returns {Array} [value, setValue, isPending]
 */
export function useDebouncedAttribute(attributes, setAttributes, attributeName, delay = 50) {
    // Current value from attributes
    const currentValue = attributes[attributeName];
    
    // Local state for immediate UI updates
    const [value, setValue] = useState(currentValue);
    
    // Track if we have pending updates
    const [isPending, setIsPending] = useState(false);
    
    // Reference to timeout
    const timeoutRef = useRef(null);
    
    // Sync local state with attributes (but only if not editing)
    useEffect(() => {
        if (!isPending) {
            setValue(currentValue);
        }
    }, [currentValue, isPending]);
    
    // Update handler with debounce
    const handleUpdate = useCallback((newValue) => {
        // Update local state immediately
        setValue(newValue);
        setIsPending(true);
        
        // Clear any existing timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        
        // Set new timeout
        timeoutRef.current = setTimeout(() => {
            // Update actual attribute after delay
            setAttributes({ [attributeName]: newValue });
            setIsPending(false);
        }, delay);
    }, [attributeName, setAttributes, delay]);
    
    // Clean up timeout on unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);
    
    return [value, handleUpdate, isPending];
}

/**
 * Optimized Range Control component with debounce
 */
export function OptimizedRangeControl({ 
    label, 
    value, 
    onChange,
    min = 0,
    max = 100,
    step = 1,
    allowReset = true,
    resetFallbackValue = undefined,
    withInputField = true,
    ...props 
}) {
    // Zarządzanie lokalnym stanem kontrolki
    const [localValue, setLocalValue] = useState(value);
    
    // Stan czy kontrolka jest aktualnie edytowana
    const [isEditing, setIsEditing] = useState(false);
    
    // Referencja do timeout dla debounce
    const timeoutRef = useRef(null);
    
    // Referencja do ostatniej wartości (dla porównania)
    const lastValueRef = useRef(value);
    
    // ID instancji komponentu (używane do debugowania)
    const instanceId = useRef(Math.random().toString(36).substring(2, 9));
    
    // Synchronizuj lokalną wartość z zewnętrzną wartością, 
    // ale tylko jeśli nie jest w trakcie edycji i wartość zewnętrzna się zmieniła
    useEffect(() => {
        if (!isEditing && value !== localValue && value !== lastValueRef.current) {
            setLocalValue(value);
            lastValueRef.current = value;
        }
    }, [value, isEditing, localValue]);
    
    // Funkcja zmiany wartości z debounce
    const handleChange = useCallback((newValue) => {
        // Zaktualizuj lokalną wartość natychmiast dla responsywnego UI
        setLocalValue(newValue);
        
        // Wyczyść poprzedni timer debounce
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        
        // Ustaw nowy timer debounce
        timeoutRef.current = setTimeout(() => {
            // Zaktualizuj wartość zewnętrzną po opóźnieniu
            if (newValue !== lastValueRef.current) {
                onChange(newValue);
                lastValueRef.current = newValue;
            }
        }, 100); // Zwiększamy opóźnienie do 100ms dla lepszej wydajności
    }, [onChange]);
    
    // Obsługa zdarzenia focus (rozpoczęcie edycji)
    const handleFocus = useCallback(() => {
        setIsEditing(true);
    }, []);
    
    // Obsługa zdarzenia blur (zakończenie edycji)
    const handleBlur = useCallback(() => {
        // Opóźnij oznaczenie końca edycji, aby uniknąć problemów z kolejnością zdarzeń
        setTimeout(() => {
            setIsEditing(false);
            
            // Upewnij się, że ostateczna wartość została zaktualizowana
            if (localValue !== lastValueRef.current) {
                onChange(localValue);
                lastValueRef.current = localValue;
            }
            
            // Wyczyść timer debounce
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
        }, 50);
    }, [localValue, onChange]);
    
    // Wyczyść timeout przy odmontowaniu komponentu
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);
    
    return (
        <RangeControl
            label={label}
            value={localValue}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            min={min}
            max={max}
            step={step}
            allowReset={allowReset}
            resetFallbackValue={resetFallbackValue}
            withInputField={withInputField}
            {...props}
        />
    );
}

/**
 * Optimized Select Control component with debounce
 */
export function OptimizedSelectControl({
    label,
    value,
    onChange,
    options,
    ...props
}) {
    // We don't need full debounce for SelectControl since it doesn't 
    // have the same focus issues, but using the pattern for consistency
    
    const handleChange = useCallback((newValue) => {
        onChange(newValue);
    }, [onChange]);
    
    return (
        <SelectControl
            label={label}
            value={value}
            options={options}
            onChange={handleChange}
            {...props}
        />
    );
}

/**
 * Optimized Text Control component with debounce
 */
export function OptimizedTextControl({
    label,
    value,
    onChange,
    ...props
}) {
    // For text input, debouncing helps maintain focus during typing
    const [localValue, setLocalValue] = useState(value);
    const [isEditing, setIsEditing] = useState(false);
    const timeoutRef = useRef(null);
    
    // Sync local state with external value (only if not editing)
    useEffect(() => {
        if (!isEditing) {
            setLocalValue(value);
        }
    }, [value, isEditing]);
    
    // Handle value change with debounce
    const handleChange = useCallback((newValue) => {
        // Update local state immediately
        setLocalValue(newValue);
        
        // Clear any existing timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        
        // Set new timeout
        timeoutRef.current = setTimeout(() => {
            // Call the actual onChange handler after delay
            onChange(newValue);
        }, 50);
    }, [onChange]);
    
    // Handle focus and blur
    const handleFocus = useCallback(() => {
        setIsEditing(true);
    }, []);
    
    const handleBlur = useCallback(() => {
        setIsEditing(false);
        
        // Ensure the final value is set
        onChange(localValue);
        
        // Clear any pending timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    }, [localValue, onChange]);
    
    // Clean up timeout on unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);
    
    return (
        <TextControl
            label={label}
            value={localValue}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            {...props}
        />
    );
}

/**
 * Parse value and unit from a string value (like "10px" or "50%")
 */
export function parseValue(val, defaultUnit = 'px') {
    if (!val) return { value: '', unit: defaultUnit };
    
    // Handle "auto" as a special case
    if (val === 'auto') {
        return { value: 'auto', unit: '' };
    }
    
    // Enhanced regex to better handle decimals and various units
    const match = val.toString().match(/^([-0-9]*\.?[0-9]*)(.*)$/);
    if (match) {
        const numValue = match[1];
        const unit = match[2] || defaultUnit;
        
        // Handle empty or just decimal point
        if (numValue === '' || numValue === '.') {
            return { value: '', unit: unit };
        }
        
        // Parse as float to handle decimals properly
        const parsedValue = parseFloat(numValue);
        return { 
            value: isNaN(parsedValue) ? '' : parsedValue, 
            unit: unit 
        };
    }
    
    return { value: '', unit: defaultUnit };
}

/**
 * Poprawiona kontrolka wymiarów z naprawą problemów Auto i jednostek
 */
export function OptimizedDimensionControl({
    label,
    value,
    onChange,
    units = [
        { value: 'px', label: 'px' },
        { value: '%', label: '%' },
        { value: 'em', label: 'em' },
        { value: 'rem', label: 'rem' }
    ],
    allowAuto = false,
    allowNone = false,
    min = 0,
    max = 5000,
    step = 1,
    fullWidthUnitSelector = false,
    ...props
}) {
    // Parse the value and unit, handling "auto" and "none" as special cases
    const parsed = useMemo(() => {
        if (value === 'auto') return { value: 'auto', unit: '' };
        if (value === 'none') return { value: 'none', unit: '' };
        return parseValue(value, units[0].value);
    }, [value, units]);
    
    // Local state for the numeric value, "auto", or "none"
    const [localValue, setLocalValue] = useState(parsed.value);
    const [localUnit, setLocalUnit] = useState(parsed.unit);
    const [isEditing, setIsEditing] = useState(false);
    const timeoutRef = useRef(null);
    
    // Sync local state with parsed value (only if not editing)
    useEffect(() => {
        if (!isEditing) {
            setLocalValue(parsed.value);
            setLocalUnit(parsed.unit);
        }
    }, [parsed.value, parsed.unit, isEditing]);
    
    // Enhanced value change handler with better decimal support + none
    const handleValueChange = useCallback((newValue) => {
        // Special handling for "auto" value
        if (newValue === 'auto') {
            setLocalValue('auto');
            setLocalUnit('');
            onChange('auto');
            return;
        }
        
        // Special handling for "none" value
        if (newValue === 'none') {
            setLocalValue('none');
            setLocalUnit('');
            onChange('none');
            return;
        }
        
        // Handle empty string
        if (newValue === '' || newValue === null) {
            setLocalValue('');
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
            timeoutRef.current = setTimeout(() => {
                onChange('');
            }, 50);
            return;
        }
        
        // Convert to number for validation and formatting
        const numValue = parseFloat(newValue);
        
        // Check if it's a valid number
        if (isNaN(numValue)) {
            return; // Don't update if invalid
        }
        
        setLocalValue(numValue);
        
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        
        timeoutRef.current = setTimeout(() => {
            const unitToUse = localUnit || units[0].value;
            
            // For rem/em units, allow decimals with proper formatting
            if (unitToUse === 'rem' || unitToUse === 'em') {
                // Keep reasonable decimal precision
                const formattedValue = parseFloat(numValue.toFixed(3));
                onChange(`${formattedValue}${unitToUse}`);
            } else {
                // For px, %, etc. - keep as is
                onChange(`${numValue}${unitToUse}`);
            }
        }, 50);
    }, [onChange, localUnit, units]);
    
    // Handle unit change (immediately, no debounce needed)
    const handleUnitChange = useCallback((newUnit) => {
        setLocalUnit(newUnit);
        
        // If current value is "auto" or "none", changing unit should clear value and let user set it
        if (localValue === 'auto' || localValue === 'none') {
            setLocalValue('');
            onChange('');
            return;
        }
        
        // If no value, just change unit but keep empty - user will set value manually
        if (localValue === '' || localValue === null) {
            return;
        }
        
        // If there's a value, update with new unit
        const numValue = parseFloat(localValue);
        if (!isNaN(numValue)) {
            // Format properly for rem/em
            if (newUnit === 'rem' || newUnit === 'em') {
                const formattedValue = parseFloat(numValue.toFixed(3));
                onChange(`${formattedValue}${newUnit}`);
            } else {
                onChange(`${numValue}${newUnit}`);
            }
        }
    }, [onChange, localValue]);
    
    // Handle setting to "auto"
    const handleSetAuto = useCallback(() => {
        setLocalValue('auto');
        setLocalUnit('');
        onChange('auto');
    }, [onChange]);
    
    // Handle clearing auto (set to empty)
    const handleClearAuto = useCallback(() => {
        const defaultUnit = units[0].value;
        setLocalValue('');
        setLocalUnit(defaultUnit);
        onChange('');
    }, [onChange, units]);
    
    // Handle setting to "none"
    const handleSetNone = useCallback(() => {
        setLocalValue('none');
        setLocalUnit('');
        onChange('none');
    }, [onChange]);
    
    // Handle clearing none (set to empty)
    const handleClearNone = useCallback(() => {
        const defaultUnit = units[0].value;
        setLocalValue('');
        setLocalUnit(defaultUnit);
        onChange('');
    }, [onChange, units]);
    
    // Handle focus and blur
    const handleFocus = useCallback(() => {
        setIsEditing(true);
    }, []);
    
    const handleBlur = useCallback(() => {
        setIsEditing(false);
        
        // If value is "auto" or "none", ensure it's set correctly
        if (localValue === 'auto') {
            onChange('auto');
        } else if (localValue === 'none') {
            onChange('none');
        } else if (localValue !== '' && localValue !== null) {
            // Format and set with unit
            const numValue = parseFloat(localValue);
            if (!isNaN(numValue)) {
                const unitToUse = localUnit || units[0].value;
                
                if (unitToUse === 'rem' || unitToUse === 'em') {
                    const formattedValue = parseFloat(numValue.toFixed(3));
                    onChange(`${formattedValue}${unitToUse}`);
                } else {
                    onChange(`${numValue}${unitToUse}`);
                }
            }
        } else {
            onChange('');
        }
        
        // Clear any pending timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    }, [localValue, localUnit, onChange, units]);
    
    // Clean up timeout on unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);
    
    // Dynamic min/max based on unit with better support for rem/em
    const rangeConfig = useMemo(() => {
        const isRemOrEm = localUnit === 'rem' || localUnit === 'em';
        const isPercent = localUnit === '%';
        
        let rangeMin = min;
        let rangeMax = max;
        let settingStep = step;
        
        if (isPercent) {
            rangeMin = min < 0 ? -300 : 0;
            rangeMax = 300;
            settingStep = 0.1;
        } else if (isRemOrEm) {
            rangeMin = min < 0 ? -500 : 0;
            rangeMax = 500; // 500rem/em should be more than enough
            settingStep = 0.1; // Allow decimal steps for rem/em
        }
        
        return { min: rangeMin, max: rangeMax, step: settingStep };
    }, [localUnit, min, max]);
    
    // Determine if we're showing special values
    const isAutoValue = localValue === 'auto';  // auto state
    const isNoneValue = localValue === 'none';  // none state
    const isSpecialValue = isAutoValue || isNoneValue;  // combined special state
    
    // Format display value for input field
    const displayValue = useMemo(() => {
        if (isSpecialValue || localValue === '' || localValue === null) {
            return '';
        }
        
        const numValue = parseFloat(localValue);
        if (isNaN(numValue)) {
            return '';
        }
        
        // For rem/em, show with appropriate decimal places
        if (localUnit === 'rem' || localUnit === 'em') {
            // Remove trailing zeros
            return parseFloat(numValue.toFixed(3)).toString();
        }
        
        return numValue.toString();
    }, [localValue, localUnit, isSpecialValue]);
    
    return (
        <div className={`optimized-dimension-control ${isSpecialValue ? 'special-mode' : ''}`}>
            <div className="optimized-dimension-control__header">
                {!fullWidthUnitSelector && (
                    <span className="components-base-control__label">{label}</span>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {/* Auto Button (existing) */}
                    {allowAuto && (
                        <Button 
                            isSmall
                            isPrimary={isAutoValue}
                            isSecondary={!isAutoValue}
                            onClick={isAutoValue ? handleClearAuto : handleSetAuto}
                            style={{ minWidth: '50px' }}
                            title={isAutoValue ? __('Clear auto and set custom value') : __('Set to auto (browser default)')}
                        >
                            {isAutoValue ? __('Clear') : __('Auto')}
                        </Button>
                    )}
                    
                    {/* None Button */}
                    {allowNone && (
                        <Button 
                            isSmall
                            isPrimary={isNoneValue}
                            isSecondary={!isNoneValue}
                            onClick={isNoneValue ? handleClearNone : handleSetNone}
                            style={{ minWidth: '50px' }}
                            title={isNoneValue ? __('Clear none and set custom value') : __('Set to none (no limit)')}
                        >
                            {isNoneValue ? __('Clear') : __('None')}
                        </Button>
                    )}
                    
                    <SelectControl
                        value={localUnit}
                        options={units}
                        onChange={handleUnitChange}
                        style={{ minWidth: '60px' }}
                        disabled={isSpecialValue}  // ✅ Disable for both auto and none
                    />
                </div>
            </div>
            
            {/* Range Control - hide when auto or none */}
            {!isSpecialValue && (
                <>
                    <RangeControl
                        label={fullWidthUnitSelector ? label : null}
                        value={displayValue === '' ? '' : parseFloat(displayValue)}
                        onChange={handleValueChange}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        min={rangeConfig.min}
                        max={rangeConfig.max}
                        step={rangeConfig.step}
                        allowReset={true}
                        resetFallbackValue={''}
                        withInputField={true}
                        className={displayValue === '' ? 'is-empty' : 'has-value'}
                        placeholder={__('Value')}
                        {...props}
                    />
                    {(displayValue === '') && (
                        <div className="components-base-control__help">
                            {localUnit === 'rem' || localUnit === 'em' 
                                ? __('Enter a decimal value (e.g., 1.5) or leave empty for browser default')
                                : __('Enter a value or leave empty to use browser default')
                            }
                        </div>
                    )}
                    {(localUnit === 'rem' || localUnit === 'em') && displayValue !== '' && (
                        <div className="components-base-control__help" style={{ fontSize: '11px', opacity: 0.7 }}>
                            {localUnit === 'rem' 
                                ? `${displayValue}rem = ${(parseFloat(displayValue) * 16).toFixed(1)}px (if 1rem = 16px)`
                                : `${displayValue}em relative to parent font size`
                            }
                        </div>
                    )}
                </>
            )}
            
            {/* Special Value Display */}
            {isAutoValue && (
                <div className="auto-mode-display">
                    <span className="components-base-control__help auto-mode-help">
                        {label} set to "auto" (browser default)
                    </span>
                </div>
            )}
            
            {/* None Value Display */}
            {isNoneValue && (
                <div className="none-mode-display">
                    <span className="components-base-control__help none-mode-help">
                        {label} set to "none" (no limit)
                    </span>
                </div>
            )}
        </div>
    );
}

/**
 * Optimized Color Picker with debounce
 */
export function OptimizedColorPicker({
    label,
    value,
    onChange,
    ...props
}) {
    // Debounce for color picker to prevent excessive rerenders during dragging
    const [localValue, setLocalValue] = useState(value);
    const timeoutRef = useRef(null);
    
    // Sync local state with external value
    useEffect(() => {
        setLocalValue(value);
    }, [value]);
    
    // Handle value change with debounce
    const handleChange = useCallback((newValue) => {
        setLocalValue(newValue.hex);
        
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        
        timeoutRef.current = setTimeout(() => {
            onChange(newValue.hex);
        }, 50);
    }, [onChange]);
    
    // Clean up timeout on unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);
    
    return (
        <div className="optimized-color-picker">
            {label && <label className="components-base-control__label">{label}</label>}
            <ColorPicker
                color={localValue}
                onChangeComplete={handleChange}
                {...props}
            />
        </div>
    );
}

/**
 * Example of a simple optimized block using the pattern
 */
export function OptimizedBlockEdit({ attributes, setAttributes }) {
    // Using useDebouncedAttribute hook for simple attributes
    const [width, setWidth] = useDebouncedAttribute(attributes, setAttributes, 'width');
    
    // For complex attributes, use our optimized components
    
    // Memoized style generation
    const blockStyle = useMemo(() => {
        return {
            width: width ? `${width}px` : undefined,
            backgroundColor: attributes.backgroundColor,
            padding: attributes.padding,
            borderRadius: attributes.borderRadius,
        };
    }, [width, attributes.backgroundColor, attributes.padding, attributes.borderRadius]);
    
    // Get block props with memoized style
    const blockProps = useBlockProps({
        style: blockStyle,
    });
    
    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Block Settings')} initialOpen={true}>
                    <OptimizedRangeControl
                        label={__('Width')}
                        value={width}
                        onChange={setWidth}
                        min={0}
                        max={5000}
                    />
                    
                    <OptimizedDimensionControl
                        label={__('Padding')}
                        value={attributes.padding}
                        onChange={(value) => setAttributes({ padding: value })}
                        units={[
                            { value: 'px', label: 'px' },
                            { value: 'em', label: 'em' },
                            { value: '%', label: '%' },
                        ]}
                    />
                    
                    <OptimizedDimensionControl
                        label={__('Border Radius')}
                        value={attributes.borderRadius}
                        onChange={(value) => setAttributes({ borderRadius: value })}
                        units={[
                            { value: 'px', label: 'px' },
                            { value: '%', label: '%' },
                        ]}
                    />
                    
                    <OptimizedColorPicker
                        label={__('Background Color')}
                        value={attributes.backgroundColor}
                        onChange={(value) => setAttributes({ backgroundColor: value })}
                    />
                </PanelBody>
            </InspectorControls>
            
            <div {...blockProps}>
                {/* Block content */}
                <p>{__('Optimized Block Example')}</p>
            </div>
        </>
    );
}