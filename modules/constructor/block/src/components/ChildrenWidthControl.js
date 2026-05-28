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
import { useState, useCallback } from '@wordpress/element';
import { Button } from '@wordpress/components';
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

export default function ChildrenWidthControl({ clientId, gap, gapFixed, deviceType }) {
    const [ inputVal, setInputVal ] = useState( '' );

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
        if ( ! pct || isNaN( parseFloat( pct ) ) || count === 0 ) return;

        const finalWidth = computeWidth( parseFloat( pct ), count, gap, gapFixed );
        const { updateBlockAttributes } = wp.data.dispatch( 'core/block-editor' );

        constructorChildren.forEach( child => {
            const updates = buildSizeUpdate( child.attributes, deviceType, {
                widthBase: `${ pct }%`,
                width:     finalWidth,
            } );
            updateBlockAttributes( child.clientId, updates );
        } );
    }, [ constructorChildren, count, gap, gapFixed, deviceType ] );

    const handlePreset = useCallback( ( preset ) => {
        setInputVal( preset );
        applyWidth( preset );
    }, [ applyWidth ] );

    const handleInputCommit = useCallback( () => {
        const v = parseFloat( inputVal );
        if ( ! isNaN( v ) && v > 0 && v <= 100 ) {
            applyWidth( String( v ) );
        }
    }, [ inputVal, applyWidth ] );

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
                { currentBase && (
                    <span style={{ fontWeight: 400, marginLeft: 6 }}>— { currentBase }</span>
                ) }
            </div>

            {/* Presets */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                { PRESETS.map( ( preset ) => (
                    <Button
                        key={ preset.value }
                        isSmall
                        variant={ currentBase === `${ preset.value }%` ? 'primary' : 'secondary' }
                        onClick={ () => handlePreset( preset.value ) }
                        style={{ flex: 1, justifyContent: 'center', fontSize: 11, minWidth: 'unset' }}
                    >
                        { preset.label }
                    </Button>
                ) ) }
            </div>

            {/* Custom % input */}
            <div style={{ display: 'flex', gap: 4 }}>
                <input
                    type="number"
                    min={ 1 }
                    max={ 100 }
                    step={ 0.1 }
                    value={ inputVal }
                    placeholder="%"
                    onChange={ ( e ) => setInputVal( e.target.value ) }
                    onBlur={ handleInputCommit }
                    onKeyDown={ ( e ) => { if ( e.key === 'Enter' ) handleInputCommit(); } }
                    style={{
                        flex: 1, height: 28, padding: '0 8px', fontSize: 12,
                        border: `1px solid ${ C.inputBorder }`, borderRadius: 2,
                        background: C.inputBg, color: C.inputColor,
                        boxSizing: 'border-box',
                    }}
                />
                <span style={{ display: 'flex', alignItems: 'center', fontSize: 12, color: C.labelMuted }}>%</span>
                <Button
                    isSmall
                    variant="secondary"
                    onClick={ handleInputCommit }
                    style={{ padding: '0 8px' }}
                >
                    { __( 'Apply', 'arcanov-wp-enhancer' ) }
                </Button>
            </div>

            <div style={{ fontSize: 10, color: C.labelMuted, marginTop: 4 }}>
                { count } { count === 1
                    ? __( 'constructor child', 'arcanov-wp-enhancer' )
                    : __( 'constructor children', 'arcanov-wp-enhancer' )
                }
                { gap && ` · gap: ${ gap }` }
            </div>
        </div>
    );
}