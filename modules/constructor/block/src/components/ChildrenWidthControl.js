/**
 * ChildrenWidthControl
 *
 * Shown on a flex Constructor parent. Sets widthBase for all direct
 * Constructor children, computing calc() with current gap automatically.
 *
 * Props:
 *   clientId        — parent block clientId
 *   gap             — current gap value e.g. '1rem'
 *   gapFixed        — boolean
 *   deviceType      — 'Desktop' | 'Tablet' | 'Mobile'
 */

import { __ } from '@wordpress/i18n';
import { useState, useCallback, useRef } from '@wordpress/element';
import { Button, Popover } from '@wordpress/components';
import { useSelect } from '@wordpress/data';

const PRESETS = [
    { label: '20%',   value: '20' },
    { label: '25%',   value: '25' },
    { label: '33.3%', value: '33.3333' },
    { label: '50%',   value: '50' },
];

const DRAG_SENS = 1;

const C = {
    bg:          'var(--wp-components-color-background, #f0f0f0)',
    accent:      'var(--wp-admin-theme-color, #0073aa)',
    labelMuted:  'var(--wp-admin-gray-700, #757575)',
    inputBg:     'var(--wp-components-color-background, #ffffff)',
    inputBorder: 'var(--wp-admin-gray-400, #949494)',
    inputColor:  'var(--wp-components-color-foreground, currentColor)',
};

function parseGapValue( gap ) {
    if ( ! gap || gap === '' || gap === '0' ) return { num: 0, unit: 'rem' };
    const m = String( gap ).match( /^([\d.]+)(px|rem|em|%)$/ );
    if ( ! m ) return { num: 0, unit: 'rem' };
    return { num: parseFloat( m[1] ), unit: m[2] };
}

function parsePercentValue( str ) {
    if ( ! str ) return 0;
    const cleaned = String( str ).replace( '%', '' );
    const num = parseFloat( cleaned );
    return isNaN( num ) ? 0 : num;
}

/**
 * Compute final width for a child given widthBase%, gap, count, gapFixed.
 */
function computeWidth( pct, count, gap, gapFixed ) {
    const base    = `${ pct }%`;
    const { num: gapNum, unit: gapUnit } = parseGapValue( gap );

    if ( ! gapNum || count <= 1 ) return base;

    const gapPerEl = gapFixed
        ? ( ( count - 1 ) * gapNum ) / count
        : ( ( count - 1 ) * gapNum ) / count;

    return `calc(${ base } - ${ gapPerEl }${ gapUnit })`;
}

function getSizeField( field, attributes, deviceType ) {
    const keys = deviceType === 'Mobile'
        ? [ 'sizeMobile', 'sizeTablet', 'size' ]
        : deviceType === 'Tablet'
        ? [ 'sizeTablet', 'size' ]
        : [ 'size' ];

    for ( const key of keys ) {
        if ( ! attributes[ key ] ) continue;
        try {
            const parsed = JSON.parse( attributes[ key ] );
            if ( parsed[ field ] !== undefined && parsed[ field ] !== null && parsed[ field ] !== '' ) {
                return parsed[ field ];
            }
        } catch { continue; }
    }
    return null;
}

function buildSizeUpdate( attributes, deviceType, updates ) {
    const key = deviceType === 'Desktop' ? 'size'
        : deviceType === 'Tablet' ? 'sizeTablet' : 'sizeMobile';
    let current = {};
    try { current = JSON.parse( attributes[ key ] || '{}' ); } catch {}
    return { [ key ]: JSON.stringify( { ...current, ...updates } ) };
}

// ---------------------------------------------------------------------------
// DragField for percentage value
// ---------------------------------------------------------------------------

function PercentDragField({ value, onChange, onOpenPopover, isActive, fieldRef }) {
    const drag = useRef( null );
    const num = parsePercentValue( value );
    const empty = ! value || num === 0;

    const handleMouseDown = ( e ) => {
        if ( e.button !== 0 ) return;
        drag.current = { startY: e.clientY, startNum: num, moved: false };

        const onMove = ( me ) => {
            if ( ! drag.current ) return;
            const dy = drag.current.startY - me.clientY;
            if ( ! drag.current.moved && Math.abs( dy ) < 3 ) return;
            drag.current.moved = true;
            const next = Math.max( 0, Math.min( 100, drag.current.startNum + dy * DRAG_SENS * 0.5 ) );
            const rounded = Math.round( next * 10 ) / 10; // Round to 1 decimal
            onChange( `${ rounded }%` );
        };

        const onUp = () => {
            document.removeEventListener( 'mousemove', onMove );
            document.removeEventListener( 'mouseup', onUp );
            if ( ! drag.current?.moved ) {
                onOpenPopover( ! isActive );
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
                display:        'inline-flex',
                flexDirection:  'column',
                alignItems:     'center',
                justifyContent: 'center',
                padding:        '4px 12px',
                background:     C.bg,
                borderRadius:   2,
                border:         `1px solid ${ isActive ? C.accent : C.accent + '22' }`,
                cursor:         'ns-resize',
                userSelect:     'none',
                flex:           1,
            }}
        >
            <span style={{ fontSize: 9, color: C.labelMuted, lineHeight: 1, marginBottom: 2 }}>
                Width
            </span>
            <span style={{ fontSize: 13, fontWeight: 600, color: empty ? C.labelMuted : C.inputColor, lineHeight: 1 }}>
                { empty ? '—' : num }
            </span>
            { ! empty && (
                <span style={{ fontSize: 7, color: C.labelMuted, lineHeight: 1, marginTop: 2 }}>
                    %
                </span>
            ) }
        </div>
    );
}

// ---------------------------------------------------------------------------
// PercentPopover
// ---------------------------------------------------------------------------

function PercentPopover({ value, onCommit, onClose, anchor, presets }) {
    const num = parsePercentValue( value );
    const [ inputValue, setInputValue ] = useState( num || '' );

    const handleCommit = ( val ) => {
        const parsed = parseFloat( val );
        if ( ! isNaN( parsed ) && parsed > 0 && parsed <= 100 ) {
            const rounded = Math.round( parsed * 10 ) / 10;
            onCommit( `${ rounded }%` );
        }
    };

    return (
        <Popover anchor={ anchor } placement="bottom-start" onClose={ onClose } focusOnMount={ false }>
            <div style={{ padding: '10px 12px', minWidth: 180 }}>
                <p style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: C.inputColor }}>
                    { __( 'Children Width', 'arcanov-wp-enhancer' ) }
                </p>

                {/* Presets */}
                <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                    { presets.map( ( preset ) => (
                        <Button
                            key={ preset.value }
                            isSmall
                            variant={ parseFloat( preset.value ) === num ? 'primary' : 'secondary' }
                            onClick={ () => {
                                handleCommit( preset.value );
                                setInputValue( preset.value );
                            } }
                            style={{ flex: 1, justifyContent: 'center', fontSize: 10, minWidth: 'unset' }}
                        >
                            { preset.label }
                        </Button>
                    ) ) }
                </div>

                {/* Input */}
                <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                    <input
                        type="number"
                        min={ 1 }
                        max={ 100 }
                        step={ 0.1 }
                        value={ inputValue }
                        placeholder="%"
                        autoFocus
                        onChange={ ( e ) => setInputValue( e.target.value ) }
                        onKeyDown={ ( e ) => {
                            if ( e.key === 'Escape' ) {
                                onClose();
                            } else if ( e.key === 'Enter' ) {
                                handleCommit( inputValue );
                            }
                        } }
                        style={{
                            flex: 1, height: 30, padding: '0 6px', fontSize: 13,
                            border: `1px solid ${ C.inputBorder }`, borderRadius: 2,
                            background: C.inputBg, color: C.inputColor,
                            boxSizing: 'border-box',
                        }}
                    />
                    <span style={{ fontSize: 12, color: C.labelMuted, minWidth: 12 }}>%</span>
                </div>

                <Button
                    isSmall
                    variant="primary"
                    onClick={ () => {
                        handleCommit( inputValue );
                        onClose();
                    } }
                    style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                >
                    { __( 'Apply', 'arcanov-wp-enhancer' ) }
                </Button>
            </div>
        </Popover>
    );
}

// ---------------------------------------------------------------------------
// ChildrenWidthControl
// ---------------------------------------------------------------------------

export default function ChildrenWidthControl({ clientId, gap, gapFixed, deviceType }) {
    const [ showPopover, setShowPopover ] = useState( false );
    const fieldRef = useRef( null );

    // Get direct Constructor children
    const constructorChildren = useSelect( ( select ) => {
        const { getBlock } = select( 'core/block-editor' );
        const block = getBlock( clientId );
        if ( ! block ) return [];
        return ( block.innerBlocks || [] ).filter(
            b => b.name === 'arcanov/constructor'
        );
    }, [ clientId ] );

    const count = constructorChildren.length;

    const applyWidth = useCallback( ( pct ) => {
        const num = parsePercentValue( pct );
        if ( ! num || isNaN( num ) || count === 0 ) return;

        const finalWidth = computeWidth( num, count, gap, gapFixed );
        const { updateBlockAttributes } = wp.data.dispatch( 'core/block-editor' );

        constructorChildren.forEach( child => {
            const updates = buildSizeUpdate( child.attributes, deviceType, {
                widthBase: `${ num }%`,
                width:     finalWidth,
            } );
            updateBlockAttributes( child.clientId, updates );
        } );
    }, [ constructorChildren, count, gap, gapFixed, deviceType ] );

    if ( count === 0 ) return null;

    // Get current widthBase of first child to show current state
    const firstChild = constructorChildren[0];
    const currentBase = firstChild
        ? getSizeField( 'widthBase', firstChild.attributes, deviceType )
        : null;

    return (
        <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: C.labelMuted, marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                { __( 'Children Width', 'arcanov-wp-enhancer' ) }
            </div>

            {/* DragField */}
            <div style={{ marginBottom: 8 }}>
                <PercentDragField
                    value={ currentBase || '' }
                    onChange={ applyWidth }
                    onOpenPopover={ setShowPopover }
                    isActive={ showPopover }
                    fieldRef={ fieldRef }
                />
            </div>

            <div style={{ fontSize: 10, color: C.labelMuted }}>
                { count } { count === 1
                    ? __( 'constructor child', 'arcanov-wp-enhancer' )
                    : __( 'constructor children', 'arcanov-wp-enhancer' )
                }
                { gap && ` · gap: ${ gap }` }
            </div>

            {/* Popover */}
            { showPopover && fieldRef.current && (
                <PercentPopover
                    value={ currentBase || '' }
                    onCommit={ ( val ) => {
                        applyWidth( val );
                    } }
                    onClose={ () => setShowPopover( false ) }
                    anchor={ fieldRef.current }
                    presets={ PRESETS }
                />
            ) }
        </div>
    );
}
