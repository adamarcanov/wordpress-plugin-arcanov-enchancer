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
 *  │  │  │  □ keep relative        │  │  │  ← keep relative toggle (row 3)
 *  │  │  │  Z [_____]              │  │  │  ← z-index field (row 4)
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
import DragField, { FieldPopover } from './DragField';
import icons from '../icons';

// Tło wpisane wprost: WP 7.1 (@wordpress/theme) ustawia --wp-components-color-background
// na biało, więc z tą zmienną szarości panelu znikały
const C = {
    bg:           '#f0f0f0',
    bgInner:      'var(--wp-admin-gray-100, #e8e8e8)',
    accent:       'var(--wp-admin-theme-color, #0073aa)',
    labelMuted:   'var(--wp-admin-gray-700, #757575)',
    border:       'var(--wp-admin-gray-400, #c3c4c7)',
};

const POSITION_TYPES = [
    { value: 'relative', label: 'Relative', icon: icons.posRelative },
    { value: 'absolute', label: 'Absolute', icon: icons.posAbsolute },
    { value: 'fixed',    label: 'Fixed',    icon: icons.posFixed },
    { value: 'sticky',   label: 'Sticky',   icon: icons.posSticky },
];

// Przycisk jak Blok / Flex / Brak w panelu Layout - własny styl, niezależny od zmian w komponentach WP
const typeButtonStyle = ( isActive ) => ({
    display:        'inline-flex',
    alignItems:     'center',
    justifyContent: 'center',
    flex:           1,
    height:         28,
    padding:        0,
    border:         '1px solid var(--wp-admin-theme-color-darker-10, #0071a1)',
    borderRadius:   3,
    background:     isActive ? 'var(--wp-admin-theme-color-darker-10, #0071a1)' : '#fff',
    color:          isActive ? '#fff' : 'var(--wp-admin-theme-color-darker-10, #0071a1)',
    cursor:         'pointer',
});

const POSITION_UNITS = ['px', 'rem', 'em', '%', 'vh', 'vw'];

const FIELD_LABELS = {
    top: 'Top',
    right: 'Right',
    bottom: 'Bottom',
    left: 'Left',
    translateX: 'Translate X',
    translateY: 'Translate Y',
    zIndex: 'Z-Index'
};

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
    onCommit,
}) {
    const [ activePopover, setActivePopover ] = useState( null );
    const fieldRefs = useRef( {} );

    // Live preview during drag
    const handleChange = useCallback( ( field, val ) => {
        const next = { top, right, bottom, left, translateX, translateY, position, zIndex, keepRelativeInEditor };
        next[ field ] = val;
        onChange?.( next );
    }, [ top, right, bottom, left, translateX, translateY, position, zIndex, keepRelativeInEditor, onChange ] );

    // Commit to attributes on drag end / popover close
    const handleCommit = useCallback( ( field, val ) => {
        const next = { top, right, bottom, left, translateX, translateY, position, zIndex, keepRelativeInEditor };
        next[ field ] = val;
        onCommit?.( next );
    }, [ top, right, bottom, left, translateX, translateY, position, zIndex, keepRelativeInEditor, onCommit ] );

    const activeKey = activePopover?.key || activePopover;
    const anchor = activeKey ? ( fieldRefs.current[ activeKey ] || null ) : null;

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
                        label="Top"
                        value={ top }
                        fieldKey="top"
                        onChange={ ( v ) => handleChange( 'top', v ) }
                        onCommit={ ( v ) => handleCommit( 'top', v ) }
                        activePopover={ activePopover }
                        onOpenPopover={ setActivePopover }
                        fieldRef={ ( el ) => { if ( el ) fieldRefs.current.top = el; } }
                        options={{
                            type: 'css',
                            units: POSITION_UNITS,
                            showNone: false,
                            showReset: true,
                            showAuto: true,
                        }}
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
                        label="Left"
                        value={ left }
                        fieldKey="left"
                        onChange={ ( v ) => handleChange( 'left', v ) }
                        onCommit={ ( v ) => handleCommit( 'left', v ) }
                        activePopover={ activePopover }
                        onOpenPopover={ setActivePopover }
                        fieldRef={ ( el ) => { if ( el ) fieldRefs.current.left = el; } }
                        options={{
                            type: 'css',
                            units: POSITION_UNITS,
                            showNone: false,
                            showReset: true,
                            showAuto: true,
                        }}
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
                        label="Right"
                        value={ right }
                        fieldKey="right"
                        onChange={ ( v ) => handleChange( 'right', v ) }
                        onCommit={ ( v ) => handleCommit( 'right', v ) }
                        activePopover={ activePopover }
                        onOpenPopover={ setActivePopover }
                        fieldRef={ ( el ) => { if ( el ) fieldRefs.current.right = el; } }
                        options={{
                            type: 'css',
                            units: POSITION_UNITS,
                            showNone: false,
                            showReset: true,
                            showAuto: true,
                        }}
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
                        label="Bottom"
                        value={ bottom }
                        fieldKey="bottom"
                        onChange={ ( v ) => handleChange( 'bottom', v ) }
                        onCommit={ ( v ) => handleCommit( 'bottom', v ) }
                        activePopover={ activePopover }
                        onOpenPopover={ setActivePopover }
                        fieldRef={ ( el ) => { if ( el ) fieldRefs.current.bottom = el; } }
                        options={{
                            type: 'css',
                            units: POSITION_UNITS,
                            showNone: false,
                            showReset: true,
                            showAuto: true,
                        }}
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
                            label="translateX"
                            value={ translateX }
                            fieldKey="translateX"
                            onChange={ ( v ) => handleChange( 'translateX', v ) }
                            onCommit={ ( v ) => handleCommit( 'translateX', v ) }
                            activePopover={ activePopover }
                            onOpenPopover={ setActivePopover }
                            fieldRef={ ( el ) => { if ( el ) fieldRefs.current.translateX = el; } }
                            options={{
                                type: 'css',
                                units: POSITION_UNITS,
                                showNone: false,
                                showAuto: false,
                                showReset: true,
                            }}
                        />
                        <DragField
                            label="translateY"
                            value={ translateY }
                            fieldKey="translateY"
                            onChange={ ( v ) => handleChange( 'translateY', v ) }
                            onCommit={ ( v ) => handleCommit( 'translateY', v ) }
                            activePopover={ activePopover }
                            onOpenPopover={ setActivePopover }
                            fieldRef={ ( el ) => { if ( el ) fieldRefs.current.translateY = el; } }
                            options={{
                                type: 'css',
                                units: POSITION_UNITS,
                                showNone: false,
                                showAuto: false,
                                showReset: true,
                            }}
                        />
                    </div>

                    <div style={{ height: 1, background: C.border, opacity: 0.5 }} />

                    {/* Row 2: Position type buttons - icons, name in the tooltip */}
                    <div style={{ display: 'flex', gap: 4 }}>
                        { POSITION_TYPES.map( ( pt ) => (
                            <button key={ pt.value } type="button"
                                title={ pt.label }
                                aria-label={ pt.label }
                                aria-pressed={ position === pt.value }
                                onClick={ () => handleCommit( 'position', pt.value ) }
                                style={ typeButtonStyle( position === pt.value ) }>
                                { pt.icon }
                            </button>
                        ) ) }
                    </div>

                    {/* Row 3: Keep relative toggle */}
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 11, color: C.labelMuted }}>
                        <input
                            type="checkbox"
                            checked={ keepRelativeInEditor }
                            onChange={ ( e ) => handleCommit( 'keepRelativeInEditor', e.target.checked ) }
                        />
                        { __( 'Keep relative in editor', 'arcanov-wp-enhancer' ) }
                    </label>

                    {/* Row 4: Z-index */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span style={{ fontSize: 10, color: C.labelMuted, minWidth: 16 }}>Z</span>
                        <DragField
                            label="Z index"
                            value={ zIndex === false ? '' : String( zIndex ) }
                            fieldKey="zIndex"
                            onChange={ ( v ) => {
                                const parsed = parseInt( v, 10 );
                                handleChange( 'zIndex', isNaN( parsed ) ? false : parsed );
                            } }
                            onCommit={ ( v ) => {
                                const parsed = parseInt( v, 10 );
                                handleCommit( 'zIndex', isNaN( parsed ) ? false : parsed );
                            } }
                            activePopover={ activePopover }
                            onOpenPopover={ setActivePopover }
                            fieldRef={ ( el ) => { if ( el ) fieldRefs.current.zIndex = el; } }
                            options={{
                                type: 'integer',
                                showNone: false,
                                showAuto: false,
                            showReset: true,
                                flex: true,
                            }}
                        />
                    </div>

                </div>

            </div>

            {/* Popover */}
            { activePopover && anchor && (
                <FieldPopover
                    fieldKey={ activeKey }
                    value={ activeKey === 'zIndex'
                        ? ( zIndex === false ? '' : String( zIndex ) )
                        : { top, right, bottom, left, translateX, translateY }[ activeKey ] || '' }
                    onCommit={ ( val ) => {
                        if ( activeKey === 'zIndex' ) {
                            const parsed = parseInt( val, 10 );
                            handleCommit( 'zIndex', isNaN( parsed ) ? false : parsed );
                        } else {
                            handleCommit( activeKey, val );
                        }
                    } }
                    onClose={ () => setActivePopover( null ) }
                    anchor={ anchor }
                    options={ activePopover?.options || {} }
                />
            ) }

        </div>
    );
}