/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/breakpoints.js"
/*!****************************!*\
  !*** ./src/breakpoints.js ***!
  \****************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BREAKPOINT_MAX_WIDTH: () => (/* binding */ BREAKPOINT_MAX_WIDTH)
/* harmony export */ });
/**
 * Breakpoints — shared constants.
 * Imported by both index.js and helpers.js to avoid circular dependency.
 */

function getBreakpoints() {
  if (typeof window.acvBreakpoints !== 'undefined' && window.acvBreakpoints.breakpoints) {
    return window.acvBreakpoints.breakpoints;
  }
  return {
    Tablet: 1024,
    Mobile: 700
  };
}
const BREAKPOINT_MAX_WIDTH = getBreakpoints();

/***/ },

/***/ "./src/components/SizeControl.js"
/*!***************************************!*\
  !*** ./src/components/SizeControl.js ***!
  \***************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ SizeControl)
/* harmony export */ });
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__);
/**
 * SizeControl — webflow-style size control with Width Adjustment
 *
 * Props:
 *   width / height / minWidth / minHeight / maxWidth / maxHeight — CSS strings
 *   widthAdjustment — CSS offset string e.g. '+20px', '-1rem'
 *   onChange  — ({ width, height, minWidth, minHeight, maxWidth, maxHeight, widthAdjustment }) => void
 */





const UNITS = ['px', 'rem', 'em', '%', 'vh', 'vw'];
const AUTO_STR = 'auto';
const NONE_STR = 'none';
const DRAG_SENS = 1;
const C = {
  bg: 'var(--wp-components-color-background,  #f0f0f0)',
  labelMuted: 'var(--wp-admin-gray-700,               #757575)',
  labelColor: 'var(--wp-components-color-foreground,  currentColor)',
  valueActive: 'var(--wp-components-color-foreground,  currentColor)',
  valueZero: 'var(--wp-admin-gray-700,               #757575)',
  valueAuto: 'var(--wp-admin-theme-color,            #0073aa)',
  valueNone: 'var(--wp-admin-gray-700,               #757575)',
  accent: 'var(--wp-admin-theme-color,            #0073aa)',
  inputBg: 'var(--wp-components-color-background,  #ffffff)',
  inputBorder: 'var(--wp-components-color-accent,      #949494)',
  inputColor: 'var(--wp-components-color-foreground,  currentColor)'
};

// ---------------------------------------------------------------------------
// Value helpers
// ---------------------------------------------------------------------------

function unitStep(unit) {
  return unit === 'px' ? 1 : 0.1;
}
function roundToStep(num, unit) {
  const step = unitStep(unit);
  const decimals = step < 1 ? String(step).split('.')[1].length : 0;
  return parseFloat((Math.round(num / step) * step).toFixed(decimals));
}
function getRootFontSize() {
  try {
    const fs = parseFloat(getComputedStyle(document.documentElement).fontSize);
    return fs > 0 ? fs : 16;
  } catch {
    return 16;
  }
}
function approxPx(num, unit) {
  if (unit === 'rem' || unit === 'em') return Math.round(num * getRootFontSize());
  return null;
}
function parseVal(str) {
  if (!str || str === AUTO_STR || str === NONE_STR) return {
    num: 0,
    unit: 'px'
  };
  const m = String(str).match(/^(-?[\d.]+)(px|rem|em|%|vh|vw)$/);
  if (!m) return {
    num: 0,
    unit: 'px'
  };
  return {
    num: parseFloat(m[1]),
    unit: m[2]
  };
}
function buildVal(num, unit) {
  return `${num}${unit}`;
}
function isKeyword(str) {
  return str === AUTO_STR || str === NONE_STR;
}
function displayLabel(str) {
  if (!str || str === NONE_STR) return 'None';
  if (str === AUTO_STR) return 'Auto';
  const {
    num
  } = parseVal(str);
  return num === 0 ? '0' : String(num);
}
function unitLabel(str) {
  if (isKeyword(str) || !str) return '';
  const {
    num,
    unit
  } = parseVal(str);
  if (num === 0) return '';
  const px = approxPx(num, unit);
  return px !== null ? `${unit} (~${px}px)` : unit;
}

// ---------------------------------------------------------------------------
// SizeField — draggable value cell
// ---------------------------------------------------------------------------

function SizeField({
  value,
  fieldKey,
  onChange,
  onClick,
  isActive
}) {
  const drag = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);
  const handleMouseDown = e => {
    if (e.button !== 0) return;
    if (isKeyword(value)) {
      e.stopPropagation();
      return;
    }
    const {
      num,
      unit
    } = parseVal(value);
    drag.current = {
      startY: e.clientY,
      startNum: num,
      unit,
      moved: false
    };
    const onMove = me => {
      if (!drag.current) return;
      const dy = drag.current.startY - me.clientY;
      if (!drag.current.moved && Math.abs(dy) < 3) return;
      drag.current.moved = true;
      const step = unitStep(drag.current.unit);
      const raw = drag.current.startNum + dy * DRAG_SENS * step;
      const next = Math.max(0, roundToStep(raw, drag.current.unit));
      onChange(buildVal(next, drag.current.unit));
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      if (!drag.current?.moved) onClick(isActive ? null : fieldKey);
      drag.current = null;
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    e.preventDefault();
  };
  const isAuto = value === AUTO_STR;
  const isNone = !value || value === NONE_STR;
  const isZero = !isKeyword(value) && parseVal(value).num === 0;
  const numDisp = displayLabel(value);
  const unitDisp = unitLabel(value);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
    onMouseDown: handleMouseDown,
    style: {
      display: 'inline-flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 32,
      padding: '1px 3px',
      cursor: isKeyword(value) ? 'pointer' : 'ns-resize',
      userSelect: 'none',
      borderRadius: 2,
      outline: isActive ? `1px solid ${C.accent}` : 'none'
    },
    onClick: isKeyword(value) ? e => {
      e.stopPropagation();
      e.preventDefault();
      onClick(isActive ? null : fieldKey);
    } : undefined,
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
      style: {
        fontSize: 11,
        fontWeight: 600,
        lineHeight: 1,
        color: isAuto ? C.valueAuto : isNone ? C.valueNone : isZero ? C.valueZero : C.valueActive
      },
      children: numDisp
    }), unitDisp && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
      style: {
        fontSize: 8,
        color: C.labelMuted,
        lineHeight: 1,
        marginTop: 1
      },
      children: unitDisp
    })]
  });
}

// ---------------------------------------------------------------------------
// SizePopover
// ---------------------------------------------------------------------------

function SizePopover({
  fieldKey,
  value,
  hasAuto,
  hasNone,
  onCommit,
  onClose,
  anchor
}) {
  const {
    num,
    unit: initUnit
  } = parseVal(value);
  const [currentUnit, setCurrentUnit] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(initUnit);
  const convertToUnit = (fromNum, fromUnit, toUnit) => {
    if (fromUnit === toUnit) return fromNum;
    const base = getRootFontSize();
    const px = fromUnit === 'rem' || fromUnit === 'em' ? fromNum * base : fromNum;
    const result = toUnit === 'rem' || toUnit === 'em' ? px / base : px;
    return roundToStep(result, toUnit);
  };
  const handleUnitChange = newUnit => {
    const converted = convertToUnit(num, currentUnit, newUnit);
    setCurrentUnit(newUnit);
    onCommit(buildVal(converted, newUnit));
  };
  const LABELS = {
    width: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Width', 'arcanov-wp-enhancer'),
    height: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Height', 'arcanov-wp-enhancer'),
    minWidth: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Min W', 'arcanov-wp-enhancer'),
    minHeight: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Min H', 'arcanov-wp-enhancer'),
    maxWidth: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Max W', 'arcanov-wp-enhancer'),
    maxHeight: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Max H', 'arcanov-wp-enhancer')
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.Popover, {
    anchor: anchor,
    placement: "bottom-start",
    onClose: onClose,
    focusOnMount: false,
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
      style: {
        padding: '10px 12px',
        minWidth: 148
      },
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("p", {
        style: {
          margin: '0 0 8px',
          fontSize: 11,
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          color: C.labelColor
        },
        children: LABELS[fieldKey] || fieldKey
      }), (hasAuto || hasNone) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
        style: {
          display: 'flex',
          gap: 4,
          marginBottom: 8
        },
        children: [hasAuto && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.Button, {
          isSmall: true,
          variant: value === AUTO_STR ? 'primary' : 'secondary',
          onClick: () => {
            onCommit(AUTO_STR);
            onClose();
          },
          style: {
            flex: 1,
            justifyContent: 'center'
          },
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Auto', 'arcanov-wp-enhancer')
        }), hasNone && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.Button, {
          isSmall: true,
          variant: value === NONE_STR ? 'primary' : 'secondary',
          onClick: () => {
            onCommit(NONE_STR);
            onClose();
          },
          style: {
            flex: 1,
            justifyContent: 'center'
          },
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('None', 'arcanov-wp-enhancer')
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("input", {
        type: "number",
        min: 0,
        step: unitStep(currentUnit),
        defaultValue: isKeyword(value) ? '' : num,
        placeholder: isKeyword(value) ? value : '',
        autoFocus: true,
        onChange: e => {
          const v = parseFloat(e.target.value);
          if (!isNaN(v) && v >= 0) onCommit(buildVal(roundToStep(v, currentUnit), currentUnit));
        },
        onKeyDown: e => {
          if (e.key === 'Escape' || e.key === 'Enter') onClose();
        },
        style: {
          width: '100%',
          height: 30,
          padding: '0 6px',
          fontSize: 13,
          border: `1px solid ${C.inputBorder}`,
          borderRadius: 2,
          background: C.inputBg,
          color: C.inputColor,
          marginBottom: 8,
          boxSizing: 'border-box'
        }
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("div", {
        style: {
          display: 'flex',
          gap: 4
        },
        children: UNITS.map(u => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.Button, {
          isSmall: true,
          variant: u === currentUnit ? 'primary' : 'secondary',
          onClick: () => handleUnitChange(u),
          style: {
            flex: 1,
            justifyContent: 'center',
            minWidth: 'unset'
          },
          children: u
        }, u))
      })]
    })
  });
}

// ---------------------------------------------------------------------------
// SizeRow
// ---------------------------------------------------------------------------

function SizeRow({
  label,
  fieldKey,
  value,
  hasAuto,
  hasNone,
  activePopover,
  onOpen,
  onCommit,
  fieldRefs
}) {
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 4
    },
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
      style: {
        fontSize: 11,
        color: C.labelMuted,
        minWidth: 36
      },
      children: label
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("div", {
      ref: el => {
        if (el) fieldRefs.current[fieldKey] = el;
      },
      style: {
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        background: C.bg,
        borderRadius: 2,
        border: `1px solid ${C.accent}22`,
        padding: '2px 4px',
        cursor: 'pointer'
      },
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(SizeField, {
        value: value,
        fieldKey: fieldKey,
        onChange: val => onCommit(fieldKey, val),
        onClick: onOpen,
        isActive: activePopover === fieldKey
      })
    })]
  });
}

// ---------------------------------------------------------------------------
// SizeControl
// ---------------------------------------------------------------------------

function SizeControl({
  widthBase = '',
  width = 'auto',
  height = 'auto',
  minWidth = '0px',
  minHeight = '0px',
  maxWidth = 'none',
  maxHeight = 'none',
  widthAdjustment = '',
  onChange
}) {
  const [activePopover, setActivePopover] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const fieldRefs = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)({});

  // Display widthBase in the Width field — that's what user controls
  const values = {
    width: widthBase || width,
    height,
    minWidth,
    minHeight,
    maxWidth,
    maxHeight
  };
  const handleCommit = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)((fieldKey, newVal) => {
    if (fieldKey === 'width') {
      // Width field controls widthBase
      onChange({
        widthBase: newVal,
        width: newVal,
        height,
        minWidth,
        minHeight,
        maxWidth,
        maxHeight,
        widthAdjustment
      });
    } else {
      onChange({
        widthBase,
        width,
        height,
        minWidth,
        minHeight,
        maxWidth,
        maxHeight,
        widthAdjustment,
        [fieldKey]: newVal
      });
    }
  }, [widthBase, width, height, minWidth, minHeight, maxWidth, maxHeight, widthAdjustment, onChange]);
  const anchor = activePopover ? fieldRefs.current[activePopover] || null : null;
  const curValue = activePopover ? values[activePopover] : AUTO_STR;
  const hasAuto = key => key === 'width' || key === 'height';
  const hasNone = key => key === 'maxWidth' || key === 'maxHeight';
  const ROW_PAIRS = [[{
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Width', 'arcanov-wp-enhancer'),
    key: 'width'
  }, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Height', 'arcanov-wp-enhancer'),
    key: 'height'
  }], [{
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Min W', 'arcanov-wp-enhancer'),
    key: 'minWidth'
  }, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Min H', 'arcanov-wp-enhancer'),
    key: 'minHeight'
  }], [{
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Max W', 'arcanov-wp-enhancer'),
    key: 'maxWidth'
  }, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Max H', 'arcanov-wp-enhancer'),
    key: 'maxHeight'
  }]];
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
    style: {
      marginBottom: 16
    },
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        marginBottom: 8
      },
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
        style: {
          fontSize: 11,
          color: C.labelMuted,
          minWidth: 36
        },
        children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Adj.', 'arcanov-wp-enhancer')
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("input", {
        type: "text",
        value: widthAdjustment,
        placeholder: "+0px / -20px",
        onChange: e => {
          onChange({
            ...values,
            widthAdjustment: e.target.value
          });
        },
        style: {
          flex: 1,
          height: 24,
          padding: '0 6px',
          fontSize: 11,
          border: `1px solid ${C.inputBorder}`,
          borderRadius: 2,
          background: C.inputBg,
          color: C.inputColor
        }
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("div", {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 6
      },
      children: ROW_PAIRS.map((pair, i) => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("div", {
        style: {
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 6
        },
        children: pair.map(({
          label,
          key
        }) => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(SizeRow, {
          label: label,
          fieldKey: key,
          value: values[key],
          hasAuto: hasAuto(key),
          hasNone: hasNone(key),
          activePopover: activePopover,
          onOpen: setActivePopover,
          onCommit: handleCommit,
          fieldRefs: fieldRefs
        }, key))
      }, i))
    }), activePopover && anchor && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(SizePopover, {
      fieldKey: activePopover,
      value: curValue,
      hasAuto: hasAuto(activePopover),
      hasNone: hasNone(activePopover),
      onCommit: val => handleCommit(activePopover, val),
      onClose: () => setActivePopover(null),
      anchor: anchor
    })]
  });
}

/***/ },

/***/ "./src/components/SpacingControl.js"
/*!******************************************!*\
  !*** ./src/components/SpacingControl.js ***!
  \******************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   DEFAULT_BORDER: () => (/* binding */ DEFAULT_BORDER),
/* harmony export */   "default": () => (/* binding */ SpacingControl),
/* harmony export */   getBorderSide: () => (/* binding */ getBorderSide),
/* harmony export */   parseBorder: () => (/* binding */ parseBorder)
/* harmony export */ });
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/data */ "@wordpress/data");
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_data__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__);
/**
 * SpacingControl — webflow-style box model UI with border support
 *
 * Props:
 *   label           — string
 *   margin          — { top, right, bottom, left }  CSS strings e.g. '10px', 'auto'
 *   padding         — { top, right, bottom, left }  CSS strings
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






const UNITS = ['px', 'rem', 'em', '%'];
const AUTO_STR = 'auto';
const OPPOSITE = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left'
};
const OPPOSITE_CORNER = {
  topLeft: 'bottomRight',
  bottomRight: 'topLeft',
  topRight: 'bottomLeft',
  bottomLeft: 'topRight'
};
const SIDES = ['top', 'right', 'bottom', 'left'];
const CORNERS = ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'];
const DRAG_SENS = 1;
const BORDER_STYLES = ['solid', 'dashed', 'dotted', 'none'];
const C = {
  boxBg: 'var(--wp-components-color-background,    #f0f0f0)',
  borderBg: 'var(--wp-components-color-background,    #e8e8e8)',
  innerBg: 'var(--wp-components-color-background,    #f5f5f5)',
  labelMuted: 'var(--wp-admin-gray-700,                 #757575)',
  labelColor: 'var(--wp-components-color-foreground,    currentColor)',
  valueActive: 'var(--wp-components-color-foreground,    currentColor)',
  valueZero: 'var(--wp-admin-gray-700,                 #757575)',
  valueAuto: 'var(--wp-admin-theme-color,              #0073aa)',
  inputBg: 'var(--wp-components-color-background,    #ffffff)',
  inputBorder: 'var(--wp-components-color-accent,        #949494)',
  inputColor: 'var(--wp-components-color-foreground,    currentColor)',
  accentMargin: 'var(--wp-admin-theme-color,              #0073aa)',
  accentMarginBorder: 'var(--wp-admin-theme-color,              #0073aa)',
  accentPadding: 'var(--wp-admin-green,                    #00a32a)',
  innerBorder: 'var(--wp-admin-theme-color,              #0073aa)',
  borderEdge: 'var(--wp-admin-theme-color,              #0073aa)'
};
const DEFAULT_BORDER = {
  width: {
    linked: true,
    top: '0px',
    right: '0px',
    bottom: '0px',
    left: '0px'
  },
  style: {
    linked: true,
    top: 'solid',
    right: 'solid',
    bottom: 'solid',
    left: 'solid'
  },
  color: {
    linked: true,
    top: '',
    right: '',
    bottom: '',
    left: ''
  },
  radius: {
    linked: true,
    topLeft: '0px',
    topRight: '0px',
    bottomRight: '0px',
    bottomLeft: '0px'
  }
};

// ---------------------------------------------------------------------------
// Value helpers
// ---------------------------------------------------------------------------

function unitStep(unit) {
  return unit === 'px' ? 1 : 0.1;
}
function roundToStep(num, unit) {
  const step = unitStep(unit);
  const decimals = step < 1 ? String(step).split('.')[1].length : 0;
  return parseFloat((Math.round(num / step) * step).toFixed(decimals));
}
function getRootFontSize() {
  try {
    const fs = parseFloat(getComputedStyle(document.documentElement).fontSize);
    return fs > 0 ? fs : 16;
  } catch {
    return 16;
  }
}
function approxPx(num, unit) {
  if (unit === 'rem' || unit === 'em') return Math.round(num * getRootFontSize());
  return null;
}
function parseVal(str) {
  if (!str || str === AUTO_STR) return {
    num: 0,
    unit: 'px'
  };
  const m = String(str).match(/^(-?[\d.]+)(px|rem|em|%)$/);
  if (!m) return {
    num: 0,
    unit: 'px'
  };
  return {
    num: parseFloat(m[1]),
    unit: m[2]
  };
}
function buildVal(num, unit) {
  return `${num}${unit}`;
}
function boxLabel(str) {
  if (!str) return '–'; // Empty/undefined
  if (str === '0px' || str === '0rem' || str === '0em' || str === '0%') return '0';
  if (str === AUTO_STR) return 'A';
  return String(parseVal(str).num);
}
function unitLabel(str) {
  if (!str) return ''; // Empty/undefined - no unit label
  if (str === AUTO_STR) return '';
  const {
    num,
    unit
  } = parseVal(str);
  if (num === 0) return '';
  const px = approxPx(num, unit);
  return px !== null ? `${unit} (~${px}px)` : unit;
}

// Border helpers (exported for use in edit blocks)
function parseBorder(str) {
  try {
    return str ? JSON.parse(str) : null;
  } catch {
    return null;
  }
}
function getBorderSide(borderProp, side) {
  return borderProp.linked ? borderProp.top : borderProp[side] ?? borderProp.top;
}
function setBorderSideVal(borderProp, side, val) {
  if (borderProp.linked) {
    return {
      ...borderProp,
      top: val,
      right: val,
      bottom: val,
      left: val
    };
  }
  return {
    ...borderProp,
    [side]: val
  };
}
function getRadiusCornerVal(radius, corner) {
  return radius[corner] ?? radius.topLeft;
}
const POS_MARGIN = {
  top: {
    position: 'absolute',
    top: 2,
    left: '50%',
    transform: 'translateX(-50%)'
  },
  bottom: {
    position: 'absolute',
    bottom: 4,
    left: '50%',
    transform: 'translateX(-50%)'
  },
  left: {
    position: 'absolute',
    top: '50%',
    left: 0,
    transform: 'translateY(-50%)'
  },
  right: {
    position: 'absolute',
    top: '50%',
    right: 0,
    transform: 'translateY(-50%)'
  }
};
const POS_BORDER = {
  top: {
    position: 'absolute',
    top: 0,
    left: '50%',
    transform: 'translateX(-50%)'
  },
  bottom: {
    position: 'absolute',
    bottom: 2,
    left: '50%',
    transform: 'translateX(-50%)'
  },
  left: {
    position: 'absolute',
    top: '50%',
    left: 0,
    transform: 'translateY(-50%)'
  },
  right: {
    position: 'absolute',
    top: '50%',
    right: 0,
    transform: 'translateY(-50%)'
  }
};
const POS_PADDING = {
  top: {
    position: 'absolute',
    top: 2,
    left: '50%',
    transform: 'translateX(-50%)'
  },
  bottom: {
    position: 'absolute',
    bottom: 2,
    left: '50%',
    transform: 'translateX(-50%)'
  },
  left: {
    position: 'absolute',
    top: '50%',
    left: 0,
    transform: 'translateY(-50%)'
  },
  right: {
    position: 'absolute',
    top: '50%',
    right: 0,
    transform: 'translateY(-50%)'
  }
};
const POS_RADIUS = {
  topLeft: {
    position: 'absolute',
    top: 2,
    left: 2
  },
  topRight: {
    position: 'absolute',
    top: 2,
    right: 2
  },
  bottomRight: {
    position: 'absolute',
    bottom: 2,
    right: 2
  },
  bottomLeft: {
    position: 'absolute',
    bottom: 2,
    left: 2
  }
};

// ---------------------------------------------------------------------------
// SpacingField — drag + click for spacing values
// ---------------------------------------------------------------------------

function SpacingField({
  value,
  side,
  boxType,
  onDragChange,
  onClick,
  isActive
}) {
  const drag = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);
  const handleMouseDown = e => {
    if (e.button !== 0) return;
    const {
      num,
      unit
    } = parseVal(value);
    drag.current = {
      startY: e.clientY,
      startNum: num,
      unit,
      moved: false
    };
    const onMove = me => {
      if (!drag.current) return;
      const dy = drag.current.startY - me.clientY;
      if (!drag.current.moved && Math.abs(dy) < 3) return;
      drag.current.moved = true;
      const step = unitStep(drag.current.unit);
      const raw = drag.current.startNum + dy * DRAG_SENS * step;
      const rounded = roundToStep(raw, drag.current.unit);
      // Allow negative values for margin, but not for padding
      const next = boxType === 'padding' ? Math.max(0, rounded) : rounded;
      onDragChange(side, boxType, buildVal(next, drag.current.unit), me.shiftKey, me.altKey);
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      if (!drag.current?.moved) onClick(isActive ? null : side, boxType);
      drag.current = null;
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    e.preventDefault();
  };
  const isAuto = value === AUTO_STR;
  const isZero = !isAuto && (value === '0px' || value === '0rem' || value === '0em' || value === '0%' || value === '0');
  const numDisp = boxLabel(value);
  const unitDisp = unitLabel(value);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
    onMouseDown: handleMouseDown,
    style: {
      display: 'inline-flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 32,
      padding: '1px 3px',
      cursor: 'ns-resize',
      userSelect: 'none',
      borderRadius: 2,
      outline: isActive ? `1px solid ${C.accentMargin}` : 'none'
    },
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
      style: {
        fontSize: 9,
        fontWeight: 600,
        lineHeight: 1,
        color: isAuto ? C.valueAuto : isZero ? C.valueZero : C.valueActive
      },
      children: numDisp
    }), unitDisp && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
      style: {
        fontSize: 8,
        color: C.labelMuted,
        lineHeight: 1,
        marginTop: 1
      },
      children: unitDisp
    })]
  });
}

// ---------------------------------------------------------------------------
// RadiusField — drag + click for border-radius corners
// ---------------------------------------------------------------------------

function RadiusField({
  value,
  corner,
  onDragChange,
  onClick,
  isActive
}) {
  const drag = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);
  const handleMouseDown = e => {
    if (e.button !== 0) return;
    const {
      num,
      unit
    } = parseVal(value);
    drag.current = {
      startY: e.clientY,
      startNum: num,
      unit,
      moved: false
    };
    const onMove = me => {
      if (!drag.current) return;
      const dy = drag.current.startY - me.clientY;
      if (!drag.current.moved && Math.abs(dy) < 3) return;
      drag.current.moved = true;
      const step = unitStep(drag.current.unit);
      const next = Math.max(0, roundToStep(drag.current.startNum + dy * DRAG_SENS * step, drag.current.unit));
      onDragChange(corner, buildVal(next, drag.current.unit), me.shiftKey, me.altKey, me.ctrlKey);
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      if (!drag.current?.moved) onClick(isActive ? null : corner);
      drag.current = null;
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    e.preventDefault();
  };
  const {
    num
  } = parseVal(value);
  const isZero = num === 0;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
    onMouseDown: handleMouseDown,
    style: {
      display: 'inline-flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      width: 20,
      height: 20,
      cursor: 'ns-resize',
      userSelect: 'none',
      borderRadius: 2,
      background: isActive ? C.accentPadding : isZero ? 'transparent' : `${C.accentPadding}22`,
      outline: isActive ? `1px solid ${C.accentPadding}` : `1px solid ${C.accentPadding}55`
    },
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
      style: {
        fontSize: 8,
        fontWeight: 700,
        color: isActive ? '#fff' : isZero ? C.valueZero : C.accentPadding,
        lineHeight: 1
      },
      children: isZero ? 'r' : String(num)
    })
  });
}

// ---------------------------------------------------------------------------
// BorderField — drag + click for border side, shows width + unit + color swatch
// ---------------------------------------------------------------------------

function BorderField({
  side,
  border,
  onDragChange,
  onClick,
  isActive
}) {
  const drag = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);
  const w = border.width[side] ?? border.width.top; // Width - always use specific side (no linked)
  const col = getBorderSide(border.color, side); // Color - respects linked
  const {
    num,
    unit
  } = parseVal(w);
  const isZero = num === 0;
  const handleMouseDown = e => {
    if (e.button !== 0) return;
    drag.current = {
      startY: e.clientY,
      startNum: num,
      unit,
      moved: false
    };
    const onMove = me => {
      if (!drag.current) return;
      const dy = drag.current.startY - me.clientY;
      if (!drag.current.moved && Math.abs(dy) < 3) return;
      drag.current.moved = true;
      const step = unitStep(drag.current.unit);
      const next = Math.max(0, roundToStep(drag.current.startNum + dy * DRAG_SENS * step, drag.current.unit));
      onDragChange(side, buildVal(next, drag.current.unit), me.shiftKey, me.altKey);
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      if (!drag.current?.moved) onClick(isActive ? null : side);
      drag.current = null;
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    e.preventDefault();
  };
  const px = approxPx(num, unit);
  const unitDisp = isZero ? '' : px !== null ? `${unit} (~${px}px)` : unit;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
    onMouseDown: handleMouseDown,
    style: {
      display: 'inline-flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 32,
      padding: '1px 3px',
      cursor: 'ns-resize',
      userSelect: 'none',
      borderRadius: 2,
      outline: isActive ? `1px solid ${C.labelMuted}` : 'none'
    },
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
      style: {
        fontSize: 9,
        fontWeight: 600,
        lineHeight: 1,
        color: isZero ? C.valueZero : C.valueActive
      },
      children: isZero ? '0' : String(num)
    }), !isZero && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        marginTop: 2
      },
      children: [unitDisp && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
        style: {
          fontSize: 8,
          color: C.labelMuted,
          lineHeight: 1
        },
        children: unitDisp
      }), col && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
        style: {
          width: 8,
          height: 8,
          borderRadius: 2,
          flexShrink: 0,
          background: col,
          border: `1px solid ${C.inputBorder}`
        }
      })]
    })]
  });
}

// ---------------------------------------------------------------------------
// SpacingPopover
// ---------------------------------------------------------------------------

function SpacingPopover({
  side,
  boxType,
  value,
  onCommit,
  onCommitAll,
  onClose,
  anchor,
  linked,
  onLinkedChange
}) {
  const {
    num,
    unit: initUnit
  } = parseVal(value);
  const [currentUnit, setCurrentUnit] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(initUnit);
  const [inputValue, setInputValue] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(!value || value === AUTO_STR ? '' : num);
  const onCommitRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(onCommit);
  const onCommitAllRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(onCommitAll);

  // Keep refs current on every render
  onCommitRef.current = onCommit;
  onCommitAllRef.current = onCommitAll;

  // Update inputValue when value changes externally (e.g., via drag)
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    const {
      num: newNum
    } = parseVal(value);
    setInputValue(!value || value === AUTO_STR || newNum === 0 ? '' : newNum);
  }, [value]);
  const commitVal = val => {
    if (linked) {
      onCommitAllRef.current(val);
    } else {
      onCommitRef.current(val);
    }
  };
  const convertToUnit = (fromNum, fromUnit, toUnit) => {
    if (fromUnit === toUnit) return fromNum;
    const base = getRootFontSize();
    const px = fromUnit === 'rem' || fromUnit === 'em' ? fromNum * base : fromNum;
    const result = toUnit === 'rem' || toUnit === 'em' ? px / base : px;
    return roundToStep(result, toUnit);
  };
  const handleUnitChange = newUnit => {
    const converted = convertToUnit(num, currentUnit, newUnit);
    setCurrentUnit(newUnit);
    commitVal(buildVal(converted, newUnit));
  };
  const title = (boxType === 'margin' ? 'Margin' : 'Padding') + ' – ' + side.charAt(0).toUpperCase() + side.slice(1);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Popover, {
    anchor: anchor,
    placement: "bottom-start",
    onClose: onClose,
    focusOnMount: false,
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
      style: {
        padding: '10px 12px',
        minWidth: 140
      },
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 8
        },
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
          style: {
            margin: 0,
            fontSize: 11,
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            color: C.labelColor
          },
          children: title
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
          isSmall: true,
          variant: linked ? 'primary' : 'tertiary',
          icon: linked ? 'admin-links' : 'editor-unlink',
          onClick: () => onLinkedChange(!linked),
          label: linked ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Unlink sides', 'acv-bc-manager') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Link all sides', 'acv-bc-manager'),
          style: {
            minWidth: 'unset',
            padding: '0 4px'
          }
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
        type: "number",
        min: boxType === 'padding' ? 0 : undefined,
        step: unitStep(currentUnit),
        value: inputValue,
        placeholder: "0",
        autoFocus: true,
        onChange: e => {
          const v = parseFloat(e.target.value);
          setInputValue(e.target.value);
          // Allow negative values for margin, but not for padding
          const minVal = boxType === 'padding' ? 0 : -Infinity;
          if (!isNaN(v) && v >= minVal) commitVal(buildVal(roundToStep(v, currentUnit), currentUnit));
        },
        onKeyDown: e => {
          if (e.key === 'Escape' || e.key === 'Enter') onClose();
        },
        style: {
          width: '100%',
          height: 30,
          padding: '0 6px',
          fontSize: 13,
          border: `1px solid ${C.inputBorder}`,
          borderRadius: 2,
          background: C.inputBg,
          color: C.inputColor,
          marginBottom: 8,
          boxSizing: 'border-box'
        }
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
        style: {
          display: 'flex',
          gap: 4,
          marginBottom: 8
        },
        children: UNITS.map(u => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
          isSmall: true,
          variant: u === currentUnit ? 'primary' : 'secondary',
          onClick: () => handleUnitChange(u),
          style: {
            flex: 1,
            justifyContent: 'center',
            minWidth: 'unset'
          },
          children: u
        }, u))
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
        isSmall: true,
        variant: "secondary",
        onClick: () => {
          setInputValue('');
          if (linked) {
            onCommitAllRef.current('');
          } else {
            onCommitRef.current('');
          }
        },
        style: {
          width: '100%',
          justifyContent: 'center',
          fontSize: 10
        },
        children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Reset', 'acv-bc-manager')
      })]
    })
  });
}

// ---------------------------------------------------------------------------
// BorderPopover
// ---------------------------------------------------------------------------

function BorderPopover({
  side,
  border,
  onCommit,
  onClose,
  anchor
}) {
  const width = border.width[side] ?? border.width.top; // Width - always use specific side (no linked)
  const style = getBorderSide(border.style, side); // Style - respects linked
  const color = getBorderSide(border.color, side); // Color - respects linked

  const {
    num: wNum,
    unit: wUnit
  } = parseVal(width);
  const [currentUnit, setCurrentUnit] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(wUnit);
  const [inputValue, setInputValue] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(!width || width === AUTO_STR || wNum === 0 ? '' : wNum);
  const {
    themeColors,
    disableCustomColors
  } = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_2__.useSelect)(select => {
    const settings = select('core/block-editor').getSettings();
    return {
      themeColors: settings?.colors || [],
      disableCustomColors: settings?.disableCustomColors || false
    };
  }, []);

  // Update inputValue when width changes externally (e.g., via drag)
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    const {
      num: newNum
    } = parseVal(width);
    setInputValue(!width || width === AUTO_STR || newNum === 0 ? '' : newNum);
  }, [width]);
  const commit = patch => {
    const next = {
      ...border
    };
    // Width can be string (single side) or object (all sides for linked mode)
    if (patch.width !== undefined) {
      if (typeof patch.width === 'string') {
        next.width = {
          ...border.width,
          [side]: patch.width
        };
      } else {
        next.width = patch.width;
      }
    }
    if (patch.style !== undefined) next.style = setBorderSideVal(border.style, side, patch.style);
    if (patch.color !== undefined) next.color = setBorderSideVal(border.color, side, patch.color);
    if (patch.widthLinked !== undefined) next.width = {
      ...border.width,
      linked: patch.widthLinked
    };
    if (patch.styleLinked !== undefined) next.style = {
      ...border.style,
      linked: patch.styleLinked
    };
    if (patch.colorLinked !== undefined) next.color = {
      ...border.color,
      linked: patch.colorLinked
    };
    onCommit(next);
  };
  const handleUnitChange = newUnit => {
    const converted = roundToStep(wNum * (newUnit === 'px' ? getRootFontSize() : 1 / getRootFontSize()), newUnit);
    setCurrentUnit(newUnit);
    const newVal = buildVal(converted, newUnit);
    if (border.width.linked) {
      // Linked - update all sides
      commit({
        width: {
          ...border.width,
          top: newVal,
          right: newVal,
          bottom: newVal,
          left: newVal
        }
      });
    } else {
      // Unlinked - update single side
      commit({
        width: newVal
      });
    }
  };
  const title = 'Border – ' + side.charAt(0).toUpperCase() + side.slice(1);
  const rowStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8
  };
  const labelStyle = {
    fontSize: 10,
    color: C.labelMuted,
    minWidth: 38,
    textTransform: 'uppercase',
    letterSpacing: '0.3px'
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Popover, {
    anchor: anchor,
    placement: "bottom-start",
    onClose: onClose,
    focusOnMount: false,
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
      style: {
        padding: '10px 12px',
        minWidth: 200
      },
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
        style: {
          margin: '0 0 10px',
          fontSize: 11,
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          color: C.labelColor
        },
        children: title
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: rowStyle,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
          style: labelStyle,
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Width', 'acv-bc-manager')
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "number",
          min: 0,
          step: unitStep(currentUnit),
          value: inputValue,
          placeholder: "0",
          autoFocus: true,
          onChange: e => {
            const v = parseFloat(e.target.value);
            setInputValue(e.target.value);
            if (!isNaN(v) && v >= 0) {
              const newVal = buildVal(roundToStep(v, currentUnit), currentUnit);
              if (border.width.linked) {
                // Linked - update all sides
                commit({
                  width: {
                    ...border.width,
                    top: newVal,
                    right: newVal,
                    bottom: newVal,
                    left: newVal
                  }
                });
              } else {
                // Unlinked - update single side
                commit({
                  width: newVal
                });
              }
            }
          },
          onKeyDown: e => {
            if (e.key === 'Escape' || e.key === 'Enter') onClose();
          },
          style: {
            width: 52,
            height: 26,
            padding: '0 4px',
            fontSize: 12,
            border: `1px solid ${C.inputBorder}`,
            borderRadius: 2,
            background: C.inputBg,
            color: C.inputColor
          }
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
          style: {
            display: 'flex',
            gap: 2
          },
          children: ['px', 'rem', 'em'].map(u => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
            isSmall: true,
            variant: u === currentUnit ? 'primary' : 'secondary',
            onClick: () => handleUnitChange(u),
            style: {
              padding: '0 5px',
              minWidth: 'unset',
              fontSize: 10
            },
            children: u
          }, u))
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
          isSmall: true,
          variant: border.width.linked ? 'primary' : 'tertiary',
          icon: border.width.linked ? 'admin-links' : 'editor-unlink',
          onClick: () => commit({
            widthLinked: !border.width.linked
          }),
          label: border.width.linked ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Unlink sides', 'acv-bc-manager') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Link all sides', 'acv-bc-manager'),
          style: {
            minWidth: 'unset',
            padding: '0 4px'
          }
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
          isSmall: true,
          variant: "secondary",
          onClick: () => {
            setInputValue('');
            if (border.width.linked) {
              // Reset all sides
              commit({
                width: {
                  ...border.width,
                  top: '',
                  right: '',
                  bottom: '',
                  left: ''
                }
              });
            } else {
              // Reset single side
              commit({
                width: ''
              });
            }
          },
          style: {
            minWidth: 'unset',
            padding: '0 4px',
            fontSize: 10
          },
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Reset', 'acv-bc-manager')
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: rowStyle,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
          style: labelStyle,
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Style', 'acv-bc-manager')
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
          style: {
            display: 'flex',
            gap: 2,
            flex: 1
          },
          children: BORDER_STYLES.map(s => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
            isSmall: true,
            variant: s === style ? 'primary' : 'secondary',
            onClick: () => commit({
              style: s
            }),
            style: {
              flex: 1,
              justifyContent: 'center',
              minWidth: 'unset',
              fontSize: 10
            },
            children: s
          }, s))
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
          isSmall: true,
          variant: border.style.linked ? 'primary' : 'tertiary',
          onClick: () => commit({
            styleLinked: !border.style.linked
          }),
          icon: border.style.linked ? 'admin-links' : 'editor-unlink',
          style: {
            minWidth: 'unset',
            padding: '0 4px'
          }
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: {
          marginBottom: 4
        },
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 6
          },
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
            style: labelStyle,
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Color', 'acv-bc-manager')
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
            isSmall: true,
            variant: border.color.linked ? 'primary' : 'tertiary',
            onClick: () => commit({
              colorLinked: !border.color.linked
            }),
            icon: border.color.linked ? 'admin-links' : 'editor-unlink',
            style: {
              minWidth: 'unset',
              padding: '0 4px'
            }
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.ColorPalette, {
          colors: themeColors,
          value: color || '',
          onChange: val => commit({
            color: val || ''
          }),
          disableCustomColors: disableCustomColors,
          clearable: true
        })]
      })]
    })
  });
}

// ---------------------------------------------------------------------------
// RadiusPopover
// ---------------------------------------------------------------------------

function RadiusPopover({
  corner,
  radius,
  onCommit,
  onClose,
  anchor
}) {
  const value = getRadiusCornerVal(radius, corner);
  const {
    num,
    unit: initUnit
  } = parseVal(value);
  const [currentUnit, setCurrentUnit] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(initUnit);
  const [inputValue, setInputValue] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(!value || value === AUTO_STR || num === 0 ? '' : num);

  // Update inputValue when value changes externally (e.g., via drag)
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    const {
      num: newNum
    } = parseVal(value);
    setInputValue(!value || value === AUTO_STR || newNum === 0 ? '' : newNum);
  }, [value]);
  const commit = val => onCommit({
    ...radius,
    [corner]: val
  });
  const handleUnitChange = newUnit => {
    const base = getRootFontSize();
    const px = currentUnit === 'rem' || currentUnit === 'em' ? num * base : num;
    const converted = roundToStep(newUnit === 'rem' || newUnit === 'em' ? px / base : px, newUnit);
    setCurrentUnit(newUnit);
    commit(buildVal(converted, newUnit));
  };
  const cornerLabel = corner.replace(/([A-Z])/g, ' $1').trim();
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Popover, {
    anchor: anchor,
    placement: "bottom-start",
    onClose: onClose,
    focusOnMount: false,
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
      style: {
        padding: '10px 12px',
        minWidth: 160
      },
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("p", {
        style: {
          margin: '0 0 8px',
          fontSize: 11,
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          color: C.labelColor
        },
        children: [(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Radius', 'acv-bc-manager'), " \u2013 ", cornerLabel]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
        type: "number",
        min: 0,
        step: unitStep(currentUnit),
        value: inputValue,
        placeholder: "0",
        autoFocus: true,
        onChange: e => {
          const v = parseFloat(e.target.value);
          setInputValue(e.target.value);
          if (!isNaN(v) && v >= 0) commit(buildVal(roundToStep(v, currentUnit), currentUnit));
        },
        onKeyDown: e => {
          if (e.key === 'Escape' || e.key === 'Enter') onClose();
        },
        style: {
          width: '100%',
          height: 30,
          padding: '0 6px',
          fontSize: 13,
          border: `1px solid ${C.inputBorder}`,
          borderRadius: 2,
          background: C.inputBg,
          color: C.inputColor,
          marginBottom: 8,
          boxSizing: 'border-box'
        }
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
        style: {
          display: 'flex',
          gap: 4,
          marginBottom: 8
        },
        children: UNITS.map(u => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
          isSmall: true,
          variant: u === currentUnit ? 'primary' : 'secondary',
          onClick: () => handleUnitChange(u),
          style: {
            flex: 1,
            justifyContent: 'center',
            minWidth: 'unset'
          },
          children: u
        }, u))
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
        isSmall: true,
        variant: "secondary",
        onClick: () => {
          setInputValue('');
          commit('');
        },
        style: {
          width: '100%',
          justifyContent: 'center',
          fontSize: 10
        },
        children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Reset', 'acv-bc-manager')
      })]
    })
  });
}

// ---------------------------------------------------------------------------
// SpacingControl
// ---------------------------------------------------------------------------

function SpacingControl({
  label,
  margin = {
    top: '',
    right: AUTO_STR,
    bottom: '15px',
    left: AUTO_STR
  },
  padding = {
    top: '',
    right: '',
    bottom: '',
    left: ''
  },
  border = DEFAULT_BORDER,
  onChange,
  onBorderChange
}) {
  const [activeSpacing, setActiveSpacing] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null); // { side, boxType }
  const [activeBorder, setActiveBorder] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null); // side string
  const [activeRadius, setActiveRadius] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null); // corner string
  const [marginLinked, setMarginLinked] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [paddingLinked, setPaddingLinked] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const fieldRefs = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)({});
  const edgeRefs = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)({});
  const cornerRefs = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)({});

  // Spacing drag
  const handleDrag = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)((side, boxType, newVal, withShift, withAlt) => {
    const src = {
      ...(boxType === 'margin' ? margin : padding)
    };
    if (withShift) {
      // Shift — all 4 sides with same unit + enable linked
      src.top = newVal;
      src.right = newVal;
      src.bottom = newVal;
      src.left = newVal;
      if (boxType === 'margin') setMarginLinked(true);else setPaddingLinked(true);
    } else if (withAlt) {
      // Alt — opposite sides with same unit + disable linked
      src[side] = newVal;
      src[OPPOSITE[side]] = newVal;
      if (boxType === 'margin') setMarginLinked(false);else setPaddingLinked(false);
    } else {
      // No modifier — single side only + disable linked
      src[side] = newVal;
      if (boxType === 'margin') setMarginLinked(false);else setPaddingLinked(false);
    }
    onChange(boxType === 'margin' ? {
      margin: src,
      padding
    } : {
      margin,
      padding: src
    });
  }, [margin, padding, onChange]);
  const handleSpacingClick = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)((side, boxType) => setActiveSpacing({
    side,
    boxType
  }), []);
  const handleSpacingCommit = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(newVal => {
    setActiveSpacing(current => {
      if (!current) return current;
      const {
        side,
        boxType
      } = current;
      onChange(boxType === 'margin' ? {
        margin: {
          ...margin,
          [side]: newVal
        },
        padding
      } : {
        margin,
        padding: {
          ...padding,
          [side]: newVal
        }
      });
      return current;
    });
  }, [margin, padding, onChange]);
  const handleSpacingCommitAll = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(newVal => {
    setActiveSpacing(current => {
      if (!current) return current;
      const {
        boxType
      } = current;
      const all = {
        top: newVal,
        right: newVal,
        bottom: newVal,
        left: newVal
      };
      onChange(boxType === 'margin' ? {
        margin: all,
        padding
      } : {
        margin,
        padding: all
      });
      return current;
    });
  }, [margin, padding, onChange]);

  // Border
  const handleBorderCommit = newBorder => {
    onBorderChange?.(newBorder);
  };
  const handleBorderWidthDrag = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)((side, newVal, withShift, withAlt) => {
    let newWidth;
    if (withShift) {
      // Shift — all 4 sides with same unit + enable linked
      newWidth = {
        ...border.width,
        linked: true,
        top: newVal,
        right: newVal,
        bottom: newVal,
        left: newVal
      };
    } else if (withAlt) {
      // Alt — opposite sides with same unit + disable linked
      newWidth = {
        ...border.width,
        linked: false,
        [side]: newVal,
        [OPPOSITE[side]]: newVal
      };
    } else {
      // No modifier — single side only + disable linked
      newWidth = {
        ...border.width,
        linked: false,
        [side]: newVal
      };
    }
    onBorderChange?.({
      ...border,
      width: newWidth
    });
  }, [border, onBorderChange]);

  // Radius drag
  const handleRadiusDrag = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)((corner, newVal, withShift, withAlt, withCtrl) => {
    let newRadius;
    if (withShift) {
      // Shift — all 4 corners with same unit
      newRadius = {
        ...border.radius,
        topLeft: newVal,
        topRight: newVal,
        bottomRight: newVal,
        bottomLeft: newVal
      };
    } else if (withAlt) {
      // Alt — diagonal opposite corners with same unit
      newRadius = {
        ...border.radius,
        [corner]: newVal,
        [OPPOSITE_CORNER[corner]]: newVal
      };
    } else {
      // No modifier (or Ctrl for explicit single) — single corner only (linked is for popover input only)
      newRadius = {
        ...border.radius,
        [corner]: newVal
      };
    }
    onBorderChange?.({
      ...border,
      radius: newRadius
    });
  }, [border, onBorderChange]);

  // Auto L/R
  const isCentered = margin.left === AUTO_STR && margin.right === AUTO_STR;
  const toggleAutoLR = () => {
    const next = isCentered ? {
      ...margin,
      left: '0px',
      right: '0px'
    } : {
      ...margin,
      left: AUTO_STR,
      right: AUTO_STR
    };
    onChange({
      margin: next,
      padding
    });
  };

  // Spacing field renderer
  const spacingField = (side, value, boxType) => {
    const key = `${boxType}-${side}`;
    return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
      ref: el => {
        if (el) fieldRefs.current[key] = el;
      },
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(SpacingField, {
        value: value,
        side: side,
        boxType: boxType,
        onDragChange: handleDrag,
        onClick: handleSpacingClick,
        isActive: activeSpacing?.side === side && activeSpacing?.boxType === boxType
      })
    }, key);
  };

  // Spacing popover data
  const sp = activeSpacing;
  const spAnchor = sp ? fieldRefs.current[`${sp.boxType}-${sp.side}`] || null : null;
  const spVal = sp ? (sp.boxType === 'margin' ? margin : padding)[sp.side] : '0px';

  // Border popover anchor
  const bpAnchor = activeBorder ? edgeRefs.current[activeBorder] || null : null;

  // Radius popover anchor
  const rpAnchor = activeRadius ? cornerRefs.current[activeRadius] || null : null;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
    style: {
      marginBottom: 16
    },
    children: [label && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
      style: {
        margin: '0 0 8px',
        fontSize: 11,
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        color: C.labelColor
      },
      children: label
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
      style: {
        display: 'flex',
        justifyContent: 'flex-end',
        marginBottom: 6
      },
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
        isSmall: true,
        variant: isCentered ? 'primary' : 'secondary',
        onClick: toggleAutoLR,
        children: isCentered ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Auto L/R ✕', 'acv-bc-manager') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Auto L/R', 'acv-bc-manager')
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
      style: {
        position: 'relative',
        userSelect: 'none'
      },
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: {
          position: 'relative',
          background: C.boxBg,
          border: `1px solid ${C.accentMarginBorder}`,
          borderRadius: 4,
          padding: 32
        },
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
          style: {
            position: 'absolute',
            top: -8,
            left: 0,
            fontSize: 7,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            color: C.innerBorder,
            lineHeight: 1
          },
          children: "MARGIN"
        }), SIDES.map(s => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
          style: POS_MARGIN[s],
          children: spacingField(s, margin[s], 'margin')
        }, s)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
          style: {
            position: 'relative',
            background: C.borderBg,
            border: `1px solid ${C.accentMarginBorder}`,
            borderRadius: 3,
            padding: 28
          },
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
            style: {
              position: 'absolute',
              top: -8,
              left: 0,
              fontSize: 7,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              color: C.innerBorder,
              lineHeight: 1
            },
            children: "BORDER"
          }), onBorderChange && SIDES.map(s => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
            style: POS_BORDER[s],
            ref: el => {
              if (el) edgeRefs.current[s] = el;
            },
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(BorderField, {
              side: s,
              border: border,
              onDragChange: handleBorderWidthDrag,
              onClick: side => {
                setActiveSpacing(null);
                setActiveRadius(null);
                setActiveBorder(side);
              },
              isActive: activeBorder === s
            })
          }, s)), onBorderChange && CORNERS.map(c => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
            style: POS_RADIUS[c],
            ref: el => {
              if (el) cornerRefs.current[c] = el;
            },
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(RadiusField, {
              value: getRadiusCornerVal(border.radius, c),
              corner: c,
              onDragChange: handleRadiusDrag,
              onClick: corner => {
                setActiveSpacing(null);
                setActiveBorder(null);
                setActiveRadius(corner);
              },
              isActive: activeRadius === c
            })
          }, c)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
            style: {
              position: 'relative',
              background: C.innerBg,
              border: `1px solid ${C.innerBorder}`,
              borderRadius: 2,
              padding: 24,
              minHeight: 30
            },
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
              style: {
                position: 'absolute',
                top: -8,
                left: 0,
                fontSize: 7,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                color: C.innerBorder,
                lineHeight: 1
              },
              children: "PADDING"
            }), SIDES.map(s => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
              style: POS_PADDING[s],
              children: spacingField(s, padding[s], 'padding', false)
            }, s)), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
              style: {
                height: 8
              }
            })]
          })]
        })]
      })
    }), sp && spAnchor && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(SpacingPopover, {
      side: sp.side,
      boxType: sp.boxType,
      value: spVal,
      onCommit: handleSpacingCommit,
      onCommitAll: handleSpacingCommitAll,
      onClose: () => setActiveSpacing(null),
      anchor: spAnchor,
      linked: sp.boxType === 'margin' ? marginLinked : paddingLinked,
      onLinkedChange: sp.boxType === 'margin' ? setMarginLinked : setPaddingLinked
    }), activeBorder && bpAnchor && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(BorderPopover, {
      side: activeBorder,
      border: border,
      onCommit: handleBorderCommit,
      onClose: () => setActiveBorder(null),
      anchor: bpAnchor
    }), activeRadius && rpAnchor && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(RadiusPopover, {
      corner: activeRadius,
      radius: border.radius,
      onCommit: newRadius => onBorderChange?.({
        ...border,
        radius: newRadius
      }),
      onClose: () => setActiveRadius(null),
      anchor: rpAnchor
    })]
  });
}

/***/ },

/***/ "./src/custom-gradient-builder.js"
/*!****************************************!*\
  !*** ./src/custom-gradient-builder.js ***!
  \****************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   CustomGradientBuilder: () => (/* binding */ CustomGradientBuilder),
/* harmony export */   GradientQuickPresets: () => (/* binding */ GradientQuickPresets)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _wordpress_icons__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/icons */ "../../../node_modules/@wordpress/icons/build-module/library/close.mjs");
/* harmony import */ var _wordpress_icons__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @wordpress/icons */ "../../../node_modules/@wordpress/icons/build-module/library/plus.mjs");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__);





/**
 * Custom Gradient Builder Component
 * Allows creating gradients using theme colors
 */

function CustomGradientBuilder({
  value,
  onChange,
  colors = [],
  label = (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Custom Gradient'),
  onClear
}) {
  // Parse existing gradient or create default
  const parseGradient = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(gradientString => {
    if (!gradientString) {
      return {
        type: 'linear',
        angle: 90,
        stops: [{
          color: colors[0]?.color || '#000000',
          position: 0
        }, {
          color: colors[1]?.color || '#ffffff',
          position: 100
        }]
      };
    }

    // Try to parse existing gradient
    const linearMatch = gradientString.match(/linear-gradient\((\d+)deg,\s*(.+)\)/);
    const radialMatch = gradientString.match(/radial-gradient\((.+)\)/);
    if (linearMatch) {
      const angle = parseInt(linearMatch[1]);
      const stopsString = linearMatch[2];
      const stops = parseColorStops(stopsString);
      return {
        type: 'linear',
        angle: angle,
        stops: stops
      };
    } else if (radialMatch) {
      const stopsString = radialMatch[1];
      const stops = parseColorStops(stopsString);
      return {
        type: 'radial',
        angle: 90,
        stops: stops
      };
    }

    // Default fallback
    return {
      type: 'linear',
      angle: 90,
      stops: [{
        color: colors[0]?.color || '#000000',
        position: 0
      }, {
        color: colors[1]?.color || '#ffffff',
        position: 100
      }]
    };
  }, [colors]);

  // Parse color stops from gradient string
  const parseColorStops = stopsString => {
    const stops = [];
    const matches = stopsString.match(/([^,]+(?:\([^)]*\))?[^,]*)/g);
    if (matches) {
      matches.forEach((match, index) => {
        const trimmed = match.trim();
        const percentMatch = trimmed.match(/(.+?)\s+(\d+)%/);
        if (percentMatch) {
          stops.push({
            color: percentMatch[1].trim(),
            position: parseInt(percentMatch[2])
          });
        } else {
          // If no percentage, distribute evenly
          const position = matches.length > 1 ? index / (matches.length - 1) * 100 : 0;
          stops.push({
            color: trimmed,
            position: Math.round(position)
          });
        }
      });
    }
    return stops.length > 0 ? stops : [{
      color: colors[0]?.color || '#000000',
      position: 0
    }, {
      color: colors[1]?.color || '#ffffff',
      position: 100
    }];
  };
  const gradient = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => parseGradient(value), [value, parseGradient]);

  // Generate CSS gradient string
  const generateGradientString = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(gradientData => {
    const {
      type,
      angle,
      stops
    } = gradientData;

    // Sort stops by position
    const sortedStops = [...stops].sort((a, b) => a.position - b.position);

    // Generate stop strings
    const stopStrings = sortedStops.map(stop => `${stop.color} ${stop.position}%`);
    if (type === 'radial') {
      return `radial-gradient(circle, ${stopStrings.join(', ')})`;
    } else {
      return `linear-gradient(${angle}deg, ${stopStrings.join(', ')})`;
    }
  }, []);

  // Update gradient
  const updateGradient = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(newGradientData => {
    const gradientString = generateGradientString(newGradientData);
    onChange(gradientString);
  }, [onChange, generateGradientString]);

  // Update gradient type
  const updateType = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(newType => {
    updateGradient({
      ...gradient,
      type: newType
    });
  }, [gradient, updateGradient]);

  // Update angle
  const updateAngle = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(newAngle => {
    updateGradient({
      ...gradient,
      angle: newAngle
    });
  }, [gradient, updateGradient]);

  // Update color stop
  const updateStop = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)((index, newStop) => {
    const newStops = [...gradient.stops];
    newStops[index] = {
      ...newStops[index],
      ...newStop
    };
    updateGradient({
      ...gradient,
      stops: newStops
    });
  }, [gradient, updateGradient]);

  // Add color stop
  const addStop = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
    const newStops = [...gradient.stops];
    const newPosition = newStops.length > 0 ? Math.round((newStops[newStops.length - 1].position + 100) / 2) : 50;
    newStops.push({
      color: colors[0]?.color || '#808080',
      position: Math.min(newPosition, 100)
    });
    updateGradient({
      ...gradient,
      stops: newStops
    });
  }, [gradient, updateGradient, colors]);

  // Remove color stop
  const removeStop = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(index => {
    if (gradient.stops.length <= 2) return; // Keep at least 2 stops

    const newStops = gradient.stops.filter((_, i) => i !== index);
    updateGradient({
      ...gradient,
      stops: newStops
    });
  }, [gradient, updateGradient]);

  // Preset angles for linear gradients
  const anglePresets = [{
    label: '↑',
    value: 0,
    tooltip: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('To Top')
  }, {
    label: '↗',
    value: 45,
    tooltip: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('To Top Right')
  }, {
    label: '→',
    value: 90,
    tooltip: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('To Right')
  }, {
    label: '↘',
    value: 135,
    tooltip: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('To Bottom Right')
  }, {
    label: '↓',
    value: 180,
    tooltip: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('To Bottom')
  }, {
    label: '↙',
    value: 225,
    tooltip: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('To Bottom Left')
  }, {
    label: '←',
    value: 270,
    tooltip: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('To Left')
  }, {
    label: '↖',
    value: 315,
    tooltip: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('To Top Left')
  }];

  // Current gradient preview style
  const previewStyle = {
    background: value || generateGradientString(gradient),
    height: '40px',
    borderRadius: '4px',
    border: '1px solid #ddd',
    marginBottom: '16px'
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
    className: "custom-gradient-builder",
    children: [label && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("p", {
      className: "components-base-control__label",
      children: label
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
      style: previewStyle
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.__experimentalVStack, {
      spacing: 3,
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("p", {
          className: "components-base-control__label",
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Gradient Type')
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.ButtonGroup, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
            isSecondary: gradient.type !== 'linear',
            isPrimary: gradient.type === 'linear',
            onClick: () => updateType('linear'),
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Linear')
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
            isSecondary: gradient.type !== 'radial',
            isPrimary: gradient.type === 'radial',
            onClick: () => updateType('radial'),
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Radial')
          })]
        })]
      }), gradient.type === 'linear' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("p", {
          className: "components-base-control__label",
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Direction')
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
          style: {
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '4px',
            marginBottom: '12px'
          },
          children: anglePresets.map(preset => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Tooltip, {
            text: preset.tooltip,
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
              isSecondary: gradient.angle !== preset.value,
              isPrimary: gradient.angle === preset.value,
              onClick: () => updateAngle(preset.value),
              style: {
                fontSize: '16px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              },
              children: preset.label
            })
          }, preset.value))
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.RangeControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Custom Angle'),
          value: gradient.angle,
          onChange: updateAngle,
          min: 0,
          max: 360,
          step: 1,
          withInputField: true
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.__experimentalHStack, {
          justify: "space-between",
          alignment: "center",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("p", {
            className: "components-base-control__label",
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Colors')
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
            isSecondary: true,
            isSmall: true,
            icon: _wordpress_icons__WEBPACK_IMPORTED_MODULE_4__["default"],
            onClick: addStop,
            disabled: gradient.stops.length >= 5 // Limit to 5 stops
            ,
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Add Color')
          })]
        }), gradient.stops.map((stop, index) => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
          className: "gradient-color-stop",
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.__experimentalHStack, {
            justify: "space-between",
            alignment: "top",
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
              style: {
                flex: 1
              },
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("p", {
                className: "components-base-control__label",
                children: [(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Color'), " ", index + 1]
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.ColorPalette, {
                colors: colors,
                value: stop.color,
                onChange: newColor => updateStop(index, {
                  color: newColor
                }),
                clearable: false,
                disableCustomColors: false
              })]
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
              style: {
                width: '80px',
                marginLeft: '12px'
              },
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.RangeControl, {
                label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Position'),
                value: stop.position,
                onChange: newPosition => updateStop(index, {
                  position: newPosition
                }),
                min: 0,
                max: 100,
                step: 1,
                withInputField: false
              })
            }), gradient.stops.length > 2 && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
              isDestructive: true,
              isSmall: true,
              icon: _wordpress_icons__WEBPACK_IMPORTED_MODULE_3__["default"],
              onClick: () => removeStop(index),
              style: {
                marginTop: '24px'
              }
            })]
          })
        }, index))]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.__experimentalHStack, {
        justify: "flex-start",
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
          isSecondary: true,
          isSmall: true,
          onClick: () => {
            // Reset to default gradient
            const defaultGradient = {
              type: 'linear',
              angle: 90,
              stops: [{
                color: colors[0]?.color || '#000000',
                position: 0
              }, {
                color: colors[1]?.color || '#ffffff',
                position: 100
              }]
            };
            updateGradient(defaultGradient);
          },
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reset')
        }), onClear && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
          isSecondary: true,
          isSmall: true,
          onClick: onClear,
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Clear Gradient')
        })]
      })]
    })]
  });
}

/**
 * Gradient Quick Presets Component
 */
function GradientQuickPresets({
  colors = [],
  onSelect
}) {
  const presets = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    if (colors.length < 2) return [];
    return [{
      name: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Primary to Secondary'),
      gradient: `linear-gradient(135deg, ${colors[0]?.color || '#000'} 0%, ${colors[1]?.color || '#fff'} 100%)`
    }, {
      name: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Vertical Primary'),
      gradient: `linear-gradient(180deg, ${colors[0]?.color || '#000'} 0%, ${colors[1]?.color || '#fff'} 100%)`
    }, {
      name: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Horizontal Primary'),
      gradient: `linear-gradient(90deg, ${colors[0]?.color || '#000'} 0%, ${colors[1]?.color || '#fff'} 100%)`
    }, {
      name: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Radial Primary'),
      gradient: `radial-gradient(circle, ${colors[0]?.color || '#000'} 0%, ${colors[1]?.color || '#fff'} 100%)`
    }, ...(colors.length >= 3 ? [{
      name: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Three Color Blend'),
      gradient: `linear-gradient(135deg, ${colors[0]?.color || '#000'} 0%, ${colors[1]?.color || '#666'} 50%, ${colors[2]?.color || '#fff'} 100%)`
    }] : [])];
  }, [colors]);
  if (presets.length === 0) return null;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
    className: "gradient-quick-presets",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("p", {
      className: "components-base-control__label",
      children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Quick Presets')
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))',
        gap: '8px'
      },
      children: presets.map((preset, index) => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Tooltip, {
        text: preset.name,
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("button", {
          className: "gradient-preset-button",
          style: {
            background: preset.gradient,
            height: '32px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            cursor: 'pointer',
            padding: 0
          },
          onClick: () => onSelect(preset.gradient)
        })
      }, index))
    })]
  });
}

/***/ },

/***/ "./src/gap-control.js"
/*!****************************!*\
  !*** ./src/gap-control.js ***!
  \****************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   GapControl: () => (/* binding */ GapControl)
/* harmony export */ });
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/data */ "@wordpress/data");
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_data__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _optimized_components__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./optimized-components */ "./src/optimized-components.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__);






/**
 * Gap Control Component - TYLKO UI
 */

function GapControl({
  value,
  onChange,
  clientId,
  deviceType,
  getValue,
  handleAttributeChange
}) {
  const fixedGap = getValue('gapFixed') || false;
  const parsedValue = (value || '').split(' ')[0]; // Clean "1rem 0" → "1rem"

  // Pobierz spacing sizes z theme.json
  const spacingSizes = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_2__.useSelect)(select => {
    const settings = select('core/block-editor').getSettings();
    return settings?.spacingSizes || settings?.__experimentalFeatures?.spacing?.spacingSizes || [];
  }, []);

  // Stan dla trybu custom
  const [isCustom, setIsCustom] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useState)(false);
  const [customValue, setCustomValue] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useState)('1');
  const [customUnit, setCustomUnit] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useState)('rem');

  // Dostępne jednostki
  const units = [{
    value: 'px',
    label: 'px'
  }, {
    value: 'em',
    label: 'em'
  }, {
    value: 'rem',
    label: 'rem'
  }, {
    value: '%',
    label: '%'
  }];

  // Przygotuj opcje dla SelectControl
  const gapOptions = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useMemo)(() => {
    const options = [{
      value: '',
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Domyślne')
    }, {
      value: '0',
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Brak')
    }];
    if (spacingSizes && spacingSizes.length > 0) {
      spacingSizes.forEach(size => {
        options.push({
          value: size.size,
          label: size.name || size.slug
        });
      });
    } else {
      options.push({
        value: '0.25rem',
        label: '4'
      }, {
        value: '0.5rem',
        label: '8'
      }, {
        value: '1rem',
        label: '16'
      }, {
        value: '2rem',
        label: '32'
      }, {
        value: '4rem',
        label: '64'
      }, {
        value: '8rem',
        label: '128'
      }, {
        value: '16rem',
        label: '256'
      });
    }
    options.push({
      value: 'custom',
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Własna wartość')
    });
    return options;
  }, [spacingSizes]);

  // Sprawdź czy aktualna wartość to custom
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useEffect)(() => {
    if (!parsedValue) {
      setIsCustom(false);
      return;
    }
    const isPreset = gapOptions.some(option => option.value === parsedValue);
    if (!isPreset && value !== 'custom') {
      setIsCustom(true);
      const match = parsedValue.match(/^([\d.]+)(.*)$/);
      if (match) {
        setCustomValue(match[1]);
        setCustomUnit(match[2] || 'rem');
      }
    }
  }, [value, gapOptions, parsedValue]);

  // Handle zmiana preset/custom - TYLKO onChange call
  const handleSelectChange = newValue => {
    if (newValue === 'custom') {
      setIsCustom(true);
      const customGapValue = `${customValue}${customUnit}`;
      onChange(customGapValue); // Przekaż do parent (handleAttributeChange)
    } else {
      setIsCustom(false);
      onChange(newValue); // Przekaż do parent
    }
  };

  // Handle zmiana custom value - TYLKO onChange call
  const handleCustomValueChange = newValue => {
    setCustomValue(newValue);
    const customGapValue = `${newValue}${customUnit}`;
    onChange(customGapValue); // Przekaż do parent
  };

  // Handle zmiana jednostki - TYLKO onChange call
  const handleUnitChange = newUnit => {
    setCustomUnit(newUnit);
    const customGapValue = `${customValue}${newUnit}`;
    onChange(customGapValue); // Przekaż do parent
  };
  const getMaxValue = () => {
    switch (customUnit) {
      case 'px':
        return 200;
      case 'em':
      case 'rem':
        return 10;
      case '%':
        return 100;
      default:
        return 100;
    }
  };
  const getStepValue = () => {
    switch (customUnit) {
      case 'px':
        return 1;
      case 'em':
      case 'rem':
        return 0.1;
      case '%':
        return 1;
      default:
        return 1;
    }
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
    style: {
      marginBottom: '16px'
    },
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.CheckboxControl, {
      label: "Fixed Gap",
      help: "Use consistent gap calculation across all rows",
      checked: fixedGap,
      onChange: checked => handleAttributeChange('gapFixed', checked)
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.SelectControl, {
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Odstępy między blokami'),
      value: isCustom ? 'custom' : parsedValue || '',
      options: gapOptions,
      onChange: handleSelectChange,
      help: !isCustom ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Przestrzeń między elementami flex') : null
    }), isCustom && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
      style: {
        marginTop: '12px',
        padding: '12px',
        background: '#f0f0f0',
        borderRadius: '4px',
        borderLeft: '3px solid #007cba'
      },
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
        style: {
          marginBottom: '12px'
        },
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("label", {
          style: {
            display: 'block',
            marginBottom: '8px',
            fontSize: '11px',
            fontWeight: '500',
            textTransform: 'uppercase'
          },
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Jednostka')
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.ButtonGroup, {
          children: units.map(unit => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
            isSmall: true,
            variant: customUnit === unit.value ? 'primary' : 'secondary',
            onClick: () => handleUnitChange(unit.value),
            children: unit.label
          }, unit.value))
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedRangeControl, {
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Wartość'),
        value: parseFloat(customValue) || 0,
        onChange: handleCustomValueChange,
        min: 0,
        max: getMaxValue(),
        step: getStepValue(),
        allowReset: true,
        resetFallbackValue: 1,
        withInputField: true
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
        style: {
          marginTop: '8px',
          fontSize: '12px',
          color: '#666',
          fontStyle: 'italic'
        },
        children: [(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Aktualna wartość:'), " ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("code", {
          style: {
            background: '#fff',
            padding: '2px 6px',
            borderRadius: '2px',
            fontWeight: '600'
          },
          children: [customValue, customUnit]
        })]
      })]
    })]
  });
}

/***/ },

/***/ "./src/helpers.js"
/*!************************!*\
  !*** ./src/helpers.js ***!
  \************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   applyDOMGapAdjustments: () => (/* binding */ applyDOMGapAdjustments),
/* harmony export */   computeAllAttributes: () => (/* binding */ computeAllAttributes),
/* harmony export */   computeWidthAttributes: () => (/* binding */ computeWidthAttributes),
/* harmony export */   getBlockRelationships: () => (/* binding */ getBlockRelationships),
/* harmony export */   getGapInfo: () => (/* binding */ getGapInfo),
/* harmony export */   getMarginStatus: () => (/* binding */ getMarginStatus),
/* harmony export */   getPaddingStatus: () => (/* binding */ getPaddingStatus),
/* harmony export */   getParentGapInfoFromClientId: () => (/* binding */ getParentGapInfoFromClientId),
/* harmony export */   hasValue: () => (/* binding */ hasValue),
/* harmony export */   matchProtocol: () => (/* binding */ matchProtocol),
/* harmony export */   quickControlIcons: () => (/* binding */ quickControlIcons),
/* harmony export */   triggerGapAnalysis: () => (/* binding */ triggerGapAnalysis),
/* harmony export */   useDeviceType: () => (/* binding */ useDeviceType)
/* harmony export */ });
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/data */ "@wordpress/data");
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_data__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _breakpoints__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./breakpoints */ "./src/breakpoints.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__);




let gapAnalysisTimeouts = new Map();
function matchProtocol(url) {
  if (!url) return url;

  // Sprawdź, czy obecna strona używa HTTPS
  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';

  // Jeśli strona jest na HTTPS, ale URL obrazu używa HTTP, zamień protokół
  if (isHttps && url.startsWith('http:')) {
    return url.replace(/^http:/i, 'https:');
  }
  return url;
}


/**
 * Hook for handling device type synchronization
 * Returns current device type and a function to change it
 */

function useDeviceType() {
  // Helper do session storage (tylko window global)
  const getStoredDeviceType = () => {
    return window.constructorDeviceType || 'Desktop';
  };

  // State z session storage
  const [deviceType, setDeviceType] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(getStoredDeviceType);
  const deviceWidths = {
    'Desktop': null,
    'Tablet': `${_breakpoints__WEBPACK_IMPORTED_MODULE_4__.BREAKPOINT_MAX_WIDTH.Tablet}px`,
    'Mobile': `${_breakpoints__WEBPACK_IMPORTED_MODULE_4__.BREAKPOINT_MAX_WIDTH.Mobile}px`
  };
  const applyDeviceCSS = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useCallback)(device => {
    const existingStyle = document.getElementById('device-simulator-css');
    if (existingStyle) {
      existingStyle.remove();
    }
    if (device === 'Desktop') return;
    const width = deviceWidths[device];
    if (!width) return;
    const style = document.createElement('style');
    style.id = 'device-simulator-css';
    style.textContent = `
            .editor-styles-wrapper .is-root-container {
                padding: 0 !important;
                max-width: 100% !important;
            }
            .editor-styles-wrapper .is-root-container > * {
                margin-block-start: 0;
            }
            .interface-interface-skeleton__body {
                background-color: var(--arcanov-motion-editor-dark) !important;
            }
            .interface-interface-skeleton__content {
                max-width: ${width} !important;
                margin: 0 auto !important;
                padding: 0 !important;
                border-left: 1px solid var(--arcanov-motion-editor-dark) !important;
                border-right: 1px solid var(--arcanov-motion-editor-dark) !important;
                overflow-x: clip !important;
            }
            .interface-interface-skeleton__content::before {
                content: "${device} (${width})" !important;
                position: sticky !important;
                top: 0 !important;
                background-color: var(--arcanov-motion-editor-dark) !important;
                color: white !important;
                padding: 8px 16px !important;
                font-size: 12px !important;
                text-align: center !important;
                display: block !important;
            }
        `;
    document.head.appendChild(style);
  }, [deviceWidths]);

  // Modified setDeviceType - zapisuje tylko w window (session only)
  const setDeviceTypeWithStorage = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useCallback)(type => {
    setDeviceType(type);

    // ✅ TYLKO window global - nie localStorage
    window.constructorDeviceType = type;

    // Sync inne instancje
    window.dispatchEvent(new CustomEvent('constructor-device-changed', {
      detail: {
        deviceType: type
      }
    }));
    applyDeviceCSS(type);
  }, [applyDeviceCSS]);

  // Listen na sync z innych bloków
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    const handleSync = event => {
      const newType = event.detail.deviceType;
      setDeviceType(newType);
      applyDeviceCSS(newType);
    };
    window.addEventListener('constructor-device-changed', handleSync);
    return () => window.removeEventListener('constructor-device-changed', handleSync);
  }, [applyDeviceCSS]);

  // Apply CSS on mount
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    applyDeviceCSS(deviceType);
  }, []);

  // Cleanup CSS on unmount
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    return () => {
      const existingStyle = document.getElementById('device-simulator-css');
      if (existingStyle) {
        existingStyle.remove();
      }
    };
  }, []);
  return [deviceType, setDeviceTypeWithStorage];
}

// Ikony dla Quick Controls
const quickControlIcons = {
  marginAuto: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("svg", {
    width: "16",
    height: "16",
    viewBox: "0 0 24 24",
    fill: "none",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("rect", {
      x: "8",
      y: "8",
      width: "8",
      height: "8",
      stroke: "currentColor",
      strokeWidth: "1.5",
      fill: "none"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("path", {
      d: "M4 12H8M16 12H20",
      stroke: "currentColor",
      strokeWidth: "1.5"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("circle", {
      cx: "6",
      cy: "12",
      r: "1",
      fill: "currentColor"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("circle", {
      cx: "18",
      cy: "12",
      r: "1",
      fill: "currentColor"
    })]
  }),
  paddingContent: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("svg", {
    width: "16",
    height: "16",
    viewBox: "0 0 24 24",
    fill: "none",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("rect", {
      x: "4",
      y: "4",
      width: "16",
      height: "16",
      stroke: "currentColor",
      strokeWidth: "1.5",
      fill: "none"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("rect", {
      x: "6",
      y: "6",
      width: "12",
      height: "12",
      stroke: "currentColor",
      strokeWidth: "1",
      strokeDasharray: "2,2",
      fill: "none"
    })]
  }),
  paddingFull: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("svg", {
    width: "16",
    height: "16",
    viewBox: "0 0 24 24",
    fill: "none",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("rect", {
      x: "2",
      y: "6",
      width: "20",
      height: "12",
      stroke: "currentColor",
      strokeWidth: "1.5",
      fill: "none"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("path", {
      d: "M2 6V18M22 6V18",
      stroke: "currentColor",
      strokeWidth: "2"
    })]
  }),
  paddingBox: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("svg", {
    width: "16",
    height: "16",
    viewBox: "0 0 24 24",
    fill: "none",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("rect", {
      x: "3",
      y: "3",
      width: "18",
      height: "18",
      stroke: "currentColor",
      strokeWidth: "1.5",
      fill: "none"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("rect", {
      x: "7",
      y: "7",
      width: "10",
      height: "10",
      stroke: "currentColor",
      strokeWidth: "1",
      fill: "rgba(76, 175, 80, 0.2)"
    })]
  }),
  reset: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("svg", {
    width: "16",
    height: "16",
    viewBox: "0 0 24 24",
    fill: "none",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("path", {
      d: "M3 12a9 9 0 019-9 9.75 9.75 0 016.74 2.74L21 8",
      stroke: "currentColor",
      strokeWidth: "1.5",
      fill: "none"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("path", {
      d: "M21 3v5h-5",
      stroke: "currentColor",
      strokeWidth: "1.5",
      fill: "none"
    })]
  }),
  livePreview: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("svg", {
    width: "12",
    height: "12",
    viewBox: "0 0 24 24",
    fill: "none",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("circle", {
      cx: "12",
      cy: "12",
      r: "3",
      fill: "#4caf50"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("circle", {
      cx: "12",
      cy: "12",
      r: "3",
      fill: "#4caf50",
      opacity: "0.3",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("animate", {
        attributeName: "r",
        values: "3;6;3",
        dur: "2s",
        repeatCount: "indefinite"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("animate", {
        attributeName: "opacity",
        values: "0.3;0;0.3",
        dur: "2s",
        repeatCount: "indefinite"
      })]
    })]
  })
};

// Helper do sprawdzania status marginesów
const getMarginStatus = getValue => {
  const left = getValue('marginLeft');
  const right = getValue('marginRight');
  if (left === 'auto' && right === 'auto') return 'auto';
  if (!left && !right) return 'default';
  return 'custom';
};

// Helper do sprawdzania status paddingu
const getPaddingStatus = getValue => {
  const left = getValue('paddingLeft');
  const right = getValue('paddingRight');
  const top = getValue('paddingTop');
  const bottom = getValue('paddingBottom');
  if (left === '1rem' && right === '1rem' && !top && !bottom) return 'content';
  if (left === '0' && right === '0' && !top && !bottom) return 'full';
  if (left === '2rem' && right === '2rem' && top === '2rem' && bottom === '2rem') return 'box';
  if (!left && !right && !top && !bottom) return 'default';
  return 'custom';
};

// Helper do sprawdzania czy wartość jest ustawiona
const hasValue = value => {
  return value !== null && value !== undefined && value !== '' && value !== 'auto' && value !== '0';
};

/**
 * DOM analysis for real gap calculations including margins
 */
function analyzeRealLayout(containerClientId, deviceType = 'Desktop') {
  if (!containerClientId || typeof window === 'undefined') return null;
  try {
    const containerElement = document.querySelector(`[data-block="${containerClientId}"].wp-block-arcanov-constructor`);
    if (!containerElement) return null;
    const containerStyle = window.getComputedStyle(containerElement);
    if (containerStyle.display !== 'flex') return null;

    // gap from attributes
    const containerBlock = wp.data.select('core/block-editor').getBlock(containerClientId);
    if (!containerBlock) return null;
    const gapValue = getResponsiveValue('gap', containerBlock.attributes, deviceType);
    const gapFixed = getResponsiveValue('gapFixed', containerBlock.attributes, deviceType);
    if (!gapValue || gapValue === '0') return null;

    // extract units and number
    const gapMatch = gapValue.match(/^([\d.]+)(.*)$/);
    if (!gapMatch) return null;
    const gapNumber = parseFloat(gapMatch[1]);
    const gapUnit = gapMatch[2] || 'px';
    const containerWidth = containerElement.getBoundingClientRect().width;
    const children = Array.from(containerElement.children).filter(child => child.classList.contains('block-editor-block-list__block') && child.getAttribute('data-block'));
    const childData = children.map(child => {
      const clientId = child.getAttribute('data-block');
      if (!clientId) return null;
      const blockData = wp.data.select('core/block-editor').getBlock(clientId);
      if (!blockData) return null;

      // width from size JSON — use attributes not DOM (DOM may be stale)
      const widthBase = getSizeField('widthBase', blockData.attributes, deviceType);
      const hasPercentageWidth = widthBase && (widthBase.includes('%') || widthBase.includes('calc') && widthBase.includes('%'));

      // Calculate effective width from widthBase + current gap
      // This avoids stale DOM values when gap just changed
      let effectiveWidth = 0;
      if (widthBase) {
        const pct = parseFloat(widthBase);
        if (widthBase.includes('%') && !isNaN(pct)) {
          effectiveWidth = pct / 100 * containerWidth;
        } else {
          // px or other unit — read from DOM as fallback
          effectiveWidth = child.getBoundingClientRect().width || 0;
        }
      } else {
        effectiveWidth = child.getBoundingClientRect().width || 0;
      }
      return {
        clientId,
        effectiveWidth,
        originalWidth: widthBase,
        hasPercentageWidth
      };
    }).filter(Boolean);

    // Row detection
    const rows = [];
    let currentRow = [];
    let currentRowWidth = 0;
    childData.forEach(child => {
      const projectedWidth = currentRowWidth + child.effectiveWidth;
      if (currentRow.length > 0 && projectedWidth > containerWidth) {
        rows.push([...currentRow]);
        currentRow = [child];
        currentRowWidth = child.effectiveWidth;
      } else {
        currentRow.push(child);
        currentRowWidth += child.effectiveWidth;
      }
    });
    if (currentRow.length > 0) rows.push(currentRow);
    const adjustments = [];

    // FIXED GAP MODE: Use max row size for all calculations
    if (gapFixed) {
      const maxRowSize = Math.max(...rows.map(row => row.length));
      const maxRowGaps = maxRowSize - 1;
      const totalGapSpaceInMaxRow = maxRowGaps * gapNumber;
      const gapPerElementFixed = totalGapSpaceInMaxRow / maxRowSize;
      rows.forEach(row => {
        const percentageElements = row.filter(item => item.hasPercentageWidth);
        if (percentageElements.length === 0) return;
        percentageElements.forEach(item => {
          const blockData = wp.data.select('core/block-editor').getBlock(item.clientId);
          const widthBase = getSizeField('widthBase', blockData.attributes, deviceType);
          const widthAdjustment = getSizeField('widthAdjustment', blockData.attributes, deviceType);
          let finalWidth;
          if (row.length === 1) {
            finalWidth = widthAdjustment ? `calc(${widthBase} + ${widthAdjustment})` : widthBase;
          } else if (widthAdjustment) {
            finalWidth = `calc((${widthBase} + ${widthAdjustment}) - ${gapPerElementFixed}${gapUnit})`;
          } else {
            finalWidth = `calc(${widthBase} - ${gapPerElementFixed}${gapUnit})`;
          }
          adjustments.push({
            clientId: item.clientId,
            widthBase,
            finalWidth
          });
        });
      });
    } else {
      rows.forEach(row => {
        const percentageElements = row.filter(item => item.hasPercentageWidth);
        if (percentageElements.length === 0) return;
        const gapsInRow = row.length - 1;
        const totalGapValue = gapsInRow * gapNumber;
        const gapPerElement = totalGapValue / percentageElements.length;
        percentageElements.forEach(item => {
          const blockData = wp.data.select('core/block-editor').getBlock(item.clientId);
          const widthBase = getSizeField('widthBase', blockData.attributes, deviceType);
          const widthAdjustment = getSizeField('widthAdjustment', blockData.attributes, deviceType);
          if (!widthBase) return;
          let finalWidth;
          if (row.length === 1) {
            finalWidth = widthAdjustment ? `calc(${widthBase} + ${widthAdjustment})` : widthBase;
          } else if (widthAdjustment) {
            finalWidth = `calc((${widthBase} + ${widthAdjustment}) - ${gapPerElement}${gapUnit})`;
          } else {
            finalWidth = `calc(${widthBase} - ${gapPerElement}${gapUnit})`;
          }
          adjustments.push({
            clientId: item.clientId,
            widthBase,
            finalWidth
          });
        });
      });
    }
    return {
      adjustments,
      gapValue,
      rows: rows.length
    };
  } catch (error) {
    return null;
  }
}

/**
 * Apply DOM gap adjustments with debounce and loop protection
 */
let gapTimeout = null;
let isGapAnalysisRunning = false;
function applyDOMGapAdjustments(containerClientId, deviceType = 'Desktop') {
  // ✅ LOOP PROTECTION
  if (isGapAnalysisRunning) {
    console.log('⏩ Gap analysis already running, skipping');
    return;
  }

  // ✅ DEBOUNCE
  if (gapTimeout) clearTimeout(gapTimeout);
  gapTimeout = setTimeout(() => {
    isGapAnalysisRunning = true;
    try {
      // ✅ FORCE REFRESH - wait for DOM updates
      setTimeout(() => {
        const analysis = analyzeRealLayout(containerClientId, deviceType);
        if (!analysis || !analysis.adjustments.length) {
          console.log('⏩ No gap adjustments needed');
          isGapAnalysisRunning = false;
          return;
        }
        console.log('🔧 Applying DOM gap adjustments:', analysis.adjustments.length);

        // ✅ APPLY ADJUSTMENTS
        const {
          updateBlockAttributes
        } = wp.data.dispatch('core/block-editor');
        analysis.adjustments.forEach(({
          clientId,
          widthBase,
          finalWidth
        }) => {
          try {
            const block = wp.data.select('core/block-editor').getBlock(clientId);
            if (!block) return;
            const sizeUpdate = buildSizeUpdate(block.attributes, deviceType, {
              widthBase,
              width: finalWidth
            });
            wp.data.dispatch('core/block-editor').updateBlockAttributes(clientId, sizeUpdate);
          } catch (error) {
            console.error('Constructor: gap adjust failed for', clientId.slice(-8), error);
          }
        });
        isGapAnalysisRunning = false;
      }, 50); // 50ms delay for DOM updates
    } catch (error) {
      console.error('❌ Gap analysis error:', error);
      isGapAnalysisRunning = false;
    }
  }, 200); // 200ms debounce
}

/**
 * Gap Detection - Centralized Logic
 */
function getGapInfo(parentBlock) {
  if (!parentBlock || parentBlock.name !== 'arcanov/constructor') {
    return {
      hasGap: false,
      gap: ''
    };
  }
  const {
    display,
    gap
  } = parentBlock.attributes;

  // console.log('gap 1', gap)

  // Ultra aggressive cleaning of gap value
  const ultraCleanGap = gap?.replace(/\s+0+\s*/g, '').trim() || '';
  const finalCleanGap = ultraCleanGap.split(' ')[0];
  const gapNumber = parseFloat(finalCleanGap?.match(/^([\d.]+)/)?.[1] || 0);
  const hasGap = display === 'flex' && finalCleanGap && finalCleanGap !== '0' && gapNumber > 0;
  if (!hasGap) {
    return {
      hasGap: false,
      gap: ''
    };
  }
  return {
    hasGap: true,
    gap: finalCleanGap
  };
}

/**
 * Block Relationships - Centralized Logic  
 */
function getBlockRelationships(blockId) {
  if (typeof window === 'undefined' || !window.wp?.data) {
    return {
      parent: null,
      children: [],
      siblings: []
    };
  }
  const {
    getBlock,
    getBlockParents
  } = wp.data.select('core/block-editor');
  try {
    // Get parent
    const parents = getBlockParents(blockId);
    const parentId = parents.length ? parents[parents.length - 1] : null;
    const parent = parentId ? getBlock(parentId) : null;

    // Get children  
    const currentBlock = getBlock(blockId);
    const children = currentBlock?.innerBlocks?.filter(block => block.name === 'arcanov/constructor' && block.attributes?.blockId) || [];

    // Get siblings (if has parent)
    const siblings = parent?.innerBlocks?.filter(block => block.name === 'arcanov/constructor' && block.attributes?.blockId && block.clientId !== blockId) || [];
    return {
      parent,
      children,
      siblings
    };
  } catch (error) {
    return {
      parent: null,
      children: [],
      siblings: []
    };
  }
}

/**
 * Helper: Combine margins with gap
 */
function combineMargin(userMargin, gapMargin, operation) {
  if (!gapMargin) return userMargin || null;

  // Clean both values of any " 0" suffixes
  const cleanGapMargin = gapMargin.split(' ')[0];
  if (!userMargin || userMargin.trim() === '') {
    return operation === '+' ? cleanGapMargin : `-${cleanGapMargin}`;
  }
  const cleanUser = userMargin.split(' ')[0];
  return `calc(${cleanUser} ${operation} ${cleanGapMargin})`;
}
function hasActualValue(value) {
  if (value === null || value === undefined || value === '') {
    return false;
  }

  // Everything else (including 0, true, and any string) = is set
  return true;
}
function getResponsiveValue(attrName, attributes, deviceType) {
  if (deviceType !== 'Desktop') {
    const responsiveAttr = `${attrName}${deviceType}`;
    const value = attributes[responsiveAttr];
    if (hasActualValue(value)) {
      return value;
    }

    // For Mobile, try Tablet fallback
    if (deviceType === 'Mobile') {
      const tabletAttr = `${attrName}Tablet`;
      const tabletValue = attributes[tabletAttr];
      if (hasActualValue(tabletValue)) {
        return tabletValue;
      }
    }
  }

  // Return Desktop value
  return attributes[attrName];
}

/**
 * Read a field from size JSON attribute respecting device cascade.
 * size / sizeTablet / sizeMobile → parsed JSON → field
 */
function getSizeField(field, attributes, deviceType) {
  const sizeKey = deviceType === 'Desktop' ? 'size' : deviceType === 'Tablet' ? 'sizeTablet' : 'sizeMobile';

  // Try device-specific first, then cascade
  const keys = deviceType === 'Mobile' ? ['sizeMobile', 'sizeTablet', 'size'] : deviceType === 'Tablet' ? ['sizeTablet', 'size'] : ['size'];
  for (const key of keys) {
    const json = attributes[key];
    if (!json) continue;
    try {
      const parsed = JSON.parse(json);
      if (hasActualValue(parsed[field])) return parsed[field];
    } catch {
      continue;
    }
  }
  return null;
}

/**
 * Build updated size JSON for a given device, merging new fields.
 */
function buildSizeUpdate(attributes, deviceType, updates) {
  const sizeKey = deviceType === 'Desktop' ? 'size' : deviceType === 'Tablet' ? 'sizeTablet' : 'sizeMobile';
  let current = {};
  try {
    current = JSON.parse(attributes[sizeKey] || '{}');
  } catch {}
  return {
    [sizeKey]: JSON.stringify({
      ...current,
      ...updates
    })
  };
}
function getParentGapInfoFromClientId(clientId, deviceType = 'Desktop') {
  if (typeof window === 'undefined' || !window.wp?.data) {
    return {
      hasGap: false,
      gap: ''
    };
  }
  const {
    getBlockParents,
    getBlock
  } = wp.data.select('core/block-editor');
  try {
    const parents = getBlockParents(clientId);
    if (!parents.length) return {
      hasGap: false,
      gap: ''
    };
    const parentId = parents[parents.length - 1];
    const parentBlock = getBlock(parentId);
    if (!parentBlock || parentBlock.name !== 'arcanov/constructor') {
      return {
        hasGap: false,
        gap: ''
      };
    }
    const {
      attributes
    } = parentBlock;

    // responsive attribute retrieval
    const display = getResponsiveValue('display', attributes, deviceType);
    const gap = getResponsiveValue('gap', attributes, deviceType);

    // console.log('gap 2', gap)

    // Ultra aggressive cleaning of gap value
    const ultraCleanGap = gap?.replace(/\s+0+\s*/g, '').trim() || '';
    const finalCleanGap = ultraCleanGap.split(' ')[0];
    const gapNumber = parseFloat(finalCleanGap?.match(/^([\d.]+)/)?.[1] || 0);
    const hasGap = display === 'flex' && finalCleanGap && finalCleanGap !== '0' && gapNumber > 0;
    if (!hasGap) return {
      hasGap: false,
      gap: ''
    };
    return {
      hasGap: true,
      gap: finalCleanGap
    };
  } catch (error) {
    console.error('Error in getParentGapInfoFromClientId:', error);
    return {
      hasGap: false,
      gap: ''
    };
  }
}
function computeWidthAttributes(inputWidth, clientIdOrParentGapInfo, deviceTypeOrCurrentAttrs, attributesOrNull = null) {
  // Sprawdzamy czy to wywołanie z index.js (string clientId) czy z helpers.js (object parentGapInfo)
  let parentGapInfo;
  let currentAttrs;
  let deviceType;
  if (typeof clientIdOrParentGapInfo === 'string') {
    // Wywołanie z index.js: (inputWidth, clientId, deviceType, attributes)
    const clientId = clientIdOrParentGapInfo;
    deviceType = deviceTypeOrCurrentAttrs;
    const attributes = attributesOrNull;
    parentGapInfo = getParentGapInfoFromClientId(clientId, deviceType);
    currentAttrs = attributes;
  } else {
    // Wywołanie z helpers.js: (inputWidth, parentGapInfo, currentAttrs)
    parentGapInfo = clientIdOrParentGapInfo;
    currentAttrs = deviceTypeOrCurrentAttrs;
    deviceType = 'Desktop'; // Default for helpers.js calls
  }

  // Get widthAdjustment if available
  const widthAdjustment = deviceType && currentAttrs ? getResponsiveValue('widthAdjustment', currentAttrs, deviceType) : currentAttrs?.widthAdjustment;

  // Handle empty/auto width
  if (!inputWidth || inputWidth === 'auto' || inputWidth === '') {
    return {
      widthBase: inputWidth || null,
      widthAdjustment: widthAdjustment || null,
      width: inputWidth || null
    };
  }

  // ✅ CALCULATE WIDTH - build calc() parts
  const calcParts = [];

  // 1. Base width (always first if present)
  calcParts.push(inputWidth);

  // 2. Gap logic - ✅ DLA WSZYSTKICH UNITS (nie tylko %)
  if (parentGapInfo.hasGap) {
    calcParts.push(`- ${parentGapInfo.gap}`);
  }

  // 3. Width adjustment
  if (widthAdjustment && widthAdjustment.trim() !== '') {
    const cleanAdjustment = widthAdjustment.trim();
    if (cleanAdjustment.startsWith('+')) {
      calcParts.push(`+ ${cleanAdjustment.substring(1)}`);
    } else if (cleanAdjustment.startsWith('-')) {
      calcParts.push(`- ${cleanAdjustment.substring(1)}`);
    } else {
      // Assume positive if no sign
      calcParts.push(`+ ${cleanAdjustment}`);
    }
  }

  // Build final width value
  let finalWidth;
  if (calcParts.length === 1) {
    // Single value - no calc needed
    finalWidth = calcParts[0];
  } else {
    // Multiple parts - use calc()
    finalWidth = `calc(${calcParts.join(' ')})`;
  }
  return {
    widthBase: inputWidth,
    widthAdjustment: widthAdjustment || null,
    width: finalWidth
  };
}

/**
 * Helper: Compute Margin Attributes
 */
function computeMarginAttributes(side, inputMargin, parentGapInfo) {
  const baseProp = `margin${side === 'left' ? 'Left' : 'Right'}Base`;
  const finalProp = `margin${side === 'left' ? 'Left' : 'Right'}`;
  const result = {
    [baseProp]: inputMargin
  };
  result[finalProp] = inputMargin;
  return result;
}

/**
 * Helper: Compute Display Attributes
 */
function computeDisplayAttributes(newDisplay, currentAttrs) {
  const result = {
    display: newDisplay
  };

  // If there's a gap, recompute margins based on new display
  if (currentAttrs.gap && currentAttrs.gap !== '0') {
    // Create mock attributes with new display for gap computation
    const mockAttrs = {
      ...currentAttrs,
      display: newDisplay
    };
    const gapResult = computeGapAttributes(currentAttrs.gap, mockAttrs);

    // Merge gap results into display result
    Object.assign(result, {
      marginLeft: gapResult.marginLeft,
      marginRight: gapResult.marginRight
    });
  }
  return result;
}

/**
 * Helper: Compute Gap Attributes
 */
function computeGapAttributes(newGap, currentAttrs) {
  // Uproszczona wersja - DOM analysis robi resztę
  const result = {
    gap: newGap || null
  };

  // Zachowaj base margins bez manipulation
  result.marginLeft = currentAttrs?.marginLeft || null;
  result.marginRight = currentAttrs?.marginRight || null;
  return result;
}
function triggerGapAnalysis(blockId, deviceType, delay = 100) {
  // Clear existing timeout for this block
  if (gapAnalysisTimeouts.has(blockId)) {
    clearTimeout(gapAnalysisTimeouts.get(blockId));
  }

  // Set new timeout with debounce
  const timeoutId = setTimeout(() => {
    applyDOMGapAdjustments(blockId, deviceType);
    gapAnalysisTimeouts.delete(blockId);
  }, delay);
  gapAnalysisTimeouts.set(blockId, timeoutId);
}
function computeAllAttributes(blockId, changeType, newValue, deviceType = 'Desktop') {
  const relationships = getBlockRelationships(blockId);
  const {
    parent,
    children,
    siblings
  } = relationships;
  const parentGapInfo = getGapInfo(parent);
  const {
    getBlockParents
  } = wp.data.select('core/block-editor');
  const parents = getBlockParents(blockId);
  const currentBlock = wp.data.select('core/block-editor').getBlock(blockId);
  const currentAttrs = currentBlock?.attributes || {};
  const result = {
    self: {},
    children: [],
    parent: null
  };
  switch (changeType) {
    case 'widthBase':
      {
        // widthBase is now stored inside size JSON
        const adj = getSizeField('widthAdjustment', currentAttrs, deviceType) || '';
        let finalWidth = newValue;
        if (adj.trim()) {
          finalWidth = adj.startsWith('-') ? `calc(${newValue} - ${adj.slice(1).trim()})` : `calc(${newValue} + ${adj.startsWith('+') ? adj.slice(1).trim() : adj.trim()})`;
        }
        result.self = buildSizeUpdate(currentAttrs, deviceType, {
          widthBase: newValue,
          width: finalWidth
        });
        if (currentAttrs.display === 'flex' && currentAttrs.gap && currentAttrs.gap !== '0') {
          triggerGapAnalysis(blockId, deviceType);
        }
        if (parentGapInfo.hasGap && parents.length > 0) {
          triggerGapAnalysis(parents[parents.length - 1], deviceType);
        }
        break;
      }
    case 'marginLeft':
    case 'marginRight':
      result.self = computeMarginAttributes(changeType === 'marginLeft' ? 'left' : 'right', newValue, parentGapInfo);
      if (parents.length > 0) {
        triggerGapAnalysis(parents[parents.length - 1], deviceType, 150);
      }
      break;
    case 'gap':
      result.self = computeGapAttributes(newValue, currentAttrs);
      if (newValue && newValue !== '0') {
        triggerGapAnalysis(blockId, deviceType);
      }
      break;
    case 'gapFixed':
      result.self = {
        gapFixed: newValue
      };
      if (currentAttrs.gap && currentAttrs.gap !== '0') {
        setTimeout(() => applyDOMGapAdjustments(blockId, deviceType), 100);
      }
      break;
    case 'display':
      result.self = computeDisplayAttributes(newValue, currentAttrs);
      if (currentAttrs.display === 'flex' && newValue !== 'flex') {
        result.children = children.map(child => {
          const childBlock = wp.data.select('core/block-editor').getBlock(child.clientId);
          if (!childBlock) return null;
          const widthBase = getSizeField('widthBase', childBlock.attributes, deviceType);
          const widthAdjustment = getSizeField('widthAdjustment', childBlock.attributes, deviceType);
          const cleanWidth = widthAdjustment && widthAdjustment.trim() ? `calc(${widthBase} + ${widthAdjustment})` : widthBase;
          return {
            clientId: child.clientId,
            attributes: buildSizeUpdate(childBlock.attributes, deviceType, {
              width: cleanWidth
            })
          };
        }).filter(Boolean);
      }
      if (newValue === 'flex' && currentAttrs.gap && currentAttrs.gap !== '0') {
        triggerGapAnalysis(blockId, deviceType);
      }
      break;
    case 'preview':
      result.self = {};
      break;
  }
  return result;
}


/***/ },

/***/ "./src/icons.js"
/*!**********************!*\
  !*** ./src/icons.js ***!
  \**********************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__);

const icons = {
  main: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("svg", {
    version: "1.1",
    x: "0px",
    y: "0px",
    width: "32px",
    height: "32px",
    viewBox: "0 0 32 32",
    "enable-background": "new 0 0 32 32",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("g", {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("polygon", {
        points: "4.58,2.656 2.679,2.656 2.679,4.557 2.679,27.348 2.679,29.248 2.679,29.25 19.758,29.25 19.758,27.348  4.58,27.348 4.58,4.557 29.266,4.557 29.266,2.656 \t"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("polygon", {
        points: "8.38,8.357 25.48,8.357 25.48,6.457 8.38,6.457 6.518,6.457 6.518,8.357 6.518,23.548 6.518,25.448 8.38,25.448  25.48,25.448 25.48,23.548 8.38,23.548 \t"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("polygon", {
        points: "12.15,12.155 19.77,12.155 19.77,10.254 12.15,10.254 10.288,10.254 10.288,12.155 10.288,19.748 10.288,21.648  12.15,21.648 29.25,21.648 29.25,19.748 12.15,19.748 \t"
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("g", {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("path", {
        fill: "#ED1966",
        d: "M29.163,27.473c-0.039,0.008-0.074,0.034-0.104,0.063c-0.01-0.012-0.023-0.018-0.041-0.02 c-0.02-0.002-0.053,0.004-0.072,0.057c-0.018,0.045-0.023,0.086-0.027,0.119c-0.007,0.061-0.01,0.066-0.035,0.071 c-0.023-0.021-0.049-0.122-0.057-0.195l-0.001-0.005c0-0.006-0.001-0.013-0.001-0.02l0,0l0,0c-0.004-0.021-0.012-0.042-0.04-0.051 l-0.036-0.011l-0.023,0.03c-0.006,0.008-0.009,0.022-0.01,0.041h-0.001c0,0.002,0.001,0.008,0.001,0.018l0.002,0.012 c0.007,0.099,0.018,0.248-0.065,0.286c-0.03-0.008-0.091-0.141-0.122-0.296c-0.002-0.013-0.002-0.025-0.004-0.037 c-0.017-0.195-0.098-0.221-0.145-0.218c-0.105,0.005-0.195,0.165-0.194,0.292c0.003,0.358-0.071,0.429-0.104,0.442 c-0.066,0.027-0.123,0.029-0.174,0.005c-0.092-0.044-0.135-0.162-0.143-0.186c-0.018-0.131,0-0.217,0.026-0.272 c0.036-0.077,0.104-0.126,0.204-0.148c0.021-0.005,0.088,0.008,0.102,0.022c0,0-0.001-0.002-0.002-0.006l0.104-0.038 c-0.031-0.083-0.182-0.097-0.229-0.087c-0.133,0.031-0.227,0.102-0.278,0.209c-0.044,0.091-0.054,0.207-0.033,0.347h-0.001 c0,0,0.001,0.001,0.002,0.002c0.009,0.063,0.023,0.129,0.046,0.201c-0.133-0.145-0.261-0.226-0.374-0.269 c-0.004-0.023-0.008-0.045-0.013-0.067l0.015-0.034c0.087-0.101,0.158-0.219,0.229-0.336l0.022-0.037 c0.139-0.229,0.28-0.857,0.116-1.148c-0.062-0.109-0.163-0.168-0.292-0.168c-0.26,0-0.399,0.207-0.477,0.428l-0.015,0.004 c0.001,0.002,0.003,0.01,0.006,0.024c-0.073,0.228-0.079,0.46-0.08,0.479l0.11,0.003c0-0.004,0.003-0.107,0.025-0.239 c0.051,0.22,0.125,0.552,0.199,0.9c-0.078-0.027-0.158-0.048-0.242-0.058c-0.001-0.006-0.003-0.011-0.005-0.016 c-0.067-0.189-0.124-0.382-0.17-0.571c0.005-0.628-0.013-1.421-0.065-2.428c-0.008-0.159-0.029-0.198-0.067-0.212 c-0.023-0.01-0.05-0.004-0.069,0.015c-0.115,0.11-0.219,1.354,0.092,2.637c-0.002,0.22-0.008,0.417-0.015,0.597 c-0.009,0.002-0.019,0.004-0.028,0.007c-0.237,0.073-0.567-0.001-0.57-0.001l-0.025,0.107c0.016,0.004,0.354,0.078,0.619,0.002 c-0.056,1.124-0.217,1.45-0.357,1.581l0.076,0.081c0.164-0.154,0.335-0.515,0.393-1.688c0.038-0.006,0.076-0.008,0.113-0.008 c0.021,0.062,0.041,0.123,0.061,0.185c-0.006,0.001-0.014,0.003-0.02,0.004l0.019,0.109c0.012-0.002,0.022-0.006,0.034-0.008 c0.449,1.455,0.523,2.887,0.459,3.131l0.106,0.028c0.083-0.308-0.019-1.766-0.46-3.193c0.029-0.013,0.059-0.027,0.086-0.044 c0.028,0.002,0.06,0.008,0.095,0.018c0.095,0.467,0.179,0.918,0.189,1.128l0.11-0.006c-0.011-0.206-0.087-0.628-0.177-1.072 c0.122,0.063,0.265,0.183,0.411,0.397l0.064,0.098c0.041,0.061,0.062,0.09,0.089,0.09c0.009,0,0.019-0.002,0.03-0.009 c0.045-0.026,0.023-0.069,0.006-0.106c-0.055-0.109-0.094-0.206-0.125-0.292c0.008,0.005,0.016,0.009,0.023,0.013 c0.039,0.02,0.08,0.028,0.124,0.028c0.045,0,0.093-0.01,0.142-0.03c0.041-0.018,0.075-0.049,0.102-0.098 c0.009,0.01,0.018,0.016,0.025,0.021c0.057,0.034,0.115,0.021,0.139,0.013c0.084-0.027,0.125-0.093,0.141-0.189 c0.02,0.028,0.042,0.053,0.066,0.065c0.018,0.009,0.035,0.013,0.053,0.013c0.016,0,0.031-0.002,0.045-0.01 c0.059-0.025,0.094-0.07,0.113-0.124c0.033,0.032,0.068,0.032,0.09,0.028c0.074-0.014,0.104-0.056,0.117-0.1 c0.018,0.082,0.031,0.119,0.066,0.134c0.068,0.029,0.158,0,0.217-0.072c0.055-0.068,0.085-0.182,0.004-0.297 C29.255,27.467,29.194,27.467,29.163,27.473z M26.593,24.656c0.035,0.697,0.053,1.287,0.059,1.789 C26.527,25.67,26.549,24.99,26.593,24.656z M27.04,26.504c0.064-0.186,0.176-0.354,0.371-0.354c0.09,0,0.153,0.037,0.195,0.113 c0.141,0.249,0.007,0.838-0.114,1.036l-0.022,0.037c-0.059,0.098-0.117,0.193-0.182,0.276C27.183,27.119,27.077,26.66,27.04,26.504 z M26.749,27.581c0.003-0.064,0.006-0.13,0.008-0.199c0.02,0.065,0.041,0.13,0.063,0.194 C26.798,27.576,26.773,27.578,26.749,27.581z M27.16,27.75c-0.015,0.012-0.03,0.023-0.048,0.035 c-0.041-0.001-0.076,0.002-0.102,0.007c-0.011-0.031-0.021-0.063-0.031-0.093C27.041,27.71,27.101,27.728,27.16,27.75z M28.356,27.984c-0.013,0.005-0.031,0.007-0.046-0.003c-0.019-0.012-0.027-0.039-0.031-0.063l-0.005,0.002 c0.017-0.083,0.025-0.186,0.023-0.312c0-0.091,0.063-0.18,0.086-0.183c0,0,0.024,0.018,0.033,0.118 C28.444,27.858,28.431,27.961,28.356,27.984z M29.214,27.764c-0.023,0.028-0.053,0.043-0.074,0.043l0,0 c-0.009-0.023-0.02-0.074-0.025-0.105c-0.004-0.017-0.007-0.032-0.01-0.047c0.018-0.025,0.057-0.071,0.083-0.073 c0.007-0.001,0.017,0.006,0.026,0.021C29.27,27.68,29.232,27.742,29.214,27.764z"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("path", {
        fill: "#ED1966",
        d: "M31.176,25.391l-0.069-0.086c-1.11,0.882-1.354,2.299-1.348,3.349c-0.184-0.755-0.392-1.559-0.407-1.618 l-0.106,0.027c0.153,0.59,0.395,1.546,0.547,2.206c0.041,0.398,0.108,0.676,0.139,0.736c0.016,0.033,0.041,0.039,0.057,0.039 c0.006,0,0.01-0.001,0.013-0.001c0.018-0.005,0.046-0.019,0.045-0.071c-0.003-0.086-0.062-0.371-0.146-0.732 C29.802,28.234,29.873,26.425,31.176,25.391z"
      })]
    })]
  }),
  wrap: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("svg", {
    version: "1.1",
    x: "0px",
    y: "0px",
    width: "32px",
    height: "32px",
    viewBox: "0 0 32 32",
    "enable-background": "new 0 0 32 32",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("g", {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("polygon", {
        points: "8.271,6.965 6.987,6.965 6.987,8.25 6.987,23.655 6.987,24.939 6.987,24.941 18.531,24.941 18.531,23.655  8.271,23.655 8.271,8.25 24.958,8.25 24.958,6.965 \t"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("polygon", {
        points: "10.84,10.818 22.399,10.818 22.399,9.534 10.84,9.534 9.582,9.534 9.582,10.818 9.582,21.087 9.582,22.371  10.84,22.371 22.399,22.371 22.399,21.087 10.84,21.087 \t"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("polygon", {
        points: "13.389,13.386 18.539,13.386 18.539,12.101 13.389,12.101 12.13,12.101 12.13,13.386 12.13,18.519 12.13,19.803  13.389,19.803 24.947,19.803 24.947,18.519 13.389,18.519 \t"
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("g", {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("path", {
        fill: "#ED1966",
        d: "M29.163,27.473c-0.039,0.008-0.074,0.034-0.104,0.063c-0.01-0.012-0.023-0.018-0.041-0.02 c-0.02-0.002-0.053,0.004-0.072,0.057c-0.018,0.045-0.023,0.086-0.027,0.119c-0.007,0.061-0.01,0.066-0.035,0.071 c-0.023-0.021-0.049-0.122-0.057-0.195l-0.001-0.005c0-0.006-0.001-0.013-0.001-0.02l0,0l0,0c-0.004-0.021-0.012-0.042-0.04-0.051 l-0.036-0.011l-0.023,0.03c-0.006,0.008-0.009,0.022-0.01,0.041h-0.001c0,0.002,0.001,0.008,0.001,0.018l0.002,0.012 c0.007,0.099,0.018,0.248-0.065,0.286c-0.03-0.008-0.091-0.141-0.122-0.296c-0.002-0.013-0.002-0.025-0.004-0.037 c-0.017-0.195-0.098-0.221-0.145-0.218c-0.105,0.005-0.195,0.165-0.194,0.292c0.003,0.358-0.071,0.429-0.104,0.442 c-0.066,0.027-0.123,0.029-0.174,0.005c-0.092-0.044-0.135-0.162-0.143-0.186c-0.018-0.131,0-0.217,0.026-0.272 c0.036-0.077,0.104-0.126,0.204-0.148c0.021-0.005,0.088,0.008,0.102,0.022c0,0-0.001-0.002-0.002-0.006l0.104-0.038 c-0.031-0.083-0.182-0.097-0.229-0.087c-0.133,0.031-0.227,0.102-0.278,0.209c-0.044,0.091-0.054,0.207-0.033,0.347h-0.001 c0,0,0.001,0.001,0.002,0.002c0.009,0.063,0.023,0.129,0.046,0.201c-0.133-0.145-0.261-0.226-0.374-0.269 c-0.004-0.023-0.008-0.045-0.013-0.067l0.015-0.034c0.087-0.101,0.158-0.219,0.229-0.336l0.022-0.037 c0.139-0.229,0.28-0.857,0.116-1.148c-0.062-0.109-0.163-0.168-0.292-0.168c-0.26,0-0.399,0.207-0.477,0.428l-0.015,0.004 c0.001,0.002,0.003,0.01,0.006,0.024c-0.073,0.228-0.079,0.46-0.08,0.479l0.11,0.003c0-0.004,0.003-0.107,0.025-0.239 c0.051,0.22,0.125,0.552,0.199,0.9c-0.078-0.027-0.158-0.048-0.242-0.058c-0.001-0.006-0.003-0.011-0.005-0.016 c-0.067-0.189-0.124-0.382-0.17-0.571c0.005-0.628-0.013-1.421-0.065-2.428c-0.008-0.159-0.029-0.198-0.067-0.212 c-0.023-0.01-0.05-0.004-0.069,0.015c-0.115,0.11-0.219,1.354,0.092,2.637c-0.002,0.22-0.008,0.417-0.015,0.597 c-0.009,0.002-0.019,0.004-0.028,0.007c-0.237,0.073-0.567-0.001-0.57-0.001l-0.025,0.107c0.016,0.004,0.354,0.078,0.619,0.002 c-0.056,1.124-0.217,1.45-0.357,1.581l0.076,0.081c0.164-0.154,0.335-0.515,0.393-1.688c0.038-0.006,0.076-0.008,0.113-0.008 c0.021,0.062,0.041,0.123,0.061,0.185c-0.006,0.001-0.014,0.003-0.02,0.004l0.019,0.109c0.012-0.002,0.022-0.006,0.034-0.008 c0.449,1.455,0.523,2.887,0.459,3.131l0.106,0.028c0.083-0.308-0.019-1.766-0.46-3.193c0.029-0.013,0.059-0.027,0.086-0.044 c0.028,0.002,0.06,0.008,0.095,0.018c0.095,0.467,0.179,0.918,0.189,1.128l0.11-0.006c-0.011-0.206-0.087-0.628-0.177-1.072 c0.122,0.063,0.265,0.183,0.411,0.397l0.064,0.098c0.041,0.061,0.062,0.09,0.089,0.09c0.009,0,0.019-0.002,0.03-0.009 c0.045-0.026,0.023-0.069,0.006-0.106c-0.055-0.109-0.094-0.206-0.125-0.292c0.008,0.005,0.016,0.009,0.023,0.013 c0.039,0.02,0.08,0.028,0.124,0.028c0.045,0,0.093-0.01,0.142-0.03c0.041-0.018,0.075-0.049,0.102-0.098 c0.009,0.01,0.018,0.016,0.025,0.021c0.057,0.034,0.115,0.021,0.139,0.013c0.084-0.027,0.125-0.093,0.141-0.189 c0.02,0.028,0.042,0.053,0.066,0.065c0.018,0.009,0.035,0.013,0.053,0.013c0.016,0,0.031-0.002,0.045-0.01 c0.059-0.025,0.094-0.07,0.113-0.124c0.033,0.032,0.068,0.032,0.09,0.028c0.074-0.014,0.104-0.056,0.117-0.1 c0.018,0.082,0.031,0.119,0.066,0.134c0.068,0.029,0.158,0,0.217-0.072c0.055-0.068,0.085-0.182,0.004-0.297 C29.255,27.467,29.194,27.467,29.163,27.473z M26.593,24.656c0.035,0.697,0.053,1.287,0.059,1.789 C26.527,25.67,26.549,24.99,26.593,24.656z M27.04,26.504c0.064-0.186,0.176-0.354,0.371-0.354c0.09,0,0.153,0.037,0.195,0.113 c0.141,0.249,0.007,0.838-0.114,1.036l-0.022,0.037c-0.059,0.098-0.117,0.193-0.182,0.276C27.183,27.119,27.077,26.66,27.04,26.504 z M26.749,27.581c0.003-0.064,0.006-0.13,0.008-0.199c0.02,0.065,0.041,0.13,0.063,0.194 C26.798,27.576,26.773,27.578,26.749,27.581z M27.16,27.75c-0.015,0.012-0.03,0.023-0.048,0.035 c-0.041-0.001-0.076,0.002-0.102,0.007c-0.011-0.031-0.021-0.063-0.031-0.093C27.041,27.71,27.101,27.728,27.16,27.75z M28.356,27.984c-0.013,0.005-0.031,0.007-0.046-0.003c-0.019-0.012-0.027-0.039-0.031-0.063l-0.005,0.002 c0.017-0.083,0.025-0.186,0.023-0.312c0-0.091,0.063-0.18,0.086-0.183c0,0,0.024,0.018,0.033,0.118 C28.444,27.858,28.431,27.961,28.356,27.984z M29.214,27.764c-0.023,0.028-0.053,0.043-0.074,0.043l0,0 c-0.009-0.023-0.02-0.074-0.025-0.105c-0.004-0.017-0.007-0.032-0.01-0.047c0.018-0.025,0.057-0.071,0.083-0.073 c0.007-0.001,0.017,0.006,0.026,0.021C29.27,27.68,29.232,27.742,29.214,27.764z"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("path", {
        fill: "#ED1966",
        d: "M31.176,25.391l-0.069-0.086c-1.11,0.882-1.354,2.299-1.348,3.349c-0.184-0.755-0.392-1.559-0.407-1.618 l-0.106,0.027c0.153,0.59,0.395,1.546,0.547,2.206c0.041,0.398,0.108,0.676,0.139,0.736c0.016,0.033,0.041,0.039,0.057,0.039 c0.006,0,0.01-0.001,0.013-0.001c0.018-0.005,0.046-0.019,0.045-0.071c-0.003-0.086-0.062-0.371-0.146-0.732 C29.802,28.234,29.873,26.425,31.176,25.391z"
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("polygon", {
      points: "22.75,1.647 22.75,3.647 28.353,3.647 28.353,28.353 22.75,28.353 22.75,30.353 30.353,30.353 30.353,1.647 "
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("polygon", {
      points: "3.647,28.353 3.647,3.647 9.25,3.647 9.25,1.647 1.647,1.647 1.647,30.353 9.25,30.353 9.25,28.353 "
    })]
  }),
  unwrap: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("svg", {
    version: "1.1",
    x: "0px",
    y: "0px",
    width: "32px",
    height: "32px",
    viewBox: "0 0 32 32",
    "enable-background": "new 0 0 32 32",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("g", {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("polygon", {
        points: "8.271,6.965 6.987,6.965 6.987,8.25 6.987,23.655 6.987,24.939 6.987,24.941 18.531,24.941 18.531,23.655  8.271,23.655 8.271,8.25 24.958,8.25 24.958,6.965 \t"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("polygon", {
        points: "10.84,10.818 22.399,10.818 22.399,9.534 10.84,9.534 9.582,9.534 9.582,10.818 9.582,21.087 9.582,22.371  10.84,22.371 22.399,22.371 22.399,21.087 10.84,21.087 \t"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("polygon", {
        points: "13.389,13.386 18.539,13.386 18.539,12.101 13.389,12.101 12.13,12.101 12.13,13.386 12.13,18.519 12.13,19.803  13.389,19.803 24.947,19.803 24.947,18.519 13.389,18.519 \t"
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("g", {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("path", {
        fill: "#ED1966",
        d: "M29.163,27.473c-0.039,0.008-0.074,0.034-0.104,0.063c-0.01-0.012-0.023-0.018-0.041-0.02 c-0.02-0.002-0.053,0.004-0.072,0.057c-0.018,0.045-0.023,0.086-0.027,0.119c-0.007,0.061-0.01,0.066-0.035,0.071 c-0.023-0.021-0.049-0.122-0.057-0.195l-0.001-0.005c0-0.006-0.001-0.013-0.001-0.02l0,0l0,0c-0.004-0.021-0.012-0.042-0.04-0.051 l-0.036-0.011l-0.023,0.03c-0.006,0.008-0.009,0.022-0.01,0.041h-0.001c0,0.002,0.001,0.008,0.001,0.018l0.002,0.012 c0.007,0.099,0.018,0.248-0.065,0.286c-0.03-0.008-0.091-0.141-0.122-0.296c-0.002-0.013-0.002-0.025-0.004-0.037 c-0.017-0.195-0.098-0.221-0.145-0.218c-0.105,0.005-0.195,0.165-0.194,0.292c0.003,0.358-0.071,0.429-0.104,0.442 c-0.066,0.027-0.123,0.029-0.174,0.005c-0.092-0.044-0.135-0.162-0.143-0.186c-0.018-0.131,0-0.217,0.026-0.272 c0.036-0.077,0.104-0.126,0.204-0.148c0.021-0.005,0.088,0.008,0.102,0.022c0,0-0.001-0.002-0.002-0.006l0.104-0.038 c-0.031-0.083-0.182-0.097-0.229-0.087c-0.133,0.031-0.227,0.102-0.278,0.209c-0.044,0.091-0.054,0.207-0.033,0.347h-0.001 c0,0,0.001,0.001,0.002,0.002c0.009,0.063,0.023,0.129,0.046,0.201c-0.133-0.145-0.261-0.226-0.374-0.269 c-0.004-0.023-0.008-0.045-0.013-0.067l0.015-0.034c0.087-0.101,0.158-0.219,0.229-0.336l0.022-0.037 c0.139-0.229,0.28-0.857,0.116-1.148c-0.062-0.109-0.163-0.168-0.292-0.168c-0.26,0-0.399,0.207-0.477,0.428l-0.015,0.004 c0.001,0.002,0.003,0.01,0.006,0.024c-0.073,0.228-0.079,0.46-0.08,0.479l0.11,0.003c0-0.004,0.003-0.107,0.025-0.239 c0.051,0.22,0.125,0.552,0.199,0.9c-0.078-0.027-0.158-0.048-0.242-0.058c-0.001-0.006-0.003-0.011-0.005-0.016 c-0.067-0.189-0.124-0.382-0.17-0.571c0.005-0.628-0.013-1.421-0.065-2.428c-0.008-0.159-0.029-0.198-0.067-0.212 c-0.023-0.01-0.05-0.004-0.069,0.015c-0.115,0.11-0.219,1.354,0.092,2.637c-0.002,0.22-0.008,0.417-0.015,0.597 c-0.009,0.002-0.019,0.004-0.028,0.007c-0.237,0.073-0.567-0.001-0.57-0.001l-0.025,0.107c0.016,0.004,0.354,0.078,0.619,0.002 c-0.056,1.124-0.217,1.45-0.357,1.581l0.076,0.081c0.164-0.154,0.335-0.515,0.393-1.688c0.038-0.006,0.076-0.008,0.113-0.008 c0.021,0.062,0.041,0.123,0.061,0.185c-0.006,0.001-0.014,0.003-0.02,0.004l0.019,0.109c0.012-0.002,0.022-0.006,0.034-0.008 c0.449,1.455,0.523,2.887,0.459,3.131l0.106,0.028c0.083-0.308-0.019-1.766-0.46-3.193c0.029-0.013,0.059-0.027,0.086-0.044 c0.028,0.002,0.06,0.008,0.095,0.018c0.095,0.467,0.179,0.918,0.189,1.128l0.11-0.006c-0.011-0.206-0.087-0.628-0.177-1.072 c0.122,0.063,0.265,0.183,0.411,0.397l0.064,0.098c0.041,0.061,0.062,0.09,0.089,0.09c0.009,0,0.019-0.002,0.03-0.009 c0.045-0.026,0.023-0.069,0.006-0.106c-0.055-0.109-0.094-0.206-0.125-0.292c0.008,0.005,0.016,0.009,0.023,0.013 c0.039,0.02,0.08,0.028,0.124,0.028c0.045,0,0.093-0.01,0.142-0.03c0.041-0.018,0.075-0.049,0.102-0.098 c0.009,0.01,0.018,0.016,0.025,0.021c0.057,0.034,0.115,0.021,0.139,0.013c0.084-0.027,0.125-0.093,0.141-0.189 c0.02,0.028,0.042,0.053,0.066,0.065c0.018,0.009,0.035,0.013,0.053,0.013c0.016,0,0.031-0.002,0.045-0.01 c0.059-0.025,0.094-0.07,0.113-0.124c0.033,0.032,0.068,0.032,0.09,0.028c0.074-0.014,0.104-0.056,0.117-0.1 c0.018,0.082,0.031,0.119,0.066,0.134c0.068,0.029,0.158,0,0.217-0.072c0.055-0.068,0.085-0.182,0.004-0.297 C29.255,27.467,29.194,27.467,29.163,27.473z M26.593,24.656c0.035,0.697,0.053,1.287,0.059,1.789 C26.527,25.67,26.549,24.99,26.593,24.656z M27.04,26.504c0.064-0.186,0.176-0.354,0.371-0.354c0.09,0,0.153,0.037,0.195,0.113 c0.141,0.249,0.007,0.838-0.114,1.036l-0.022,0.037c-0.059,0.098-0.117,0.193-0.182,0.276C27.183,27.119,27.077,26.66,27.04,26.504 z M26.749,27.581c0.003-0.064,0.006-0.13,0.008-0.199c0.02,0.065,0.041,0.13,0.063,0.194 C26.798,27.576,26.773,27.578,26.749,27.581z M27.16,27.75c-0.015,0.012-0.03,0.023-0.048,0.035 c-0.041-0.001-0.076,0.002-0.102,0.007c-0.011-0.031-0.021-0.063-0.031-0.093C27.041,27.71,27.101,27.728,27.16,27.75z M28.356,27.984c-0.013,0.005-0.031,0.007-0.046-0.003c-0.019-0.012-0.027-0.039-0.031-0.063l-0.005,0.002 c0.017-0.083,0.025-0.186,0.023-0.312c0-0.091,0.063-0.18,0.086-0.183c0,0,0.024,0.018,0.033,0.118 C28.444,27.858,28.431,27.961,28.356,27.984z M29.214,27.764c-0.023,0.028-0.053,0.043-0.074,0.043l0,0 c-0.009-0.023-0.02-0.074-0.025-0.105c-0.004-0.017-0.007-0.032-0.01-0.047c0.018-0.025,0.057-0.071,0.083-0.073 c0.007-0.001,0.017,0.006,0.026,0.021C29.27,27.68,29.232,27.742,29.214,27.764z"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("path", {
        fill: "#ED1966",
        d: "M31.176,25.391l-0.069-0.086c-1.11,0.882-1.354,2.299-1.348,3.349c-0.184-0.755-0.392-1.559-0.407-1.618 l-0.106,0.027c0.153,0.59,0.395,1.546,0.547,2.206c0.041,0.398,0.108,0.676,0.139,0.736c0.016,0.033,0.041,0.039,0.057,0.039 c0.006,0,0.01-0.001,0.013-0.001c0.018-0.005,0.046-0.019,0.045-0.071c-0.003-0.086-0.062-0.371-0.146-0.732 C29.802,28.234,29.873,26.425,31.176,25.391z"
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("g", {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
        x: "15.06",
        y: "-3.018",
        transform: "matrix(0.7071 0.7071 -0.7071 0.7071 15.9222 -6.709)",
        fill: "#ED1966",
        width: "2",
        height: "37.767"
      })
    })]
  }),
  spaceBetween: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("svg", {
    width: "20",
    height: "20",
    viewBox: "0 0 20 20",
    fill: "none",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "2",
      y: "7",
      width: "3",
      height: "6",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "8.5",
      y: "7",
      width: "3",
      height: "6",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "15",
      y: "7",
      width: "3",
      height: "6",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("path", {
      d: "M5.5 10 L7.5 10 M12 10 L14 10",
      stroke: "currentColor",
      strokeWidth: "1",
      opacity: "0.6"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("circle", {
      cx: "6.5",
      cy: "10",
      r: "0.5",
      fill: "currentColor",
      opacity: "0.6"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("circle", {
      cx: "13",
      cy: "10",
      r: "0.5",
      fill: "currentColor",
      opacity: "0.6"
    })]
  }),
  spaceAround: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("svg", {
    width: "20",
    height: "20",
    viewBox: "0 0 20 20",
    fill: "none",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "3.5",
      y: "7",
      width: "3",
      height: "6",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "8.5",
      y: "7",
      width: "3",
      height: "6",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "13.5",
      y: "7",
      width: "3",
      height: "6",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("path", {
      d: "M1.5 4 L1.5 16 M18.5 4 L18.5 16",
      stroke: "currentColor",
      strokeWidth: "1",
      opacity: "0.3"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("path", {
      d: "M2.5 10 L3 10 M7 10 L7.5 10 M12 10 L12.5 10 M17 10 L17.5 10",
      stroke: "currentColor",
      strokeWidth: "1",
      opacity: "0.6"
    })]
  }),
  spaceEvenly: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("svg", {
    width: "20",
    height: "20",
    viewBox: "0 0 20 20",
    fill: "none",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "3",
      y: "7",
      width: "3",
      height: "6",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "8.5",
      y: "7",
      width: "3",
      height: "6",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "14",
      y: "7",
      width: "3",
      height: "6",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("circle", {
      cx: "1.5",
      cy: "10",
      r: "0.5",
      fill: "currentColor",
      opacity: "0.6"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("circle", {
      cx: "7.25",
      cy: "10",
      r: "0.5",
      fill: "currentColor",
      opacity: "0.6"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("circle", {
      cx: "12.75",
      cy: "10",
      r: "0.5",
      fill: "currentColor",
      opacity: "0.6"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("circle", {
      cx: "18.5",
      cy: "10",
      r: "0.5",
      fill: "currentColor",
      opacity: "0.6"
    })]
  }),
  spaceBetweenVertical: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("svg", {
    width: "20",
    height: "20",
    viewBox: "0 0 20 20",
    fill: "none",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "7",
      y: "2",
      width: "6",
      height: "2.5",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "7",
      y: "8.75",
      width: "6",
      height: "2.5",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "7",
      y: "15.5",
      width: "6",
      height: "2.5",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("path", {
      d: "M10 5 L10 8.25 M10 11.75 L10 15",
      stroke: "currentColor",
      strokeWidth: "1",
      opacity: "0.6"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("circle", {
      cx: "10",
      cy: "6.5",
      r: "0.5",
      fill: "currentColor",
      opacity: "0.6"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("circle", {
      cx: "10",
      cy: "13.25",
      r: "0.5",
      fill: "currentColor",
      opacity: "0.6"
    })]
  }),
  spaceAroundVertical: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("svg", {
    width: "20",
    height: "20",
    viewBox: "0 0 20 20",
    fill: "none",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "7",
      y: "3",
      width: "6",
      height: "2.5",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "7",
      y: "8.75",
      width: "6",
      height: "2.5",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "7",
      y: "14.5",
      width: "6",
      height: "2.5",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("path", {
      d: "M4 1.5 L16 1.5 M4 18.5 L16 18.5",
      stroke: "currentColor",
      strokeWidth: "1",
      opacity: "0.3"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("path", {
      d: "M10 1.5 L10 2.5 M10 6 L10 8.25 M10 11.75 L10 14 M10 17.5 L10 18.5",
      stroke: "currentColor",
      strokeWidth: "1",
      opacity: "0.6"
    })]
  }),
  spaceEvenlyVertical: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("svg", {
    width: "20",
    height: "20",
    viewBox: "0 0 20 20",
    fill: "none",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "7",
      y: "2.5",
      width: "6",
      height: "2.5",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "7",
      y: "8.75",
      width: "6",
      height: "2.5",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("rect", {
      x: "7",
      y: "15",
      width: "6",
      height: "2.5",
      fill: "currentColor",
      rx: "1"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("circle", {
      cx: "10",
      cy: "1",
      r: "0.5",
      fill: "currentColor",
      opacity: "0.6"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("circle", {
      cx: "10",
      cy: "6.5",
      r: "0.5",
      fill: "currentColor",
      opacity: "0.6"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("circle", {
      cx: "10",
      cy: "12.25",
      r: "0.5",
      fill: "currentColor",
      opacity: "0.6"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("circle", {
      cx: "10",
      cy: "19",
      r: "0.5",
      fill: "currentColor",
      opacity: "0.6"
    })]
  })
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (icons);

/***/ },

/***/ "./src/index.js"
/*!**********************!*\
  !*** ./src/index.js ***!
  \**********************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _wordpress_blocks__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/blocks */ "@wordpress/blocks");
/* harmony import */ var _wordpress_blocks__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_blocks__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/block-editor */ "@wordpress/block-editor");
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _wordpress_compose__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @wordpress/compose */ "@wordpress/compose");
/* harmony import */ var _wordpress_compose__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_wordpress_compose__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var _wordpress_hooks__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @wordpress/hooks */ "@wordpress/hooks");
/* harmony import */ var _wordpress_hooks__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(_wordpress_hooks__WEBPACK_IMPORTED_MODULE_5__);
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @wordpress/data */ "@wordpress/data");
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_6___default = /*#__PURE__*/__webpack_require__.n(_wordpress_data__WEBPACK_IMPORTED_MODULE_6__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_7___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_7__);
/* harmony import */ var _optimized_components__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./optimized-components */ "./src/optimized-components.js");
/* harmony import */ var _panels__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ./panels */ "./src/panels.js");
/* harmony import */ var _icons__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ./icons */ "./src/icons.js");
/* harmony import */ var _helpers__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ./helpers */ "./src/helpers.js");
/* harmony import */ var _wrap_unwrap__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ./wrap-unwrap */ "./src/wrap-unwrap.js");
/* harmony import */ var _components_SpacingControl__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ./components/SpacingControl */ "./src/components/SpacingControl.js");
/* harmony import */ var _components_SizeControl__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ./components/SizeControl */ "./src/components/SizeControl.js");
/* harmony import */ var _block_json__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! ./block.json */ "./src/block.json");
/* harmony import */ var _style_scss__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! ./style.scss */ "./src/style.scss");
/* harmony import */ var _admin_scss__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(/*! ./admin.scss */ "./src/admin.scss");
/* harmony import */ var _breakpoints__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(/*! ./breakpoints */ "./src/breakpoints.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__);
/**
 * Constructor Block
 */




















// ---------------------------------------------------------------------------
// Breakpoints
// ---------------------------------------------------------------------------



// ---------------------------------------------------------------------------
// JSON helpers for size / spacing / border
// ---------------------------------------------------------------------------

const SIZE_DEFAULT = {
  widthBase: '',
  width: 'auto',
  height: 'auto',
  minWidth: '0px',
  minHeight: '0px',
  maxWidth: 'none',
  maxHeight: 'none',
  widthAdjustment: ''
};
const SPACING_DEFAULT = {
  margin: {
    top: '',
    right: 'auto',
    bottom: '',
    left: 'auto'
  },
  padding: {
    top: '',
    right: '',
    bottom: '',
    left: ''
  }
};
function parseSize(str) {
  try {
    return str ? {
      ...SIZE_DEFAULT,
      ...JSON.parse(str)
    } : {
      ...SIZE_DEFAULT
    };
  } catch {
    return {
      ...SIZE_DEFAULT
    };
  }
}
function parseSpacing(str) {
  try {
    const parsed = str ? JSON.parse(str) : {};
    return {
      margin: {
        ...SPACING_DEFAULT.margin,
        ...(parsed.margin || {})
      },
      padding: {
        ...SPACING_DEFAULT.padding,
        ...(parsed.padding || {})
      }
    };
  } catch {
    return {
      ...SPACING_DEFAULT
    };
  }
}
function stringify(obj) {
  return JSON.stringify(obj);
}

// ---------------------------------------------------------------------------
// Edit
// ---------------------------------------------------------------------------

function Edit({
  attributes,
  setAttributes,
  clientId
}) {
  const [deviceType, setDeviceType] = (0,_helpers__WEBPACK_IMPORTED_MODULE_11__.useDeviceType)();
  const blockRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useRef)(null);
  const [isDragging, setIsDragging] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useState)(false);

  // Block ID init
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useEffect)(() => {
    if (!attributes.blockId || attributes.blockId === '') {
      setAttributes({
        blockId: (0,_wrap_unwrap__WEBPACK_IMPORTED_MODULE_12__.generateUniquePostId)()
      });
      return;
    }
    if ((0,_wrap_unwrap__WEBPACK_IMPORTED_MODULE_12__.isDuplicateId)(attributes.blockId, clientId)) {
      const newId = (0,_wrap_unwrap__WEBPACK_IMPORTED_MODULE_12__.generateUniquePostId)();
      setAttributes({
        blockId: newId
      });
      if (console?.warn) console.warn(`Constructor: duplicate ID "${attributes.blockId}" → "${newId}"`);
    }
  }, [attributes.blockId, clientId, setAttributes]);

  // ── Responsive attribute helpers ────────────────────────────────────────

  /**
   * Returns raw attribute value respecting deviceType cascade:
   *   Mobile → Tablet → Desktop
   */
  const getRawValue = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useCallback)(attrName => {
    const hasVal = v => v !== undefined && v !== null && v !== false && v !== '';
    if (deviceType !== 'Desktop') {
      const respVal = attributes[`${attrName}${deviceType}`];
      if (hasVal(respVal)) return respVal;
      if (deviceType === 'Mobile') {
        const tabletVal = attributes[`${attrName}Tablet`];
        if (hasVal(tabletVal)) return tabletVal;
      }
    }
    return attributes[attrName];
  }, [deviceType, attributes]);

  /**
   * Set attribute — respects deviceType.
   */
  const setAttr = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useCallback)((attr, value) => {
    if (deviceType === 'Desktop') {
      setAttributes({
        [attr]: value
      });
    } else {
      setAttributes({
        [`${attr}${deviceType}`]: value
      });
    }
  }, [deviceType, setAttributes]);

  /**
   * handleAttributeChange — preserves gap/margin child-propagation logic.
   */
  const handleAttributeChange = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useCallback)((attr, value) => {
    const affectsChildren = ['gap', 'display', 'gapFixed', 'widthBase'];
    const marginAttributes = ['marginLeft', 'marginRight'];
    if (affectsChildren.includes(attr)) {
      try {
        const result = (0,_helpers__WEBPACK_IMPORTED_MODULE_11__.computeAllAttributes)(clientId, attr, value, deviceType);
        if (result.self && Object.keys(result.self).length > 0) {
          const selfAttrs = {};
          Object.entries(result.self).forEach(([k, v]) => {
            selfAttrs[deviceType === 'Desktop' ? k : `${k}${deviceType}`] = v;
          });
          setAttributes(selfAttrs);
        }
        if (result.children?.length > 0) {
          const {
            updateBlockAttributes
          } = wp.data.dispatch('core/block-editor');
          result.children.forEach(({
            clientId: cid,
            attributes: cAttrs
          }) => {
            const processed = {};
            Object.entries(cAttrs).forEach(([k, v]) => {
              processed[deviceType === 'Desktop' ? k : `${k}${deviceType}`] = v;
            });
            updateBlockAttributes(cid, processed);
          });
        }
      } catch (err) {
        console.error(`Constructor handleAttributeChange error for ${attr}:`, err);
        setAttr(attr, value);
      }
      return;
    }
    if (marginAttributes.includes(attr)) {
      const parents = wp.data.select('core/block-editor').getBlockParents(clientId);
      if (parents.length > 0) (0,_helpers__WEBPACK_IMPORTED_MODULE_11__.triggerGapAnalysis)(parents[parents.length - 1], deviceType, 150);
    }
    setAttr(attr, value);
  }, [deviceType, setAttributes, setAttr, clientId]);

  // ── getValue (simple — no widthType special logic) ─────────────────────

  const getValue = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useCallback)(attr => getRawValue(attr), [getRawValue]);
  const getToggleValue = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useCallback)(attr => {
    const v = getRawValue(attr);
    return v === true || v === 1;
  }, [getRawValue]);

  // ── Size (parsed from JSON) ─────────────────────────────────────────────

  const sizeKey = deviceType === 'Desktop' ? 'size' : `size${deviceType}`;
  const sizeData = parseSize(attributes[sizeKey] || attributes.size);
  const handleSizeChange = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useCallback)(vals => {
    setAttributes({
      [sizeKey]: stringify(vals)
    });

    // If widthBase changed, trigger gap analysis on parent
    const prevBase = sizeData.widthBase;
    if (vals.widthBase !== prevBase) {
      handleAttributeChange('widthBase', vals.widthBase);
      return;
    }

    // For margin-related changes propagate gap
    const parents = wp.data.select('core/block-editor').getBlockParents(clientId);
    if (parents.length > 0) (0,_helpers__WEBPACK_IMPORTED_MODULE_11__.triggerGapAnalysis)(parents[parents.length - 1], deviceType, 150);
  }, [sizeKey, sizeData, clientId, deviceType, setAttributes, handleAttributeChange]);

  // ── Spacing (parsed from JSON) ──────────────────────────────────────────

  const spacingKey = deviceType === 'Desktop' ? 'spacing' : `spacing${deviceType}`;
  const spacingData = parseSpacing(attributes[spacingKey] || attributes.spacing);
  const handleSpacingChange = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useCallback)(({
    margin,
    padding
  }) => {
    setAttributes({
      [spacingKey]: stringify({
        margin,
        padding
      })
    });
    const parents = wp.data.select('core/block-editor').getBlockParents(clientId);
    if (parents.length > 0) (0,_helpers__WEBPACK_IMPORTED_MODULE_11__.triggerGapAnalysis)(parents[parents.length - 1], deviceType, 150);
  }, [spacingKey, clientId, deviceType, setAttributes]);

  // ── Border (parsed from JSON) ───────────────────────────────────────────

  const borderKey = deviceType === 'Desktop' ? 'border' : `border${deviceType}`;
  const borderData = (0,_components_SpacingControl__WEBPACK_IMPORTED_MODULE_13__.parseBorder)(attributes[borderKey] || attributes.border) || _components_SpacingControl__WEBPACK_IMPORTED_MODULE_13__.DEFAULT_BORDER;
  const handleBorderChange = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useCallback)(newBorder => {
    setAttributes({
      [borderKey]: stringify(newBorder)
    });
  }, [borderKey, setAttributes]);

  // ── Shadow ──────────────────────────────────────────────────────────────

  const generateShadowStyle = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useCallback)(() => {
    if (!getToggleValue('enableShadow')) return '';
    const color = getValue('shadowColor') || 'rgba(0,0,0,0.5)';
    const h = getValue('shadowHorizontal') || 0;
    const v = getValue('shadowVertical') || 0;
    const blur = getValue('shadowBlur') || 5;
    const spread = getValue('shadowSpread') || 0;
    return `${h}px ${v}px ${blur}px ${spread}px ${color}`;
  }, [getValue, getToggleValue]);

  // ── Editor styles ───────────────────────────────────────────────────────

  const editorStyles = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useMemo)(() => {
    const sel = `.wp-block[data-block="${clientId}"]`;
    const css = [];

    // Position
    css.push(`position: ${getValue('keepRelativeInEditor') ? 'relative' : getValue('position')};`);
    const display = getValue('display');
    if (display) css.push(`display: ${display};`);
    if (getValue('leftValue')) css.push(`left: ${getValue('leftValue')};`);
    if (getValue('topValue')) css.push(`top: ${getValue('topValue')};`);
    if (getValue('rightValue')) css.push(`right: ${getValue('rightValue')};`);
    if (getValue('bottomValue')) css.push(`bottom: ${getValue('bottomValue')};`);
    if (typeof getValue('zIndex') === 'number') css.push(`z-index: ${getValue('zIndex')};`);
    const overflow = getValue('overflow');
    if (overflow) css.push(`overflow: ${overflow};`);

    // Size
    const sz = sizeData;
    if (sz.width && sz.width !== 'auto') {
      css.push(`width: ${sz.width};`);
    }
    if (sz.minWidth && sz.minWidth !== '0px') css.push(`min-width: ${sz.minWidth};`);
    if (sz.maxWidth && sz.maxWidth !== 'none') css.push(`max-width: ${sz.maxWidth} !important;`);
    if (sz.height && sz.height !== 'auto') css.push(`height: ${sz.height};`);
    if (sz.minHeight && sz.minHeight !== '0px') css.push(`min-height: ${sz.minHeight};`);
    if (sz.maxHeight && sz.maxHeight !== 'none') css.push(`max-height: ${sz.maxHeight};`);

    // Spacing
    const sp = spacingData;
    if (sp.margin.left) css.push(`margin-left: ${sp.margin.left} !important;`);
    if (sp.margin.right) css.push(`margin-right: ${sp.margin.right} !important;`);
    if (sp.margin.top) css.push(`margin-top: ${sp.margin.top} !important;`);
    if (sp.margin.bottom) css.push(`margin-bottom: ${sp.margin.bottom} !important;`);
    if (sp.padding.top) css.push(`padding-top: ${sp.padding.top};`);
    if (sp.padding.right) css.push(`padding-right: ${sp.padding.right};`);
    if (sp.padding.bottom) css.push(`padding-bottom: ${sp.padding.bottom};`);
    if (sp.padding.left) css.push(`padding-left: ${sp.padding.left};`);

    // Background
    const bg = getValue('backgroundColor');
    const gradient = getValue('gradient');
    const customGrad = getValue('customGradient');
    const bgImage = getValue('backgroundImage');
    const bgLayers = [];
    if (bgImage) {
      bgLayers.push(`url(${(0,_helpers__WEBPACK_IMPORTED_MODULE_11__.matchProtocol)(bgImage)})`);
      css.push(`background-size: ${getValue('backgroundSize') || 'cover'};`);
      css.push(`background-position: ${getValue('backgroundPosition') || 'center center'};`);
      css.push(`background-repeat: ${getValue('backgroundRepeat') || 'no-repeat'};`);
    }
    const activeGrad = customGrad && customGrad.trim() ? customGrad : gradient && gradient.trim() ? gradient : null;
    if (activeGrad) {
      bgLayers.push(activeGrad);
    } else if (bg) {
      css.push(`background-color: ${bg};`);
    }
    if (bgLayers.length > 0) css.push(`background-image: ${bgLayers.join(', ')};`);

    // Typography
    const textColor = getValue('textColor');
    if (textColor) css.push(`color: ${textColor};`);
    const fontSize = getValue('fontSize');
    if (fontSize) css.push(`font-size: ${fontSize};`);
    const fontWeight = getValue('fontWeight');
    if (fontWeight) css.push(`font-weight: ${fontWeight};`);
    const textAlign = getValue('textAlign');
    if (textAlign) css.push(`text-align: ${textAlign};`);
    const lineHeight = getValue('lineHeight');
    if (lineHeight) css.push(`line-height: ${lineHeight};`);
    const letterSpacing = getValue('letterSpacing');
    if (letterSpacing) css.push(`letter-spacing: ${letterSpacing};`);

    // Border from JSON
    const bd = borderData;
    const getBorderSide = (prop, side) => prop.linked ? prop.top : prop[side] ?? prop.top;
    ['top', 'right', 'bottom', 'left'].forEach(side => {
      const w = getBorderSide(bd.width, side);
      const st = getBorderSide(bd.style, side);
      const c = getBorderSide(bd.color, side);
      if (parseFloat(w) > 0) {
        css.push(`border-${side}: ${w} ${st} ${c || '#000000'};`);
      }
    });
    const r = bd.radius;
    if (parseFloat(r.topLeft) > 0) css.push(`border-top-left-radius: ${r.topLeft};`);
    if (parseFloat(r.topRight) > 0) css.push(`border-top-right-radius: ${r.topRight};`);
    if (parseFloat(r.bottomRight) > 0) css.push(`border-bottom-right-radius: ${r.bottomRight};`);
    if (parseFloat(r.bottomLeft) > 0) css.push(`border-bottom-left-radius: ${r.bottomLeft};`);

    // Shadow
    if (getToggleValue('enableShadow')) {
      const shadow = generateShadowStyle();
      if (shadow) css.push(`box-shadow: ${shadow};`);
    }

    // Flex
    const flexDir = getValue('flexDirection') || 'row';
    const flexWrap = getValue('flexWrap') || 'wrap';
    const vAlign = getValue('contentVerticalAlign');
    const hAlign = getValue('contentHorizontalAlign');
    const gapVal = getValue('gap');
    if (display === 'flex') {
      css.push(`flex-direction: ${flexDir};`);
      css.push(`flex-wrap: ${flexWrap};`);
      if (gapVal) css.push(`gap: ${gapVal};`);
      const sanitize = v => ['space-between', 'space-around', 'space-evenly'].includes(v) ? 'flex-start' : v;
      if (flexDir === 'column' || flexDir === 'column-reverse') {
        if (vAlign) css.push(`justify-content: ${vAlign};`);
        if (hAlign) css.push(`align-items: ${sanitize(hAlign)};`);
      } else {
        if (hAlign) css.push(`justify-content: ${hAlign};`);
        if (vAlign) css.push(`align-items: ${sanitize(vAlign)};`);
      }
    }
    return `${sel} { ${css.join('\n')} }`;
  }, [getValue, getToggleValue, clientId, sizeData, spacingData, borderData, generateShadowStyle, deviceType]);

  // ── Class names ─────────────────────────────────────────────────────────

  const classNames = [];
  if (getValue('fontSize') !== '') classNames.push('has-font-size');
  if (getValue('fontWeight') !== '') classNames.push('has-font-weight');
  const blockProps = (0,_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__.useBlockProps)({
    ref: blockRef,
    className: `device-${deviceType.toLowerCase()} ${attributes.blockId || 'temp'} ${classNames.join(' ')}`
  });
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsxs)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__.InspectorControls, {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)(_panels__WEBPACK_IMPORTED_MODULE_9__.DeviceTypePanel, {
        deviceType: deviceType,
        onDeviceTypeChange: setDeviceType
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)(_panels__WEBPACK_IMPORTED_MODULE_9__.ContentAlignmentPanel, {
        attributes: attributes,
        setAttributes: setAttributes,
        deviceType: deviceType,
        getValue: getValue,
        handleAttributeChange: handleAttributeChange,
        initialOpen: true,
        clientId: clientId
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsxs)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.PanelBody, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_7__.__)('Position Settings', 'arcanov-wp-enhancer'),
        initialOpen: false,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_8__.OptimizedSelectControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_7__.__)('Position Type', 'arcanov-wp-enhancer'),
          value: getValue('position'),
          options: [{
            label: 'Relative',
            value: 'relative'
          }, {
            label: 'Absolute',
            value: 'absolute'
          }, {
            label: 'Fixed',
            value: 'fixed'
          }, {
            label: 'Sticky',
            value: 'sticky'
          }],
          onChange: v => handleAttributeChange('position', v)
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.ToggleControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_7__.__)('Keep relative in editor', 'arcanov-wp-enhancer'),
          checked: getValue('keepRelativeInEditor'),
          onChange: v => handleAttributeChange('keepRelativeInEditor', v)
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_8__.OptimizedRangeControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_7__.__)('Z-Index', 'arcanov-wp-enhancer'),
          value: typeof getValue('zIndex') === 'number' ? getValue('zIndex') : '',
          onChange: v => handleAttributeChange('zIndex', v === '' ? false : parseInt(v, 10)),
          min: -10,
          max: 1000,
          allowReset: true,
          withInputField: true
        }), ['leftValue', 'topValue', 'rightValue', 'bottomValue'].map(key => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_8__.OptimizedDimensionControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_7__.__)(key.replace('Value', '').charAt(0).toUpperCase() + key.replace('Value', '').slice(1) + ' Position', 'arcanov-wp-enhancer'),
          value: getValue(key),
          onChange: v => handleAttributeChange(key, v),
          min: -1000,
          max: 2000,
          units: ['%', 'px', 'vh', 'vw', 'rem', 'em'].map(u => ({
            value: u,
            label: u
          })),
          fullWidthUnitSelector: true,
          allowAuto: true
        }, key))]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.PanelBody, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_7__.__)('Sizing', 'arcanov-wp-enhancer'),
        initialOpen: true,
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)(_components_SizeControl__WEBPACK_IMPORTED_MODULE_14__["default"], {
          widthBase: sizeData.widthBase,
          width: sizeData.width,
          height: sizeData.height,
          minWidth: sizeData.minWidth,
          minHeight: sizeData.minHeight,
          maxWidth: sizeData.maxWidth,
          maxHeight: sizeData.maxHeight,
          widthAdjustment: sizeData.widthAdjustment,
          onChange: handleSizeChange
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.PanelBody, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_7__.__)('Spacing & Border', 'arcanov-wp-enhancer'),
        initialOpen: true,
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)(_components_SpacingControl__WEBPACK_IMPORTED_MODULE_13__["default"], {
          margin: spacingData.margin,
          padding: spacingData.padding,
          border: borderData,
          onChange: handleSpacingChange,
          onBorderChange: handleBorderChange
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)(_panels__WEBPACK_IMPORTED_MODULE_9__.BackgroundPanel, {
        attributes: attributes,
        setAttributes: setAttributes,
        deviceType: deviceType,
        getValue: getValue,
        handleAttributeChange: handleAttributeChange
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)(_panels__WEBPACK_IMPORTED_MODULE_9__.TypographyPanel, {
        attributes: attributes,
        setAttributes: setAttributes,
        deviceType: deviceType,
        getValue: getValue,
        handleAttributeChange: handleAttributeChange
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)(_panels__WEBPACK_IMPORTED_MODULE_9__.ShadowPanel, {
        attributes: attributes,
        setAttributes: setAttributes,
        deviceType: deviceType,
        getValue: getValue,
        handleAttributeChange: handleAttributeChange
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)("style", {
      children: editorStyles
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)("div", {
      ...(0,_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__.useInnerBlocksProps)({}),
      ...blockProps
    })]
  });
}

// ---------------------------------------------------------------------------
// Save
// ---------------------------------------------------------------------------

function Save({
  attributes
}) {
  const finalId = attributes.blockId || `cnstr-${Date.now()}`;
  const blockProps = _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__.useBlockProps.save();
  const classNames = [];
  ['Desktop', 'Tablet', 'Mobile'].forEach(device => {
    const suffix = device === 'Desktop' ? '' : device;
    if (attributes[`fontSize${suffix}`] !== '') classNames.push(`has-font-size${suffix ? '-' + suffix.toLowerCase() : ''}`);
    if (attributes[`fontWeight${suffix}`] !== '') classNames.push(`has-font-weight${suffix ? '-' + suffix.toLowerCase() : ''}`);
  });
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)("div", {
    ...blockProps,
    className: `${blockProps.className || ''} ${finalId} ${classNames.join(' ')}`.trim(),
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_19__.jsx)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__.InnerBlocks.Content, {})
  });
}

// ---------------------------------------------------------------------------
// Register
// ---------------------------------------------------------------------------

(0,_wordpress_blocks__WEBPACK_IMPORTED_MODULE_0__.registerBlockType)(_block_json__WEBPACK_IMPORTED_MODULE_15__.name, {
  edit: Edit,
  save: Save,
  icon: _icons__WEBPACK_IMPORTED_MODULE_10__["default"].main
});
(0,_wrap_unwrap__WEBPACK_IMPORTED_MODULE_12__.initializeWrapUnwrap)();

/***/ },

/***/ "./src/optimized-components.js"
/*!*************************************!*\
  !*** ./src/optimized-components.js ***!
  \*************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   OptimizedBlockEdit: () => (/* binding */ OptimizedBlockEdit),
/* harmony export */   OptimizedColorPicker: () => (/* binding */ OptimizedColorPicker),
/* harmony export */   OptimizedDimensionControl: () => (/* binding */ OptimizedDimensionControl),
/* harmony export */   OptimizedRangeControl: () => (/* binding */ OptimizedRangeControl),
/* harmony export */   OptimizedSelectControl: () => (/* binding */ OptimizedSelectControl),
/* harmony export */   OptimizedTextControl: () => (/* binding */ OptimizedTextControl),
/* harmony export */   parseValue: () => (/* binding */ parseValue),
/* harmony export */   useDebouncedAttribute: () => (/* binding */ useDebouncedAttribute)
/* harmony export */ });
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/block-editor */ "@wordpress/block-editor");
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__);
/**
 * WordPress dependencies
 */





/**
 * Custom hook for debounced attribute updates
 * 
 * @param {Object} attributes Current block attributes
 * @param {Function} setAttributes setAttributes function
 * @param {string} attributeName Name of the attribute to update
 * @param {number} delay Debounce delay in milliseconds
 * @returns {Array} [value, setValue, isPending]
 */

function useDebouncedAttribute(attributes, setAttributes, attributeName, delay = 50) {
  // Current value from attributes
  const currentValue = attributes[attributeName];

  // Local state for immediate UI updates
  const [value, setValue] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(currentValue);

  // Track if we have pending updates
  const [isPending, setIsPending] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);

  // Reference to timeout
  const timeoutRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);

  // Sync local state with attributes (but only if not editing)
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (!isPending) {
      setValue(currentValue);
    }
  }, [currentValue, isPending]);

  // Update handler with debounce
  const handleUpdate = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(newValue => {
    // Update local state immediately
    setValue(newValue);
    setIsPending(true);

    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout
    timeoutRef.current = setTimeout(() => {
      // Update actual attribute after delay
      setAttributes({
        [attributeName]: newValue
      });
      setIsPending(false);
    }, delay);
  }, [attributeName, setAttributes, delay]);

  // Clean up timeout on unmount
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
  return [value, handleUpdate, isPending];
}

/**
 * Optimized Range Control component with debounce
 */
function OptimizedRangeControl({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  allowReset = true,
  resetFallbackValue = undefined,
  withInputField = true,
  ...props
}) {
  // Zarządzanie lokalnym stanem kontrolki
  const [localValue, setLocalValue] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(value);

  // Stan czy kontrolka jest aktualnie edytowana
  const [isEditing, setIsEditing] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);

  // Referencja do timeout dla debounce
  const timeoutRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);

  // Referencja do ostatniej wartości (dla porównania)
  const lastValueRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(value);

  // ID instancji komponentu (używane do debugowania)
  const instanceId = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(Math.random().toString(36).substring(2, 9));

  // Synchronizuj lokalną wartość z zewnętrzną wartością, 
  // ale tylko jeśli nie jest w trakcie edycji i wartość zewnętrzna się zmieniła
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (!isEditing && value !== localValue && value !== lastValueRef.current) {
      setLocalValue(value);
      lastValueRef.current = value;
    }
  }, [value, isEditing, localValue]);

  // Funkcja zmiany wartości z debounce
  const handleChange = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(newValue => {
    // Zaktualizuj lokalną wartość natychmiast dla responsywnego UI
    setLocalValue(newValue);

    // Wyczyść poprzedni timer debounce
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Ustaw nowy timer debounce
    timeoutRef.current = setTimeout(() => {
      // Zaktualizuj wartość zewnętrzną po opóźnieniu
      if (newValue !== lastValueRef.current) {
        onChange(newValue);
        lastValueRef.current = newValue;
      }
    }, 100); // Zwiększamy opóźnienie do 100ms dla lepszej wydajności
  }, [onChange]);

  // Obsługa zdarzenia focus (rozpoczęcie edycji)
  const handleFocus = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
    setIsEditing(true);
  }, []);

  // Obsługa zdarzenia blur (zakończenie edycji)
  const handleBlur = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
    // Opóźnij oznaczenie końca edycji, aby uniknąć problemów z kolejnością zdarzeń
    setTimeout(() => {
      setIsEditing(false);

      // Upewnij się, że ostateczna wartość została zaktualizowana
      if (localValue !== lastValueRef.current) {
        onChange(localValue);
        lastValueRef.current = localValue;
      }

      // Wyczyść timer debounce
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }, 50);
  }, [localValue, onChange]);

  // Wyczyść timeout przy odmontowaniu komponentu
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.RangeControl, {
    label: label,
    value: localValue,
    onChange: handleChange,
    onFocus: handleFocus,
    onBlur: handleBlur,
    min: min,
    max: max,
    step: step,
    allowReset: allowReset,
    resetFallbackValue: resetFallbackValue,
    withInputField: withInputField,
    ...props
  });
}

/**
 * Optimized Select Control component with debounce
 */
function OptimizedSelectControl({
  label,
  value,
  onChange,
  options,
  ...props
}) {
  // We don't need full debounce for SelectControl since it doesn't 
  // have the same focus issues, but using the pattern for consistency

  const handleChange = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(newValue => {
    onChange(newValue);
  }, [onChange]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.SelectControl, {
    label: label,
    value: value,
    options: options,
    onChange: handleChange,
    ...props
  });
}

/**
 * Optimized Text Control component with debounce
 */
function OptimizedTextControl({
  label,
  value,
  onChange,
  ...props
}) {
  // For text input, debouncing helps maintain focus during typing
  const [localValue, setLocalValue] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(value);
  const [isEditing, setIsEditing] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const timeoutRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);

  // Sync local state with external value (only if not editing)
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (!isEditing) {
      setLocalValue(value);
    }
  }, [value, isEditing]);

  // Handle value change with debounce
  const handleChange = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(newValue => {
    // Update local state immediately
    setLocalValue(newValue);

    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout
    timeoutRef.current = setTimeout(() => {
      // Call the actual onChange handler after delay
      onChange(newValue);
    }, 50);
  }, [onChange]);

  // Handle focus and blur
  const handleFocus = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
    setIsEditing(true);
  }, []);
  const handleBlur = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
    setIsEditing(false);

    // Ensure the final value is set
    onChange(localValue);

    // Clear any pending timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, [localValue, onChange]);

  // Clean up timeout on unmount
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.TextControl, {
    label: label,
    value: localValue,
    onChange: handleChange,
    onFocus: handleFocus,
    onBlur: handleBlur,
    ...props
  });
}

/**
 * Parse value and unit from a string value (like "10px" or "50%")
 */
function parseValue(val, defaultUnit = 'px') {
  if (!val) return {
    value: '',
    unit: defaultUnit
  };

  // Handle "auto" as a special case
  if (val === 'auto') {
    return {
      value: 'auto',
      unit: ''
    };
  }

  // Enhanced regex to better handle decimals and various units
  const match = val.toString().match(/^([-0-9]*\.?[0-9]*)(.*)$/);
  if (match) {
    const numValue = match[1];
    const unit = match[2] || defaultUnit;

    // Handle empty or just decimal point
    if (numValue === '' || numValue === '.') {
      return {
        value: '',
        unit: unit
      };
    }

    // Parse as float to handle decimals properly
    const parsedValue = parseFloat(numValue);
    return {
      value: isNaN(parsedValue) ? '' : parsedValue,
      unit: unit
    };
  }
  return {
    value: '',
    unit: defaultUnit
  };
}

/**
 * Poprawiona kontrolka wymiarów z naprawą problemów Auto i jednostek
 */
function OptimizedDimensionControl({
  label,
  value,
  onChange,
  units = [{
    value: 'px',
    label: 'px'
  }, {
    value: '%',
    label: '%'
  }, {
    value: 'em',
    label: 'em'
  }, {
    value: 'rem',
    label: 'rem'
  }],
  allowAuto = false,
  allowNone = false,
  min = 0,
  max = 5000,
  step = 1,
  fullWidthUnitSelector = false,
  ...props
}) {
  // Parse the value and unit, handling "auto" and "none" as special cases
  const parsed = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => {
    if (value === 'auto') return {
      value: 'auto',
      unit: ''
    };
    if (value === 'none') return {
      value: 'none',
      unit: ''
    };
    return parseValue(value, units[0].value);
  }, [value, units]);

  // Local state for the numeric value, "auto", or "none"
  const [localValue, setLocalValue] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(parsed.value);
  const [localUnit, setLocalUnit] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(parsed.unit);
  const [isEditing, setIsEditing] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const timeoutRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);

  // Sync local state with parsed value (only if not editing)
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (!isEditing) {
      setLocalValue(parsed.value);
      setLocalUnit(parsed.unit);
    }
  }, [parsed.value, parsed.unit, isEditing]);

  // Enhanced value change handler with better decimal support + none
  const handleValueChange = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(newValue => {
    // Special handling for "auto" value
    if (newValue === 'auto') {
      setLocalValue('auto');
      setLocalUnit('');
      onChange('auto');
      return;
    }

    // Special handling for "none" value
    if (newValue === 'none') {
      setLocalValue('none');
      setLocalUnit('');
      onChange('none');
      return;
    }

    // Handle empty string
    if (newValue === '' || newValue === null) {
      setLocalValue('');
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        onChange('');
      }, 50);
      return;
    }

    // Convert to number for validation and formatting
    const numValue = parseFloat(newValue);

    // Check if it's a valid number
    if (isNaN(numValue)) {
      return; // Don't update if invalid
    }
    setLocalValue(numValue);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      const unitToUse = localUnit || units[0].value;

      // For rem/em units, allow decimals with proper formatting
      if (unitToUse === 'rem' || unitToUse === 'em') {
        // Keep reasonable decimal precision
        const formattedValue = parseFloat(numValue.toFixed(3));
        onChange(`${formattedValue}${unitToUse}`);
      } else {
        // For px, %, etc. - keep as is
        onChange(`${numValue}${unitToUse}`);
      }
    }, 50);
  }, [onChange, localUnit, units]);

  // Handle unit change (immediately, no debounce needed)
  const handleUnitChange = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(newUnit => {
    setLocalUnit(newUnit);

    // If current value is "auto" or "none", changing unit should clear value and let user set it
    if (localValue === 'auto' || localValue === 'none') {
      setLocalValue('');
      onChange('');
      return;
    }

    // If no value, just change unit but keep empty - user will set value manually
    if (localValue === '' || localValue === null) {
      return;
    }

    // If there's a value, update with new unit
    const numValue = parseFloat(localValue);
    if (!isNaN(numValue)) {
      // Format properly for rem/em
      if (newUnit === 'rem' || newUnit === 'em') {
        const formattedValue = parseFloat(numValue.toFixed(3));
        onChange(`${formattedValue}${newUnit}`);
      } else {
        onChange(`${numValue}${newUnit}`);
      }
    }
  }, [onChange, localValue]);

  // Handle setting to "auto"
  const handleSetAuto = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
    setLocalValue('auto');
    setLocalUnit('');
    onChange('auto');
  }, [onChange]);

  // Handle clearing auto (set to empty)
  const handleClearAuto = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
    const defaultUnit = units[0].value;
    setLocalValue('');
    setLocalUnit(defaultUnit);
    onChange('');
  }, [onChange, units]);

  // Handle setting to "none"
  const handleSetNone = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
    setLocalValue('none');
    setLocalUnit('');
    onChange('none');
  }, [onChange]);

  // Handle clearing none (set to empty)
  const handleClearNone = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
    const defaultUnit = units[0].value;
    setLocalValue('');
    setLocalUnit(defaultUnit);
    onChange('');
  }, [onChange, units]);

  // Handle focus and blur
  const handleFocus = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
    setIsEditing(true);
  }, []);
  const handleBlur = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
    setIsEditing(false);

    // If value is "auto" or "none", ensure it's set correctly
    if (localValue === 'auto') {
      onChange('auto');
    } else if (localValue === 'none') {
      onChange('none');
    } else if (localValue !== '' && localValue !== null) {
      // Format and set with unit
      const numValue = parseFloat(localValue);
      if (!isNaN(numValue)) {
        const unitToUse = localUnit || units[0].value;
        if (unitToUse === 'rem' || unitToUse === 'em') {
          const formattedValue = parseFloat(numValue.toFixed(3));
          onChange(`${formattedValue}${unitToUse}`);
        } else {
          onChange(`${numValue}${unitToUse}`);
        }
      }
    } else {
      onChange('');
    }

    // Clear any pending timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, [localValue, localUnit, onChange, units]);

  // Clean up timeout on unmount
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Dynamic min/max based on unit with better support for rem/em
  const rangeConfig = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => {
    const isRemOrEm = localUnit === 'rem' || localUnit === 'em';
    const isPercent = localUnit === '%';
    let rangeMin = min;
    let rangeMax = max;
    let settingStep = step;
    if (isPercent) {
      rangeMin = min < 0 ? -300 : 0;
      rangeMax = 300;
      settingStep = 0.1;
    } else if (isRemOrEm) {
      rangeMin = min < 0 ? -500 : 0;
      rangeMax = 500; // 500rem/em should be more than enough
      settingStep = 0.1; // Allow decimal steps for rem/em
    }
    return {
      min: rangeMin,
      max: rangeMax,
      step: settingStep
    };
  }, [localUnit, min, max]);

  // Determine if we're showing special values
  const isAutoValue = localValue === 'auto'; // auto state
  const isNoneValue = localValue === 'none'; // none state
  const isSpecialValue = isAutoValue || isNoneValue; // combined special state

  // Format display value for input field
  const displayValue = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => {
    if (isSpecialValue || localValue === '' || localValue === null) {
      return '';
    }
    const numValue = parseFloat(localValue);
    if (isNaN(numValue)) {
      return '';
    }

    // For rem/em, show with appropriate decimal places
    if (localUnit === 'rem' || localUnit === 'em') {
      // Remove trailing zeros
      return parseFloat(numValue.toFixed(3)).toString();
    }
    return numValue.toString();
  }, [localValue, localUnit, isSpecialValue]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
    className: `optimized-dimension-control ${isSpecialValue ? 'special-mode' : ''}`,
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
      className: "optimized-dimension-control__header",
      children: [!fullWidthUnitSelector && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
        className: "components-base-control__label",
        children: label
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: {
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        },
        children: [allowAuto && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
          isSmall: true,
          isPrimary: isAutoValue,
          isSecondary: !isAutoValue,
          onClick: isAutoValue ? handleClearAuto : handleSetAuto,
          style: {
            minWidth: '50px'
          },
          title: isAutoValue ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Clear auto and set custom value') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Set to auto (browser default)'),
          children: isAutoValue ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Clear') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Auto')
        }), allowNone && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
          isSmall: true,
          isPrimary: isNoneValue,
          isSecondary: !isNoneValue,
          onClick: isNoneValue ? handleClearNone : handleSetNone,
          style: {
            minWidth: '50px'
          },
          title: isNoneValue ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Clear none and set custom value') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Set to none (no limit)'),
          children: isNoneValue ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Clear') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('None')
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.SelectControl, {
          value: localUnit,
          options: units,
          onChange: handleUnitChange,
          style: {
            minWidth: '60px'
          },
          disabled: isSpecialValue // ✅ Disable for both auto and none
        })]
      })]
    }), !isSpecialValue && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.Fragment, {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.RangeControl, {
        label: fullWidthUnitSelector ? label : null,
        value: displayValue === '' ? '' : parseFloat(displayValue),
        onChange: handleValueChange,
        onFocus: handleFocus,
        onBlur: handleBlur,
        min: rangeConfig.min,
        max: rangeConfig.max,
        step: rangeConfig.step,
        allowReset: true,
        resetFallbackValue: '',
        withInputField: true,
        className: displayValue === '' ? 'is-empty' : 'has-value',
        placeholder: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Value'),
        ...props
      }), displayValue === '' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
        className: "components-base-control__help",
        children: localUnit === 'rem' || localUnit === 'em' ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Enter a decimal value (e.g., 1.5) or leave empty for browser default') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Enter a value or leave empty to use browser default')
      }), (localUnit === 'rem' || localUnit === 'em') && displayValue !== '' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
        className: "components-base-control__help",
        style: {
          fontSize: '11px',
          opacity: 0.7
        },
        children: localUnit === 'rem' ? `${displayValue}rem = ${(parseFloat(displayValue) * 16).toFixed(1)}px (if 1rem = 16px)` : `${displayValue}em relative to parent font size`
      })]
    }), isAutoValue && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
      className: "auto-mode-display",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("span", {
        className: "components-base-control__help auto-mode-help",
        children: [label, " set to \"auto\" (browser default)"]
      })
    }), isNoneValue && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
      className: "none-mode-display",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("span", {
        className: "components-base-control__help none-mode-help",
        children: [label, " set to \"none\" (no limit)"]
      })
    })]
  });
}

/**
 * Optimized Color Picker with debounce
 */
function OptimizedColorPicker({
  label,
  value,
  onChange,
  ...props
}) {
  // Debounce for color picker to prevent excessive rerenders during dragging
  const [localValue, setLocalValue] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(value);
  const timeoutRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);

  // Sync local state with external value
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    setLocalValue(value);
  }, [value]);

  // Handle value change with debounce
  const handleChange = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(newValue => {
    setLocalValue(newValue.hex);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      onChange(newValue.hex);
    }, 50);
  }, [onChange]);

  // Clean up timeout on unmount
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
    className: "optimized-color-picker",
    children: [label && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
      className: "components-base-control__label",
      children: label
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.ColorPicker, {
      color: localValue,
      onChangeComplete: handleChange,
      ...props
    })]
  });
}

/**
 * Example of a simple optimized block using the pattern
 */
function OptimizedBlockEdit({
  attributes,
  setAttributes
}) {
  // Using useDebouncedAttribute hook for simple attributes
  const [width, setWidth] = useDebouncedAttribute(attributes, setAttributes, 'width');

  // For complex attributes, use our optimized components

  // Memoized style generation
  const blockStyle = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => {
    return {
      width: width ? `${width}px` : undefined,
      backgroundColor: attributes.backgroundColor,
      padding: attributes.padding,
      borderRadius: attributes.borderRadius
    };
  }, [width, attributes.backgroundColor, attributes.padding, attributes.borderRadius]);

  // Get block props with memoized style
  const blockProps = (0,_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_2__.useBlockProps)({
    style: blockStyle
  });
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_2__.InspectorControls, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.PanelBody, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Block Settings'),
        initialOpen: true,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(OptimizedRangeControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Width'),
          value: width,
          onChange: setWidth,
          min: 0,
          max: 5000
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(OptimizedDimensionControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Padding'),
          value: attributes.padding,
          onChange: value => setAttributes({
            padding: value
          }),
          units: [{
            value: 'px',
            label: 'px'
          }, {
            value: 'em',
            label: 'em'
          }, {
            value: '%',
            label: '%'
          }]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(OptimizedDimensionControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Border Radius'),
          value: attributes.borderRadius,
          onChange: value => setAttributes({
            borderRadius: value
          }),
          units: [{
            value: 'px',
            label: 'px'
          }, {
            value: '%',
            label: '%'
          }]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(OptimizedColorPicker, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Background Color'),
          value: attributes.backgroundColor,
          onChange: value => setAttributes({
            backgroundColor: value
          })
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
      ...blockProps,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
        children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)('Optimized Block Example')
      })
    })]
  });
}

/***/ },

/***/ "./src/panels.js"
/*!***********************!*\
  !*** ./src/panels.js ***!
  \***********************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BackgroundPanel: () => (/* binding */ BackgroundPanel),
/* harmony export */   BorderPanel: () => (/* binding */ BorderPanel),
/* harmony export */   ContentAlignmentPanel: () => (/* binding */ ContentAlignmentPanel),
/* harmony export */   DeviceTypePanel: () => (/* binding */ DeviceTypePanel),
/* harmony export */   ExtendedWidthPanel: () => (/* binding */ ExtendedWidthPanel),
/* harmony export */   PaddingPanel: () => (/* binding */ PaddingPanel),
/* harmony export */   ShadowPanel: () => (/* binding */ ShadowPanel),
/* harmony export */   TypographyPanel: () => (/* binding */ TypographyPanel)
/* harmony export */ });
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/block-editor */ "@wordpress/block-editor");
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _optimized_components__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./optimized-components */ "./src/optimized-components.js");
/* harmony import */ var _gap_control__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./gap-control */ "./src/gap-control.js");
/* harmony import */ var _custom_gradient_builder__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./custom-gradient-builder */ "./src/custom-gradient-builder.js");
/* harmony import */ var _breakpoints__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./breakpoints */ "./src/breakpoints.js");
/* harmony import */ var _icons__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./icons */ "./src/icons.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__);








const UNITS_MARGIN_PADDING = [{
  value: '%',
  label: '%'
}, {
  value: 'px',
  label: 'px'
}, {
  value: 'em',
  label: 'em'
}, {
  value: 'rem',
  label: 'rem'
}];


const flexDirectionOptions = [{
  value: 'row',
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Row'),
  icon: 'arrow-right-alt'
}, {
  value: 'row-reverse',
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Row Reverse'),
  icon: 'arrow-left-alt'
}, {
  value: 'column',
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Column'),
  icon: 'arrow-down-alt'
}, {
  value: 'column-reverse',
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Column Reverse'),
  icon: 'arrow-up-alt'
}];
const BORDER_STYLE_OPTIONS = [{
  value: 'none',
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('None')
}, {
  value: 'solid',
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Solid')
}, {
  value: 'dashed',
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Dashed')
}, {
  value: 'dotted',
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Dotted')
}, {
  value: 'double',
  label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Double')
}];
function DeviceTypePanel({
  deviceType,
  onDeviceTypeChange
}) {
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
    className: "editor-section device-control-view",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
      className: "editor-section__buttons",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
        isPrimary: deviceType === 'Desktop',
        isSecondary: deviceType !== 'Desktop',
        isSmall: true,
        onClick: () => onDeviceTypeChange('Desktop'),
        icon: "desktop",
        "aria-label": "Desktop"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
        isPrimary: deviceType === 'Tablet',
        isSecondary: deviceType !== 'Tablet',
        isSmall: true,
        onClick: () => onDeviceTypeChange('Tablet'),
        icon: "tablet",
        "aria-label": "Tablet"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
        isPrimary: deviceType === 'Mobile',
        isSecondary: deviceType !== 'Mobile',
        isSmall: true,
        onClick: () => onDeviceTypeChange('Mobile'),
        icon: "smartphone",
        "aria-label": "Mobile"
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
      className: "editor-section__description editor-section__description--textcenter",
      children: [deviceType === 'Desktop' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("span", {
        children: ["Screens (above ", _breakpoints__WEBPACK_IMPORTED_MODULE_7__.BREAKPOINT_MAX_WIDTH['Tablet'], "px)"]
      }), deviceType === 'Tablet' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("span", {
        children: ["Tablets (", _breakpoints__WEBPACK_IMPORTED_MODULE_7__.BREAKPOINT_MAX_WIDTH['Mobile'] + 1, "px - ", _breakpoints__WEBPACK_IMPORTED_MODULE_7__.BREAKPOINT_MAX_WIDTH['Tablet'], "px)"]
      }), deviceType === 'Mobile' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("span", {
        children: ["Mobile devices (below ", _breakpoints__WEBPACK_IMPORTED_MODULE_7__.BREAKPOINT_MAX_WIDTH['Mobile'], "px)"]
      })]
    })]
  });
}
function ExtendedWidthPanel({
  getValue,
  handleWidthCalculationChange,
  deviceType,
  setAttributes
}) {
  const widthBase = getValue('widthBase');
  const widthAdjustment = getValue('widthAdjustment');
  const computedWidth = getValue('width');
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.PanelBody, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Width Controls'),
    initialOpen: true,
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedDimensionControl, {
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Base Width'),
      value: widthBase,
      onChange: value => handleWidthCalculationChange('widthBase', value),
      units: [{
        value: '%',
        label: '%'
      }, {
        value: 'px',
        label: 'px'
      }, {
        value: 'em',
        label: 'em'
      }, {
        value: 'rem',
        label: 'rem'
      }, {
        value: 'vw',
        label: 'vw'
      }, {
        value: 'vh',
        label: 'vh'
      }, {
        value: 'auto',
        label: 'auto'
      }],
      min: 0,
      allowAuto: true,
      placeholder: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('e.g. 80%')
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedDimensionControl, {
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Width Adjustment'),
      value: widthAdjustment,
      onChange: value => handleWidthCalculationChange('widthAdjustment', value),
      units: [{
        value: 'px',
        label: 'px'
      }, {
        value: 'rem',
        label: 'rem'
      }, {
        value: 'em',
        label: 'em'
      }, {
        value: '%',
        label: '%'
      }, {
        value: 'vw',
        label: 'vw'
      }],
      min: -2000,
      max: 2000,
      placeholder: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('e.g. +20px or -1rem'),
      help: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Additional value added to width calculation')
    }), computedWidth && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
      className: "width-preview",
      style: {
        marginTop: '12px',
        padding: '8px 12px',
        background: '#f6f7f7',
        border: '1px solid #ddd',
        borderRadius: '4px',
        fontSize: '11px',
        fontFamily: 'Menlo, Monaco, monospace'
      },
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
        style: {
          color: '#666',
          marginBottom: '2px'
        },
        children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('CSS Output:')
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
        style: {
          color: '#0073aa',
          fontWeight: '500'
        },
        children: ["width: ", computedWidth, ";"]
      })]
    }), deviceType !== 'Desktop' && (widthBase || widthAdjustment) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
      className: "responsive-reset-control",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
        isSecondary: true,
        isSmall: true,
        onClick: () => {
          if (deviceType === 'Tablet') {
            setAttributes({
              widthBaseTablet: undefined,
              widthAdjustmentTablet: undefined,
              widthTablet: undefined
            });
          } else if (deviceType === 'Mobile') {
            setAttributes({
              widthBaseMobile: undefined,
              widthAdjustmentMobile: undefined,
              widthMobile: undefined
            });
          }
        },
        children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reset Width')
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("span", {
        className: "responsive-reset-help",
        children: deviceType === 'Tablet' ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Use desktop values') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Use tablet/desktop values')
      })]
    })]
  });
}
function BackgroundImageControl({
  value,
  onChange,
  deviceType,
  label = (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Background Image')
}) {
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
    className: "background-image-control",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("p", {
      className: "components-base-control__label",
      children: label
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.MediaUploadCheck, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.MediaUpload, {
        onSelect: media => {
          onChange(media.url);
        },
        allowedTypes: ['image'],
        value: value,
        render: ({
          open
        }) => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
          className: "background-image-buttons",
          children: value ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
            className: "background-image-preview-container",
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("img", {
              src: value,
              alt: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Background'),
              className: "background-image-preview"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
              className: "background-image-actions",
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
                isSecondary: true,
                isSmall: true,
                onClick: open,
                children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Replace')
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
                isDestructive: true,
                isSmall: true,
                onClick: () => onChange(''),
                children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Remove')
              })]
            })]
          }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
            isPrimary: true,
            onClick: open,
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Select Image')
          })
        })
      })
    }), deviceType !== 'Desktop' && value && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
      className: "responsive-reset-control",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
        isSecondary: true,
        isSmall: true,
        onClick: () => onChange(''),
        children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reset Background Image')
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("span", {
        className: "responsive-reset-help",
        children: deviceType === 'Tablet' ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Use desktop image') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Use tablet/desktop image')
      })]
    })]
  });
}
function BackgroundPanel({
  attributes,
  setAttributes,
  deviceType,
  getValue,
  handleAttributeChange
}) {
  // Get theme colors and gradients
  const colors = (0,_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.useSetting)('color.palette') || [];
  const gradients = (0,_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.useSetting)('color.gradients') || [];
  const hasGradientSupport = gradients && gradients.length > 0;

  // Convert hex value to color object from palette
  const getColorObjectByValue = colorValue => {
    return (0,_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.getColorObjectByColorValue)(colors, colorValue);
  };

  // Handle background color change
  const handleBackgroundColorChange = (colorValue, colorObject) => {
    // Store both the color class name and the color value
    if (colorObject && colorObject.slug) {
      handleAttributeChange('backgroundColorSlug', colorObject.slug);
      handleAttributeChange('backgroundColor', colorValue);
    } else {
      handleAttributeChange('backgroundColor', colorValue);
      handleAttributeChange('backgroundColorSlug', '');
    }

    // Clear gradients when setting solid color
    handleAttributeChange('gradient', '');
    handleAttributeChange('customGradient', '');
  };

  // Handle theme gradient change
  const handleThemeGradientChange = gradientValue => {
    handleAttributeChange('gradient', gradientValue);

    // Clear background color and custom gradient when setting theme gradient
    if (gradientValue) {
      handleAttributeChange('backgroundColor', '');
      handleAttributeChange('backgroundColorSlug', '');
      handleAttributeChange('customGradient', '');
    }
  };

  // Handle custom gradient change
  const handleCustomGradientChange = gradientValue => {
    handleAttributeChange('customGradient', gradientValue);

    // Clear background color and theme gradient when setting custom gradient
    if (gradientValue) {
      handleAttributeChange('backgroundColor', '');
      handleAttributeChange('backgroundColorSlug', '');
      handleAttributeChange('gradient', '');
    }
  };

  // Current values
  const currentBackgroundColor = getValue('backgroundColor');
  const currentGradient = getValue('gradient');
  const currentCustomGradient = getValue('customGradient');
  const currentBackgroundImage = getValue('backgroundImage');

  // Check what background type is currently active
  const hasBackgroundColor = currentBackgroundColor && !currentGradient && !currentCustomGradient;
  const hasThemeGradient = currentGradient && !currentBackgroundColor && !currentCustomGradient;
  const hasCustomGradient = currentCustomGradient && !currentBackgroundColor && !currentGradient;
  const hasBackgroundImage = currentBackgroundImage;
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.PanelBody, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Background'),
    initialOpen: false,
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
      className: "background-controls",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
        style: {
          marginBottom: '16px'
        },
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("p", {
          className: "components-base-control__label",
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Background Type')
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.ButtonGroup, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
            isSecondary: !hasBackgroundColor,
            isPrimary: hasBackgroundColor,
            onClick: () => {
              // Set to solid color mode
              handleAttributeChange('backgroundColor', colors[0]?.color || '#ffffff');
              handleAttributeChange('gradient', '');
              handleAttributeChange('customGradient', '');
            },
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Solid Color')
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
            isSecondary: !hasThemeGradient,
            isPrimary: hasThemeGradient,
            onClick: () => {
              // Set to theme gradient mode
              if (gradients.length > 0) {
                handleThemeGradientChange(gradients[0].gradient);
              }
            },
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Theme Gradient')
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
            isSecondary: !hasCustomGradient,
            isPrimary: hasCustomGradient,
            onClick: () => {
              // Set to custom gradient mode
              const defaultGradient = `linear-gradient(135deg, ${colors[0]?.color || '#000'} 0%, ${colors[1]?.color || '#fff'} 100%)`;
              handleCustomGradientChange(defaultGradient);
            },
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Custom Gradient')
          })]
        })]
      }), hasBackgroundColor && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
        style: {
          marginBottom: '16px'
        },
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.__experimentalPanelColorGradientSettings, {
          title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Background Color'),
          initialOpen: true,
          settings: [{
            colorValue: currentBackgroundColor,
            onColorChange: colorValue => {
              const colorObject = getColorObjectByValue(colorValue);
              handleBackgroundColorChange(colorValue, colorObject);
            },
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Background Color')
          }],
          colors: colors,
          __experimentalIsRenderedInSidebar: true,
          enableAlpha: true
        })
      }), hasThemeGradient && hasGradientSupport && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
        style: {
          marginBottom: '16px'
        },
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("p", {
          className: "components-base-control__label",
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Theme Gradients')
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
          style: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(40px, 1fr))',
            gap: '8px',
            marginBottom: '12px'
          },
          children: gradients.map((gradientOption, index) => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Tooltip, {
            text: gradientOption.name,
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("button", {
              className: `gradient-option ${currentGradient === gradientOption.gradient ? 'is-active' : ''}`,
              style: {
                background: gradientOption.gradient,
                height: '40px',
                border: currentGradient === gradientOption.gradient ? '2px solid #007cba' : '1px solid #ddd',
                borderRadius: '4px',
                cursor: 'pointer',
                padding: 0
              },
              onClick: () => handleThemeGradientChange(gradientOption.gradient)
            })
          }, index))
        })]
      }), hasCustomGradient && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
        style: {
          marginBottom: '16px'
        },
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_custom_gradient_builder__WEBPACK_IMPORTED_MODULE_6__.CustomGradientBuilder, {
          value: currentCustomGradient,
          onChange: handleCustomGradientChange,
          colors: colors,
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Custom Gradient'),
          onClear: () => handleCustomGradientChange('')
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
          style: {
            marginTop: '16px'
          },
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_custom_gradient_builder__WEBPACK_IMPORTED_MODULE_6__.GradientQuickPresets, {
            colors: colors,
            onSelect: handleCustomGradientChange
          })
        })]
      }), deviceType !== 'Desktop' && (currentBackgroundColor || currentGradient || currentCustomGradient) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
        className: "responsive-reset-control",
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
          isSecondary: true,
          isSmall: true,
          onClick: () => {
            handleAttributeChange('backgroundColor', '');
            handleAttributeChange('backgroundColorSlug', '');
            handleAttributeChange('gradient', '');
            handleAttributeChange('customGradient', '');
          },
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reset Background')
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("span", {
          className: "responsive-reset-help",
          children: deviceType === 'Tablet' ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Use desktop background') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Use tablet/desktop background')
        })]
      }), (hasBackgroundColor || hasThemeGradient || hasCustomGradient || hasBackgroundImage) && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
        style: {
          padding: '8px',
          background: '#f0f0f0',
          borderRadius: '4px',
          marginBottom: '16px',
          fontSize: '12px'
        },
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("strong", {
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Current Background:')
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("ul", {
          style: {
            margin: '4px 0 0 0',
            paddingLeft: '16px'
          },
          children: [hasBackgroundColor && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("li", {
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Solid Color')
          }), hasThemeGradient && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("li", {
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Theme Gradient')
          }), hasCustomGradient && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("li", {
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Custom Gradient')
          }), hasBackgroundImage && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("li", {
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Background Image')
          })]
        }), (hasBackgroundColor || hasThemeGradient || hasCustomGradient) && hasBackgroundImage && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("p", {
          style: {
            margin: '4px 0 0 0',
            fontStyle: 'italic'
          },
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Image will be layered on top of background')
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(BackgroundImageControl, {
        value: currentBackgroundImage,
        onChange: value => handleAttributeChange('backgroundImage', value),
        deviceType: deviceType
      }), currentBackgroundImage && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.Fragment, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedSelectControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Background Size'),
          value: getValue('backgroundSize'),
          options: [{
            value: 'auto',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Auto')
          }, {
            value: 'cover',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Cover')
          }, {
            value: 'contain',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Contain')
          }, {
            value: '100% 100%',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Stretch')
          }],
          onChange: value => handleAttributeChange('backgroundSize', value)
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedSelectControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Background Position'),
          value: getValue('backgroundPosition'),
          options: [{
            value: 'center center',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Center Center')
          }, {
            value: 'center top',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Center Top')
          }, {
            value: 'center bottom',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Center Bottom')
          }, {
            value: 'left top',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Left Top')
          }, {
            value: 'left center',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Left Center')
          }, {
            value: 'left bottom',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Left Bottom')
          }, {
            value: 'right top',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Right Top')
          }, {
            value: 'right center',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Right Center')
          }, {
            value: 'right bottom',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Right Bottom')
          }],
          onChange: value => handleAttributeChange('backgroundPosition', value)
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedSelectControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Background Repeat'),
          value: getValue('backgroundRepeat'),
          options: [{
            value: 'no-repeat',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('No Repeat')
          }, {
            value: 'repeat',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Repeat')
          }, {
            value: 'repeat-x',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Repeat X')
          }, {
            value: 'repeat-y',
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Repeat Y')
          }],
          onChange: value => handleAttributeChange('backgroundRepeat', value)
        }), deviceType !== 'Desktop' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
          className: "responsive-reset-control",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
            isSecondary: true,
            isSmall: true,
            onClick: () => {
              handleAttributeChange('backgroundSize', '');
              handleAttributeChange('backgroundPosition', '');
              handleAttributeChange('backgroundRepeat', '');
            },
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reset Image Properties')
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("span", {
            className: "responsive-reset-help",
            children: deviceType === 'Tablet' ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Use desktop properties') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Use tablet/desktop properties')
          })]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
        style: {
          marginTop: '16px'
        },
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("p", {
          className: "components-base-control__label",
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Quick Actions')
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
          style: {
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap'
          },
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
            isSecondary: true,
            isSmall: true,
            onClick: () => {
              handleAttributeChange('backgroundColor', '');
              handleAttributeChange('backgroundColorSlug', '');
              handleAttributeChange('gradient', '');
              handleAttributeChange('customGradient', '');
              handleAttributeChange('backgroundImage', '');
            },
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Clear All')
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
            isSecondary: true,
            isSmall: true,
            onClick: () => {
              handleAttributeChange('backgroundColor', 'transparent');
              handleAttributeChange('gradient', '');
              handleAttributeChange('customGradient', '');
              handleAttributeChange('backgroundColorSlug', '');
            },
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Transparent')
          }), colors.length >= 2 && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
            isSecondary: true,
            isSmall: true,
            onClick: () => {
              const randomGradient = `linear-gradient(135deg, ${colors[0].color} 0%, ${colors[1].color} 100%)`;
              handleCustomGradientChange(randomGradient);
            },
            children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Primary Gradient')
          })]
        })]
      })]
    })
  });
}
function TypographyPanel({
  attributes,
  setAttributes,
  deviceType,
  getValue,
  handleAttributeChange
}) {
  // Get theme colors
  const colors = (0,_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.useSetting)('color.palette') || [];

  // Convert hex value to color object from palette
  const getColorObjectByValue = colorValue => {
    return (0,_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.getColorObjectByColorValue)(colors, colorValue);
  };

  // Handle text color change
  const handleTextColorChange = (colorValue, colorName) => {
    // Store both the color class name and the color value
    if (colorName) {
      handleAttributeChange('textColorSlug', colorName);
      handleAttributeChange('textColor', colorValue);
    } else {
      handleAttributeChange('textColor', colorValue);
      handleAttributeChange('textColorSlug', '');
    }
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.PanelBody, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Typography'),
    initialOpen: false,
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
      className: "typography-controls",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.PanelColorSettings, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Text Color'),
        initialOpen: false,
        colorSettings: [{
          value: getValue('textColor'),
          onChange: colorValue => {
            const colorObject = getColorObjectByValue(colorValue);
            handleTextColorChange(colorValue, colorObject?.slug);
          },
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Text Color')
        }],
        colors: colors
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedDimensionControl, {
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Font Size'),
        value: getValue('fontSize'),
        onChange: value => handleAttributeChange('fontSize', value),
        units: [{
          value: 'px',
          label: 'px'
        }, {
          value: 'em',
          label: 'em'
        }, {
          value: 'rem',
          label: 'rem'
        }],
        fullWidthUnitSelector: true
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedSelectControl, {
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Font Weight'),
        value: getValue('fontWeight'),
        options: [{
          value: '',
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Default')
        }, {
          value: '300',
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Light (300)')
        }, {
          value: '400',
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Regular (400)')
        }, {
          value: '500',
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Medium (500)')
        }, {
          value: '600',
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Semi-Bold (600)')
        }, {
          value: '700',
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Bold (700)')
        }, {
          value: '800',
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Extra-Bold (800)')
        }],
        onChange: value => handleAttributeChange('fontWeight', value)
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedSelectControl, {
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Text Align'),
        value: getValue('textAlign'),
        options: [{
          value: '',
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Default')
        }, {
          value: 'left',
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Left')
        }, {
          value: 'center',
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Center')
        }, {
          value: 'right',
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Right')
        }, {
          value: 'justify',
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Justify')
        }],
        onChange: value => handleAttributeChange('textAlign', value)
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedDimensionControl, {
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Line Height'),
        value: getValue('lineHeight'),
        onChange: value => handleAttributeChange('lineHeight', value),
        step: .1,
        units: [{
          value: '',
          label: 'x'
        }, {
          value: 'px',
          label: 'px'
        }, {
          value: 'em',
          label: 'em'
        }, {
          value: 'rem',
          label: 'rem'
        }],
        fullWidthUnitSelector: true
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedDimensionControl, {
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Letter Spacing'),
        value: getValue('letterSpacing'),
        onChange: value => handleAttributeChange('letterSpacing', value),
        units: [{
          value: 'px',
          label: 'px'
        }, {
          value: 'em',
          label: 'em'
        }],
        fullWidthUnitSelector: true
      })]
    })
  });
}
function PaddingPanel({
  attributes,
  setAttributes,
  deviceType,
  getValue,
  handleAttributeChange
}) {
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.PanelBody, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Padding'),
    initialOpen: false,
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
      className: "padding-controls",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedDimensionControl, {
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Padding Top'),
        value: getValue('paddingTop'),
        onChange: value => handleAttributeChange('paddingTop', value),
        units: UNITS_MARGIN_PADDING,
        min: 0,
        fullWidthUnitSelector: true
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedDimensionControl, {
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Padding Right'),
        value: getValue('paddingRight'),
        onChange: value => handleAttributeChange('paddingRight', value),
        units: UNITS_MARGIN_PADDING,
        min: 0,
        fullWidthUnitSelector: true
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedDimensionControl, {
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Padding Bottom'),
        value: getValue('paddingBottom'),
        onChange: value => handleAttributeChange('paddingBottom', value),
        units: UNITS_MARGIN_PADDING,
        min: 0,
        fullWidthUnitSelector: true
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedDimensionControl, {
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Padding Left'),
        value: getValue('paddingLeft'),
        onChange: value => handleAttributeChange('paddingLeft', value),
        units: UNITS_MARGIN_PADDING,
        min: 0,
        fullWidthUnitSelector: true
      })]
    })
  });
}

/**
 * Border Settings Panel Component
 */
function BorderPanel({
  attributes,
  setAttributes,
  deviceType,
  getValue,
  handleAttributeChange
}) {
  // Get theme colors
  const colors = (0,_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.useSetting)('color.palette') || [];

  // Convert hex value to color object from palette
  const getColorObjectByValue = colorValue => {
    return (0,_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.getColorObjectByColorValue)(colors, colorValue);
  };

  // Handle border color change
  const handleBorderColorChange = (colorValue, colorName) => {
    // Store both the color class name and the color value
    if (colorName) {
      handleAttributeChange('borderColorSlug', colorName);
      handleAttributeChange('borderColor', colorValue);
    } else {
      handleAttributeChange('borderColor', colorValue);
      handleAttributeChange('borderColorSlug', '');
    }
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.PanelBody, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Border'),
    initialOpen: false,
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
      className: "border-controls",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedSelectControl, {
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Border Style'),
        value: getValue('borderStyle'),
        options: BORDER_STYLE_OPTIONS,
        onChange: value => handleAttributeChange('borderStyle', value)
      }), getValue('borderStyle') !== 'none' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.Fragment, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.PanelColorSettings, {
          title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Border Color'),
          initialOpen: false,
          colorSettings: [{
            value: getValue('borderColor'),
            onChange: colorValue => {
              const colorObject = getColorObjectByValue(colorValue);
              handleBorderColorChange(colorValue, colorObject?.slug);
            },
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Border Color')
          }],
          colors: colors
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedDimensionControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Border Width Top'),
          value: getValue('borderWidthTop'),
          onChange: value => handleAttributeChange('borderWidthTop', value),
          units: [{
            value: 'px',
            label: 'px'
          }],
          min: 0,
          max: 20,
          fullWidthUnitSelector: false
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedDimensionControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Border Width Right'),
          value: getValue('borderWidthRight'),
          onChange: value => handleAttributeChange('borderWidthRight', value),
          units: [{
            value: 'px',
            label: 'px'
          }],
          min: 0,
          max: 20,
          fullWidthUnitSelector: false
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedDimensionControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Border Width Bottom'),
          value: getValue('borderWidthBottom'),
          onChange: value => handleAttributeChange('borderWidthBottom', value),
          units: [{
            value: 'px',
            label: 'px'
          }],
          min: 0,
          max: 20,
          fullWidthUnitSelector: false
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedDimensionControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Border Width Left'),
          value: getValue('borderWidthLeft'),
          onChange: value => handleAttributeChange('borderWidthLeft', value),
          units: [{
            value: 'px',
            label: 'px'
          }],
          min: 0,
          max: 20,
          fullWidthUnitSelector: false
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedDimensionControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Border Radius'),
          value: getValue('borderRadius'),
          onChange: value => handleAttributeChange('borderRadius', value),
          units: [{
            value: 'px',
            label: 'px'
          }, {
            value: '%',
            label: '%'
          }],
          min: 0,
          fullWidthUnitSelector: true
        })]
      })]
    })
  });
}

/**
 * Shadow Settings Panel Component
 */
function ShadowPanel({
  attributes,
  setAttributes,
  deviceType,
  getValue,
  handleAttributeChange
}) {
  // Get theme colors
  const colors = (0,_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.useSetting)('color.palette') || [];

  // Convert hex value to color object from palette
  const getColorObjectByValue = colorValue => {
    return (0,_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.getColorObjectByColorValue)(colors, colorValue);
  };

  // Handle shadow color change
  const handleShadowColorChange = (colorValue, colorName) => {
    // Store both the color class name and the color value
    if (colorName) {
      handleAttributeChange('shadowColorSlug', colorName);
      handleAttributeChange('shadowColor', colorValue);
    } else {
      handleAttributeChange('shadowColor', colorValue);
      handleAttributeChange('shadowColorSlug', '');
    }
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.PanelBody, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Shadow'),
    initialOpen: false,
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
      className: "shadow-controls",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.ToggleControl, {
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Enable Shadow'),
        checked: getValue('enableShadow'),
        onChange: value => handleAttributeChange('enableShadow', value)
      }), getValue('enableShadow') && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.Fragment, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.PanelColorSettings, {
          title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Shadow Color'),
          initialOpen: false,
          colorSettings: [{
            value: getValue('shadowColor'),
            onChange: colorValue => {
              const colorObject = getColorObjectByValue(colorValue);
              handleShadowColorChange(colorValue, colorObject?.slug);
            },
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Shadow Color')
          }],
          colors: colors
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedRangeControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Shadow Horizontal Offset'),
          value: getValue('shadowHorizontal'),
          onChange: value => handleAttributeChange('shadowHorizontal', value),
          min: -50,
          max: 50,
          allowReset: true,
          resetFallbackValue: 0,
          withInputField: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedRangeControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Shadow Vertical Offset'),
          value: getValue('shadowVertical'),
          onChange: value => handleAttributeChange('shadowVertical', value),
          min: -50,
          max: 50,
          allowReset: true,
          resetFallbackValue: 0,
          withInputField: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedRangeControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Shadow Blur'),
          value: getValue('shadowBlur'),
          onChange: value => handleAttributeChange('shadowBlur', value),
          min: 0,
          max: 100,
          allowReset: true,
          resetFallbackValue: 5,
          withInputField: true
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedRangeControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Shadow Spread'),
          value: getValue('shadowSpread'),
          onChange: value => handleAttributeChange('shadowSpread', value),
          min: -50,
          max: 50,
          allowReset: true,
          resetFallbackValue: 0,
          withInputField: true
        })]
      })]
    })
  });
}

/**
 * Content Alignment Panel Component
 */
function ContentAlignmentPanel({
  attributes,
  setAttributes,
  deviceType,
  getValue,
  handleAttributeChange,
  initialOpen = false,
  clientId
}) {
  // ===== AUTOMATIC SWAP LOGIC =====
  const [previousFlexDirection, setPreviousFlexDirection] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useState)(null);

  // Display options
  const displayOptions = [{
    value: 'block',
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Block'),
    icon: 'block-default'
  }, {
    value: 'flex',
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Flex'),
    icon: 'layout'
  }, {
    value: 'none',
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('None'),
    icon: 'hidden'
  }];

  // Flex Wrap options
  const flexWrapOptions = [{
    value: 'wrap',
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Wrap'),
    icon: 'editor-justify'
  }, {
    value: 'nowrap',
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('No Wrap'),
    icon: 'minus'
  }];

  // Overflow options
  const overflowOptions = [{
    value: 'visible',
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Visible')
  }, {
    value: 'hidden',
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Hidden')
  }, {
    value: 'clip',
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Clip')
  }];
  const currentDisplay = getValue('display');
  const currentFlexWrap = getValue('flexWrap');
  const currentFlexDirection = getValue('flexDirection');
  const currentVertical = getValue('contentVerticalAlign');
  const currentHorizontal = getValue('contentHorizontalAlign');
  const currentOverflow = getValue('overflow');

  // Determine axis mapping for intelligent option filtering
  const isHorizontalMainAxis = currentDisplay === 'flex' && (currentFlexDirection === 'row' || currentFlexDirection === 'row-reverse' || !currentFlexDirection);
  const isVerticalMainAxis = currentDisplay === 'flex' && (currentFlexDirection === 'column' || currentFlexDirection === 'column-reverse');

  // ===== AUTOMATIC SWAP + INTELLIGENT VALUE RESET =====

  // Track flex-direction changes and automatically swap alignment values + reset invalid ones
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useEffect)(() => {
    if (previousFlexDirection === null) {
      // First render - just store current direction
      setPreviousFlexDirection(currentFlexDirection);
      return;
    }
    if (previousFlexDirection !== currentFlexDirection) {
      const wasRowBased = !previousFlexDirection || previousFlexDirection === 'row' || previousFlexDirection === 'row-reverse';
      const isNowRowBased = !currentFlexDirection || currentFlexDirection === 'row' || currentFlexDirection === 'row-reverse';

      // Only process when switching between row-based and column-based
      if (wasRowBased !== isNowRowBased) {
        console.log(`[Swap] Flex direction changed: ${previousFlexDirection} → ${currentFlexDirection}`);

        // Get current values
        const currentHorizontal = getValue('contentHorizontalAlign');
        const currentVertical = getValue('contentVerticalAlign');
        console.log(`[Swap] Before: horizontal(${currentHorizontal}) + vertical(${currentVertical})`);

        // Define valid values for main axis (can have space-*) and cross axis (can have stretch)
        const spaceValues = ['space-between', 'space-around', 'space-evenly'];
        const stretchValue = 'stretch';
        const basicValues = ['flex-start', 'center', 'flex-end'];

        // Determine new values based on new axis roles
        let newHorizontalValue = currentVertical;
        let newVerticalValue = currentHorizontal;

        // Reset invalid values for new axis roles
        if (isNowRowBased) {
          // Now row-based: horizontal = main axis, vertical = cross axis
          if (spaceValues.includes(newVerticalValue)) {
            console.log(`[Reset] Vertical ${newVerticalValue} invalid for cross axis → flex-start`);
            newVerticalValue = 'flex-start';
          }
          if (newHorizontalValue === stretchValue) {
            console.log(`[Reset] Horizontal ${newHorizontalValue} invalid for main axis → flex-start`);
            newHorizontalValue = 'flex-start';
          }
        } else {
          // Now column-based: vertical = main axis, horizontal = cross axis
          if (spaceValues.includes(newHorizontalValue)) {
            console.log(`[Reset] Horizontal ${newHorizontalValue} invalid for cross axis → flex-start`);
            newHorizontalValue = 'flex-start';
          }
          if (newVerticalValue === stretchValue) {
            console.log(`[Reset] Vertical ${newVerticalValue} invalid for main axis → flex-start`);
            newVerticalValue = 'flex-start';
          }
        }
        console.log(`[Swap] After: horizontal(${newHorizontalValue}) + vertical(${newVerticalValue})`);

        // Apply the swapped and validated values
        handleAttributeChange('contentHorizontalAlign', newHorizontalValue);
        handleAttributeChange('contentVerticalAlign', newVerticalValue);
      }

      // Update previous direction
      setPreviousFlexDirection(currentFlexDirection);
    }
  }, [currentFlexDirection, previousFlexDirection]);

  // Horizontal options - intelligent filtering based on axis role
  const getHorizontalAlignOptions = () => {
    const baseOptions = [{
      value: 'flex-start',
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Left'),
      icon: 'align-left'
    }, {
      value: 'center',
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Center'),
      icon: 'align-center'
    }, {
      value: 'flex-end',
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Right'),
      icon: 'align-right'
    }];
    if (isHorizontalMainAxis) {
      // Horizontal is main axis (row direction) - add space-* options
      baseOptions.push({
        value: 'space-between',
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Space Between'),
        icon: _icons__WEBPACK_IMPORTED_MODULE_8__["default"].spaceBetween
      }, {
        value: 'space-around',
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Space Around'),
        icon: _icons__WEBPACK_IMPORTED_MODULE_8__["default"].spaceAround
      }, {
        value: 'space-evenly',
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Space Evenly'),
        icon: _icons__WEBPACK_IMPORTED_MODULE_8__["default"].spaceEvenly
      });
    } else if (currentDisplay === 'flex') {
      // Horizontal is cross axis (column direction) - add stretch
      baseOptions.push({
        value: 'stretch',
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Stretch'),
        icon: 'editor-expand'
      });
    }
    return baseOptions;
  };

  // Vertical options - intelligent filtering based on axis role
  const getVerticalAlignOptions = () => {
    const baseOptions = [{
      value: 'flex-start',
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Top'),
      icon: 'arrow-up-alt2'
    }, {
      value: 'center',
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Center'),
      icon: 'minus'
    }, {
      value: 'flex-end',
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Bottom'),
      icon: 'arrow-down-alt2'
    }];
    if (isVerticalMainAxis) {
      // Vertical is main axis (column direction) - add space-* options with vertical icons
      baseOptions.push({
        value: 'space-between',
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Space Between'),
        icon: _icons__WEBPACK_IMPORTED_MODULE_8__["default"].spaceBetweenVertical
      }, {
        value: 'space-around',
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Space Around'),
        icon: _icons__WEBPACK_IMPORTED_MODULE_8__["default"].spaceAroundVertical
      }, {
        value: 'space-evenly',
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Space Evenly'),
        icon: _icons__WEBPACK_IMPORTED_MODULE_8__["default"].spaceEvenlyVertical
      });
    } else if (currentDisplay === 'flex') {
      // Vertical is cross axis (row direction) - add stretch
      baseOptions.push({
        value: 'stretch',
        label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Stretch'),
        icon: 'editor-expand'
      });
    }
    return baseOptions;
  };
  const horizontalAlignOptions = getHorizontalAlignOptions();
  const verticalAlignOptions = getVerticalAlignOptions();
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.PanelBody, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Content Alignment'),
    initialOpen: initialOpen,
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
      style: {
        marginBottom: '16px'
      },
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("label", {
        style: {
          display: 'block',
          marginBottom: '8px',
          fontSize: '11px',
          fontWeight: '500',
          textTransform: 'uppercase'
        },
        children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Display Type')
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
        style: {
          display: 'flex',
          gap: '4px'
        },
        children: displayOptions.map(option => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
          icon: option.icon,
          label: option.label,
          isPressed: currentDisplay === option.value,
          onClick: () => handleAttributeChange('display', option.value),
          style: {
            flex: 1
          }
        }, option.value))
      })]
    }), currentDisplay === 'flex' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.Fragment, {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
        style: {
          marginBottom: '16px'
        },
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("label", {
          style: {
            display: 'block',
            marginBottom: '8px',
            fontSize: '11px',
            fontWeight: '500',
            textTransform: 'uppercase'
          },
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Flex Direction')
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
          style: {
            display: 'flex',
            gap: '4px',
            flexWrap: 'wrap'
          },
          children: flexDirectionOptions.map(option => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
            icon: option.icon,
            label: option.label,
            isPressed: currentFlexDirection === option.value,
            onClick: () => handleAttributeChange('flexDirection', option.value),
            style: {
              flex: '1 1 calc(50% - 2px)',
              minWidth: '80px'
            }
          }, option.value))
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("p", {
          style: {
            fontSize: '11px',
            color: '#757575',
            fontStyle: 'italic',
            marginTop: '8px',
            marginBottom: '0'
          },
          children: [currentFlexDirection === 'row' && (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Elements flow left to right'), currentFlexDirection === 'row-reverse' && (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Elements flow right to left'), currentFlexDirection === 'column' && (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Elements flow top to bottom'), currentFlexDirection === 'column-reverse' && (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Elements flow bottom to top')]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
        style: {
          marginBottom: '16px'
        },
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("label", {
          style: {
            display: 'block',
            marginBottom: '8px',
            fontSize: '11px',
            fontWeight: '500',
            textTransform: 'uppercase'
          },
          children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Flex Wrap')
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
          style: {
            display: 'flex',
            gap: '4px'
          },
          children: flexWrapOptions.map(option => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
            icon: option.icon,
            label: option.label,
            isPressed: currentFlexWrap === option.value,
            onClick: () => handleAttributeChange('flexWrap', option.value),
            style: {
              flex: 1
            }
          }, option.value))
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("p", {
          style: {
            fontSize: '11px',
            color: '#757575',
            fontStyle: 'italic',
            marginTop: '8px',
            marginBottom: '0'
          },
          children: currentFlexWrap === 'nowrap' ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Elements will not wrap to new line') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Elements will wrap to new line when needed')
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_gap_control__WEBPACK_IMPORTED_MODULE_5__.GapControl, {
        value: getValue('gap'),
        onChange: value => handleAttributeChange('gap', value),
        clientId: clientId,
        getValue: getValue,
        handleAttributeChange: handleAttributeChange
      })]
    }), currentDisplay === 'flex' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
      style: {
        marginBottom: '16px'
      },
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("label", {
        style: {
          display: 'block',
          marginBottom: '8px',
          fontSize: '11px',
          fontWeight: '500',
          textTransform: 'uppercase'
        },
        children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Vertical Align')
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
        style: {
          display: 'flex',
          gap: '4px'
        },
        children: verticalAlignOptions.map(option => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
          icon: option.icon,
          label: option.label,
          isPressed: currentVertical === option.value,
          onClick: () => handleAttributeChange('contentVerticalAlign', option.value),
          style: {
            flex: 1
          }
        }, option.value))
      })]
    }), currentDisplay === 'flex' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
      style: {
        marginBottom: '16px'
      },
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("label", {
        style: {
          display: 'block',
          marginBottom: '8px',
          fontSize: '11px',
          fontWeight: '500',
          textTransform: 'uppercase'
        },
        children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Horizontal Align')
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
        style: {
          display: 'flex',
          gap: '4px'
        },
        children: horizontalAlignOptions.map(option => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Button, {
          icon: option.icon,
          label: option.label,
          isPressed: currentHorizontal === option.value,
          onClick: () => handleAttributeChange('contentHorizontalAlign', option.value),
          style: {
            flex: 1
          }
        }, option.value))
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
      style: {
        marginBottom: '16px'
      },
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("label", {
        style: {
          display: 'block',
          marginBottom: '8px',
          fontSize: '11px',
          fontWeight: '500',
          textTransform: 'uppercase'
        },
        children: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Overflow')
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_optimized_components__WEBPACK_IMPORTED_MODULE_4__.OptimizedSelectControl, {
        value: currentOverflow,
        onChange: value => handleAttributeChange('overflow', value),
        options: overflowOptions
      })]
    })]
  });
}

/***/ },

/***/ "./src/wrap-unwrap.js"
/*!****************************!*\
  !*** ./src/wrap-unwrap.js ***!
  \****************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   extractContextFromBlockId: () => (/* binding */ extractContextFromBlockId),
/* harmony export */   generateUniquePostId: () => (/* binding */ generateUniquePostId),
/* harmony export */   getAllConstructorIds: () => (/* binding */ getAllConstructorIds),
/* harmony export */   getContextInfo: () => (/* binding */ getContextInfo),
/* harmony export */   initializeWrapUnwrap: () => (/* binding */ initializeWrapUnwrap),
/* harmony export */   isDuplicateId: () => (/* binding */ isDuplicateId),
/* harmony export */   unwrapFromConstructor: () => (/* binding */ unwrapFromConstructor),
/* harmony export */   updateConstructorBlockIds: () => (/* binding */ updateConstructorBlockIds),
/* harmony export */   wrapInConstructor: () => (/* binding */ wrapInConstructor)
/* harmony export */ });
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/block-editor */ "@wordpress/block-editor");
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _wordpress_blocks__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/blocks */ "@wordpress/blocks");
/* harmony import */ var _wordpress_blocks__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_wordpress_blocks__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @wordpress/data */ "@wordpress/data");
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_wordpress_data__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__);
/* harmony import */ var _wordpress_compose__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @wordpress/compose */ "@wordpress/compose");
/* harmony import */ var _wordpress_compose__WEBPACK_IMPORTED_MODULE_6___default = /*#__PURE__*/__webpack_require__.n(_wordpress_compose__WEBPACK_IMPORTED_MODULE_6__);
/* harmony import */ var _wordpress_hooks__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @wordpress/hooks */ "@wordpress/hooks");
/* harmony import */ var _wordpress_hooks__WEBPACK_IMPORTED_MODULE_7___default = /*#__PURE__*/__webpack_require__.n(_wordpress_hooks__WEBPACK_IMPORTED_MODULE_7__);
/* harmony import */ var _icons__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./icons */ "./src/icons.js");
/* harmony import */ var _block_json__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ./block.json */ "./src/block.json");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__);
/**
 * Wrap/Unwrap functionality + Sync Pattern ID Management
 * Complete version with fixed REST API communication
 */












// ============================================================================
// ID MANAGEMENT FUNCTIONS
// ============================================================================

function getAllConstructorIds() {
  try {
    const blockEditorSelect = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.select)('core/block-editor');
    if (!blockEditorSelect || !blockEditorSelect.getBlocks) {
      return [];
    }
    const allBlocks = blockEditorSelect.getBlocks();
    const constructorIds = [];
    function extractIds(blocks) {
      if (!Array.isArray(blocks)) return;
      blocks.forEach(block => {
        if (block && block.name === 'arcanov/constructor' && block.attributes && block.attributes.blockId) {
          constructorIds.push(block.attributes.blockId);
        }
        if (block.innerBlocks && block.innerBlocks.length > 0) {
          extractIds(block.innerBlocks);
        }
      });
    }
    extractIds(allBlocks);
    return constructorIds;
  } catch (error) {
    console.warn('getAllConstructorIds error:', error);
    return [];
  }
}
function getContextInfo() {
  try {
    const editorSelect = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.select)('core/editor');
    if (!editorSelect) {
      return {
        id: 'global',
        type: 'editor',
        postType: 'unknown'
      };
    }
    const {
      getCurrentPostId,
      getCurrentPostType
    } = editorSelect;
    if (!getCurrentPostId || !getCurrentPostType) {
      return {
        id: 'global',
        type: 'editor',
        postType: 'unknown'
      };
    }
    const postId = getCurrentPostId();
    const postType = getCurrentPostType();
    let contextType = 'post';
    if (postType === 'wp_block') {
      contextType = 'pattern';
    } else if (postType === 'wp_template' || postType === 'wp_template_part') {
      contextType = 'template';
    }
    return {
      id: postId || 'global',
      type: contextType,
      postType: postType
    };
  } catch (error) {
    console.warn('getContextInfo error:', error);
    return {
      id: 'global',
      type: 'unknown',
      postType: 'unknown'
    };
  }
}
function generateUniquePostId(customContextId = null) {
  const contextId = customContextId || getContextInfo().id;
  const sanitizedContextId = String(contextId).replace(/[^a-z0-9-]+/gi, '-');
  const idPrefix = `cnstr-${sanitizedContextId}-`;
  const allIds = getAllConstructorIds();
  const numbersInCurrentContext = allIds.filter(id => id.startsWith(idPrefix)).map(id => {
    const match = id.match(new RegExp(`^${idPrefix}(\\d+)$`));
    return match ? parseInt(match[1], 10) : -1;
  }).filter(num => num >= 0);
  let nextNumber = 0;
  if (numbersInCurrentContext.length > 0) {
    nextNumber = Math.max(...numbersInCurrentContext) + 1;
  }
  return `${idPrefix}${nextNumber}`;
}
function isDuplicateId(blockId, currentClientId) {
  try {
    const {
      getBlocks
    } = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.select)('core/block-editor');
    if (!getBlocks) return false;
    const allBlocks = getBlocks();
    let count = 0;
    function checkBlocks(blocks) {
      if (!Array.isArray(blocks)) return;
      blocks.forEach(block => {
        if (block && block.name === 'arcanov/constructor' && block.attributes && block.attributes.blockId === blockId && block.clientId !== currentClientId) {
          count++;
        }
        if (block.innerBlocks && block.innerBlocks.length > 0) {
          checkBlocks(block.innerBlocks);
        }
      });
    }
    checkBlocks(allBlocks);
    return count > 0;
  } catch (error) {
    console.warn('isDuplicateId error:', error);
    return false;
  }
}
function extractContextFromBlockId(blockId) {
  if (!blockId || !blockId.startsWith('cnstr-')) return null;
  const match = blockId.match(/^cnstr-([^-]+)-/);
  return match ? match[1] : null;
}

// ============================================================================
// SYNC PATTERN ID UPDATE FUNCTION
// ============================================================================

function updateConstructorBlockIds(blocks, newContextId, recursive = true) {
  try {
    const {
      updateBlockAttributes
    } = wp.data.dispatch('core/block-editor');
    const {
      getBlock
    } = wp.data.select('core/block-editor');
    const blockEditorDispatch = updateBlockAttributes ? null : (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.dispatch)('core/block-editor');
    const blockEditorSelect = getBlock ? null : (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.select)('core/block-editor');
    if (!updateBlockAttributes && (!blockEditorDispatch || !blockEditorSelect)) {
      console.warn('Block editor not available');
      return 0;
    }
    const finalUpdateAttributes = updateBlockAttributes || blockEditorDispatch?.updateBlockAttributes;
    const finalGetBlock = getBlock || blockEditorSelect?.getBlock;
    if (!finalUpdateAttributes || !finalGetBlock) {
      return 0;
    }
    const sanitizedContextId = String(newContextId).replace(/[^a-z0-9-]+/gi, '-');
    const idPrefix = `cnstr-${sanitizedContextId}-`;
    const allIds = getAllConstructorIds();
    const existingNumbers = allIds.filter(id => id.startsWith(idPrefix)).map(id => {
      const match = id.match(new RegExp(`^${idPrefix}(\\d+)$`));
      return match ? parseInt(match[1], 10) : -1;
    }).filter(num => num >= 0);
    let nextNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 0;
    const updates = [];
    function processBlocks(blockList) {
      if (!Array.isArray(blockList)) return;
      blockList.forEach(block => {
        if (!block || !block.name || !block.attributes || !block.clientId) {
          return;
        }
        if (block.name === 'arcanov/constructor') {
          const oldId = block.attributes.blockId;
          if (!oldId) {
            console.warn(`Constructor block ${block.clientId} has no blockId, skipping`);
            return;
          }
          const oldContext = extractContextFromBlockId(oldId);
          if (oldContext !== sanitizedContextId) {
            const newId = `${idPrefix}${nextNumber}`;
            updates.push({
              clientId: block.clientId,
              oldId: oldId,
              newId: newId
            });
            nextNumber++;
          }
        }
        if (recursive && block.innerBlocks && Array.isArray(block.innerBlocks) && block.innerBlocks.length > 0) {
          processBlocks(block.innerBlocks);
        }
      });
    }
    processBlocks(blocks);
    if (updates.length > 0) {
      console.log(`Updating ${updates.length} Constructor IDs to context: ${newContextId}`);
      let successCount = 0;
      let failCount = 0;
      updates.forEach(update => {
        try {
          const block = finalGetBlock(update.clientId);
          if (!block) {
            console.warn(`Block ${update.clientId} not found, skipping`);
            failCount++;
            return;
          }
          if (block.name !== 'arcanov/constructor') {
            console.warn(`Block ${update.clientId} is not a Constructor block, skipping`);
            failCount++;
            return;
          }
          finalUpdateAttributes(update.clientId, {
            blockId: update.newId
          });
          console.log(`  ${update.oldId} -> ${update.newId}`);
          successCount++;
        } catch (error) {
          console.error(`Error updating ${update.clientId}:`, error.message);
          failCount++;
        }
      });
      console.log(`Updated ${successCount}/${updates.length} Constructor IDs (${failCount} failed)`);
      setTimeout(() => {
        let verifiedCount = 0;
        updates.forEach(update => {
          try {
            const block = finalGetBlock(update.clientId);
            if (block && block.attributes && block.attributes.blockId === update.newId) {
              verifiedCount++;
            } else if (block) {
              console.error(`VERIFY FAILED: ${update.clientId} - Expected: ${update.newId}, Got: ${block.attributes.blockId}`);
            }
          } catch (error) {
            console.error(`VERIFY ERROR: ${update.clientId}`, error.message);
          }
        });
        if (verifiedCount === successCount) {
          console.log(`VERIFICATION: All ${verifiedCount} IDs confirmed updated`);
        } else {
          console.error(`VERIFICATION: Only ${verifiedCount}/${successCount} IDs confirmed`);
        }
      }, 200);
      if (successCount > 0) {
        const {
          createNotice
        } = wp.data.dispatch('core/notices');
        if (createNotice) {
          createNotice('info', `Updated ${successCount} Constructor ID${successCount > 1 ? 's' : ''}. Save to apply changes!`, {
            type: 'snackbar',
            isDismissible: true
          });
        }
      }
    }
    return updates.length;
  } catch (error) {
    console.error('updateConstructorBlockIds error:', error);
    return 0;
  }
}

// ============================================================================
// SYNC PATTERN MONITORING
// ============================================================================

function initializeSyncPatternMonitoring() {
  let previousContext = null;
  let isProcessing = false;
  let blockCount = 0;
  const unsubscribe = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.subscribe)(() => {
    if (isProcessing) return;
    try {
      const currentContext = getContextInfo();
      const blockEditorSelect = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.select)('core/block-editor');
      if (!blockEditorSelect || !blockEditorSelect.getBlocks) return;
      const currentBlocks = blockEditorSelect.getBlocks();
      if (!Array.isArray(currentBlocks)) return;
      const currentBlockCount = currentBlocks.length;
      const contextChanged = previousContext && (previousContext.id !== currentContext.id || previousContext.type !== currentContext.type);
      const blockCountChanged = blockCount !== currentBlockCount;
      if (contextChanged) {
        isProcessing = true;
        console.log(`Context: ${previousContext.type}(${previousContext.id}) -> ${currentContext.type}(${currentContext.id})`);
        setTimeout(() => {
          try {
            const freshBlocks = blockEditorSelect.getBlocks();
            if (Array.isArray(freshBlocks)) {
              updateConstructorBlockIds(freshBlocks, currentContext.id);
            }
          } catch (error) {
            console.error('Error updating IDs after context change:', error);
          } finally {
            isProcessing = false;
          }
        }, 300);
      } else if (blockCountChanged && previousContext) {
        const hasConstructorBlocks = currentBlocks.some(block => block && block.name === 'arcanov/constructor');
        if (!hasConstructorBlocks) {
          previousContext = {
            ...currentContext
          };
          blockCount = currentBlockCount;
          return;
        }
        const needsUpdate = currentBlocks.some(block => {
          if (block && block.name === 'arcanov/constructor' && block.attributes && block.attributes.blockId) {
            const blockContext = extractContextFromBlockId(block.attributes.blockId);
            const currentSanitized = String(currentContext.id).replace(/[^a-z0-9-]+/gi, '-');
            return blockContext !== currentSanitized;
          }
          return false;
        });
        if (needsUpdate) {
          isProcessing = true;
          console.log(`Block count changed (${blockCount} -> ${currentBlockCount}), checking IDs...`);
          setTimeout(() => {
            try {
              const freshBlocks = blockEditorSelect.getBlocks();
              if (Array.isArray(freshBlocks)) {
                updateConstructorBlockIds(freshBlocks, currentContext.id);
              }
            } catch (error) {
              console.error('Error updating IDs after block count change:', error);
            } finally {
              isProcessing = false;
            }
          }, 500);
        }
      }
      previousContext = {
        ...currentContext
      };
      blockCount = currentBlockCount;
    } catch (error) {
      console.error('Error in sync pattern monitoring:', error);
      isProcessing = false;
    }
  });
  console.log('Sync Pattern Monitoring initialized');
  return unsubscribe;
}

// ============================================================================
// WRAP/UNWRAP FUNCTIONS
// ============================================================================

const wrapInConstructor = clientIds => {
  try {
    const {
      getBlocksByClientId
    } = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.select)('core/block-editor');
    const {
      replaceBlocks
    } = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.dispatch)('core/block-editor');
    if (!getBlocksByClientId || !replaceBlocks) return;
    const originalBlocks = getBlocksByClientId(clientIds);
    if (!originalBlocks || originalBlocks.length === 0) return;
    const clonedInnerBlocks = originalBlocks.map(block => (0,_wordpress_blocks__WEBPACK_IMPORTED_MODULE_3__.cloneBlock)(block));
    const uniqueId = generateUniquePostId();
    const constructorBlock = (0,_wordpress_blocks__WEBPACK_IMPORTED_MODULE_3__.createBlock)(_block_json__WEBPACK_IMPORTED_MODULE_9__.name, {
      blockId: uniqueId,
      position: 'relative',
      display: 'block'
    }, clonedInnerBlocks);
    replaceBlocks(clientIds, [constructorBlock]);
    console.log(`Wrapped ${clientIds.length} block(s) with ID: ${uniqueId}`);
  } catch (error) {
    console.error('Constructor wrap error:', error);
  }
};
const unwrapFromConstructor = clientId => {
  try {
    const {
      getBlock
    } = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.select)('core/block-editor');
    const {
      replaceBlocks
    } = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.dispatch)('core/block-editor');
    if (!getBlock || !replaceBlocks) return;
    const constructorBlock = getBlock(clientId);
    if (!constructorBlock || constructorBlock.name !== _block_json__WEBPACK_IMPORTED_MODULE_9__.name) {
      console.warn('Selected block is not a Constructor block');
      return;
    }
    const innerBlocks = constructorBlock.innerBlocks || [];
    if (innerBlocks.length === 0) {
      console.warn('Constructor block has no inner blocks to unwrap');
      return;
    }
    const clonedInnerBlocks = innerBlocks.map(block => (0,_wordpress_blocks__WEBPACK_IMPORTED_MODULE_3__.cloneBlock)(block));
    replaceBlocks([clientId], clonedInnerBlocks);
    console.log(`Unwrapped Constructor (${innerBlocks.length} blocks released)`);
  } catch (error) {
    console.error('Unwrap error:', error);
  }
};

// ============================================================================
// TOOLBAR BUTTONS (HOC)
// ============================================================================

const withConstructorButtons = (0,_wordpress_compose__WEBPACK_IMPORTED_MODULE_6__.createHigherOrderComponent)(BlockEdit => {
  return props => {
    const {
      name,
      isSelected,
      clientId
    } = props;
    const selectedBlockClientIds = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.useSelect)(select => {
      try {
        const blockEditor = select('core/block-editor');
        if (blockEditor && blockEditor.getSelectedBlockClientIds) {
          return blockEditor.getSelectedBlockClientIds();
        }
      } catch (error) {
        // Silent fail
      }
      return [];
    }, []);
    const isConstructorBlock = name === _block_json__WEBPACK_IMPORTED_MODULE_9__.name;
    const isMultiSelection = selectedBlockClientIds.length > 1;
    const isFirstInSelection = isMultiSelection && selectedBlockClientIds[0] === clientId;
    const shouldShowWrapButton = isSelected && (!isMultiSelection || isFirstInSelection);
    const shouldShowUnwrapButton = isConstructorBlock && isSelected && !isMultiSelection;
    return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.Fragment, {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(BlockEdit, {
        ...props
      }), shouldShowWrapButton && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__.BlockControls, {
        group: "parent",
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.ToolbarGroup, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.ToolbarButton, {
            icon: _icons__WEBPACK_IMPORTED_MODULE_8__["default"].wrap,
            title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Wrap in Constructor'),
            onClick: () => {
              wrapInConstructor(selectedBlockClientIds.length > 0 ? selectedBlockClientIds : [clientId]);
            },
            className: "constructor-wrap-button"
          })
        })
      }), shouldShowUnwrapButton && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__.BlockControls, {
        group: "parent",
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.ToolbarGroup, {
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_10__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.ToolbarButton, {
            icon: _icons__WEBPACK_IMPORTED_MODULE_8__["default"].unwrap,
            title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Unwrap Constructor'),
            onClick: () => {
              unwrapFromConstructor(clientId);
            },
            className: "constructor-unwrap-button"
          })
        })
      })]
    });
  };
}, 'withConstructorButtons');

// ============================================================================
// REST API COMMUNICATION
// ============================================================================

async function updatePatternViaRestAPI(patternId, oldIds) {
  try {
    console.log(wp.ajax?.settings?.nonce, wpApiSettings?.nonce, document.querySelector('meta[name="wp-rest-nonce"]')?.content);
    let nonce = wp.ajax?.settings?.nonce || wpApiSettings?.nonce || document.querySelector('meta[name="wp-rest-nonce"]')?.content;
    if (!nonce) {
      throw new Error('No nonce available for REST API');
    }
    console.log(`Calling REST API to update pattern ${patternId}...`);
    const response = await fetch('/wp-json/arcanov-constructor/v1/update-pattern-ids', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-WP-Nonce': nonce
      },
      credentials: 'same-origin',
      body: JSON.stringify({
        pattern_id: patternId,
        old_ids: oldIds
      })
    });
    if (!response.ok) {
      throw new Error(`REST API failed: ${response.status} ${response.statusText}`);
    }
    const result = await response.json();
    if (result.success) {
      console.log(`REST API SUCCESS: ${result.message}`);
      const {
        createNotice
      } = wp.data.dispatch('core/notices');
      if (createNotice) {
        createNotice('success', `Pattern created with ${result.updated_count} Constructor ID${result.updated_count > 1 ? 's' : ''} updated!`, {
          type: 'snackbar',
          isDismissible: true
        });
      }
      return result;
    } else {
      throw new Error(result.message || 'Unknown API error');
    }
  } catch (error) {
    console.error('REST API Error:', error);
    const {
      createNotice
    } = wp.data.dispatch('core/notices');
    if (createNotice) {
      createNotice('error', `Failed to update pattern Constructor IDs: ${error.message}`, {
        type: 'snackbar',
        isDismissible: true
      });
    }
    throw error;
  }
}

// ============================================================================
// INITIALIZATION
// ============================================================================

function initializeWrapUnwrap() {
  (0,_wordpress_hooks__WEBPACK_IMPORTED_MODULE_7__.addFilter)('editor.BlockEdit', 'arcanov/constructor-buttons', withConstructorButtons, 20);
  initializeSyncPatternMonitoring();

  // Hook 1: replaceBlocks (for pattern detach detection)
  try {
    const originalReplaceBlocks = wp.data.dispatch('core/block-editor').replaceBlocks;
    if (originalReplaceBlocks) {
      wp.data.dispatch('core/block-editor').replaceBlocks = function (...args) {
        const result = originalReplaceBlocks.apply(this, args);
        setTimeout(() => {
          try {
            const context = getContextInfo();
            const blocks = wp.data.select('core/block-editor').getBlocks();
            if (!blocks || !Array.isArray(blocks)) return;
            const sanitizedContext = String(context.id).replace(/[^a-z0-9-]+/gi, '-');
            let needsUpdate = false;
            function checkNeedsUpdate(blockList) {
              if (!Array.isArray(blockList)) return;
              blockList.forEach(block => {
                if (block && block.name === 'arcanov/constructor' && block.attributes && block.attributes.blockId) {
                  const blockContext = extractContextFromBlockId(block.attributes.blockId);
                  if (blockContext && blockContext !== sanitizedContext) {
                    needsUpdate = true;
                  }
                }
                if (block && block.innerBlocks && block.innerBlocks.length > 0) {
                  checkNeedsUpdate(block.innerBlocks);
                }
              });
            }
            checkNeedsUpdate(blocks);
            if (needsUpdate) {
              console.log('replaceBlocks detected - updating Constructor IDs');
              updateConstructorBlockIds(blocks, context.id);
            }
          } catch (error) {
            console.error('replaceBlocks hook error:', error);
          }
        }, 100);
        return result;
      };
      console.log('replaceBlocks hook installed');
    }
  } catch (error) {
    console.warn('Could not hook replaceBlocks:', error);
  }

  // Hook 2: saveEntityRecord (for pattern creation)
  try {
    const coreDispatch = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.dispatch)('core');
    if (coreDispatch && coreDispatch.saveEntityRecord) {
      const originalSaveEntityRecord = coreDispatch.saveEntityRecord;
      coreDispatch.saveEntityRecord = async function (kind, name, record, options) {
        const isNewPattern = kind === 'postType' && name === 'wp_block' && record && record.content && !record.id;
        let pendingConstructorBlocks = [];
        if (isNewPattern) {
          console.log('Pattern creation detected');
          const blockEditorSelect = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.select)('core/block-editor');
          if (blockEditorSelect && blockEditorSelect.getBlocks) {
            const currentBlocks = blockEditorSelect.getBlocks();
            function collectConstructors(blocks) {
              if (!Array.isArray(blocks)) return;
              blocks.forEach(block => {
                if (block && block.name === 'arcanov/constructor' && block.attributes && block.attributes.blockId) {
                  pendingConstructorBlocks.push({
                    oldId: block.attributes.blockId,
                    clientId: block.clientId
                  });
                }
                if (block && block.innerBlocks && block.innerBlocks.length > 0) {
                  collectConstructors(block.innerBlocks);
                }
              });
            }
            collectConstructors(currentBlocks);
            console.log(`Found ${pendingConstructorBlocks.length} Constructor blocks for new pattern`);
          }
        }
        const result = await originalSaveEntityRecord.apply(this, arguments);
        if (isNewPattern && result && pendingConstructorBlocks.length > 0) {
          const patternId = result.id || result;
          console.log(`Pattern ${patternId} created, updating IDs...`);
          setTimeout(async () => {
            try {
              const oldIds = pendingConstructorBlocks.map(block => block.oldId);
              await updatePatternViaRestAPI(patternId, oldIds);
            } catch (error) {
              console.error('Failed to update pattern IDs:', error);
            }
          }, 1000);
        }
        return result;
      };
      console.log('saveEntityRecord hook installed');
    }
  } catch (error) {
    console.warn('Could not hook saveEntityRecord:', error);
  }
  const styleElement = document.createElement('style');
  styleElement.textContent = `
        .block-editor-block-toolbar .components-toolbar-group [title="Wrap in Constructor"] {
            background-color: #007cba !important;
            color: white !important;
        }
        
        .block-editor-block-toolbar .components-toolbar-group [title="Wrap in Constructor"]:hover {
            background-color: #005a87 !important;
        }
        
        .block-editor-block-toolbar .components-toolbar-group [title="Unwrap Constructor"] {
            background-color: #dc3545 !important;
            color: white !important;
        }
        
        .block-editor-block-toolbar .components-toolbar-group [title="Unwrap Constructor"]:hover {
            background-color: #c82333 !important;
        }
    `;
  document.head.appendChild(styleElement);
  console.log('Constructor: Wrap/Unwrap + Sync Pattern Management initialized');
}

// ============================================================================
// EXPORTS
// ============================================================================



/***/ },

/***/ "./src/admin.scss"
/*!************************!*\
  !*** ./src/admin.scss ***!
  \************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
// extracted by mini-css-extract-plugin


/***/ },

/***/ "./src/style.scss"
/*!************************!*\
  !*** ./src/style.scss ***!
  \************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
// extracted by mini-css-extract-plugin


/***/ },

/***/ "react"
/*!************************!*\
  !*** external "React" ***!
  \************************/
(module) {

module.exports = window["React"];

/***/ },

/***/ "react/jsx-runtime"
/*!**********************************!*\
  !*** external "ReactJSXRuntime" ***!
  \**********************************/
(module) {

module.exports = window["ReactJSXRuntime"];

/***/ },

/***/ "@wordpress/block-editor"
/*!*************************************!*\
  !*** external ["wp","blockEditor"] ***!
  \*************************************/
(module) {

module.exports = window["wp"]["blockEditor"];

/***/ },

/***/ "@wordpress/blocks"
/*!********************************!*\
  !*** external ["wp","blocks"] ***!
  \********************************/
(module) {

module.exports = window["wp"]["blocks"];

/***/ },

/***/ "@wordpress/components"
/*!************************************!*\
  !*** external ["wp","components"] ***!
  \************************************/
(module) {

module.exports = window["wp"]["components"];

/***/ },

/***/ "@wordpress/compose"
/*!*********************************!*\
  !*** external ["wp","compose"] ***!
  \*********************************/
(module) {

module.exports = window["wp"]["compose"];

/***/ },

/***/ "@wordpress/data"
/*!******************************!*\
  !*** external ["wp","data"] ***!
  \******************************/
(module) {

module.exports = window["wp"]["data"];

/***/ },

/***/ "@wordpress/element"
/*!*********************************!*\
  !*** external ["wp","element"] ***!
  \*********************************/
(module) {

module.exports = window["wp"]["element"];

/***/ },

/***/ "@wordpress/hooks"
/*!*******************************!*\
  !*** external ["wp","hooks"] ***!
  \*******************************/
(module) {

module.exports = window["wp"]["hooks"];

/***/ },

/***/ "@wordpress/i18n"
/*!******************************!*\
  !*** external ["wp","i18n"] ***!
  \******************************/
(module) {

module.exports = window["wp"]["i18n"];

/***/ },

/***/ "@wordpress/primitives"
/*!************************************!*\
  !*** external ["wp","primitives"] ***!
  \************************************/
(module) {

module.exports = window["wp"]["primitives"];

/***/ },

/***/ "../../../node_modules/@wordpress/icons/build-module/library/close.mjs"
/*!*****************************************************************************!*\
  !*** ../../../node_modules/@wordpress/icons/build-module/library/close.mjs ***!
  \*****************************************************************************/
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ close_default)
/* harmony export */ });
/* harmony import */ var _wordpress_primitives__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/primitives */ "@wordpress/primitives");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
// packages/icons/src/library/close.tsx


var close_default = /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_wordpress_primitives__WEBPACK_IMPORTED_MODULE_0__.SVG, { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_wordpress_primitives__WEBPACK_IMPORTED_MODULE_0__.Path, { d: "m13.06 12 6.47-6.47-1.06-1.06L12 10.94 5.53 4.47 4.47 5.53 10.94 12l-6.47 6.47 1.06 1.06L12 13.06l6.47 6.47 1.06-1.06L13.06 12Z" }) });

//# sourceMappingURL=close.mjs.map


/***/ },

/***/ "../../../node_modules/@wordpress/icons/build-module/library/plus.mjs"
/*!****************************************************************************!*\
  !*** ../../../node_modules/@wordpress/icons/build-module/library/plus.mjs ***!
  \****************************************************************************/
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ plus_default)
/* harmony export */ });
/* harmony import */ var _wordpress_primitives__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/primitives */ "@wordpress/primitives");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
// packages/icons/src/library/plus.tsx


var plus_default = /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_wordpress_primitives__WEBPACK_IMPORTED_MODULE_0__.SVG, { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(_wordpress_primitives__WEBPACK_IMPORTED_MODULE_0__.Path, { d: "M11 12.5V17.5H12.5V12.5H17.5V11H12.5V6H11V11H6V12.5H11Z" }) });

//# sourceMappingURL=plus.mjs.map


/***/ },

/***/ "./src/block.json"
/*!************************!*\
  !*** ./src/block.json ***!
  \************************/
(module) {

module.exports = /*#__PURE__*/JSON.parse('{"apiVersion":2,"name":"arcanov/constructor","title":"Constructor","category":"layout","icon":"layout","attributes":{"blockId":{"type":"string","default":""},"position":{"type":"string","default":"relative"},"positionTablet":{"type":"string","default":""},"positionMobile":{"type":"string","default":""},"keepRelativeInEditor":{"type":"boolean","default":false},"keepRelativeInEditorTablet":{"type":"boolean","default":false},"keepRelativeInEditorMobile":{"type":"boolean","default":false},"display":{"type":"string","default":"block"},"displayTablet":{"type":"string","default":""},"displayMobile":{"type":"string","default":""},"flexDirection":{"type":"string","default":"row"},"flexDirectionTablet":{"type":"string","default":""},"flexDirectionMobile":{"type":"string","default":""},"flexWrap":{"type":"string","default":"wrap"},"flexWrapTablet":{"type":"string","default":""},"flexWrapMobile":{"type":"string","default":""},"gap":{"type":"string","default":""},"gapTablet":{"type":"string","default":""},"gapMobile":{"type":"string","default":""},"gapFixed":{"type":"boolean","default":true},"gapFixedTablet":{"type":"boolean"},"gapFixedMobile":{"type":"boolean"},"contentVerticalAlign":{"type":"string","default":"flex-start"},"contentVerticalAlignTablet":{"type":"string","default":""},"contentVerticalAlignMobile":{"type":"string","default":""},"contentHorizontalAlign":{"type":"string","default":"flex-start"},"contentHorizontalAlignTablet":{"type":"string","default":""},"contentHorizontalAlignMobile":{"type":"string","default":""},"overflow":{"type":"string","default":"visible"},"overflowTablet":{"type":"string","default":""},"overflowMobile":{"type":"string","default":""},"leftValue":{"type":["string","null"],"default":null},"leftValueTablet":{"type":["string","null"],"default":null},"leftValueMobile":{"type":["string","null"],"default":null},"topValue":{"type":["string","null"],"default":null},"topValueTablet":{"type":["string","null"],"default":null},"topValueMobile":{"type":["string","null"],"default":null},"rightValue":{"type":["string","null"],"default":null},"rightValueTablet":{"type":["string","null"],"default":null},"rightValueMobile":{"type":["string","null"],"default":null},"bottomValue":{"type":["string","null"],"default":null},"bottomValueTablet":{"type":["string","null"],"default":null},"bottomValueMobile":{"type":["string","null"],"default":null},"zIndex":{"type":["boolean","number"],"default":false},"zIndexTablet":{"type":["boolean","number"],"default":false},"zIndexMobile":{"type":["boolean","number"],"default":false},"size":{"type":"string","default":""},"sizeTablet":{"type":"string","default":""},"sizeMobile":{"type":"string","default":""},"spacing":{"type":"string","default":""},"spacingTablet":{"type":"string","default":""},"spacingMobile":{"type":"string","default":""},"border":{"type":"string","default":""},"borderTablet":{"type":"string","default":""},"borderMobile":{"type":"string","default":""},"backgroundColor":{"type":"string","default":""},"backgroundColorSlug":{"type":"string","default":""},"backgroundColorTablet":{"type":"string","default":""},"backgroundColorTabletSlug":{"type":"string","default":""},"backgroundColorMobile":{"type":"string","default":""},"backgroundColorMobileSlug":{"type":"string","default":""},"gradient":{"type":"string","default":""},"gradientTablet":{"type":"string","default":""},"gradientMobile":{"type":"string","default":""},"customGradient":{"type":"string","default":""},"customGradientTablet":{"type":"string","default":""},"customGradientMobile":{"type":"string","default":""},"backgroundImage":{"type":"string","default":""},"backgroundImageTablet":{"type":"string","default":""},"backgroundImageMobile":{"type":"string","default":""},"backgroundSize":{"type":"string","default":"cover"},"backgroundSizeTablet":{"type":"string","default":""},"backgroundSizeMobile":{"type":"string","default":""},"backgroundPosition":{"type":"string","default":"center center"},"backgroundPositionTablet":{"type":"string","default":""},"backgroundPositionMobile":{"type":"string","default":""},"backgroundRepeat":{"type":"string","default":"no-repeat"},"backgroundRepeatTablet":{"type":"string","default":""},"backgroundRepeatMobile":{"type":"string","default":""},"textColor":{"type":"string","default":""},"textColorSlug":{"type":"string","default":""},"textColorTablet":{"type":"string","default":""},"textColorTabletSlug":{"type":"string","default":""},"textColorMobile":{"type":"string","default":""},"textColorMobileSlug":{"type":"string","default":""},"fontSize":{"type":"string","default":""},"fontSizeTablet":{"type":"string","default":""},"fontSizeMobile":{"type":"string","default":""},"fontWeight":{"type":"string","default":""},"fontWeightTablet":{"type":"string","default":""},"fontWeightMobile":{"type":"string","default":""},"textAlign":{"type":"string","default":""},"textAlignTablet":{"type":"string","default":""},"textAlignMobile":{"type":"string","default":""},"lineHeight":{"type":"string","default":""},"lineHeightTablet":{"type":"string","default":""},"lineHeightMobile":{"type":"string","default":""},"letterSpacing":{"type":"string","default":""},"letterSpacingTablet":{"type":"string","default":""},"letterSpacingMobile":{"type":"string","default":""},"enableShadow":{"type":"boolean","default":false},"enableShadowTablet":{"type":"boolean","default":false},"enableShadowMobile":{"type":"boolean","default":false},"shadowColor":{"type":"string","default":"rgba(0,0,0,0.5)"},"shadowColorSlug":{"type":"string","default":""},"shadowColorTablet":{"type":"string","default":""},"shadowColorTabletSlug":{"type":"string","default":""},"shadowColorMobile":{"type":"string","default":""},"shadowColorMobileSlug":{"type":"string","default":""},"shadowHorizontal":{"type":"number","default":0},"shadowHorizontalTablet":{"type":"number","default":0},"shadowHorizontalMobile":{"type":"number","default":0},"shadowVertical":{"type":"number","default":0},"shadowVerticalTablet":{"type":"number","default":0},"shadowVerticalMobile":{"type":"number","default":0},"shadowBlur":{"type":"number","default":5},"shadowBlurTablet":{"type":"number","default":5},"shadowBlurMobile":{"type":"number","default":5},"shadowSpread":{"type":"number","default":0},"shadowSpreadTablet":{"type":"number","default":0},"shadowSpreadMobile":{"type":"number","default":0}},"supports":{"html":false,"anchor":true,"customClassName":true,"color":false},"editorScript":"file:./index.js","editorStyle":"file:./index.css","viewStyle":"file:./style-index.css"}');

/***/ }

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		if (!(moduleId in __webpack_modules__)) {
/******/ 			delete __webpack_module_cache__[moduleId];
/******/ 			var e = new Error("Cannot find module '" + moduleId + "'");
/******/ 			e.code = 'MODULE_NOT_FOUND';
/******/ 			throw e;
/******/ 		}
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/******/ 	// expose the modules object (__webpack_modules__)
/******/ 	__webpack_require__.m = __webpack_modules__;
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/chunk loaded */
/******/ 	(() => {
/******/ 		var deferred = [];
/******/ 		__webpack_require__.O = (result, chunkIds, fn, priority) => {
/******/ 			if(chunkIds) {
/******/ 				priority = priority || 0;
/******/ 				for(var i = deferred.length; i > 0 && deferred[i - 1][2] > priority; i--) deferred[i] = deferred[i - 1];
/******/ 				deferred[i] = [chunkIds, fn, priority];
/******/ 				return;
/******/ 			}
/******/ 			var notFulfilled = Infinity;
/******/ 			for (var i = 0; i < deferred.length; i++) {
/******/ 				var [chunkIds, fn, priority] = deferred[i];
/******/ 				var fulfilled = true;
/******/ 				for (var j = 0; j < chunkIds.length; j++) {
/******/ 					if ((priority & 1 === 0 || notFulfilled >= priority) && Object.keys(__webpack_require__.O).every((key) => (__webpack_require__.O[key](chunkIds[j])))) {
/******/ 						chunkIds.splice(j--, 1);
/******/ 					} else {
/******/ 						fulfilled = false;
/******/ 						if(priority < notFulfilled) notFulfilled = priority;
/******/ 					}
/******/ 				}
/******/ 				if(fulfilled) {
/******/ 					deferred.splice(i--, 1)
/******/ 					var r = fn();
/******/ 					if (r !== undefined) result = r;
/******/ 				}
/******/ 			}
/******/ 			return result;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			var getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/jsonp chunk loading */
/******/ 	(() => {
/******/ 		// no baseURI
/******/ 		
/******/ 		// object to store loaded and loading chunks
/******/ 		// undefined = chunk not loaded, null = chunk preloaded/prefetched
/******/ 		// [resolve, reject, Promise] = chunk loading, 0 = chunk loaded
/******/ 		var installedChunks = {
/******/ 			"index": 0,
/******/ 			"./style-index": 0
/******/ 		};
/******/ 		
/******/ 		// no chunk on demand loading
/******/ 		
/******/ 		// no prefetching
/******/ 		
/******/ 		// no preloaded
/******/ 		
/******/ 		// no HMR
/******/ 		
/******/ 		// no HMR manifest
/******/ 		
/******/ 		__webpack_require__.O.j = (chunkId) => (installedChunks[chunkId] === 0);
/******/ 		
/******/ 		// install a JSONP callback for chunk loading
/******/ 		var webpackJsonpCallback = (parentChunkLoadingFunction, data) => {
/******/ 			var [chunkIds, moreModules, runtime] = data;
/******/ 			// add "moreModules" to the modules object,
/******/ 			// then flag all "chunkIds" as loaded and fire callback
/******/ 			var moduleId, chunkId, i = 0;
/******/ 			if(chunkIds.some((id) => (installedChunks[id] !== 0))) {
/******/ 				for(moduleId in moreModules) {
/******/ 					if(__webpack_require__.o(moreModules, moduleId)) {
/******/ 						__webpack_require__.m[moduleId] = moreModules[moduleId];
/******/ 					}
/******/ 				}
/******/ 				if(runtime) var result = runtime(__webpack_require__);
/******/ 			}
/******/ 			if(parentChunkLoadingFunction) parentChunkLoadingFunction(data);
/******/ 			for(;i < chunkIds.length; i++) {
/******/ 				chunkId = chunkIds[i];
/******/ 				if(__webpack_require__.o(installedChunks, chunkId) && installedChunks[chunkId]) {
/******/ 					installedChunks[chunkId][0]();
/******/ 				}
/******/ 				installedChunks[chunkId] = 0;
/******/ 			}
/******/ 			return __webpack_require__.O(result);
/******/ 		}
/******/ 		
/******/ 		var chunkLoadingGlobal = globalThis["webpackChunkarcanov_constructor_block"] = globalThis["webpackChunkarcanov_constructor_block"] || [];
/******/ 		chunkLoadingGlobal.forEach(webpackJsonpCallback.bind(null, 0));
/******/ 		chunkLoadingGlobal.push = webpackJsonpCallback.bind(null, chunkLoadingGlobal.push.bind(chunkLoadingGlobal));
/******/ 	})();
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module depends on other loaded chunks and execution need to be delayed
/******/ 	var __webpack_exports__ = __webpack_require__.O(undefined, ["./style-index"], () => (__webpack_require__("./src/index.js")))
/******/ 	__webpack_exports__ = __webpack_require__.O(__webpack_exports__);
/******/ 	
/******/ })()
;
//# sourceMappingURL=index.js.map