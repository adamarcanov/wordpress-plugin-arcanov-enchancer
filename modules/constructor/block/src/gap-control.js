import { __ } from '@wordpress/i18n';
import { SelectControl, CheckboxControl, Button, ButtonGroup } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useMemo, useState, useEffect } from '@wordpress/element';
import { OptimizedRangeControl } from '../optimized-components';

/**
 * Gap Control Component - TYLKO UI
 */
export function GapControl({ value, onChange, clientId, deviceType, getValue, handleAttributeChange }) {
    const fixedGap = getValue('gapFixed') || false;

    const parsedValue = (value || '').split(' ')[0]; // Clean "1rem 0" → "1rem"
    
    // Pobierz spacing sizes z theme.json
    const spacingSizes = useSelect((select) => {
        const settings = select('core/block-editor').getSettings();
        return settings?.spacingSizes || settings?.__experimentalFeatures?.spacing?.spacingSizes || [];
    }, []);

    // Stan dla trybu custom
    const [isCustom, setIsCustom] = useState(false);
    const [customValue, setCustomValue] = useState('1');
    const [customUnit, setCustomUnit] = useState('rem');

    // Dostępne jednostki
    const units = [
        { value: 'px', label: 'px' },
        { value: 'em', label: 'em' },
        { value: 'rem', label: 'rem' },
        { value: '%', label: '%' }
    ];

    // Przygotuj opcje dla SelectControl
    const gapOptions = useMemo(() => {
        const options = [
            { value: '', label: __('Domyślne') },
            { value: '0', label: __('Brak') }
        ];

        if (spacingSizes && spacingSizes.length > 0) {
            spacingSizes.forEach(size => {
                options.push({
                    value: size.size,
                    label: size.name || size.slug
                });
            });
        } else {
            options.push(
                { value: '0.25rem', label: '4' },
                { value: '0.5rem', label: '8' },
                { value: '1rem', label: '16' },
                { value: '2rem', label: '32' },
                { value: '4rem', label: '64' },
                { value: '8rem', label: '128' },
                { value: '16rem', label: '256' },
            );
        }

        options.push({ value: 'custom', label: __('Własna wartość') });
        return options;
    }, [spacingSizes]);

    // Sprawdź czy aktualna wartość to custom
    useEffect(() => {
        if (!parsedValue) {
            setIsCustom(false);
            return;
        }

        const isPreset = gapOptions.some(option => option.value === parsedValue);
        
        if (!isPreset && value !== 'custom') {
            setIsCustom(true);
            const match = parsedValue.match(/^([\d.]+)(.*)$/);
            if (match) {
                setCustomValue(match[1]);
                setCustomUnit(match[2] || 'rem');
            }
        }
    }, [value, gapOptions, parsedValue]);

    // Handle zmiana preset/custom - TYLKO onChange call
    const handleSelectChange = (newValue) => {
        if (newValue === 'custom') {
            setIsCustom(true);
            const customGapValue = `${customValue}${customUnit}`;
            onChange(customGapValue); // Przekaż do parent (handleAttributeChange)
        } else {
            setIsCustom(false);
            onChange(newValue); // Przekaż do parent
        }
    };

    // Handle zmiana custom value - TYLKO onChange call
    const handleCustomValueChange = (newValue) => {
        setCustomValue(newValue);
        const customGapValue = `${newValue}${customUnit}`;
        onChange(customGapValue); // Przekaż do parent
    };

    // Handle zmiana jednostki - TYLKO onChange call
    const handleUnitChange = (newUnit) => {
        setCustomUnit(newUnit);
        const customGapValue = `${customValue}${newUnit}`;
        onChange(customGapValue); // Przekaż do parent
    };

    const getMaxValue = () => {
        switch (customUnit) {
            case 'px': return 200;
            case 'em':
            case 'rem': return 10;
            case '%': return 100;
            default: return 100;
        }
    };

    const getStepValue = () => {
        switch (customUnit) {
            case 'px': return 1;
            case 'em':
            case 'rem': return 0.1;
            case '%': return 1;
            default: return 1;
        }
    };

    return (
        <div style={{ marginBottom: '16px' }}>
            <CheckboxControl
                label="Fixed Gap"
                help="Use consistent gap calculation across all rows"
                checked={fixedGap}
                onChange={(checked) => handleAttributeChange('gapFixed', checked)}
            />

            <SelectControl
                label={__('Odstępy między blokami')}
                value={isCustom ? 'custom' : (parsedValue || '')}
                options={gapOptions}
                onChange={handleSelectChange}
                help={!isCustom ? __('Przestrzeń między elementami flex') : null}
            />

            {isCustom && (
                <div style={{ 
                    marginTop: '12px', 
                    padding: '12px', 
                    background: '#f0f0f0', 
                    borderRadius: '4px',
                    borderLeft: '3px solid #007cba'
                }}>
                    <div style={{ marginBottom: '12px' }}>
                        <label style={{ 
                            display: 'block', 
                            marginBottom: '8px', 
                            fontSize: '11px',
                            fontWeight: '500',
                            textTransform: 'uppercase'
                        }}>
                            {__('Jednostka')}
                        </label>
                        <ButtonGroup>
                            {units.map(unit => (
                                <Button
                                    key={unit.value}
                                    isSmall
                                    variant={customUnit === unit.value ? 'primary' : 'secondary'}
                                    onClick={() => handleUnitChange(unit.value)}
                                >
                                    {unit.label}
                                </Button>
                            ))}
                        </ButtonGroup>
                    </div>

                    <OptimizedRangeControl
                        label={__('Wartość')}
                        value={parseFloat(customValue) || 0}
                        onChange={handleCustomValueChange}
                        min={0}
                        max={getMaxValue()}
                        step={getStepValue()}
                        allowReset={true}
                        resetFallbackValue={1}
                        withInputField={true}
                    />

                    <div style={{ 
                        marginTop: '8px', 
                        fontSize: '12px', 
                        color: '#666',
                        fontStyle: 'italic'
                    }}>
                        {__('Aktualna wartość:')} <code style={{ 
                            background: '#fff', 
                            padding: '2px 6px', 
                            borderRadius: '2px',
                            fontWeight: '600'
                        }}>
                            {customValue}{customUnit}
                        </code>
                    </div>
                </div>
            )}
        </div>
    );
}