/**
 * GapControl — webflow-style gap input
 * Same UX as SpacingControl popover: drag, number input, unit buttons, Reset.
 */

import { __ } from '@wordpress/i18n';
import { useState, useRef, useCallback } from '@wordpress/element';
import { CheckboxControl, Button } from '@wordpress/components';

const UNITS    = ['px', 'rem', 'em', '%'];
const DRAG_SENS = 1;

const C = {
    bg:          'var(--wp-components-color-background, #f0f0f0)',
    accent:      'var(--wp-admin-theme-color, #0073aa)',
    labelMuted:  'var(--wp-admin-gray-700, #757575)',
    inputBg:     'var(--wp-components-color-background, #ffffff)',
    inputBorder: 'var(--wp-admin-gray-400, #949494)',
    inputColor:  'var(--wp-components-color-foreground, currentColor)',
};

function unitStep( unit ) {
    return unit === 'px' ? 1 : 0.1;
}

function roundToStep( num, unit ) {
    const step     = unitStep( unit );
    const decimals = step < 1 ? String( step ).split( '.' )[1].length : 0;
    return parseFloat( ( Math.round( num / step ) * step ).toFixed( decimals ) );
}

function parseGap( str ) {
    if ( ! str || str === '0' ) return { num: 0, unit: 'rem' };
    const m = String( str ).match( /^([\d.]+)(px|rem|em|%)$/ );
    if ( ! m ) return { num: 1, unit: 'rem' };
    return { num: parseFloat( m[1] ), unit: m[2] };
}

export function GapControl({ value, onChange, getValue, handleAttributeChange }) {
    const fixedGap = getValue( 'gapFixed' ) !== false;

    const { num, unit } = parseGap( value );
    const [ currentUnit, setCurrentUnit ] = useState( unit );
    const drag = useRef( null );

    // ── Drag ────────────────────────────────────────────────────────────────

    const handleMouseDown = useCallback( ( e ) => {
        if ( e.button !== 0 ) return;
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
    }, [ num, currentUnit, onChange ] );

    // ── Unit change ──────────────────────────────────────────────────────────

    const handleUnitChange = useCallback( ( newUnit ) => {
        setCurrentUnit( newUnit );
        onChange( `${ num }${ newUnit }` );
    }, [ num, onChange ] );

    // ── Input change ─────────────────────────────────────────────────────────

    const handleInputChange = useCallback( ( e ) => {
        const v = parseFloat( e.target.value );
        if ( ! isNaN( v ) && v >= 0 ) {
            onChange( `${ roundToStep( v, currentUnit ) }${ currentUnit }` );
        }
    }, [ currentUnit, onChange ] );

    // ── Reset ────────────────────────────────────────────────────────────────

    const handleReset = useCallback( () => {
        onChange( '' );
    }, [ onChange ] );

    const isEmpty = ! value || value === '';

    return (
        <div style={{ marginBottom: 16 }}>

            {/* Drag field + label */}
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
                        cursor: 'ns-resize', userSelect: 'none',
                    }}
                >
                    <span style={{ fontSize: 11, fontWeight: 600, color: isEmpty ? C.labelMuted : C.inputColor }}>
                        { isEmpty ? '—' : num }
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
                value={ isEmpty ? '' : num }
                placeholder="—"
                onChange={ handleInputChange }
                onKeyDown={ ( e ) => { if ( e.key === 'Enter' ) e.target.blur(); } }
                style={{
                    width: '100%', height: 30, padding: '0 8px',
                    fontSize: 13, marginBottom: 8,
                    border: `1px solid ${ C.inputBorder }`, borderRadius: 2,
                    background: C.inputBg, color: C.inputColor,
                    boxSizing: 'border-box',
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

            {/* Reset */}
            { ! isEmpty && (
                <Button
                    isSmall
                    variant="secondary"
                    onClick={ handleReset }
                    style={{ width: '100%', justifyContent: 'center' }}
                >
                    { __( 'Reset', 'arcanov-wp-enhancer' ) }
                </Button>
            ) }

            {/* Fixed gap checkbox */}
            <div style={{ marginTop: 12 }}>
                <CheckboxControl
                    label={ __( 'Fixed Gap', 'arcanov-wp-enhancer' ) }
                    help={ __( 'Use consistent gap across all rows', 'arcanov-wp-enhancer' ) }
                    checked={ fixedGap }
                    onChange={ ( checked ) => handleAttributeChange( 'gapFixed', checked ) }
                />
            </div>
        </div>
    );
}