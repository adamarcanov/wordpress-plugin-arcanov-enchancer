/**
 * PositionControl — visual position control
 *
 * Layout:
 *
 *  ┌─────────────────────────────────────┐
 *  │  POSITION         TOP               │  ← outer box label + top field
 *  │  ┌───────────────────────────────┐  │
 *  │  │  LEFT                   RIGHT │  │  ← left/right fields on sides
 *  │  │                               │  │
 *  │  │  ┌─────────────────────────┐  │  │
 *  │  │  │  TX          TY         │  │  │  ← inner box: translate X/Y (row 1)
 *  │  │  │  ─────────────────────  │  │  │
 *  │  │  │  [rel] [abs] [fix] [sty]│  │  │  ← position type buttons (row 2)
 *  │  │  │  z: [__]  □ keep rel    │  │  │  ← z-index + keep relative (row 3)
 *  │  │  └─────────────────────────┘  │  │
 *  │  │                               │  │
 *  │  └───────────────────────────────┘  │
 *  │  BOTTOM                             │  ← bottom field
 *  └─────────────────────────────────────┘
 *
 * Props:
 *   top, right, bottom, left              — CSS strings | null
 *   translateX, translateY                — CSS strings
 *   position                              — 'relative' | 'absolute' | 'fixed' | 'sticky'
 *   zIndex                                — number | false
 *   keepRelativeInEditor                  — boolean
 *   onChange({ top, right, bottom, left, translateX, translateY, position, zIndex, keepRelativeInEditor })
 */

import { __ } from '@wordpress/i18n';
import { useState, useRef, useCallback } from '@wordpress/element';
import { Popover, Button } from '@wordpress/components';

const DRAG_SENS = 1;

const C = {
    bg:           'var(--wp-components-color-background, #f0f0f0)',
    bgInner:      'var(--wp-admin-gray-100, #e8e8e8)',
    accent:       'var(--wp-admin-theme-color, #0073aa)',
    labelMuted:   'var(--wp-admin-gray-700, #757575)',
    border:       'var(--wp-admin-gray-400, #c3c4c7)',
    inputBg:      'var(--wp-components-color-background, #ffffff)',
    inputBorder:  'var(--wp-admin-gray-400, #949494)',
    inputColor:   'var(--wp-components-color-foreground, currentColor)',
};

const POSITION_TYPES = [
    { value: 'relative', label: 'Relative' },
    { value: 'absolute', label: 'Absolute' },
    { value: 'fixed',    label: 'Fixed' },
    { value: 'sticky',   label: 'Sticky' },
];

const UNITS = ['px', 'rem', 'em', '%', 'vh', 'vw'];

// ---------------------------------------------------------------------------
// Value helpers
// ---------------------------------------------------------------------------

function unitStep( unit ) { return unit === 'px' ? 1 : 0.1; }

function roundToStep( num, unit ) {
    const step     = unitStep( unit );
    const decimals = step < 1 ? String( step ).split( '.' )[1].length : 0;
    return parseFloat( ( Math.round( num / step ) * step ).toFixed( decimals ) );
}

function parseVal( str ) {
    if ( ! str || str === 'auto' ) return { num: 0, unit: 'px' };
    const m = String( str ).match( /^(-?[\d.]+)(px|rem|em|%|vh|vw)$/ );
    if ( ! m ) return { num: 0, unit: 'px' };
    return { num: parseFloat( m[1] ), unit: m[2] };
}

function buildVal( num, unit ) { return `${ num }${ unit }`; }

function displayNum( str ) {
    if ( ! str ) return '—';
    const { num } = parseVal( str );
    return String( num );
}

function displayUnit( str ) {
    if ( ! str ) return '';
    const { unit, num } = parseVal( str );
    return num !== 0 ? unit : '';
}

// ---------------------------------------------------------------------------
// DragField — single draggable value cell with popover
// ---------------------------------------------------------------------------

function DragField({ label, value, fieldKey, onChange, activePopover, onOpenPopover, fieldRef }) {
    const drag  = useRef( null );
    const empty = ! value;
    const isZIndex = fieldKey === 'zIndex';

    // Z-index: just parse as integer
    // Others: parse with units
    const { num, unit } = isZIndex ? { num: parseInt( value, 10 ) || 0, unit: '' } : parseVal( value );

    const handleMouseDown = ( e ) => {
        if ( e.button !== 0 ) return;

        if ( isZIndex ) {
            drag.current = { startY: e.clientY, startNum: num, moved: false };
        } else {
            drag.current = { startY: e.clientY, startNum: num, unit: unit || 'px', moved: false };
        }

        const onMove = ( me ) => {
            if ( ! drag.current ) return;
            const dy = drag.current.startY - me.clientY;
            if ( ! drag.current.moved && Math.abs( dy ) < 3 ) return;
            drag.current.moved = true;

            if ( isZIndex ) {
                const next = Math.round( drag.current.startNum + dy * DRAG_SENS );
                onChange( String( next ) );
            } else {
                const step = unitStep( drag.current.unit );
                const next = roundToStep( drag.current.startNum + dy * DRAG_SENS * step, drag.current.unit );
                onChange( buildVal( next, drag.current.unit ) );
            }
        };

        const onUp = () => {
            document.removeEventListener( 'mousemove', onMove );
            document.removeEventListener( 'mouseup', onUp );
            if ( ! drag.current?.moved ) {
                onOpenPopover( activePopover === fieldKey ? null : fieldKey );
            }
            drag.current = null;
        };

        document.addEventListener( 'mousemove', onMove );
        document.addEventListener( 'mouseup', onUp );
        e.preventDefault();
    };

    const displayValue = isZIndex ? ( empty ? '—' : String( num ) ) : ( empty ? '—' : displayNum( value ) );
    const displayUnitValue = isZIndex ? '' : displayUnit( value );

    return (
        <div
            ref={ fieldRef }
            onMouseDown={ handleMouseDown }
            style={{
                display:        'inline-flex',
                flexDirection:  'column',
                alignItems:     'center',
                justifyContent: 'center',
                padding:        '2px 6px',
                background:     C.bg,
                borderRadius:   2,
                border:         `1px solid ${ activePopover === fieldKey ? C.accent : C.accent + '22' }`,
                cursor:         'ns-resize',
                userSelect:     'none',
                minWidth:       32,
                flex:           isZIndex ? 1 : undefined,
            }}
        >
            <span style={{ fontSize: 9, color: C.labelMuted, lineHeight: 1, marginBottom: 1 }}>
                { label }
            </span>
            <span style={{ fontSize: 11, fontWeight: 600, color: empty ? C.labelMuted : C.inputColor, lineHeight: 1 }}>
                { displayValue }
            </span>
            { ! empty && displayUnitValue && (
                <span style={{ fontSize: 7, color: C.labelMuted, lineHeight: 1, marginTop: 1 }}>
                    { displayUnitValue }
                </span>
            ) }
        </div>
    );
}

// ---------------------------------------------------------------------------
// FieldPopover
// ---------------------------------------------------------------------------

function FieldPopover({ fieldKey, value, onCommit, onClose, anchor }) {
    const isZIndex = fieldKey === 'zIndex';
    const { num, unit: initUnit } = parseVal( value );
    const [ currentUnit, setCurrentUnit ] = useState( initUnit || 'px' );

    const convertToUnit = ( fromNum, fromUnit, toUnit ) => {
        if ( fromUnit === toUnit ) return fromNum;
        const base = 16;
        const px   = ( fromUnit === 'rem' || fromUnit === 'em' ) ? fromNum * base : fromNum;
        const res  = ( toUnit === 'rem' || toUnit === 'em' ) ? px / base : px;
        return roundToStep( res, toUnit );
    };

    const handleUnitChange = ( newUnit ) => {
        const converted = convertToUnit( num, currentUnit, newUnit );
        setCurrentUnit( newUnit );
        onCommit( buildVal( converted, newUnit ) );
    };

    const LABELS = {
        top: 'Top',
        right: 'Right',
        bottom: 'Bottom',
        left: 'Left',
        translateX: 'Translate X',
        translateY: 'Translate Y',
        zIndex: 'Z-Index'
    };

    return (
        <Popover anchor={ anchor } placement="bottom-start" onClose={ onClose } focusOnMount={ false }>
            <div style={{ padding: '10px 12px', minWidth: 148 }}>
                <p style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: C.inputColor }}>
                    { LABELS[ fieldKey ] || fieldKey }
                </p>

                { ! isZIndex && (
                    <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                        <Button isSmall variant={ ! value ? 'primary' : 'secondary' }
                            onClick={ () => { onCommit( '' ); onClose(); } }
                            style={{ flex: 1, justifyContent: 'center' }}>
                            { __( 'None', 'arcanov-wp-enhancer' ) }
                        </Button>
                        <Button isSmall variant={ value === 'auto' ? 'primary' : 'secondary' }
                            onClick={ () => { onCommit( 'auto' ); onClose(); } }
                            style={{ flex: 1, justifyContent: 'center' }}>
                            { __( 'Auto', 'arcanov-wp-enhancer' ) }
                        </Button>
                    </div>
                ) }

                { isZIndex && (
                    <div style={{ marginBottom: 8 }}>
                        <Button isSmall variant={ ! value ? 'primary' : 'secondary' }
                            onClick={ () => { onCommit( '' ); onClose(); } }
                            style={{ width: '100%', justifyContent: 'center' }}>
                            { __( 'None', 'arcanov-wp-enhancer' ) }
                        </Button>
                    </div>
                ) }

                <input
                    type="number"
                    step={ isZIndex ? 1 : unitStep( currentUnit ) }
                    defaultValue={ isZIndex ? value : num }
                    autoFocus
                    onChange={ ( e ) => {
                        if ( isZIndex ) {
                            const v = parseInt( e.target.value, 10 );
                            if ( ! isNaN( v ) ) onCommit( String( v ) );
                        } else {
                            const v = parseFloat( e.target.value );
                            if ( ! isNaN( v ) ) onCommit( buildVal( roundToStep( v, currentUnit ), currentUnit ) );
                        }
                    } }
                    onKeyDown={ ( e ) => { if ( e.key === 'Escape' || e.key === 'Enter' ) onClose(); } }
                    style={{
                        width: '100%', height: 30, padding: '0 6px', fontSize: 13,
                        border: `1px solid ${ C.inputBorder }`, borderRadius: 2,
                        background: C.inputBg, color: C.inputColor,
                        marginBottom: isZIndex ? 0 : 8, boxSizing: 'border-box',
                    }}
                />

                { ! isZIndex && (
                    <div style={{ display: 'flex', gap: 4 }}>
                        { UNITS.map( ( u ) => (
                            <Button key={ u } isSmall
                                variant={ u === currentUnit ? 'primary' : 'secondary' }
                                onClick={ () => handleUnitChange( u ) }
                                style={{ flex: 1, justifyContent: 'center', minWidth: 'unset' }}>
                                { u }
                            </Button>
                        ) ) }
                    </div>
                ) }
            </div>
        </Popover>
    );
}

// ---------------------------------------------------------------------------
// PositionControl
// ---------------------------------------------------------------------------

export default function PositionControl({
    top, right, bottom, left,
    translateX = '', translateY = '',
    position   = 'relative',
    zIndex     = false,
    keepRelativeInEditor = false,
    onChange,
}) {
    const [ activePopover, setActivePopover ] = useState( null );
    const fieldRefs = useRef( {} );

    const commit = useCallback( ( field, val ) => {
        const next = { top, right, bottom, left, translateX, translateY, position, zIndex, keepRelativeInEditor };
        next[ field ] = val;
        onChange( next );
    }, [ top, right, bottom, left, translateX, translateY, position, zIndex, keepRelativeInEditor, onChange ] );

    const anchor = activePopover ? ( fieldRefs.current[ activePopover ] || null ) : null;

    return (
        <div style={{ marginBottom: 16 }}>

            {/* Outer box — position values (top/right/bottom/left) */}
            <div style={{
                position:   'relative',
                background: C.bg,
                border:     `1px solid ${ C.border }`,
                borderRadius: 4,
                padding:    32,
            }}>

                {/* Label */}
                <span style={{
                    position: 'absolute',
                    top: -8,
                    left: 0,
                    fontSize: 7,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    color: C.accent,
                    lineHeight: 1
                }}>
                    POSITION
                </span>

                {/* TOP */}
                <div style={{
                    position: 'absolute',
                    top: 2,
                    left: '50%',
                    transform: 'translateX(-50%)'
                }}>
                    <DragField
                        label="Top" fieldKey="top" value={ top }
                        onChange={ ( v ) => commit( 'top', v ) }
                        activePopover={ activePopover } onOpenPopover={ setActivePopover }
                        fieldRef={ ( el ) => { if ( el ) fieldRefs.current.top = el; } }
                    />
                </div>

                {/* LEFT */}
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: 0,
                    transform: 'translateY(-50%)'
                }}>
                    <DragField
                        label="Left" fieldKey="left" value={ left }
                        onChange={ ( v ) => commit( 'left', v ) }
                        activePopover={ activePopover } onOpenPopover={ setActivePopover }
                        fieldRef={ ( el ) => { if ( el ) fieldRefs.current.left = el; } }
                    />
                </div>

                {/* RIGHT */}
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    right: 0,
                    transform: 'translateY(-50%)'
                }}>
                    <DragField
                        label="Right" fieldKey="right" value={ right }
                        onChange={ ( v ) => commit( 'right', v ) }
                        activePopover={ activePopover } onOpenPopover={ setActivePopover }
                        fieldRef={ ( el ) => { if ( el ) fieldRefs.current.right = el; } }
                    />
                </div>

                {/* BOTTOM */}
                <div style={{
                    position: 'absolute',
                    bottom: 4,
                    left: '50%',
                    transform: 'translateX(-50%)'
                }}>
                    <DragField
                        label="Bottom" fieldKey="bottom" value={ bottom }
                        onChange={ ( v ) => commit( 'bottom', v ) }
                        activePopover={ activePopover } onOpenPopover={ setActivePopover }
                        fieldRef={ ( el ) => { if ( el ) fieldRefs.current.bottom = el; } }
                    />
                </div>

                {/* Inner box — translate + position + z-index + keep relative */}
                <div style={{
                    position:      'relative',
                    background:    C.bgInner,
                    border:        `1px solid ${ C.border }`,
                    borderRadius:  3,
                    padding:       12,
                    display:       'flex',
                    flexDirection: 'column',
                    gap:           8,
                }}>

                    {/* Label */}
                    <span style={{
                        position: 'absolute',
                        top: -8,
                        left: 0,
                        fontSize: 7,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        color: C.accent,
                        lineHeight: 1
                    }}>
                        TRANSFORM
                    </span>

                    {/* Row 1: Translate X / Y */}
                    <div style={{ display: 'flex', gap: 4 }}>
                        <DragField
                            label="translateX" fieldKey="translateX" value={ translateX }
                            onChange={ ( v ) => commit( 'translateX', v ) }
                            activePopover={ activePopover } onOpenPopover={ setActivePopover }
                            fieldRef={ ( el ) => { if ( el ) fieldRefs.current.translateX = el; } }
                        />
                        <DragField
                            label="translateY" fieldKey="translateY" value={ translateY }
                            onChange={ ( v ) => commit( 'translateY', v ) }
                            activePopover={ activePopover } onOpenPopover={ setActivePopover }
                            fieldRef={ ( el ) => { if ( el ) fieldRefs.current.translateY = el; } }
                        />
                    </div>

                    <div style={{ height: 1, background: C.border, opacity: 0.5 }} />

                    {/* Row 2: Position type buttons */}
                    <div style={{ display: 'flex', gap: 2 }}>
                        { POSITION_TYPES.map( ( pt ) => (
                            <Button key={ pt.value } isSmall
                                variant={ position === pt.value ? 'primary' : 'secondary' }
                                onClick={ () => commit( 'position', pt.value ) }
                                style={{ width: '50%', minWidth: 'unset', fontSize: 9 }}>
                                { pt.label }
                            </Button>
                        ) ) }
                    </div>

                    {/* Row 3: Keep relative toggle */}
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 11, color: C.labelMuted }}>
                        <input
                            type="checkbox"
                            checked={ keepRelativeInEditor }
                            onChange={ ( e ) => commit( 'keepRelativeInEditor', e.target.checked ) }
                        />
                        { __( 'Keep relative in editor', 'arcanov-wp-enhancer' ) }
                    </label>

                    {/* Row 4: Z-index */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span style={{ fontSize: 10, color: C.labelMuted, minWidth: 16 }}>Z</span>
                        <DragField
                            label="Z" fieldKey="zIndex" value={ zIndex === false ? '' : String( zIndex ) }
                            onChange={ ( v ) => {
                                const parsed = parseInt( v, 10 );
                                commit( 'zIndex', isNaN( parsed ) ? false : parsed );
                            } }
                            activePopover={ activePopover } onOpenPopover={ setActivePopover }
                            fieldRef={ ( el ) => { if ( el ) fieldRefs.current.zIndex = el; } }
                        />
                    </div>

                </div>

            </div>

            {/* Popover */}
            { activePopover && anchor && (
                <FieldPopover
                    fieldKey={ activePopover }
                    value={ { top, right, bottom, left, translateX, translateY }[ activePopover ] || '' }
                    onCommit={ ( val ) => commit( activePopover, val ) }
                    onClose={ () => setActivePopover( null ) }
                    anchor={ anchor }
                />
            ) }

        </div>
    );
}
