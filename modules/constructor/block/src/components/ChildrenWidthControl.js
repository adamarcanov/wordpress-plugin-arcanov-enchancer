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
import { Button } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import DragField, { FieldPopover } from './DragField';
import { resetLateralMargins } from '../helpers';

const PRESETS_ROW = [
    { label: '20%',   value: '20' },
    { label: '25%',   value: '25' },
    { label: '33.3%', value: '33.3333' },
    { label: '50%',   value: '50' },
];

const PRESETS_COLUMN = [
    { label: '66.6%', value: '66.6667' },
    { label: '75%',   value: '75' },
    { label: '80%',   value: '80' },
    { label: '100%',  value: '100' },
];

const C = {
    labelMuted:  'var(--wp-admin-gray-700, #757575)',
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
// ChildrenWidthControl
// ---------------------------------------------------------------------------

export default function ChildrenWidthControl({ clientId, gap, gapFixed, deviceType }) {
    const [ activePopover, setActivePopover ] = useState( null );
    const activeKey = activePopover?.key || activePopover;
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
        if ( count === 0 ) return;

        const { updateBlockAttributes } = wp.data.dispatch( 'core/block-editor' );

        // Handle reset (empty value)
        if ( ! pct || pct === '' ) {
            constructorChildren.forEach( child => {
                const updates = buildSizeUpdate( child.attributes, deviceType, {
                    widthBase: '',
                    width: 'auto',
                } );
                updateBlockAttributes( child.clientId, updates );
            } );
            return;
        }

        // Handle normal width value
        const num = parsePercentValue( pct );
        if ( ! num || isNaN( num ) ) return;

        const finalWidth = computeWidth( num, count, gap, gapFixed );

        constructorChildren.forEach( child => {
            const updates = {
                ...buildSizeUpdate( child.attributes, deviceType, {
                    widthBase: `${ num }%`,
                    width:     finalWidth,
                } ),
                ...resetLateralMargins( child.attributes, deviceType ),
            };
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
                <DragField
                    label="Width"
                    value={ currentBase || '' }
                    fieldKey="childrenWidth"
                    onChange={ applyWidth }
                    onCommit={ applyWidth }
                    activePopover={ activePopover }
                    onOpenPopover={ ( key ) => setActivePopover( key ) }
                    fieldRef={ ( el ) => { if ( el ) fieldRef.current = el; } }
                    options={{
                        type: 'percent',
                        showNone: false,
                        showAuto: false,
                        showReset: true,
                        min: 1,
                        max: 100,
                        step: 0.5,
                        flex: true,
                        popoverTitle: __( 'Children Width', 'arcanov-wp-enhancer' ),
                    }}
                />
            </div>

            {/* Preset buttons — row layouts */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                { PRESETS_ROW.map( ( preset ) => {
                    const currentNum = parsePercentValue( currentBase );
                    const presetNum = parseFloat( preset.value );
                    return (
                        <Button
                            key={ preset.value }
                            isSmall
                            variant={ Math.abs( currentNum - presetNum ) < 0.01 ? 'primary' : 'secondary' }
                            onClick={ () => applyWidth( `${ preset.value }%` ) }
                            style={{ flex: 1, justifyContent: 'center', fontSize: 11, minWidth: 'unset' }}
                        >
                            { preset.label }
                        </Button>
                    );
                } ) }
            </div>

            {/* Preset buttons — column layouts */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                { PRESETS_COLUMN.map( ( preset ) => {
                    const currentNum = parsePercentValue( currentBase );
                    const presetNum = parseFloat( preset.value );
                    return (
                        <Button
                            key={ preset.value }
                            isSmall
                            variant={ Math.abs( currentNum - presetNum ) < 0.01 ? 'primary' : 'secondary' }
                            onClick={ () => applyWidth( `${ preset.value }%` ) }
                            style={{ flex: 1, justifyContent: 'center', fontSize: 11, minWidth: 'unset' }}
                        >
                            { preset.label }
                        </Button>
                    );
                } ) }
            </div>

            <div style={{ fontSize: 10, color: C.labelMuted }}>
                { count } { count === 1
                    ? __( 'constructor child', 'arcanov-wp-enhancer' )
                    : __( 'constructor children', 'arcanov-wp-enhancer' )
                }
                { gap && ` · gap: ${ gap }` }
            </div>

            {/* Popover - standard FieldPopover */}
            { activeKey === 'childrenWidth' && fieldRef.current && (
                <FieldPopover
                    fieldKey="childrenWidth"
                    value={ currentBase || '' }
                    onCommit={ applyWidth }
                    onClose={ () => setActivePopover( null ) }
                    anchor={ fieldRef.current }
                    options={ activePopover?.options || {
                        type: 'percent',
                        showNone: false,
                        showAuto: false,
                        showReset: true,
                        min: 1,
                        max: 100,
                        step: 0.1,
                        popoverTitle: __( 'Children Width', 'arcanov-wp-enhancer' ),
                    }}
                />
            ) }
        </div>
    );
}