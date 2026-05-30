/**
 * GapControl — gap input using DragField + FieldPopover
 */

import { __ } from '@wordpress/i18n';
import { useState, useRef, useCallback } from '@wordpress/element';
import { CheckboxControl, Button } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import DragField, { FieldPopover } from './DragField';
import { resetLateralMargins } from '../helpers';

const GAP_UNITS = ['px', 'rem', 'em', '%'];

const C = {
    labelMuted: 'var(--wp-admin-gray-700, #757575)',
};

export function GapControl({ value, onChange, clientId, getValue, handleAttributeChange }) {
    const fixedGap   = getValue( 'gapFixed' ) !== false;
    const gapAllRows = getValue( 'gapAllRows' ) === true;
    const [ activePopover, setActivePopover ] = useState( null );
    const activeKey = activePopover?.key || activePopover;
    const fieldRef  = useRef( null );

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

    return (
        <div style={{ marginBottom: 16 }}>

            {/* DragField row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: 11, color: C.labelMuted, minWidth: 36 }}>
                    { __( 'Gap', 'arcanov-wp-enhancer' ) }
                </span>
                <DragField
                    label="Gap"
                    value={ value || '' }
                    fieldKey="gap"
                    onChange={ onChange }
                    onCommit={ onChange }
                    activePopover={ activePopover }
                    onOpenPopover={ setActivePopover }
                    fieldRef={ ( el ) => { if ( el ) fieldRef.current = el; } }
                    options={{
                        type: 'css',
                        units: GAP_UNITS,
                        showNone: false,
                        showAuto: false,
                        showReset: true,
                        min: 0,
                        flex: true,
                        popoverTitle: __( 'Gap', 'arcanov-wp-enhancer' ),
                    }}
                />
            </div>

            {/* Fixed gap */}
            <CheckboxControl
                label={ __( 'Fixed Gap', 'arcanov-wp-enhancer' ) }
                help={ __( 'Use consistent gap across all rows', 'arcanov-wp-enhancer' ) }
                checked={ fixedGap }
                onChange={ ( checked ) => handleAttributeChange( 'gapFixed', checked ) }
            />

            {/* All rows */}
            <CheckboxControl
                label={ __( 'Apply gap offset to all rows', 'arcanov-wp-enhancer' ) }
                help={ __( 'Auto-calculate gap offset for lone elements based on reference row', 'arcanov-wp-enhancer' ) }
                checked={ gapAllRows }
                onChange={ ( checked ) => handleAttributeChange( 'gapAllRows', checked ) }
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

            {/* Popover */}
            { activeKey === 'gap' && fieldRef.current && (
                <FieldPopover
                    fieldKey="gap"
                    value={ value || '' }
                    onCommit={ onChange }
                    onClose={ () => setActivePopover( null ) }
                    anchor={ fieldRef.current }
                    options={ activePopover?.options || {
                        type: 'css',
                        units: GAP_UNITS,
                        showNone: false,
                        showAuto: false,
                        showReset: true,
                        min: 0,
                        popoverTitle: __( 'Gap', 'arcanov-wp-enhancer' ),
                    } }
                />
            ) }
        </div>
    );
}