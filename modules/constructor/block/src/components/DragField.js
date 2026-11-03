/**
 * DragField — Universal draggable value field with popover
 *
 * A reusable component for dragging numeric values with optional units.
 * Click opens a popover for precise input or icon selection.
 *
 * Props:
 *   label          — string (optional), displayed above the value; omit to hide label
 *   value          — string, the current value (e.g., "10px", "50%", "5")
 *   fieldKey       — string, unique identifier for this field
 *   onChange       — (value: string) => void, called during drag (live preview)
 *   onCommit       — (value: string) => void, called on drag end / popover close (save to attributes)
 *   activePopover  — string | null, currently active popover fieldKey
 *   onOpenPopover  — (fieldKey: string | null) => void
 *   fieldRef       — ref callback for anchor element
 *
 * Options (optional):
 *   options.type         — 'css' | 'percent' | 'integer' | 'icon' (default: 'css')
 *                          'icon' disables drag, shows icon grid in popover
 *   options.units        — string[] (default: ['px', 'rem', 'em', '%', 'vh', 'vw'])
 *   options.unitPosition — 'vertical' | 'horizontal' (default: 'vertical')
 *                          'horizontal' shows unit inline after value; 'vertical' shows unit below
 *   options.showNone     — boolean (default: true)
 *   options.showAuto     — boolean (default: true)
 *   options.showReset    — boolean (default: false)
 *   options.min          — number (default: undefined)
 *   options.max          — number (default: undefined)
 *   options.step         — number (default: auto based on unit)
 *   options.dragSens     — number (default: 1)
 *   options.popoverTitle — string (default: fieldKey)
 *   options.flex         — boolean, add flex: 1 to field (default: false)
 *   options.options      — array of { value, label, icon } for type: 'icon'
 *
 * Modifiers (optional):
 *   options.onDragWithShift — (value: string, event: MouseEvent) => void, called during Shift+drag
 *   options.onDragWithAlt   — (value: string, event: MouseEvent) => void, called during Alt+drag
 *
 * When modifiers are provided:
 *   - Normal drag → onChange(value)
 *   - Shift+drag → onDragWithShift(value, event) instead of onChange
 *   - Alt+drag   → onDragWithAlt(value, event) instead of onChange
 */
 
import { __ } from '@wordpress/i18n';
import { useState, useRef, useEffect } from '@wordpress/element';
import { Popover, Button } from '@wordpress/components';
 
const DEFAULT_UNITS = ['px', 'rem', 'em', '%', 'vh', 'vw'];
const DEFAULT_OPTIONS = {
    type: 'css',
    units: DEFAULT_UNITS,
    unitPosition: 'vertical',
    showNone: true,
    showAuto: true,
    showReset: false,
    min: undefined,
    max: undefined,
    step: undefined,
    dragSens: 1,
    popoverTitle: null,
    flex: false,
    onDragWithShift: null,
    onDragWithAlt: null,
};

// Tła wpisane wprost: WP 7.1 (@wordpress/theme) ustawia --wp-components-color-background
// na biało, więc z tą zmienną szarości panelu znikały
const C = {
    bg:          '#f0f0f0',
    accent:      'var(--wp-admin-theme-color, #0073aa)',
    labelMuted:  'var(--wp-admin-gray-700, #757575)',
    inputBg:     '#ffffff',
    inputBorder: 'var(--wp-admin-gray-400, #949494)',
    inputColor:  'var(--wp-components-color-foreground, currentColor)',
};

// ---------------------------------------------------------------------------
// Value helpers
// ---------------------------------------------------------------------------

function unitStep( unit ) {
    return unit === 'px' ? 1 : 0.1;
}

function roundToStep( num, unit, customStep ) {
    const step = customStep !== undefined ? customStep : unitStep( unit );
    const decimals = step < 1 ? String( step ).split( '.' )[1]?.length || 0 : 0;
    return parseFloat( ( Math.round( num / step ) * step ).toFixed( decimals ) );
}

function parseVal( str, type ) {
    if ( type === 'integer' ) {
        const num = parseInt( str, 10 );
        return { num: isNaN( num ) ? 0 : num, unit: '' };
    }

    if ( type === 'percent' ) {
        const cleaned = String( str || '' ).replace( '%', '' );
        const num = parseFloat( cleaned );
        return { num: isNaN( num ) ? 0 : num, unit: '%' };
    }

    // type === 'css'
    if ( ! str || str === 'auto' ) return { num: 0, unit: 'px' };
    const m = String( str ).match( /^(-?[\d.]+)(px|rem|em|%|vh|vw)$/ );
    if ( ! m ) return { num: 0, unit: 'px' };
    return { num: parseFloat( m[1] ), unit: m[2] };
}

function buildVal( num, unit, type ) {
    if ( type === 'integer' ) return String( num );
    if ( type === 'percent' ) return `${ num }%`;
    return `${ num }${ unit }`;
}

function getRootFontSize() {
    try {
        const fs = parseFloat( getComputedStyle( document.documentElement ).fontSize );
        return fs > 0 ? fs : 16;
    } catch { return 16; }
}

function displayNum( str, type ) {
    if ( ! str ) return '—';
    if ( str === 'auto' ) return 'Auto';
    if ( str === 'none' ) return 'None';
    const { num } = parseVal( str, type );
    return String( num );
}

function displayUnit( str, type ) {
    if ( ! str ) return '';
    if ( str === 'auto' || str === 'none' ) return '';
    if ( type === 'integer' ) return '';
    const { unit, num } = parseVal( str, type );
    if ( num === 0 ) return '';
    if ( unit === 'rem' || unit === 'em' ) {
        const px = Math.round( num * getRootFontSize() );
        return `${ unit } (~${ px }px)`;
    }
    return unit;
}

// ---------------------------------------------------------------------------
// DragField
// ---------------------------------------------------------------------------

export default function DragField({
    label,
    value,
    inherited = '',
    fieldKey,
    onChange,
    onCommit,
    activePopover,
    onOpenPopover,
    fieldRef,
    options = {},
}) {
    const opts = { ...DEFAULT_OPTIONS, ...options };
    const drag = useRef( null );
    const lastDragValue = useRef( null );
    const empty = ! value;
    // Puste pole na mniejszym ekranie pokazuje wartość z większego - wyszarzoną,
    // przeciąganie zaczyna się od niej
    const shown = value || inherited;
    const isInherited = empty && !! inherited;
    const { num, unit } = parseVal( shown, opts.type );

    const handleMouseDown = ( e ) => {
        if ( e.button !== 0 ) return;

        drag.current = {
            startY: e.clientY,
            startNum: num,
            unit: opts.type === 'css' ? ( unit || 'px' ) : unit,
            moved: false
        };

        const onMove = ( me ) => {
            if ( ! drag.current ) return;
            const dy = drag.current.startY - me.clientY;
            if ( ! drag.current.moved && Math.abs( dy ) < 3 ) return;
            drag.current.moved = true;

            let next;
            if ( opts.type === 'integer' ) {
                next = Math.round( drag.current.startNum + dy * opts.dragSens );
                if ( opts.min !== undefined ) next = Math.max( opts.min, next );
                if ( opts.max !== undefined ) next = Math.min( opts.max, next );
                const newVal = String( next );
                lastDragValue.current = newVal;

                // Check for modifiers
                if ( me.shiftKey && opts.onDragWithShift ) {
                    opts.onDragWithShift( newVal, me );
                } else if ( me.altKey && opts.onDragWithAlt ) {
                    opts.onDragWithAlt( newVal, me );
                } else {
                    onChange?.( newVal );
                }
            } else if ( opts.type === 'percent' ) {
                const step = opts.step !== undefined ? opts.step : 0.5;
                next = drag.current.startNum + dy * opts.dragSens * step;
                if ( opts.min !== undefined ) next = Math.max( opts.min, next );
                if ( opts.max !== undefined ) next = Math.min( opts.max, next );
                next = roundToStep( next, '%', step );
                const newVal = buildVal( next, '%', 'percent' );
                lastDragValue.current = newVal;

                // Check for modifiers
                if ( me.shiftKey && opts.onDragWithShift ) {
                    opts.onDragWithShift( newVal, me );
                } else if ( me.altKey && opts.onDragWithAlt ) {
                    opts.onDragWithAlt( newVal, me );
                } else {
                    onChange?.( newVal );
                }
            } else {
                // type === 'css'
                const step = opts.step !== undefined ? opts.step : unitStep( drag.current.unit );
                next = roundToStep( drag.current.startNum + dy * opts.dragSens * step, drag.current.unit, step );
                if ( opts.min !== undefined ) next = Math.max( opts.min, next );
                if ( opts.max !== undefined ) next = Math.min( opts.max, next );
                const newVal = buildVal( next, drag.current.unit, 'css' );
                lastDragValue.current = newVal;

                // Check for modifiers
                if ( me.shiftKey && opts.onDragWithShift ) {
                    opts.onDragWithShift( newVal, me );
                } else if ( me.altKey && opts.onDragWithAlt ) {
                    opts.onDragWithAlt( newVal, me );
                } else {
                    onChange?.( newVal );
                }
            }
        };

        const onUp = () => {
            document.removeEventListener( 'mousemove', onMove );
            document.removeEventListener( 'mouseup', onUp );

            if ( ! drag.current?.moved ) {
                // Click - open popover
                onOpenPopover( activePopover === fieldKey ? null : { key: fieldKey, options: opts } );
            } else {
                // Drag ended - commit value
                if ( lastDragValue.current !== null ) {
                    onCommit?.( lastDragValue.current );
                    lastDragValue.current = null;
                }
            }
            drag.current = null;
        };

        document.addEventListener( 'mousemove', onMove );
        document.addEventListener( 'mouseup', onUp );
        e.preventDefault();
    };

    const displayValue = displayNum( shown, opts.type );
    const displayUnitValue = displayUnit( shown, opts.type );

    // For icon type: find active option to show its icon
    const activeOption = opts.type === 'icon' && opts.options
        ? opts.options.find( o => o.value === value )
        : null;

    const isPopoverOpen = activePopover === fieldKey || activePopover?.key === fieldKey;

    return (
        <div
            ref={ fieldRef }
            onMouseDown={ handleMouseDown }
            title={ isInherited ? __( 'Inherited from the larger screen', 'arcanov-wp-enhancer' ) : undefined }
            style={{
                display:        'inline-flex',
                flexDirection:  'column',
                alignItems:     'center',
                justifyContent: 'center',
                padding:        '2px 6px',
                background:     C.bg,
                borderRadius:   2,
                border:         `1px solid ${ isPopoverOpen ? C.accent : C.accent + '22' }`,
                cursor:         opts.type === 'icon' ? 'pointer' : 'ns-resize',
                userSelect:     'none',
                minWidth:       32,
                flex:           opts.flex ? 1 : undefined,
            }}
        >
            { opts.type === 'icon' ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, color: C.inputColor, padding: '2px 0' }}>
                    { activeOption?.icon || '—' }
                </span>
            ) : (
                <>
                    { label && (
                        <span style={{ fontSize: 9, color: C.labelMuted, lineHeight: 1, marginBottom: 1 }}>
                            { label }
                        </span>
                    ) }
                    { opts.unitPosition === 'horizontal' ? (
                        <span style={{ display: 'flex', alignItems: 'baseline', gap: 2, lineHeight: 1 }}>
                            <span style={{ fontSize: 11, fontWeight: 600, color: empty ? C.labelMuted : C.inputColor, lineHeight: 1 }}>
                                { displayValue }
                            </span>
                            { ( ! empty || isInherited ) && displayUnitValue && (
                                <span style={{ fontSize: 7, color: C.labelMuted, lineHeight: 1 }}>
                                    { displayUnitValue }
                                </span>
                            ) }
                        </span>
                    ) : (
                        <>
                            <span style={{ fontSize: 11, fontWeight: 600, color: empty ? C.labelMuted : C.inputColor, lineHeight: 1 }}>
                                { displayValue }
                            </span>
                            { ( ! empty || isInherited ) && displayUnitValue && (
                                <span style={{ fontSize: 7, color: C.labelMuted, lineHeight: 1, marginTop: 1 }}>
                                    { displayUnitValue }
                                </span>
                            ) }
                        </>
                    ) }
                </>
            ) }
        </div>
    );
}

// ---------------------------------------------------------------------------
// FieldPopover
// ---------------------------------------------------------------------------

export function FieldPopover({
    fieldKey,
    value,
    onCommit,
    onClose,
    anchor,
    options = {},
}) {
    const opts = { ...DEFAULT_OPTIONS, ...options };
    const { num, unit: initUnit } = parseVal( value, opts.type );
    const [ currentUnit, setCurrentUnit ] = useState( initUnit || ( opts.type === 'percent' ? '%' : 'px' ) );
    const [ inputValue, setInputValue ] = useState( opts.type === 'integer' ? ( value || '' ) : ( num === 0 ? '0' : ( num || '' ) ) );

    // Sync input when external value changes — covers both drag live-updates and None/Auto/Reset buttons.
    // Using ref-based comparison to avoid useEffect + extra render cycle.
    const prevValue = useRef( value );
    if ( prevValue.current !== value ) {
        prevValue.current = value;
        const parsed = parseVal( value, opts.type );
        if ( opts.type === 'integer' ) {
            setInputValue( value || '' );
        } else {
            // Sync numeric part — keep '0' visible, only clear on truly empty value
            setInputValue( value === '' || value === null || value === undefined ? '' : String( parsed.num ) );
            // Sync unit so unit buttons stay accurate during drag
            if ( parsed.unit ) setCurrentUnit( parsed.unit );
        }
    }

    const convertToUnit = ( fromNum, fromUnit, toUnit ) => {
        if ( fromUnit === toUnit ) return fromNum;
        const base = 16;
        const px = ( fromUnit === 'rem' || fromUnit === 'em' ) ? fromNum * base : fromNum;
        const res = ( toUnit === 'rem' || toUnit === 'em' ) ? px / base : px;
        return roundToStep( res, toUnit, opts.step );
    };

    const handleUnitChange = ( newUnit ) => {
        const converted = convertToUnit( parseFloat( inputValue ) || 0, currentUnit, newUnit );
        setCurrentUnit( newUnit );
        setInputValue( converted );
        const newVal = buildVal( converted, newUnit, opts.type );
        onCommit( newVal );
    };

    const handleInputChange = ( newVal ) => {
        onCommit( newVal );
    };

    const handleClose = () => {
        onClose();
    };

    const title = opts.popoverTitle || fieldKey;

    return (
        <Popover anchor={ anchor } placement="bottom-start" onClose={ handleClose } focusOnMount={ false }>
            <div style={{ padding: '10px 12px', minWidth: 148 }}>
                <p style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: C.inputColor }}>
                    { title }
                </p>

                {/* Icon grid (type: 'icon') */}
                { opts.type === 'icon' && opts.options && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        { opts.options.map( ( option ) => {
                            const isActive = value === option.value;
                            return (
                                <Button
                                    key={ option.value }
                                    isPressed={ isActive }
                                    autoFocus={ isActive }
                                    onClick={ () => { handleInputChange( option.value ); handleClose(); } }
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'flex-start',
                                        gap: 8,
                                        padding: '6px 8px',
                                        width: '100%',
                                        height: 'auto',
                                        border: `1px solid ${ isActive ? 'var(--wp-admin-theme-color-darker-10, #0071a1)' : 'transparent' }`,
                                        borderRadius: 3,
                                        background: isActive ? 'var(--wp-admin-theme-color-darker-10, #0071a1)' : 'transparent',
                                        color: isActive ? '#fff' : 'inherit',
                                        cursor: 'pointer',
                                        fontSize: 12,
                                        textAlign: 'left',
                                    }}
                                >
                                    { option.icon }
                                    { option.label }
                                </Button>
                            );
                        } ) }
                    </div>
                ) }

                {/* Input (type: css/percent/integer) */}
                { opts.type !== 'icon' && (
                    <>
                        <input
                            type="number"
                            min={ opts.min }
                            max={ opts.max }
                            step={ opts.type === 'integer' ? 1 : ( opts.step || unitStep( currentUnit ) ) }
                            value={ inputValue }
                            autoFocus
                            onChange={ ( e ) => {
                                setInputValue( e.target.value );
                                if ( opts.type === 'integer' ) {
                                    const v = parseInt( e.target.value, 10 );
                                    if ( ! isNaN( v ) ) handleInputChange( String( v ) );
                                } else {
                                    const v = parseFloat( e.target.value );
                                    if ( ! isNaN( v ) ) handleInputChange( buildVal( roundToStep( v, currentUnit, opts.step ), currentUnit, opts.type ) );
                                }
                            } }
                            onKeyDown={ ( e ) => {
                                if ( e.key === 'Escape' ) {
                                    handleClose();
                                } else if ( e.key === 'Enter' ) {
                                    handleClose();
                                }
                            } }
                            style={{
                                width: '100%', height: 30, padding: '0 6px', fontSize: 13,
                                border: `1px solid ${ C.inputBorder }`, borderRadius: 2,
                                background: C.inputBg, color: C.inputColor,
                                marginBottom: opts.type === 'css' || opts.type === 'percent' ? 8 : 0,
                                boxSizing: 'border-box',
                            }}
                        />

                        {/* Unit buttons (only for CSS type) */}
                        { opts.type === 'css' && opts.units && opts.units.length > 0 && (
                            <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                                { opts.units.map( ( u ) => (
                                    <Button key={ u } isSmall
                                        variant={ u === currentUnit ? 'primary' : 'secondary' }
                                        onClick={ () => handleUnitChange( u ) }
                                        style={{ flex: 1, justifyContent: 'center', minWidth: 'unset' }}>
                                        { u }
                                    </Button>
                                ) ) }
                            </div>
                        ) }

                        {/* None / Auto / Reset buttons */}
                        { ( opts.showNone || opts.showAuto || opts.showReset ) && (
                            <div style={{ display: 'flex', gap: 4 }}>
                                { opts.showNone && (
                                    <Button isSmall variant={ ! value ? 'primary' : 'secondary' }
                                        onClick={ () => handleInputChange( '' ) }
                                        style={{ flex: 1, justifyContent: 'center' }}>
                                        { __( 'None', 'arcanov-wp-enhancer' ) }
                                    </Button>
                                ) }
                                { opts.showAuto && (
                                    <Button isSmall variant={ value === 'auto' ? 'primary' : 'secondary' }
                                        onClick={ () => handleInputChange( 'auto' ) }
                                        style={{ flex: 1, justifyContent: 'center' }}>
                                        { __( 'Auto', 'arcanov-wp-enhancer' ) }
                                    </Button>
                                ) }
                                { opts.showReset && (
                                    <Button isSmall variant="secondary"
                                        onClick={ () => handleInputChange( '' ) }
                                        style={{ flex: 1, justifyContent: 'center' }}>
                                        { __( 'Reset', 'arcanov-wp-enhancer' ) }
                                    </Button>
                                ) }
                            </div>
                        ) }
                    </>
                ) }
            </div>
        </Popover>
    );
}