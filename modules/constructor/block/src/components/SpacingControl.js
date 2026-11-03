/**
 * SpacingControl — webflow-style box model UI with border support
 *
 * Props:
 *   label           — string
 *   margin          — { top, right, bottom, left }  CSS strings e.g. '10px', 'auto'
 *   padding         — { top, right, bottom, left }  CSS strings
 *   inherited       — { margin, padding } of the larger screen (Tablet ← Desktop, Mobile ← Tablet ← Desktop);
 *                     an empty side shows it greyed out, onChange carries only this screen's sides
 *   border          — BorderData object (see DEFAULT_BORDER)
 *   onChange        — ({ margin, padding }) => void
 *   onBorderChange  — (BorderData) => void
 *
 * BorderData shape:
 *   {
 *     width:  { linked: bool, top, right, bottom, left }  e.g. '2px'
 *     style:  { linked: bool, top, right, bottom, left }  e.g. 'solid'
 *     color:  { linked: bool, top, right, bottom, left }  e.g. '#ff0000'
 *     radius: { linked: bool, topLeft, topRight, bottomRight, bottomLeft } e.g. '4px'
 *   }
 *
 * Interaction (Photoshop/Figma standard):
 *   drag                  — single side/corner only
 *   drag + Shift          — all 4 sides/corners (copies unit from dragged value)
 *   drag + Alt            — opposite sides or diagonal corners (copies unit from dragged value)
 *   click on value        — opens popover for input editing
 *
 * Popover linked toggle (border style/color only):
 *   linked affects setBorderSideVal behavior in popover input changes
 *
 * Defaults:
 *   margin:  unlinked, left/right = 'auto', top/bottom = '0px'
 *   padding: unlinked, all = '0px'
 *   border:  linked, all = '0px'/'solid'/'' (width/style/color)
 */

import { __ } from '@wordpress/i18n';
import { useState, useRef, useCallback, useEffect } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import { Popover, Button, ColorPalette } from '@wordpress/components';

const UNITS     = ['px', 'rem', 'em', '%'];
const AUTO_STR  = 'auto';
const OPPOSITE  = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
const OPPOSITE_CORNER = { topLeft: 'bottomRight', bottomRight: 'topLeft', topRight: 'bottomLeft', bottomLeft: 'topRight' };
const SIDES     = ['top', 'right', 'bottom', 'left'];
const CORNERS   = ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'];
const DRAG_SENS = 1;
const BORDER_STYLES = ['solid', 'dashed', 'dotted', 'none'];

// Tła i obramowanie pól wpisane wprost: WP 7.1 (@wordpress/theme) ustawia
// --wp-components-color-background na biało, a -accent na kolor motywu, więc
// z tymi zmiennymi strefy margin / border / padding traciły swoje szarości
const C = {
    boxBg:              '#f0f0f0',
    borderBg:           '#e8e8e8',
    innerBg:            '#f5f5f5',
    labelMuted:         'var(--wp-admin-gray-700,                 #757575)',
    labelColor:         'var(--wp-components-color-foreground,    currentColor)',
    valueActive:        'var(--wp-components-color-foreground,    currentColor)',
    valueZero:          'var(--wp-admin-gray-700,                 #757575)',
    valueAuto:          'var(--wp-admin-theme-color,              #0073aa)',
    inputBg:            '#ffffff',
    inputBorder:        '#949494',
    inputColor:         'var(--wp-components-color-foreground,    currentColor)',
    accentMargin:       'var(--wp-admin-theme-color,              #0073aa)',
    accentMarginBorder: 'var(--wp-admin-theme-color,              #0073aa)',
    accentPadding:      'var(--wp-admin-green,                    #00a32a)',
    innerBorder:        'var(--wp-admin-theme-color,              #0073aa)',
    borderEdge:         'var(--wp-admin-theme-color,              #0073aa)',
};

export const DEFAULT_BORDER = {
    width:  { linked: true, top: '0px',   right: '0px',   bottom: '0px',   left: '0px'   },
    style:  { linked: true, top: 'solid', right: 'solid', bottom: 'solid', left: 'solid' },
    color:  { linked: true, top: '',      right: '',      bottom: '',      left: ''      },
    radius: { linked: true, topLeft: '0px', topRight: '0px', bottomRight: '0px', bottomLeft: '0px' },
};

// ---------------------------------------------------------------------------
// Value helpers
// ---------------------------------------------------------------------------

function unitStep(unit) {
    return unit === 'px' ? 1 : 0.1;
}

function roundToStep(num, unit) {
    const step     = unitStep(unit);
    const decimals = step < 1 ? String(step).split('.')[1].length : 0;
    return parseFloat((Math.round(num / step) * step).toFixed(decimals));
}

function getRootFontSize() {
    try {
        const fs = parseFloat(getComputedStyle(document.documentElement).fontSize);
        return fs > 0 ? fs : 16;
    } catch { return 16; }
}

function approxPx(num, unit) {
    if (unit === 'rem' || unit === 'em') return Math.round(num * getRootFontSize());
    return null;
}

function parseVal(str) {
    if (!str || str === AUTO_STR) return { num: 0, unit: 'px' };
    const m = String(str).match(/^(-?[\d.]+)(px|rem|em|%)$/);
    if (!m) return { num: 0, unit: 'px' };
    return { num: parseFloat(m[1]), unit: m[2] };
}

function buildVal(num, unit) { return `${num}${unit}`; }

function boxLabel(str) {
    if (!str) return '–';  // Empty/undefined
    if (str === '0px' || str === '0rem' || str === '0em' || str === '0%') return '0';
    if (str === AUTO_STR) return 'A';
    return String(parseVal(str).num);
}

function unitLabel(str) {
    if (!str) return '';  // Empty/undefined - no unit label
    if (str === AUTO_STR) return '';
    const { num, unit } = parseVal(str);
    if (num === 0) return '';
    const px = approxPx(num, unit);
    return px !== null ? `${unit} (~${px}px)` : unit;
}

// Border helpers (exported for use in edit blocks)
export function parseBorder(str) {
    try { return str ? JSON.parse(str) : null; } catch { return null; }
}

export function getBorderSide(borderProp, side) {
    return borderProp.linked ? borderProp.top : (borderProp[side] ?? borderProp.top);
}

function setBorderSideVal(borderProp, side, val) {
    if (borderProp.linked) {
        return { ...borderProp, top: val, right: val, bottom: val, left: val };
    }
    return { ...borderProp, [side]: val };
}

function getRadiusCornerVal(radius, corner) {
    return radius[corner] ?? radius.topLeft;
}

const POS_MARGIN = {
    top:    { position: 'absolute', top:    2, left: '50%', transform: 'translateX(-50%)' },
    bottom: { position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)' },
    left:   { position: 'absolute', top: '50%', left:  0, transform: 'translateY(-50%)' },
    right:  { position: 'absolute', top: '50%', right: 0, transform: 'translateY(-50%)' },
};
const POS_BORDER = {
    top:    { position: 'absolute', top:    0, left: '50%', transform: 'translateX(-50%)' },
    bottom: { position: 'absolute', bottom: 2, left: '50%', transform: 'translateX(-50%)' },
    left:   { position: 'absolute', top: '50%', left:  0, transform: 'translateY(-50%)' },
    right:  { position: 'absolute', top: '50%', right: 0, transform: 'translateY(-50%)' },
};
const POS_PADDING = {
    top:    { position: 'absolute', top:    2, left: '50%', transform: 'translateX(-50%)' },
    bottom: { position: 'absolute', bottom: 2, left: '50%', transform: 'translateX(-50%)' },
    left:   { position: 'absolute', top: '50%', left:  0, transform: 'translateY(-50%)' },
    right:  { position: 'absolute', top: '50%', right: 0, transform: 'translateY(-50%)' },
};
const POS_RADIUS = {
    topLeft:     { position: 'absolute', top:    2, left:  2 },
    topRight:    { position: 'absolute', top:    2, right: 2 },
    bottomRight: { position: 'absolute', bottom: 2, right: 2 },
    bottomLeft:  { position: 'absolute', bottom: 2, left:  2 },
};

// ---------------------------------------------------------------------------
// SpacingField — drag + click for spacing values
// ---------------------------------------------------------------------------

function SpacingField({ value, inherited = '', side, boxType, onDragChange, onDragCommit, onClick, isActive }) {
    const drag = useRef(null);
    const shown       = value || inherited;
    const isInherited = ! value && !! inherited;

    const handleMouseDown = (e) => {
        if (e.button !== 0) return;

        const { num, unit } = parseVal(shown);
        drag.current = { startY: e.clientY, startNum: num, unit, moved: false, lastVal: undefined };

        const onMove = (me) => {
            if (!drag.current) return;
            const dy = drag.current.startY - me.clientY;
            if (!drag.current.moved && Math.abs(dy) < 3) return;
            drag.current.moved = true;
            const step = unitStep(drag.current.unit);
            const raw  = drag.current.startNum + dy * DRAG_SENS * step;
            const rounded = roundToStep(raw, drag.current.unit);
            // Allow negative values for margin, but not for padding
            const next = boxType === 'padding' ? Math.max(0, rounded) : rounded;
            drag.current.lastVal = buildVal(next, drag.current.unit);
            onDragChange(side, boxType, drag.current.lastVal, me.shiftKey, me.altKey);
        };
        const onUp = () => {
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
            if (!drag.current?.moved) {
                onClick(isActive ? null : side, boxType);
            } else {
                onDragCommit?.();
            }
            drag.current = null;
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        e.preventDefault();
    };

    const isAuto   = shown === AUTO_STR;
    const isZero   = !isAuto && (shown === '0px' || shown === '0rem' || shown === '0em' || shown === '0%' || shown === '0');
    const numDisp  = boxLabel(shown);
    const unitDisp = unitLabel(shown);

    return (
        <div onMouseDown={ handleMouseDown }
            title={ isInherited ? __( 'Inherited from the larger screen', 'arcanov-wp-enhancer' ) : undefined }
            style={{
            display: 'inline-flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            minWidth: 32, padding: '1px 3px',
            cursor: 'ns-resize',
            userSelect: 'none', borderRadius: 2,
            outline: isActive ? `1px solid ${C.accentMargin}` : 'none',
        }}>
            <span style={{ fontSize: 9, fontWeight: 600, lineHeight: 1,
                color: isInherited ? C.labelMuted : isAuto ? C.valueAuto : isZero ? C.valueZero : C.valueActive }}>
                { numDisp }
            </span>
            { unitDisp && (
                <span style={{ fontSize: 8, color: C.labelMuted, lineHeight: 1, marginTop: 1 }}>
                    { unitDisp }
                </span>
            ) }
        </div>
    );
}

// ---------------------------------------------------------------------------
// RadiusField — drag + click for border-radius corners
// ---------------------------------------------------------------------------

function RadiusField({ value, corner, onDragChange, onDragCommit, onClick, isActive }) {
    const drag = useRef(null);

    const handleMouseDown = (e) => {
        if (e.button !== 0) return;
        const { num, unit } = parseVal(value);
        drag.current = { startY: e.clientY, startNum: num, unit, moved: false, lastVal: undefined };

        const onMove = (me) => {
            if (!drag.current) return;
            const dy = drag.current.startY - me.clientY;
            if (!drag.current.moved && Math.abs(dy) < 3) return;
            drag.current.moved = true;
            const step = unitStep(drag.current.unit);
            const next = Math.max(0, roundToStep(drag.current.startNum + dy * DRAG_SENS * step, drag.current.unit));
            drag.current.lastVal = buildVal(next, drag.current.unit);
            onDragChange(corner, drag.current.lastVal, me.shiftKey, me.altKey, me.ctrlKey);
        };
        const onUp = () => {
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
            if (!drag.current?.moved) {
                onClick(isActive ? null : corner);
            } else {
                onDragCommit?.();
            }
            drag.current = null;
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        e.preventDefault();
    };

    const { num } = parseVal(value);
    const isZero = num === 0;

    return (
        <div onMouseDown={ handleMouseDown } style={{
            display:        'inline-flex',
            flexDirection:  'column',
            alignItems:     'center',
            justifyContent: 'center',
            width: 20, height: 20,
            cursor:     'ns-resize',
            userSelect: 'none',
            borderRadius: 2,
            background: isActive ? C.accentPadding : isZero ? 'transparent' : `${C.accentPadding}22`,
            outline: isActive ? `1px solid ${C.accentPadding}` : `1px solid ${C.accentPadding}55`,
        }}>
            <span style={{ fontSize: 8, fontWeight: 700, color: isActive ? '#fff' : isZero ? C.valueZero : C.accentPadding, lineHeight: 1 }}>
                { isZero ? 'r' : String(num) }
            </span>
        </div>
    );
}

// ---------------------------------------------------------------------------
// BorderField — drag + click for border side, shows width + unit + color swatch
// ---------------------------------------------------------------------------

function BorderField({ side, border, onDragChange, onDragCommit, onClick, isActive }) {
    const drag = useRef(null);
    const w    = border.width[side] ?? border.width.top;
    const col  = getBorderSide(border.color, side);
    const { num, unit } = parseVal(w);
    const isZero = num === 0;

    const handleMouseDown = (e) => {
        if (e.button !== 0) return;
        drag.current = { startY: e.clientY, startNum: num, unit, moved: false, lastVal: undefined };

        const onMove = (me) => {
            if (!drag.current) return;
            const dy = drag.current.startY - me.clientY;
            if (!drag.current.moved && Math.abs(dy) < 3) return;
            drag.current.moved = true;
            const step = unitStep(drag.current.unit);
            const next = Math.max(0, roundToStep(drag.current.startNum + dy * DRAG_SENS * step, drag.current.unit));
            drag.current.lastVal = buildVal(next, drag.current.unit);
            onDragChange(side, drag.current.lastVal, me.shiftKey, me.altKey);
        };
        const onUp = () => {
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
            if (!drag.current?.moved) {
                onClick(isActive ? null : side);
            } else {
                onDragCommit?.();
            }
            drag.current = null;
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        e.preventDefault();
    };

    const px = approxPx(num, unit);
    const unitDisp = isZero ? '' : (px !== null ? `${unit} (~${px}px)` : unit);

    return (
        <div onMouseDown={ handleMouseDown } style={{
            display:        'inline-flex',
            flexDirection:  'column',
            alignItems:     'center',
            justifyContent: 'center',
            minWidth: 32, padding: '1px 3px',
            cursor:     'ns-resize',
            userSelect: 'none', borderRadius: 2,
            outline: isActive ? `1px solid ${C.labelMuted}` : 'none',
        }}>
            <span style={{ fontSize: 9, fontWeight: 600, lineHeight: 1,
                color: isZero ? C.valueZero : C.valueActive }}>
                { isZero ? '0' : String(num) }
            </span>
            { !isZero && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 2, marginTop: 2 }}>
                    { unitDisp && (
                        <span style={{ fontSize: 8, color: C.labelMuted, lineHeight: 1 }}>
                            { unitDisp }
                        </span>
                    ) }
                    { col && (
                        <div style={{
                            width: 8, height: 8, borderRadius: 2, flexShrink: 0,
                            background: col,
                            border: `1px solid ${C.inputBorder}`,
                        }} />
                    ) }
                </div>
            ) }
        </div>
    );
}

// ---------------------------------------------------------------------------
// SpacingPopover
// ---------------------------------------------------------------------------

function SpacingPopover({ side, boxType, value, inherited = '', onCommit, onCommitAll, onClose, anchor, linked, onLinkedChange }) {
    // An empty side starts from the unit of the inherited value
    const { num, unit: initUnit } = parseVal(value || inherited);
    const [ currentUnit, setCurrentUnit ] = useState(initUnit);
    const [ inputValue, setInputValue ] = useState(!value || value === AUTO_STR ? '' : num);
    const onCommitRef  = useRef(onCommit);
    const onCommitAllRef = useRef(onCommitAll);

    // Keep refs current on every render
    onCommitRef.current = onCommit;
    onCommitAllRef.current = onCommitAll;

    // Update inputValue when value changes externally (e.g., via drag)
    useEffect(() => {
        const { num: newNum, unit: newUnit } = parseVal(value || inherited);
        setInputValue(!value || value === AUTO_STR ? '' : String(newNum));
        if (newUnit) setCurrentUnit(newUnit);
    }, [value, inherited]);

    const commitVal = (val) => {
        if (linked) {
            onCommitAllRef.current(val);
        } else {
            onCommitRef.current(val);
        }
    };

    const convertToUnit = (fromNum, fromUnit, toUnit) => {
        if (fromUnit === toUnit) return fromNum;
        const base = getRootFontSize();
        const px   = (fromUnit === 'rem' || fromUnit === 'em') ? fromNum * base : fromNum;
        const result = (toUnit === 'rem' || toUnit === 'em') ? px / base : px;
        return roundToStep(result, toUnit);
    };

    const handleUnitChange = (newUnit) => {
        const converted = convertToUnit(parseFloat(inputValue) || 0, currentUnit, newUnit);
        setCurrentUnit(newUnit);
        setInputValue(String(converted));
        commitVal(buildVal(converted, newUnit));
    };

    const title = (boxType === 'margin' ? 'Margin' : 'Padding')
        + ' – ' + side.charAt(0).toUpperCase() + side.slice(1);

    return (
        <Popover anchor={ anchor } placement="bottom-start" onClose={ onClose } focusOnMount={ false }>
            <div style={{ padding: '10px 12px', minWidth: 140 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <p style={{ margin: 0, fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: C.labelColor }}>
                        { title }
                    </p>
                    <Button isSmall
                        variant={ linked ? 'primary' : 'tertiary' }
                        icon={ linked ? 'admin-links' : 'editor-unlink' }
                        onClick={ () => onLinkedChange(!linked) }
                        label={ linked
                            ? __('Unlink sides', 'acv-bc-manager')
                            : __('Link all sides', 'acv-bc-manager') }
                        style={{ minWidth: 'unset', padding: '0 4px' }}
                    />
                </div>
                <input type="number" min={ boxType === 'padding' ? 0 : undefined } step={ unitStep(currentUnit) }
                    value={ inputValue } placeholder={ inherited || '0' } autoFocus
                    onChange={ (e) => {
                        const v = parseFloat(e.target.value);
                        setInputValue(e.target.value);
                        // Allow negative values for margin, but not for padding
                        const minVal = boxType === 'padding' ? 0 : -Infinity;
                        if (!isNaN(v) && v >= minVal) commitVal(buildVal(roundToStep(v, currentUnit), currentUnit));
                    } }
                    onKeyDown={ (e) => { if (e.key === 'Escape' || e.key === 'Enter') onClose(); } }
                    style={{ width: '100%', height: 30, padding: '0 6px', fontSize: 13,
                        border: `1px solid ${C.inputBorder}`, borderRadius: 2,
                        background: C.inputBg, color: C.inputColor,
                        marginBottom: 8, boxSizing: 'border-box' }}
                />
                <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                    { UNITS.map((u) => (
                        <Button key={ u } isSmall
                            variant={ u === currentUnit ? 'primary' : 'secondary' }
                            onClick={ () => handleUnitChange(u) }
                            style={{ flex: 1, justifyContent: 'center', minWidth: 'unset' }}>
                            { u }
                        </Button>
                    )) }
                </div>
                <Button isSmall variant="secondary"
                    onClick={ () => {
                        setInputValue('');
                        if (linked) {
                            onCommitAllRef.current('');
                        } else {
                            onCommitRef.current('');
                        }
                    } }
                    style={{ width: '100%', justifyContent: 'center', fontSize: 10 }}>
                    { __('Reset', 'acv-bc-manager') }
                </Button>
            </div>
        </Popover>
    );
}

// ---------------------------------------------------------------------------
// BorderPopover
// ---------------------------------------------------------------------------

function BorderPopover({ side, border, onCommit, onClose, anchor }) {
    const width = border.width[side] ?? border.width.top;  // Width - always use specific side (no linked)
    const style = getBorderSide(border.style, side);     // Style - respects linked
    const color = getBorderSide(border.color, side);     // Color - respects linked

    const { num: wNum, unit: wUnit } = parseVal(width);
    const [ currentUnit, setCurrentUnit ] = useState(wUnit);
    const [ inputValue, setInputValue ] = useState(!width || width === AUTO_STR || wNum === 0 ? '' : wNum);

    const { themeColors, disableCustomColors } = useSelect((select) => {
        const settings = select('core/block-editor').getSettings();
        return {
            themeColors:        settings?.colors || [],
            disableCustomColors: settings?.disableCustomColors || false,
        };
    }, []);

    // Update inputValue when width changes externally (e.g., via drag)
    useEffect(() => {
        const { num: newNum, unit: newUnit } = parseVal(width);
        setInputValue(!width || width === AUTO_STR ? '' : String(newNum));
        if (newUnit) setCurrentUnit(newUnit);
    }, [width]);

    const commit = (patch) => {
        const next = { ...border };
        // Width can be string (single side) or object (all sides for linked mode)
        if (patch.width !== undefined) {
            if (typeof patch.width === 'string') {
                next.width = { ...border.width, [side]: patch.width };
            } else {
                next.width = patch.width;
            }
        }
        if (patch.style !== undefined) next.style = setBorderSideVal(border.style, side, patch.style);
        if (patch.color !== undefined) next.color = setBorderSideVal(border.color, side, patch.color);
        if (patch.widthLinked !== undefined) next.width = { ...border.width, linked: patch.widthLinked };
        if (patch.styleLinked !== undefined) next.style = { ...border.style, linked: patch.styleLinked };
        if (patch.colorLinked !== undefined) next.color = { ...border.color, linked: patch.colorLinked };
        onCommit(next);
    };

    const handleUnitChange = (newUnit) => {
        const converted = roundToStep(wNum * (newUnit === 'px' ? getRootFontSize() : 1 / getRootFontSize()), newUnit);
        setCurrentUnit(newUnit);
        const newVal = buildVal(converted, newUnit);
        if (border.width.linked) {
            // Linked - update all sides
            commit({ width: { ...border.width, top: newVal, right: newVal, bottom: newVal, left: newVal } });
        } else {
            // Unlinked - update single side
            commit({ width: newVal });
        }
    };

    const title = 'Border – ' + side.charAt(0).toUpperCase() + side.slice(1);

    const rowStyle = { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 };
    const labelStyle = { fontSize: 10, color: C.labelMuted, minWidth: 38, textTransform: 'uppercase', letterSpacing: '0.3px' };

    return (
        <Popover anchor={ anchor } placement="bottom-start" onClose={ onClose } focusOnMount={ false }>
            <div style={{ padding: '10px 12px', minWidth: 200 }}>
                <p style={{ margin: '0 0 10px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: C.labelColor }}>
                    { title }
                </p>

                {/* Width */}
                <div style={ rowStyle }>
                    <span style={ labelStyle }>{ __('Width', 'acv-bc-manager') }</span>
                    <input type="number" min={ 0 } step={ unitStep(currentUnit) }
                        value={ inputValue } placeholder="0" autoFocus
                        onChange={ (e) => {
                            const v = parseFloat(e.target.value);
                            setInputValue(e.target.value);
                            if (!isNaN(v) && v >= 0) {
                                const newVal = buildVal(roundToStep(v, currentUnit), currentUnit);
                                if (border.width.linked) {
                                    // Linked - update all sides
                                    commit({ width: { ...border.width, top: newVal, right: newVal, bottom: newVal, left: newVal } });
                                } else {
                                    // Unlinked - update single side
                                    commit({ width: newVal });
                                }
                            }
                        } }
                        onKeyDown={ (e) => { if (e.key === 'Escape' || e.key === 'Enter') onClose(); } }
                        style={{ width: 52, height: 26, padding: '0 4px', fontSize: 12,
                            border: `1px solid ${C.inputBorder}`, borderRadius: 2,
                            background: C.inputBg, color: C.inputColor }}
                    />
                    <div style={{ display: 'flex', gap: 2 }}>
                        { ['px', 'rem', 'em'].map((u) => (
                            <Button key={ u } isSmall
                                variant={ u === currentUnit ? 'primary' : 'secondary' }
                                onClick={ () => handleUnitChange(u) }
                                style={{ padding: '0 5px', minWidth: 'unset', fontSize: 10 }}>
                                { u }
                            </Button>
                        )) }
                    </div>
                    <Button isSmall
                        variant={ border.width.linked ? 'primary' : 'tertiary' }
                        icon={ border.width.linked ? 'admin-links' : 'editor-unlink' }
                        onClick={ () => commit({ widthLinked: !border.width.linked }) }
                        label={ border.width.linked
                            ? __('Unlink sides', 'acv-bc-manager')
                            : __('Link all sides', 'acv-bc-manager') }
                        style={{ minWidth: 'unset', padding: '0 4px' }}
                    />
                    <Button isSmall variant="secondary"
                        onClick={ () => {
                            setInputValue('');
                            if (border.width.linked) {
                                // Reset all sides
                                commit({ width: { ...border.width, top: '', right: '', bottom: '', left: '' } });
                            } else {
                                // Reset single side
                                commit({ width: '' });
                            }
                        } }
                        style={{ minWidth: 'unset', padding: '0 4px', fontSize: 10 }}>
                        { __('Reset', 'acv-bc-manager') }
                    </Button>
                </div>

                {/* Style */}
                <div style={ rowStyle }>
                    <span style={ labelStyle }>{ __('Style', 'acv-bc-manager') }</span>
                    <div style={{ display: 'flex', gap: 2, flex: 1 }}>
                        { BORDER_STYLES.map((s) => (
                            <Button key={ s } isSmall
                                variant={ s === style ? 'primary' : 'secondary' }
                                onClick={ () => commit({ style: s }) }
                                style={{ flex: 1, justifyContent: 'center', minWidth: 'unset', fontSize: 10 }}>
                                { s }
                            </Button>
                        )) }
                    </div>
                    <Button isSmall
                        variant={ border.style.linked ? 'primary' : 'tertiary' }
                        onClick={ () => commit({ styleLinked: !border.style.linked }) }
                        icon={ border.style.linked ? 'admin-links' : 'editor-unlink' }
                        style={{ minWidth: 'unset', padding: '0 4px' }}
                    />
                </div>

                {/* Color */}
                <div style={{ marginBottom: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={ labelStyle }>{ __('Color', 'acv-bc-manager') }</span>
                        <Button isSmall
                            variant={ border.color.linked ? 'primary' : 'tertiary' }
                            onClick={ () => commit({ colorLinked: !border.color.linked }) }
                            icon={ border.color.linked ? 'admin-links' : 'editor-unlink' }
                            style={{ minWidth: 'unset', padding: '0 4px' }}
                        />
                    </div>
                    <ColorPalette
                        colors={ themeColors }
                        value={ color || '' }
                        onChange={ (val) => commit({ color: val || '' }) }
                        disableCustomColors={ disableCustomColors }
                        clearable
                    />
                </div>
            </div>
        </Popover>
    );
}

// ---------------------------------------------------------------------------
// RadiusPopover
// ---------------------------------------------------------------------------

function RadiusPopover({ corner, radius, onCommit, onClose, anchor }) {
    const value = getRadiusCornerVal(radius, corner);
    const { num, unit: initUnit } = parseVal(value);
    const [ currentUnit, setCurrentUnit ] = useState(initUnit);
    const [ inputValue, setInputValue ] = useState(!value || value === AUTO_STR || num === 0 ? '' : num);

    // Update inputValue when value changes externally (e.g., via drag)
    useEffect(() => {
        const { num: newNum, unit: newUnit } = parseVal(value);
        setInputValue(!value || value === AUTO_STR ? '' : String(newNum));
        if (newUnit) setCurrentUnit(newUnit);
    }, [value]);

    const commit = (val) => onCommit({ ...radius, [corner]: val });

    const handleUnitChange = (newUnit) => {
        const base = getRootFontSize();
        const current = parseFloat(inputValue) || 0;
        const px   = (currentUnit === 'rem' || currentUnit === 'em') ? current * base : current;
        const converted = roundToStep((newUnit === 'rem' || newUnit === 'em') ? px / base : px, newUnit);
        setCurrentUnit(newUnit);
        setInputValue(String(converted));
        commit(buildVal(converted, newUnit));
    };

    const cornerLabel = corner.replace(/([A-Z])/g, ' $1').trim();

    return (
        <Popover anchor={ anchor } placement="bottom-start" onClose={ onClose } focusOnMount={ false }>
            <div style={{ padding: '10px 12px', minWidth: 160 }}>
                <p style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: C.labelColor }}>
                    { __('Radius', 'acv-bc-manager') } – { cornerLabel }
                </p>
                <input type="number" min={ 0 } step={ unitStep(currentUnit) }
                    value={ inputValue } placeholder="0" autoFocus
                    onChange={ (e) => {
                        const v = parseFloat(e.target.value);
                        setInputValue(e.target.value);
                        if (!isNaN(v) && v >= 0) commit(buildVal(roundToStep(v, currentUnit), currentUnit));
                    } }
                    onKeyDown={ (e) => { if (e.key === 'Escape' || e.key === 'Enter') onClose(); } }
                    style={{ width: '100%', height: 30, padding: '0 6px', fontSize: 13,
                        border: `1px solid ${C.inputBorder}`, borderRadius: 2,
                        background: C.inputBg, color: C.inputColor,
                        marginBottom: 8, boxSizing: 'border-box' }}
                />
                <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                    { UNITS.map((u) => (
                        <Button key={ u } isSmall
                            variant={ u === currentUnit ? 'primary' : 'secondary' }
                            onClick={ () => handleUnitChange(u) }
                            style={{ flex: 1, justifyContent: 'center', minWidth: 'unset' }}>
                            { u }
                        </Button>
                    )) }
                </div>
                <Button isSmall variant="secondary"
                    onClick={ () => {
                        setInputValue('');
                        commit('');
                    } }
                    style={{ width: '100%', justifyContent: 'center', fontSize: 10 }}>
                    { __('Reset', 'acv-bc-manager') }
                </Button>
            </div>
        </Popover>
    );
}

// ---------------------------------------------------------------------------
// SpacingControl
// ---------------------------------------------------------------------------

export default function SpacingControl({
    label,
    margin         = { top: '', right: AUTO_STR, bottom: '15px', left: AUTO_STR },
    padding        = { top: '', right: '', bottom: '', left: '' },
    inherited      = {},
    border         = DEFAULT_BORDER,
    onChange,
    onBorderChange,
    onCommit,
    onBorderCommit,
}) {
    const [ activeSpacing, setActiveSpacing ] = useState(null);
    const [ activeBorder,  setActiveBorder  ] = useState(null);
    const [ activeRadius,  setActiveRadius  ] = useState(null);
    const [ marginLinked,  setMarginLinked  ] = useState(false);
    const [ paddingLinked, setPaddingLinked ] = useState(false);
    const fieldRefs  = useRef({});
    const edgeRefs   = useRef({});
    const cornerRefs = useRef({});

    const displayMargin  = margin;
    const displayPadding = padding;
    const displayBorder  = border;

    // Spacing drag — onChange for live state, onCommit for attribute commit
    const buildSpacingNext = useCallback((side, boxType, newVal, withShift, withAlt) => {
        const src = { ...( boxType === 'margin' ? displayMargin : displayPadding ) };
        if (withShift) {
            src.top = newVal; src.right = newVal; src.bottom = newVal; src.left = newVal;
        } else if (withAlt) {
            src[side] = newVal; src[OPPOSITE[side]] = newVal;
        } else {
            src[side] = newVal;
        }
        return boxType === 'margin'
            ? { margin: src, padding: displayPadding }
            : { margin: displayMargin, padding: src };
    }, [ displayMargin, displayPadding ]);

    const lastDragNext = useRef(null);

    const handleDrag = useCallback((side, boxType, newVal, withShift, withAlt) => {
        if (withShift) {
            if (boxType === 'margin') setMarginLinked(true); else setPaddingLinked(true);
        } else if (withAlt) {
            if (boxType === 'margin') setMarginLinked(false); else setPaddingLinked(false);
        } else {
            if (boxType === 'margin') setMarginLinked(false); else setPaddingLinked(false);
        }
        const next = buildSpacingNext(side, boxType, newVal, withShift, withAlt);
        lastDragNext.current = next;
        onChange?.( next );
    }, [ buildSpacingNext, onChange ]);

    const handleDragCommit = useCallback(() => {
        if ( lastDragNext.current ) {
            onCommit?.( lastDragNext.current );
            lastDragNext.current = null;
        }
    }, [ onCommit ]);



    const handleSpacingClick = useCallback((side, boxType) => setActiveSpacing({ side, boxType }), []);

    const handleSpacingCommit = useCallback((newVal) => {
        setActiveSpacing((current) => {
            if (!current) return current;
            const { side, boxType } = current;
            const next = boxType === 'margin'
                ? { margin: { ...margin, [side]: newVal }, padding }
                : { margin, padding: { ...padding, [side]: newVal } };
            onChange(next);
            onCommit?.(next);
            return current;
        });
    }, [margin, padding, onChange, onCommit]);

    const handleSpacingCommitAll = useCallback((newVal) => {
        setActiveSpacing((current) => {
            if (!current) return current;
            const { boxType } = current;
            const all = { top: newVal, right: newVal, bottom: newVal, left: newVal };
            const next = boxType === 'margin'
                ? { margin: all, padding }
                : { margin, padding: all };
            onChange(next);
            onCommit?.(next);
            return current;
        });
    }, [margin, padding, onChange, onCommit]);

    // Border
    const handleBorderCommit = (newBorder) => {
        onBorderChange?.(newBorder);
        onBorderCommit?.(newBorder);
    };

    const lastBorderDragNext = useRef(null);

    const handleBorderWidthCommit = useCallback((side, newVal, withShift, withAlt) => {
        onBorderCommit?.( lastBorderDragNext.current || displayBorder );
        lastBorderDragNext.current = null;
    }, [displayBorder, onBorderCommit]);

    const handleRadiusCommit = useCallback((corner, newVal, withShift, withAlt) => {
        onBorderCommit?.( lastBorderDragNext.current || displayBorder );
        lastBorderDragNext.current = null;
    }, [displayBorder, onBorderCommit]);

    const handleBorderWidthDrag = useCallback((side, newVal, withShift, withAlt) => {
        let newWidth;
        if (withShift) {
            newWidth = { ...displayBorder.width, linked: true, top: newVal, right: newVal, bottom: newVal, left: newVal };
        } else if (withAlt) {
            newWidth = { ...displayBorder.width, linked: false, [side]: newVal, [OPPOSITE[side]]: newVal };
        } else {
            newWidth = { ...displayBorder.width, linked: false, [side]: newVal };
        }
        const next = { ...displayBorder, width: newWidth };
        lastBorderDragNext.current = next;
        onBorderChange?.( next );
    }, [displayBorder, onBorderChange]);

    // Radius drag
    const handleRadiusDrag = useCallback((corner, newVal, withShift, withAlt, withCtrl) => {
        let newRadius;
        if (withShift) {
            newRadius = { ...displayBorder.radius, topLeft: newVal, topRight: newVal, bottomRight: newVal, bottomLeft: newVal };
        } else if (withAlt) {
            newRadius = { ...displayBorder.radius, [corner]: newVal, [OPPOSITE_CORNER[corner]]: newVal };
        } else {
            newRadius = { ...displayBorder.radius, [corner]: newVal };
        }
        const next = { ...displayBorder, radius: newRadius };
        lastBorderDragNext.current = next;
        onBorderChange?.( next );
    }, [displayBorder, onBorderChange]);

    const inheritedSide = (boxType, side) => inherited[boxType]?.[side] || '';

    // Auto L/R - also when the auto comes from the larger screen
    const isCentered = (margin.left || inheritedSide('margin', 'left')) === AUTO_STR
        && (margin.right || inheritedSide('margin', 'right')) === AUTO_STR;
    const toggleAutoLR = () => {
        const next = isCentered
            ? { ...margin, left: '0px', right: '0px' }
            : { ...margin, left: AUTO_STR, right: AUTO_STR };
        const full = { margin: next, padding };
        onChange( full );
        onCommit?.( full );
    };

    // Spacing field renderer — uses display values (local during drag, props otherwise)
    const spacingField = (side, value, boxType) => {
        const key = `${boxType}-${side}`;
        return (
            <div key={ key } ref={ (el) => { if (el) fieldRefs.current[key] = el; } }>
                <SpacingField
                    value={ value }
                    inherited={ inheritedSide(boxType, side) }
                    side={ side } boxType={ boxType }
                    onDragChange={ handleDrag }
                    onDragCommit={ handleDragCommit }
                    onClick={ handleSpacingClick }
                    isActive={ activeSpacing?.side === side && activeSpacing?.boxType === boxType }
                />
            </div>
        );
    };

    // Spacing popover data
    const sp         = activeSpacing;
    const spAnchor   = sp ? (fieldRefs.current[`${sp.boxType}-${sp.side}`] || null) : null;
    const spVal      = sp ? (sp.boxType === 'margin' ? displayMargin : displayPadding)[sp.side] : '0px';

    // Border popover anchor
    const bpAnchor = activeBorder ? (edgeRefs.current[activeBorder] || null) : null;

    // Radius popover anchor
    const rpAnchor = activeRadius ? (cornerRefs.current[activeRadius] || null) : null;

    return (
        <div style={{ marginBottom: 16 }}>
            { label && (
                <p style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: C.labelColor }}>
                    { label }
                </p>
            ) }

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 6 }}>
                <Button isSmall variant={ isCentered ? 'primary' : 'secondary' } onClick={ toggleAutoLR }>
                    { isCentered ? __('Auto L/R ✕', 'acv-bc-manager') : __('Auto L/R', 'acv-bc-manager') }
                </Button>
            </div>

            <div style={{ position: 'relative', userSelect: 'none' }}>
                {/* Margin box */}
                <div style={{ position: 'relative', background: C.boxBg, border: `1px solid ${C.accentMarginBorder}`, borderRadius: 4, padding: 32 }}>
                <span style={{ position: 'absolute', top: -8, left: 0, fontSize: 7, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: C.innerBorder, lineHeight: 1 }}>
                        MARGIN
                    </span>
                    { SIDES.map((s) => (
                        <div key={ s } style={ POS_MARGIN[s] }>
                            { spacingField(s, displayMargin[s], 'margin') }
                        </div>
                    )) }

                    {/* Border box */}
                    <div style={{ position: 'relative', background: C.borderBg, border: `1px solid ${C.accentMarginBorder}`, borderRadius: 3, padding: 28 }}>
                        <span style={{ position: 'absolute', top: -8, left: 0, fontSize: 7, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: C.innerBorder, lineHeight: 1 }}>
                            BORDER
                        </span>

                        {/* Border fields — width + color swatch per side */}
                        { onBorderChange && SIDES.map((s) => (
                            <div key={ s } style={ POS_BORDER[s] }
                                ref={ (el) => { if (el) edgeRefs.current[s] = el; } }>
                                <BorderField
                                    side={ s } border={ displayBorder }
                                    onDragChange={ handleBorderWidthDrag }
                                    onDragCommit={ handleBorderWidthCommit }
                                    onClick={ (side) => { setActiveSpacing(null); setActiveRadius(null); setActiveBorder(side); } }
                                    isActive={ activeBorder === s }
                                />
                            </div>
                        )) }

                        {/* Radius corners */}
                        { onBorderChange && CORNERS.map((c) => (
                            <div key={ c } style={ POS_RADIUS[c] }
                                ref={ (el) => { if (el) cornerRefs.current[c] = el; } }>
                                <RadiusField
                                    value={ getRadiusCornerVal(displayBorder.radius, c) }
                                    corner={ c }
                                    onDragChange={ handleRadiusDrag }
                                    onDragCommit={ handleRadiusCommit }
                                    onClick={ (corner) => { setActiveSpacing(null); setActiveBorder(null); setActiveRadius(corner); } }
                                    isActive={ activeRadius === c }
                                />
                            </div>
                        )) }

                        {/* Padding box */}
                        <div style={{ position: 'relative', background: C.innerBg, border: `1px solid ${C.innerBorder}`, borderRadius: 2, padding: 24, minHeight: 30 }}>
                            <span style={{ position: 'absolute', top: -8, left: 0, fontSize: 7, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: C.innerBorder, lineHeight: 1 }}>
                                PADDING
                            </span>
                            { SIDES.map((s) => (
                                <div key={ s } style={ POS_PADDING[s] }>
                                    { spacingField(s, displayPadding[s], 'padding', false) }
                                </div>
                            )) }
                            <div style={{ height: 8 }} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Spacing popover */}
            { sp && spAnchor && (
                <SpacingPopover
                    side={ sp.side } boxType={ sp.boxType }
                    value={ spVal }
                    inherited={ inheritedSide(sp.boxType, sp.side) }
                    onCommit={ handleSpacingCommit }
                    onCommitAll={ handleSpacingCommitAll }
                    onClose={ () => setActiveSpacing(null) }
                    anchor={ spAnchor }
                    linked={ sp.boxType === 'margin' ? marginLinked : paddingLinked }
                    onLinkedChange={ sp.boxType === 'margin' ? setMarginLinked : setPaddingLinked }
                />
            ) }

            {/* Border popover */}
            { activeBorder && bpAnchor && (
                <BorderPopover
                    side={ activeBorder } border={ displayBorder }
                    onCommit={ handleBorderCommit }
                    onClose={ () => setActiveBorder(null) }
                    anchor={ bpAnchor }
                />
            ) }

            {/* Radius popover */}
            { activeRadius && rpAnchor && (
                <RadiusPopover
                    corner={ activeRadius } radius={ displayBorder.radius }
                    onCommit={ (newRadius) => onBorderChange?.({ ...border, radius: newRadius }) }
                    onClose={ () => setActiveRadius(null) }
                    anchor={ rpAnchor }
                />
            ) }
        </div>
    );
}