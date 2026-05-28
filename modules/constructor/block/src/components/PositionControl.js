/**
 * PositionControl — visual position control
 *
 * Layout:
 *
 *  ┌─────────────────────────────────────┐
 *  │  TOP                                │  ← outer rect (top/right/bottom/left)
 *  │  ┌───────────────────────────────┐  │
 *  │  │  [TX]          [TY]           │  │  ← inner rect top half (translate X/Y)
 *  │  │  ─────────────────────────── │  │
 *  │  │  [rel] [abs] [fix] [sty]      │  │  ← position type
 *  │  │  z: [__]  □ keep relative     │  │  ← z-index + keep relative
 *  │  └───────────────────────────────┘  │
 *  │  BOTTOM                             │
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
import { Popover, Button, ToggleControl } from '@wordpress/components';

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
    { value: 'relative', label: 'Rel' },
    { value: 'absolute', label: 'Abs' },
    { value: 'fixed',    label: 'Fix' },
    { value: 'sticky',   label: 'Sty' },
];

const UNITS     = ['px', 'rem', 'em', '%', 'vh', 'vw'];
const DRAG_SENS_VAL = 1;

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
    const { num, unit } = parseVal( value );

    const handleMouseDown = ( e ) => {
        if ( e.button !== 0 ) return;
        drag.current = { startY: e.clientY, startNum: num, unit: unit || 'px', moved: false };

        const onMove = ( me ) => {
            if ( ! drag.current ) return;
            const dy = drag.current.startY - me.clientY;
            if ( ! drag.current.moved && Math.abs( dy ) < 3 ) return;
            drag.current.moved = true;
            const step = unitStep( drag.current.unit );
            const next = roundToStep( drag.current.startNum + dy * DRAG_SENS_VAL * step, drag.current.unit );
            onChange( buildVal( next, drag.current.unit ) );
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

    return (
        <div
            ref={ fieldRef }
            onMouseDown={ handleMouseDown }
            style={{
                display:        'flex',
                flexDirection:  'column',
                alignItems:     'center',
                justifyContent: 'center',
                padding:        '3px 6px',
                background:     C.bg,
                borderRadius:   2,
                border:         `1px solid ${ activePopover === fieldKey ? C.accent : C.accent + '22' }`,
                cursor:         'ns-resize',
                userSelect:     'none',
                minWidth:       36,
                flex:           1,
            }}
        >
            <span style={{ fontSize: 9, color: C.labelMuted, lineHeight: 1, marginBottom: 1 }}>
                { label }
            </span>
            <span style={{ fontSize: 11, fontWeight: 600, color: empty ? C.labelMuted : C.inputColor, lineHeight: 1 }}>
                { empty ? '—' : displayNum( value ) }
            </span>
            { ! empty && (
                <span style={{ fontSize: 7, color: C.labelMuted, lineHeight: 1, marginTop: 1 }}>
                    { displayUnit( value ) }
                </span>
            ) }
        </div>
    );
}

// ---------------------------------------------------------------------------
// FieldPopover
// ---------------------------------------------------------------------------

function FieldPopover({ fieldKey, value, onCommit, onClose, anchor }) {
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

    const LABELS = { top: 'Top', right: 'Right', bottom: 'Bottom', left: 'Left', translateX: 'Translate X', translateY: 'Translate Y' };

    return (
        <Popover anchor={ anchor } placement="bottom-start" onClose={ onClose } focusOnMount={ false }>
            <div style={{ padding: '10px 12px', minWidth: 148 }}>
                <p style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: C.inputColor }}>
                    { LABELS[ fieldKey ] || fieldKey }
                </p>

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

                <input
                    type="number"
                    step={ unitStep( currentUnit ) }
                    defaultValue={ num }
                    autoFocus
                    onChange={ ( e ) => {
                        const v = parseFloat( e.target.value );
                        if ( ! isNaN( v ) ) onCommit( buildVal( roundToStep( v, currentUnit ), currentUnit ) );
                    } }
                    onKeyDown={ ( e ) => { if ( e.key === 'Escape' || e.key === 'Enter' ) onClose(); } }
                    style={{
                        width: '100%', height: 30, padding: '0 6px', fontSize: 13,
                        border: `1px solid ${ C.inputBorder }`, borderRadius: 2,
                        background: C.inputBg, color: C.inputColor,
                        marginBottom: 8, boxSizing: 'border-box',
                    }}
                />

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

        // Build transform string from translateX/Y
        const tx = field === 'translateX' ? val : next.translateX;
        const ty = field === 'translateY' ? val : next.translateY;
        if ( tx || ty ) {
            next.transform = `translate(${ tx || '0px' }, ${ ty || '0px' })`;
        } else {
            next.transform = '';
        }

        onChange( next );
    }, [ top, right, bottom, left, translateX, translateY, position, zIndex, keepRelativeInEditor, onChange ] );

    const anchor = activePopover ? ( fieldRefs.current[ activePopover ] || null ) : null;

    const GAP  = 4;   // gap between outer and inner rect
    const PAD  = 12;  // padding inside outer rect around content

    return (
        <div style={{ marginBottom: 16 }}>

            {/* Outer rect — top/right/bottom/left */}
            <div style={{
                position:   'relative',
                background: C.bg,
                border:     `1px solid ${ C.border }`,
                borderRadius: 4,
                padding:    PAD,
            }}>

                {/* TOP */}
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: GAP }}>
                    <DragField
                        label="Top" fieldKey="top" value={ top }
                        onChange={ ( v ) => commit( 'top', v ) }
                        activePopover={ activePopover } onOpenPopover={ setActivePopover }
                        fieldRef={ ( el ) => { if ( el ) fieldRefs.current.top = el; } }
                    />
                </div>

                {/* MIDDLE ROW — LEFT + inner rect + RIGHT */}
                <div style={{ display: 'flex', gap: GAP, alignItems: 'stretch' }}>

                    {/* LEFT */}
                    <DragField
                        label="Left" fieldKey="left" value={ left }
                        onChange={ ( v ) => commit( 'left', v ) }
                        activePopover={ activePopover } onOpenPopover={ setActivePopover }
                        fieldRef={ ( el ) => { if ( el ) fieldRefs.current.left = el; } }
                    />

                    {/* Inner rect */}
                    <div style={{
                        flex:         1,
                        background:   C.bgInner,
                        border:       `1px solid ${ C.border }`,
                        borderRadius: 3,
                        padding:      8,
                        display:      'flex',
                        flexDirection:'column',
                        gap:          8,
                    }}>

                        {/* Translate X / Y */}
                        <div style={{ display: 'flex', gap: 4 }}>
                            <DragField
                                label="TX" fieldKey="translateX" value={ translateX }
                                onChange={ ( v ) => commit( 'translateX', v ) }
                                activePopover={ activePopover } onOpenPopover={ setActivePopover }
                                fieldRef={ ( el ) => { if ( el ) fieldRefs.current.translateX = el; } }
                            />
                            <DragField
                                label="TY" fieldKey="translateY" value={ translateY }
                                onChange={ ( v ) => commit( 'translateY', v ) }
                                activePopover={ activePopover } onOpenPopover={ setActivePopover }
                                fieldRef={ ( el ) => { if ( el ) fieldRefs.current.translateY = el; } }
                            />
                        </div>

                        <div style={{ height: 1, background: C.border, opacity: 0.5 }} />

                        {/* Position type */}
                        <div style={{ display: 'flex', gap: 3 }}>
                            { POSITION_TYPES.map( ( pt ) => (
                                <Button key={ pt.value } isSmall
                                    variant={ position === pt.value ? 'primary' : 'secondary' }
                                    onClick={ () => commit( 'position', pt.value ) }
                                    style={{ flex: 1, justifyContent: 'center', minWidth: 'unset', fontSize: 11 }}>
                                    { pt.label }
                                </Button>
                            ) ) }
                        </div>

                        {/* Z-index */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ fontSize: 10, color: C.labelMuted, minWidth: 16 }}>Z</span>
                            <input
                                type="number"
                                value={ zIndex === false ? '' : zIndex }
                                placeholder="—"
                                onChange={ ( e ) => {
                                    const v = e.target.value === '' ? false : parseInt( e.target.value, 10 );
                                    commit( 'zIndex', v );
                                } }
                                style={{
                                    flex: 1, height: 24, padding: '0 6px', fontSize: 11,
                                    border: `1px solid ${ C.inputBorder }`, borderRadius: 2,
                                    background: C.inputBg, color: C.inputColor,
                                    boxSizing: 'border-box',
                                }}
                            />
                        </div>

                        {/* Keep relative */}
                        <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 11, color: C.labelMuted }}>
                            <input
                                type="checkbox"
                                checked={ keepRelativeInEditor }
                                onChange={ ( e ) => commit( 'keepRelativeInEditor', e.target.checked ) }
                            />
                            { __( 'Keep relative in editor', 'arcanov-wp-enhancer' ) }
                        </label>

                    </div>

                    {/* RIGHT */}
                    <DragField
                        label="Right" fieldKey="right" value={ right }
                        onChange={ ( v ) => commit( 'right', v ) }
                        activePopover={ activePopover } onOpenPopover={ setActivePopover }
                        fieldRef={ ( el ) => { if ( el ) fieldRefs.current.right = el; } }
                    />

                </div>

                {/* BOTTOM */}
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: GAP }}>
                    <DragField
                        label="Bottom" fieldKey="bottom" value={ bottom }
                        onChange={ ( v ) => commit( 'bottom', v ) }
                        activePopover={ activePopover } onOpenPopover={ setActivePopover }
                        fieldRef={ ( el ) => { if ( el ) fieldRefs.current.bottom = el; } }
                    />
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