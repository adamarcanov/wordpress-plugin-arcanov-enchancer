/**
 * SizeControl — webflow-style size control using DragField
 *
 * Props:
 *   widthBase / width / height / minWidth / minHeight / maxWidth / maxHeight — CSS strings
 *   widthAdjustment — CSS offset string e.g. '+20px', '-1rem'
 *   inherited — size of the larger screen (Tablet ← Desktop, Mobile ← Tablet ← Desktop);
 *               an empty field shows it greyed out, vals carry only this screen's fields
 *   onChange  — (vals) => void  called during drag (live preview)
 *   onCommit  — (vals) => void  called on drag end / popover close
 */

import { __ } from '@wordpress/i18n';
import { useState, useRef, useCallback } from '@wordpress/element';
import DragField, { FieldPopover } from './DragField';

const SIZE_UNITS = ['px', 'rem', 'em', '%', 'vh', 'vw'];

const C = {
    labelMuted: 'var(--wp-admin-gray-700, #757575)',
};

// ---------------------------------------------------------------------------
// SizeControl
// ---------------------------------------------------------------------------

export default function SizeControl({
    widthBase       = '',
    width           = '',
    height          = '',
    minWidth        = '',
    minHeight       = '',
    maxWidth        = '',
    maxHeight       = '',
    widthAdjustment = '',
    inherited = {},
    onChange,
    onCommit,
}) {
    const [ activePopover, setActivePopover ] = useState( null );
    const activeKey = activePopover?.key || activePopover;
    const fieldRefs = useRef( {} );

    const values = {
        width:           widthBase || width,
        height,
        minWidth,
        minHeight,
        maxWidth,
        maxHeight,
        widthAdjustment,
    };

    const inheritedValues = {
        width:           inherited.widthBase || inherited.width || '',
        height:          inherited.height || '',
        minWidth:        inherited.minWidth || '',
        minHeight:       inherited.minHeight || '',
        maxWidth:        inherited.maxWidth || '',
        maxHeight:       inherited.maxHeight || '',
        widthAdjustment: inherited.widthAdjustment || '',
    };

    const buildNext = useCallback( ( fieldKey, newVal ) => {
        if ( fieldKey === 'width' ) {
            return { widthBase: newVal, width: newVal, height, minWidth, minHeight, maxWidth, maxHeight, widthAdjustment };
        }
        return { widthBase, width, height, minWidth, minHeight, maxWidth, maxHeight, widthAdjustment, [ fieldKey ]: newVal };
    }, [ widthBase, width, height, minWidth, minHeight, maxWidth, maxHeight, widthAdjustment ] );

    const handleChange = useCallback( ( fieldKey, newVal ) => {
        onChange?.( buildNext( fieldKey, newVal ) );
    }, [ onChange, buildNext ] );

    const handleCommit = useCallback( ( fieldKey, newVal ) => {
        const next = buildNext( fieldKey, newVal );
        onChange?.( next );
        onCommit?.( next );
    }, [ onChange, onCommit, buildNext ] );

    const anchor = activeKey ? ( fieldRefs.current[ activeKey ] || null ) : null;

    const ROWS = [
        [
            {
                key: 'width', label: __( 'Width', 'arcanov-wp-enhancer' ),
                options: { showAuto: true, showNone: false, showReset: true, min: 0, units: SIZE_UNITS },
            },
            {
                key: 'height', label: __( 'Height', 'arcanov-wp-enhancer' ),
                options: { showAuto: true, showNone: false, showReset: true, min: 0, units: SIZE_UNITS },
            },
        ],
        [
            {
                key: 'minWidth', label: __( 'Min W', 'arcanov-wp-enhancer' ),
                options: { showAuto: false, showNone: false, showReset: true, min: 0, units: SIZE_UNITS },
            },
            {
                key: 'minHeight', label: __( 'Min H', 'arcanov-wp-enhancer' ),
                options: { showAuto: false, showNone: false, showReset: true, min: 0, units: SIZE_UNITS },
            },
        ],
        [
            {
                key: 'maxWidth', label: __( 'Max W', 'arcanov-wp-enhancer' ),
                options: { showAuto: false, showNone: true, showReset: true, min: 0, units: SIZE_UNITS },
            },
            {
                key: 'maxHeight', label: __( 'Max H', 'arcanov-wp-enhancer' ),
                options: { showAuto: false, showNone: true, showReset: true, min: 0, units: SIZE_UNITS },
            },
        ],
    ];

    return (
        <div style={{ marginBottom: 16 }}>

            {/* Width Adjustment row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8 }}>
                <span style={{ fontSize: 11, color: C.labelMuted, minWidth: 36 }}>
                    { __( 'Width adjustment', 'arcanov-wp-enhancer' ) }
                </span>
                <DragField
                    value={ widthAdjustment }
                    inherited={ inheritedValues.widthAdjustment }
                    fieldKey="widthAdjustment"
                    onChange={ ( v ) => handleChange( 'widthAdjustment', v ) }
                    onCommit={ ( v ) => handleCommit( 'widthAdjustment', v ) }
                    activePopover={ activePopover }
                    onOpenPopover={ setActivePopover }
                    fieldRef={ ( el ) => { if ( el ) fieldRefs.current.widthAdjustment = el; } }
                    options={{
                        type: 'css',
                        units: SIZE_UNITS,
                        showAuto: false,
                        showNone: false,
                        showReset: true,
                        min: undefined,
                        flex: true,
                        unitPosition: 'horizontal',
                        popoverTitle: __( 'Width Adjustment', 'arcanov-wp-enhancer' ),
                    }}
                />
            </div>

            {/* Size rows */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                { ROWS.map( ( pair, i ) => (
                    <div key={ i } style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                        { pair.map( ( { key, label, options } ) => (
                            <div key={ key } style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <span style={{ fontSize: 11, color: C.labelMuted, minWidth: 36 }}>{ label }</span>
                                <DragField
                                    // label={ label }
                                    value={ values[ key ] }
                                    inherited={ inheritedValues[ key ] }
                                    fieldKey={ key }
                                    onChange={ ( v ) => handleChange( key, v ) }
                                    onCommit={ ( v ) => handleCommit( key, v ) }
                                    activePopover={ activePopover }
                                    onOpenPopover={ setActivePopover }
                                    fieldRef={ ( el ) => { if ( el ) fieldRefs.current[ key ] = el; } }
                                    options={{ ...options, type: 'css', flex: true, unitPosition: 'horizontal' }}
                                />
                            </div>
                        ) ) }
                    </div>
                ) ) }
            </div>

            {/* Single FieldPopover for active field */}
            { activeKey && anchor && (
                <FieldPopover
                    fieldKey={ activeKey }
                    value={ values[ activeKey ] ?? '' }
                    onCommit={ ( val ) => handleCommit( activeKey, val ) }
                    onClose={ () => setActivePopover( null ) }
                    anchor={ anchor }
                    options={ activePopover?.options || {} }
                />
            ) }
        </div>
    );
}