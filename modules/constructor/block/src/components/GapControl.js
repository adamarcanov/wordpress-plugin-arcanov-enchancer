/**
 * GapControl — webflow-style gap input
 */

import { __ } from '@wordpress/i18n';
import { useState, useRef, useCallback } from '@wordpress/element';
import { CheckboxControl, Button } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { resetLateralMargins } from '../helpers';

const UNITS     = ['px', 'rem', 'em', '%'];
const DRAG_SENS = 1;

const C = {
    bg:         'var(--wp-components-color-background, #f0f0f0)',
    accent:     'var(--wp-admin-theme-color, #0073aa)',
    labelMuted: 'var(--wp-admin-gray-700, #757575)',
    inputBg:    'var(--wp-components-color-background, #ffffff)',
    inputBorder:'var(--wp-admin-gray-400, #949494)',
    inputColor: 'var(--wp-components-color-foreground, currentColor)',
};

function unitStep( unit ) { return unit === 'px' ? 1 : 0.1; }

function roundToStep( num, unit ) {
    const step     = unitStep( unit );
    const decimals = step < 1 ? String( step ).split( '.' )[1].length : 0;
    return parseFloat( ( Math.round( num / step ) * step ).toFixed( decimals ) );
}

function parseGap( str ) {
    if ( ! str || str === '' || str === '0' ) return { num: 0, unit: 'rem' };
    const m = String( str ).match( /^([\d.]+)(px|rem|em|%)$/ );
    if ( ! m ) return { num: 1, unit: 'rem' };
    return { num: parseFloat( m[1] ), unit: m[2] };
}

export function GapControl({ value, onChange, clientId, getValue, handleAttributeChange }) {
    const fixedGap = getValue( 'gapFixed' ) !== false;
    const isEmpty  = ! value || value === '' || value === '0';

    const { num, unit } = parseGap( value );
    const [ currentUnit, setCurrentUnit ] = useState( unit );
    const [ inputVal, setInputVal ]       = useState( () => isEmpty ? '' : String( num ) );
    const drag = useRef( null );

    // Detect constructor children with auto lateral margins
    const { autoMarginChildren, deviceType } = useSelect( ( select ) => {
        const { getBlock } = select( 'core/block-editor' );
        const block = getBlock( clientId );
        if ( ! block ) return { autoMarginChildren: [], deviceType: 'Desktop' };

        const dt = window.constructorDeviceType || 'Desktop';
        const spacingKey = dt === 'Desktop' ? 'spacing' : dt === 'Tablet' ? 'spacingTablet' : 'spacingMobile';

        const withAuto = ( block.innerBlocks || [] )
            .filter( b => b.name === 'arcanov/constructor' )
            .filter( b => {
                try {
                    const sp = JSON.parse( b.attributes[ spacingKey ] || b.attributes.spacing || '{}' );
                    const m = sp.margin || {};
                    return m.left === 'auto' || m.right === 'auto';
                } catch { return false; }
            } );

        return { autoMarginChildren: withAuto, deviceType: dt };
    }, [ clientId ] );

    const handleResetChildrenMargins = useCallback( () => {
        const { updateBlockAttributes } = wp.data.dispatch( 'core/block-editor' );
        autoMarginChildren.forEach( child => {
            const resets = resetLateralMargins( child.attributes, deviceType );
            if ( Object.keys( resets ).length > 0 ) {
                updateBlockAttributes( child.clientId, resets );
            }
        } );
    }, [ autoMarginChildren, deviceType ] );

    // Sync inputVal when value changes externally
    const prevValue = useRef( value );
    if ( prevValue.current !== value ) {
        prevValue.current = value;
        const { num: n } = parseGap( value );
        setInputVal( isEmpty ? '' : String( n ) );
    }

    // ── Drag ────────────────────────────────────────────────────────────────

    const handleMouseDown = useCallback( ( e ) => {
        if ( e.button !== 0 || isEmpty ) return;
        drag.current = { startY: e.clientY, startNum: num, moved: false };

        const onMove = ( me ) => {
            if ( ! drag.current ) return;
            const dy = drag.current.startY - me.clientY;
            if ( ! drag.current.moved && Math.abs( dy ) < 3 ) return;
            drag.current.moved = true;
            const step = unitStep( currentUnit );
            const next = Math.max( 0, roundToStep( drag.current.startNum + dy * DRAG_SENS * step, currentUnit ) );
            onChange( `${ next }${ currentUnit }` );
        };

        const onUp = () => {
            document.removeEventListener( 'mousemove', onMove );
            document.removeEventListener( 'mouseup', onUp );
            drag.current = null;
        };

        document.addEventListener( 'mousemove', onMove );
        document.addEventListener( 'mouseup', onUp );
        e.preventDefault();
    }, [ num, currentUnit, onChange, isEmpty ] );

    // ── Input ────────────────────────────────────────────────────────────────

    const handleInputChange = useCallback( ( e ) => {
        const raw = e.target.value;
        setInputVal( raw );

        if ( raw === '' ) {
            // Let user keep typing — don't commit empty to onChange
            return;
        }

        const v = parseFloat( raw );
        if ( ! isNaN( v ) && v >= 0 ) {
            onChange( `${ roundToStep( v, currentUnit ) }${ currentUnit }` );
        }
    }, [ currentUnit, onChange ] );

    const handleInputBlur = useCallback( () => {
        // On blur — if empty or invalid, reset to 0
        const v = parseFloat( inputVal );
        if ( inputVal === '' || isNaN( v ) || v < 0 ) {
            onChange( '' );
            setInputVal( '' );
        }
    }, [ inputVal, onChange ] );

    const handleInputKeyDown = useCallback( ( e ) => {
        if ( e.key === 'Enter' ) e.target.blur();
    }, [] );

    // ── Unit ─────────────────────────────────────────────────────────────────

    const handleUnitChange = useCallback( ( newUnit ) => {
        setCurrentUnit( newUnit );
        if ( ! isEmpty ) {
            onChange( `${ num }${ newUnit }` );
        }
    }, [ num, isEmpty, onChange ] );

    // ── Reset ─────────────────────────────────────────────────────────────────

    const handleReset = useCallback( () => {
        onChange( '' );
        setInputVal( '' );
    }, [ onChange ] );

    return (
        <div style={{ marginBottom: 16 }}>

            {/* Drag field */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: 11, color: C.labelMuted, minWidth: 36 }}>
                    { __( 'Gap', 'arcanov-wp-enhancer' ) }
                </span>
                {/* <div
                    onMouseDown={ handleMouseDown }
                    style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        minWidth: 40, padding: '3px 6px',
                        background: C.bg, borderRadius: 2,
                        border: `1px solid ${ C.accent }22`,
                        cursor: isEmpty ? 'default' : 'ns-resize',
                        userSelect: 'none', opacity: isEmpty ? 0.5 : 1,
                    }}
                >
                    <span style={{ fontSize: 11, fontWeight: 600, color: C.labelMuted }}>
                        { isEmpty ? '0' : num }
                    </span>
                    { ! isEmpty && (
                        <span style={{ fontSize: 8, color: C.labelMuted, marginLeft: 2 }}>
                            { currentUnit }
                        </span>
                    ) }
                </div> */}
            </div>

            {/* Number input */}
            <input
                type="number"
                min={ 0 }
                step={ unitStep( currentUnit ) }
                value={ inputVal }
                placeholder="0"
                disabled={ false }
                onChange={ handleInputChange }
                onBlur={ handleInputBlur }
                onKeyDown={ handleInputKeyDown }
                style={{
                    width: '100%', height: 30, padding: '0 8px',
                    fontSize: 13, marginBottom: 8,
                    border: `1px solid ${ C.inputBorder }`, borderRadius: 2,
                    background: C.inputBg, color: C.inputColor,
                    boxSizing: 'border-box',
                    opacity: isEmpty ? 0.6 : 1,
                }}
            />

            {/* Unit buttons */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                { UNITS.map( ( u ) => (
                    <Button
                        key={ u }
                        isSmall
                        variant={ u === currentUnit ? 'primary' : 'secondary' }
                        onClick={ () => handleUnitChange( u ) }
                        style={{ flex: 1, justifyContent: 'center', minWidth: 'unset' }}
                    >
                        { u }
                    </Button>
                ) ) }
            </div>

            {/* Reset — only when value is set */}
            { ! isEmpty && (
                <Button
                    isSmall
                    variant="secondary"
                    onClick={ handleReset }
                    style={{ width: '100%', justifyContent: 'center', marginBottom: 8 }}
                >
                    { __( 'Reset', 'arcanov-wp-enhancer' ) }
                </Button>
            ) }

            {/* Fixed gap */}
            <CheckboxControl
                label={ __( 'Fixed Gap', 'arcanov-wp-enhancer' ) }
                help={ __( 'Use consistent gap across all rows', 'arcanov-wp-enhancer' ) }
                checked={ fixedGap }
                onChange={ ( checked ) => handleAttributeChange( 'gapFixed', checked ) }
            />

            {/* Reset children auto margins */}
            { autoMarginChildren.length > 0 && (
                <Button
                    isSmall
                    variant="secondary"
                    onClick={ handleResetChildrenMargins }
                    style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                >
                    { __( 'Reset auto margins', 'arcanov-wp-enhancer' ) }
                    { ` (${ autoMarginChildren.length })` }
                </Button>
            ) }
        </div>
    );
}