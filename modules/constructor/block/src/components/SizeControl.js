/**
 * SizeControl — webflow-style size control with Width Adjustment
 *
 * Props:
 *   width / height / minWidth / minHeight / maxWidth / maxHeight — CSS strings
 *   widthAdjustment — CSS offset string e.g. '+20px', '-1rem'
 *   onChange  — ({ width, height, minWidth, minHeight, maxWidth, maxHeight, widthAdjustment }) => void
 */

import { __ } from '@wordpress/i18n';
import { useState, useRef, useCallback } from '@wordpress/element';
import { Popover, Button } from '@wordpress/components';

const UNITS     = ['px', 'rem', 'em', '%', 'vh', 'vw'];
const AUTO_STR  = 'auto';
const NONE_STR  = 'none';
const DRAG_SENS = 1;

const C = {
    bg:           'var(--wp-components-color-background,  #f0f0f0)',
    labelMuted:   'var(--wp-admin-gray-700,               #757575)',
    labelColor:   'var(--wp-components-color-foreground,  currentColor)',
    valueActive:  'var(--wp-components-color-foreground,  currentColor)',
    valueZero:    'var(--wp-admin-gray-700,               #757575)',
    valueAuto:    'var(--wp-admin-theme-color,            #0073aa)',
    valueNone:    'var(--wp-admin-gray-700,               #757575)',
    accent:       'var(--wp-admin-theme-color,            #0073aa)',
    inputBg:      'var(--wp-components-color-background,  #ffffff)',
    inputBorder:  'var(--wp-components-color-accent,      #949494)',
    inputColor:   'var(--wp-components-color-foreground,  currentColor)',
};


// ---------------------------------------------------------------------------
// Value helpers
// ---------------------------------------------------------------------------

function unitStep( unit ) {
    return unit === 'px' ? 1 : 0.1;
}

function roundToStep( num, unit ) {
    const step     = unitStep( unit );
    const decimals = step < 1 ? String( step ).split( '.' )[1].length : 0;
    return parseFloat( ( Math.round( num / step ) * step ).toFixed( decimals ) );
}

function getRootFontSize() {
    try {
        const fs = parseFloat( getComputedStyle( document.documentElement ).fontSize );
        return fs > 0 ? fs : 16;
    } catch { return 16; }
}

function approxPx( num, unit ) {
    if ( unit === 'rem' || unit === 'em' ) return Math.round( num * getRootFontSize() );
    return null;
}

function parseVal( str ) {
    if ( ! str || str === AUTO_STR || str === NONE_STR ) return { num: 0, unit: 'px' };
    const m = String( str ).match( /^(-?[\d.]+)(px|rem|em|%|vh|vw)$/ );
    if ( ! m ) return { num: 0, unit: 'px' };
    return { num: parseFloat( m[1] ), unit: m[2] };
}

function buildVal( num, unit ) { return `${ num }${ unit }`; }

function isKeyword( str ) { return str === AUTO_STR || str === NONE_STR; }

function displayLabel( str ) {
    if ( ! str || str === NONE_STR ) return 'None';
    if ( str === AUTO_STR ) return 'Auto';
    const { num } = parseVal( str );
    return num === 0 ? '0' : String( num );
}

function unitLabel( str ) {
    if ( isKeyword( str ) || ! str ) return '';
    const { num, unit } = parseVal( str );
    if ( num === 0 ) return '';
    const px = approxPx( num, unit );
    return px !== null ? `${ unit } (~${ px }px)` : unit;
}

// ---------------------------------------------------------------------------
// SizeField — draggable value cell
// ---------------------------------------------------------------------------

function SizeField({ value, fieldKey, onChange, onCommit, onClick, isActive }) {
    const drag = useRef( null );

    const handleMouseDown = ( e ) => {
        if ( e.button !== 0 ) return;
        if ( isKeyword( value ) ) {
            e.stopPropagation();
            return;
        }

        const { num, unit } = parseVal( value );
        drag.current = { startY: e.clientY, startNum: num, unit, moved: false, lastVal: null };

        const onMove = ( me ) => {
            if ( ! drag.current ) return;
            const dy = drag.current.startY - me.clientY;
            if ( ! drag.current.moved && Math.abs( dy ) < 3 ) return;
            drag.current.moved = true;
            const step = unitStep( drag.current.unit );
            const raw  = drag.current.startNum + dy * DRAG_SENS * step;
            const val  = buildVal( Math.max( 0, roundToStep( raw, drag.current.unit ) ), drag.current.unit );
            drag.current.lastVal = val;
            onChange( val ); // live state update
        };
        const onUp = () => {
            document.removeEventListener( 'mousemove', onMove );
            document.removeEventListener( 'mouseup', onUp );
            if ( ! drag.current?.moved ) {
                onClick( isActive ? null : fieldKey );
            } else if ( drag.current.lastVal ) {
                onCommit( drag.current.lastVal ); // commit to attribute
            }
            drag.current = null;
        };
        document.addEventListener( 'mousemove', onMove );
        document.addEventListener( 'mouseup', onUp );
        e.preventDefault();
    };

    const isAuto  = value === AUTO_STR;
    const isNone  = ! value || value === NONE_STR;
    const isZero  = ! isKeyword( value ) && parseVal( value ).num === 0;
    const numDisp  = displayLabel( value );
    const unitDisp = unitLabel( value );

    return (
        <div
            onMouseDown={ handleMouseDown }
            style={{
                display:        'inline-flex',
                flexDirection:  'column',
                alignItems:     'center',
                justifyContent: 'center',
                minWidth: 32, padding: '1px 3px',
                cursor:     isKeyword( value ) ? 'pointer' : 'ns-resize',
                userSelect: 'none', borderRadius: 2,
                outline:    isActive ? `1px solid ${ C.accent }` : 'none',
            }}
            onClick={ isKeyword( value ) ? ( e ) => { e.stopPropagation(); e.preventDefault(); onClick( isActive ? null : fieldKey ); } : undefined }
        >
            <span style={{
                fontSize: 11, fontWeight: 600, lineHeight: 1,
                color: isAuto ? C.valueAuto
                     : isNone ? C.valueNone
                     : isZero ? C.valueZero
                     : C.valueActive,
            }}>
                { numDisp } { unitDisp && ( <span style={{ fontSize: 9, color: C.labelMuted, lineHeight: 1, marginTop: 1 }}>{ unitDisp }</span> ) }
            </span>
        </div>
    );
}

// ---------------------------------------------------------------------------
// SizePopover
// ---------------------------------------------------------------------------

function SizePopover({ fieldKey, value, hasAuto, hasNone, onCommit, onClose, anchor }) {
    const { num, unit: initUnit } = parseVal( value );
    const [ currentUnit, setCurrentUnit ] = useState( initUnit );
    const [ inputValue, setInputValue ] = useState( isKeyword( value ) ? '' : String( num ) );

    // Sync input and unit when value prop changes from external drag
    const prevValue = useRef( value );
    if ( prevValue.current !== value ) {
        prevValue.current = value;
        const parsed = parseVal( value );
        setInputValue( isKeyword( value ) ? '' : String( parsed.num ) );
        if ( parsed.unit ) setCurrentUnit( parsed.unit );
    }

    const convertToUnit = ( fromNum, fromUnit, toUnit ) => {
        if ( fromUnit === toUnit ) return fromNum;
        const base   = getRootFontSize();
        const px     = ( fromUnit === 'rem' || fromUnit === 'em' ) ? fromNum * base : fromNum;
        const result = ( toUnit === 'rem' || toUnit === 'em' ) ? px / base : px;
        return roundToStep( result, toUnit );
    };

    const handleUnitChange = ( newUnit ) => {
        const converted = convertToUnit( parseFloat( inputValue ) || 0, currentUnit, newUnit );
        setCurrentUnit( newUnit );
        setInputValue( String( converted ) );
        onCommit( buildVal( converted, newUnit ) );
    };

    const LABELS = {
        width: __( 'Width', 'arcanov-wp-enhancer' ),
        height: __( 'Height', 'arcanov-wp-enhancer' ),
        minWidth: __( 'Min W', 'arcanov-wp-enhancer' ),
        minHeight: __( 'Min H', 'arcanov-wp-enhancer' ),
        maxWidth: __( 'Max W', 'arcanov-wp-enhancer' ),
        maxHeight: __( 'Max H', 'arcanov-wp-enhancer' ),
    };

    return (
        <Popover anchor={ anchor } placement="bottom-start" onClose={ onClose } focusOnMount={ false }>
            <div style={{ padding: '10px 12px', minWidth: 148 }}>
                <p style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: C.labelColor }}>
                    { LABELS[ fieldKey ] || fieldKey }
                </p>

                { ( hasAuto || hasNone ) && (
                    <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                        { hasAuto && (
                            <Button isSmall
                                variant={ value === AUTO_STR ? 'primary' : 'secondary' }
                                onClick={ () => { onCommit( AUTO_STR ); onClose(); } }
                                style={{ flex: 1, justifyContent: 'center' }}>
                                { __( 'Auto', 'arcanov-wp-enhancer' ) }
                            </Button>
                        ) }
                        { hasNone && (
                            <Button isSmall
                                variant={ value === NONE_STR ? 'primary' : 'secondary' }
                                onClick={ () => { onCommit( NONE_STR ); onClose(); } }
                                style={{ flex: 1, justifyContent: 'center' }}>
                                { __( 'None', 'arcanov-wp-enhancer' ) }
                            </Button>
                        ) }
                    </div>
                ) }

                <input
                    type="number" min={ 0 } step={ unitStep( currentUnit ) }
                    value={ inputValue }
                    placeholder={ isKeyword( value ) ? value : '' }
                    autoFocus
                    onChange={ ( e ) => {
                        setInputValue( e.target.value );
                        const v = parseFloat( e.target.value );
                        if ( ! isNaN( v ) && v >= 0 ) onCommit( buildVal( roundToStep( v, currentUnit ), currentUnit ) );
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
// SizeRow
// ---------------------------------------------------------------------------

function SizeRow({ label, fieldKey, value, hasAuto, hasNone, activePopover, onOpen, onCommit, onDragCommit, fieldRefs }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ fontSize: 11, color: C.labelMuted, minWidth: 36 }}>{ label }</span>
            <div
                ref={ ( el ) => { if ( el ) fieldRefs.current[ fieldKey ] = el; } }
                style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: C.bg, borderRadius: 2,
                    border: `1px solid ${ C.accent }22`,
                    padding: '2px 4px', cursor: 'pointer',
                }}
            >
                <SizeField
                    value={ value }
                    fieldKey={ fieldKey }
                    onChange={ ( val ) => onCommit( fieldKey, val ) }
                    onCommit={ ( val ) => onDragCommit( fieldKey, val ) }
                    onClick={ onOpen }
                    isActive={ activePopover === fieldKey }
                />
            </div>
        </div>
    );
}

// ---------------------------------------------------------------------------
// SizeControl
// ---------------------------------------------------------------------------

export default function SizeControl({
    widthBase    = '',
    width        = 'auto',
    height       = 'auto',
    minWidth     = '0px',
    minHeight    = '0px',
    maxWidth     = 'none',
    maxHeight    = 'none',
    widthAdjustment = '',
    onChange,
    onCommit,
}) {
    const [ activePopover, setActivePopover ] = useState( null );
    const fieldRefs = useRef( {} );

    const values = { width: widthBase || width, height, minWidth, minHeight, maxWidth, maxHeight };

    const buildNext = useCallback( ( fieldKey, newVal ) => {
        if ( fieldKey === 'width' ) {
            return { widthBase: newVal, width: newVal, height, minWidth, minHeight, maxWidth, maxHeight, widthAdjustment };
        }
        return { widthBase, width, height, minWidth, minHeight, maxWidth, maxHeight, widthAdjustment, [fieldKey]: newVal };
    }, [ widthBase, width, height, minWidth, minHeight, maxWidth, maxHeight, widthAdjustment ] );

    // Called on every drag move — updates state for live preview
    const handleChange = useCallback( ( fieldKey, newVal ) => {
        onChange?.( buildNext( fieldKey, newVal ) );
    }, [ onChange, buildNext ] );

    // Called on mouseUp or Enter — commits to attribute
    const handleCommit = useCallback( ( fieldKey, newVal ) => {
        const next = buildNext( fieldKey, newVal );
        onChange?.( next );
        onCommit?.( next );
    }, [ onChange, onCommit, buildNext ] );


    const anchor   = activePopover ? ( fieldRefs.current[ activePopover ] || null ) : null;
    const curValue = activePopover ? values[ activePopover ] : AUTO_STR;

    const hasAuto = ( key ) => key === 'width' || key === 'height';
    const hasNone = ( key ) => key === 'maxWidth' || key === 'maxHeight';

    const ROW_PAIRS = [
        [
            { label: __( 'Width',  'arcanov-wp-enhancer' ), key: 'width'     },
            { label: __( 'Height', 'arcanov-wp-enhancer' ), key: 'height'    },
        ],
        [
            { label: __( 'Min W',  'arcanov-wp-enhancer' ), key: 'minWidth'  },
            { label: __( 'Min H',  'arcanov-wp-enhancer' ), key: 'minHeight' },
        ],
        [
            { label: __( 'Max W',  'arcanov-wp-enhancer' ), key: 'maxWidth'  },
            { label: __( 'Max H',  'arcanov-wp-enhancer' ), key: 'maxHeight' },
        ],
    ];

    return (
        <div style={{ marginBottom: 16 }}>

            {/* Width Adjustment row — manual calc() offset for flex children */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8 }}>
                <span style={{ fontSize: 11, color: C.labelMuted, minWidth: 36 }}>
                    { __( 'Adj.', 'arcanov-wp-enhancer' ) }
                </span>
                <input
                    type="text"
                    value={ widthAdjustment }
                    placeholder="+0px / -20px"
                    onChange={ ( e ) => {
                        onChange( { ...values, widthAdjustment: e.target.value } );
                    } }
                    style={{
                        flex: 1, height: 24, padding: '0 6px', fontSize: 11,
                        border: `1px solid ${ C.inputBorder }`, borderRadius: 2,
                        background: C.inputBg, color: C.inputColor,
                    }}
                />
            </div>

            {/* Size rows */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                { ROW_PAIRS.map( ( pair, i ) => (
                    <div key={ i } style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                        { pair.map( ( { label, key } ) => (
                            <SizeRow
                                key={ key }
                                label={ label }
                                fieldKey={ key }
                                value={ values[ key ] }
                                hasAuto={ hasAuto( key ) }
                                hasNone={ hasNone( key ) }
                                activePopover={ activePopover }
                                onOpen={ setActivePopover }
                                onCommit={ handleChange }
                                onDragCommit={ handleCommit }
                                fieldRefs={ fieldRefs }

                            />
                        ) ) }
                    </div>
                ) ) }
            </div>

            { activePopover && anchor && (
                <SizePopover
                    fieldKey={ activePopover }
                    value={ curValue }
                    hasAuto={ hasAuto( activePopover ) }
                    hasNone={ hasNone( activePopover ) }
                    onCommit={ ( val ) => handleCommit( activePopover, val ) }
                    onClose={ () => setActivePopover( null ) }
                    anchor={ anchor }
                />
            ) }
        </div>
    );
}