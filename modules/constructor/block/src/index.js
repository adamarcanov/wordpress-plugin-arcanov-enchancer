/**
 * Constructor Block
 */

import { registerBlockType } from '@wordpress/blocks';
import {
    BlockControls,
    InnerBlocks,
    useBlockProps,
    useInnerBlocksProps,
    InspectorControls,
    __experimentalPanelColorGradientSettings as PanelColorGradientSettings,
    __experimentalUseGradient as useGradient
} from '@wordpress/block-editor';
import {
    PanelBody,
    Button,
    ToggleControl,
    ToolbarGroup,
    ToolbarButton,
    ToolbarDropdownMenu,
    MenuGroup,
    MenuItem
} from '@wordpress/components';
import { createElement, Fragment, useState, useEffect, useRef, useMemo, useCallback } from '@wordpress/element';
import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter } from '@wordpress/hooks';
import { select, dispatch, useSelect, useDispatch } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

import {
    useDebouncedAttribute,
    OptimizedRangeControl,
    OptimizedSelectControl,
    OptimizedDimensionControl,
    OptimizedColorPicker,
    parseValue
} from './optimized-components';

import {
    DeviceTypePanel,
    BackgroundPanel,
    TypographyPanel,
    ShadowPanel,
    ContentAlignmentPanel,
} from './panels';

import icons from './icons';

import {
    useDeviceType,
    matchProtocol,
    computeAllAttributes,
    triggerGapAnalysis,
    applyDOMGapAdjustments,
    buildWidth,
} from './helpers';

import {
    generateUniquePostId,
    isDuplicateId,
    initializeWrapUnwrap
} from './wrap-unwrap';

import SpacingControl, { DEFAULT_BORDER, parseBorder } from './components/SpacingControl';
import SizeControl from './components/SizeControl';
import PositionControl from './components/PositionControl';
import { usePanelState } from './usePanelState';

import deprecated from './deprecated';

import metadata from './block.json';
import './style.scss';
import './admin.scss';

// ---------------------------------------------------------------------------
// Breakpoints
// ---------------------------------------------------------------------------

import { BREAKPOINT_MAX_WIDTH } from './breakpoints';

// ---------------------------------------------------------------------------
// JSON helpers for size / spacing / border
// ---------------------------------------------------------------------------

const SIZE_DEFAULT = {
    widthBase: '',
    width: '', height: '',
    minWidth: '', minHeight: '',
    maxWidth: '', maxHeight: '',
    widthAdjustment: '',
};

const SPACING_DEFAULT = {
    margin:  { top: '', right: '', bottom: '', left: '' },
    padding: { top: '', right: '',     bottom: '', left: ''     },
};

function parseSize( str ) {
    try { return str ? { ...SIZE_DEFAULT, ...JSON.parse( str ) } : { ...SIZE_DEFAULT }; }
    catch { return { ...SIZE_DEFAULT }; }
}

/** Field by field: a set field of the smaller screen wins, an empty one keeps the larger screen's. */
function mergeFields( larger, smaller ) {
    const out = { ...larger };
    Object.entries( smaller ).forEach( ( [ k, v ] ) => { if ( v ) out[ k ] = v; } );
    return out;
}

function mergeSpacing( larger, smaller ) {
    return {
        margin:  mergeFields( larger.margin,  smaller.margin ),
        padding: mergeFields( larger.padding, smaller.padding ),
    };
}

function parseSpacing( str ) {
    try {
        const parsed = str ? JSON.parse( str ) : {};
        return {
            margin:  { ...SPACING_DEFAULT.margin,  ...( parsed.margin  || {} ) },
            padding: { ...SPACING_DEFAULT.padding, ...( parsed.padding || {} ) },
        };
    } catch { return { ...SPACING_DEFAULT }; }
}

function stringify( obj ) {
    return JSON.stringify( obj );
}

// ---------------------------------------------------------------------------
// Edit
// ---------------------------------------------------------------------------

function Edit({ attributes, setAttributes, clientId, isSelected }) {
    const [ deviceType, setDeviceType ] = useDeviceType();
    const blockRef  = useRef( null );
    const [ isDragging, setIsDragging ] = useState( false );
    const { isOpen, toggle, registerPanel } = usePanelState(clientId, isSelected);

    // Block ID init
    useEffect( () => {
        if ( ! attributes.blockId || attributes.blockId === '' ) {
            setAttributes( { blockId: generateUniquePostId() } );
            return;
        }
        if ( isDuplicateId( attributes.blockId, clientId ) ) {
            const newId = generateUniquePostId();
            setAttributes( { blockId: newId } );
            if ( console?.warn ) console.warn( `Constructor: duplicate ID "${ attributes.blockId }" → "${ newId }"` );
        }
    }, [ attributes.blockId, clientId, setAttributes ] );

    // ── Responsive attribute helpers ────────────────────────────────────────

    /**
     * Returns raw attribute value respecting deviceType cascade:
     *   Mobile → Tablet → Desktop
     */
    const getRawValue = useCallback( ( attrName ) => {
        const hasVal = ( v ) => v !== undefined && v !== null && v !== false && v !== '';

        if ( deviceType !== 'Desktop' ) {
            const respVal = attributes[ `${ attrName }${ deviceType }` ];
            if ( hasVal( respVal ) ) return respVal;

            if ( deviceType === 'Mobile' ) {
                const tabletVal = attributes[ `${ attrName }Tablet` ];
                if ( hasVal( tabletVal ) ) return tabletVal;
            }
        }
        return attributes[ attrName ];
    }, [ deviceType, attributes ] );

    /**
     * Set attribute — respects deviceType.
     */
    const setAttr = useCallback( ( attr, value ) => {
        if ( deviceType === 'Desktop' ) {
            setAttributes( { [ attr ]: value } );
        } else {
            setAttributes( { [ `${ attr }${ deviceType }` ]: value } );
        }
    }, [ deviceType, setAttributes ] );

    /**
     * handleAttributeChange — preserves gap/margin child-propagation logic.
     */
    const handleAttributeChange = useCallback( ( attr, value ) => {
        const affectsChildren  = [ 'gap', 'display', 'widthBase' ];
        const marginAttributes = [ 'marginLeft', 'marginRight' ];

        if ( affectsChildren.includes( attr ) ) {
            try {
                const result = computeAllAttributes( clientId, attr, value, deviceType );

                if ( result.self && Object.keys( result.self ).length > 0 ) {
                    const selfAttrs = {};
                    Object.entries( result.self ).forEach( ( [ k, v ] ) => {
                        selfAttrs[ deviceType === 'Desktop' ? k : `${ k }${ deviceType }` ] = v;
                    } );
                    setAttributes( selfAttrs );
                }

                if ( result.children?.length > 0 ) {
                    const { updateBlockAttributes } = wp.data.dispatch( 'core/block-editor' );
                    // Klucze dzieci mają już urządzenie (sizeTablet, gapOffsetMobile - buildSizeUpdate),
                    // dopisanie go drugi raz dawało sizeTabletTablet, którego blok nie zna
                    result.children.forEach( ( { clientId: cid, attributes: cAttrs } ) => {
                        updateBlockAttributes( cid, cAttrs );
                    } );
                }
            } catch ( err ) {
                console.error( `Constructor handleAttributeChange error for ${ attr }:`, err );
                setAttr( attr, value );
            }
            return;
        }

        if ( marginAttributes.includes( attr ) ) {
            const parents = wp.data.select( 'core/block-editor' ).getBlockParents( clientId );
            if ( parents.length > 0 ) triggerGapAnalysis( parents[ parents.length - 1 ], deviceType, 150 );
        }

        setAttr( attr, value );
    }, [ deviceType, setAttributes, setAttr, clientId ] );

    // ── getValue (simple — no widthType special logic) ─────────────────────

    const getValue = useCallback( ( attr ) => getRawValue( attr ), [ getRawValue ] );

    const getToggleValue = useCallback( ( attr ) => {
        const v = getRawValue( attr );
        return v === true || v === 1;
    }, [ getRawValue ] );

    // ── Size state ─────────────────────────────────────────────────────────
    // Init from attribute → drag updates state only → mouseUp commits to attribute

    const sizeKey     = deviceType === 'Desktop' ? 'size'    : `size${ deviceType }`;
    const spacingKey  = deviceType === 'Desktop' ? 'spacing' : `spacing${ deviceType }`;
    const borderKey   = deviceType === 'Desktop' ? 'border'  : `border${ deviceType }`;

    // Cascade helper: Mobile → Tablet → Desktop
    const getCascaded = useCallback( ( base ) => {
        if ( deviceType === 'Mobile' ) {
            return attributes[ `${ base }Mobile` ] || attributes[ `${ base }Tablet` ] || attributes[ base ];
        }
        if ( deviceType === 'Tablet' ) {
            return attributes[ `${ base }Tablet` ] || attributes[ base ];
        }
        return attributes[ base ];
    }, [ deviceType, attributes ] );

    // Size dziedziczy pole po polu, jak CSS na stronie: puste pole tabletu / mobile
    // bierze wartość z większego ekranu. sizeState to tylko pola tego ekranu (to się
    // zapisuje), inheritedSize - to, co przychodzi z góry (panel pokazuje to wyszarzone)
    const inheritedSize = useMemo( () => {
        if ( deviceType === 'Desktop' ) return parseSize( '' );
        const desktop = parseSize( attributes.size );
        return deviceType === 'Tablet' ? desktop : mergeFields( desktop, parseSize( attributes.sizeTablet ) );
    }, [ deviceType, attributes.size, attributes.sizeTablet ] );

    const [ sizeState, setSizeState ] = useState(
        () => parseSize( attributes[ sizeKey ] )
    );

    useEffect( () => {
        setSizeState( parseSize( attributes[ sizeKey ] ) );
    }, [ deviceType, attributes[ sizeKey ] ] );

    const handleSizeChange = useCallback( ( vals ) => {
        setSizeState( vals );
    }, [] );

    const handleSizeCommit = useCallback( ( vals ) => {
        const adj       = vals.widthAdjustment || '';
        const gapOffsetKey = deviceType === 'Desktop' ? 'gapOffset'
            : deviceType === 'Tablet' ? 'gapOffsetTablet' : 'gapOffsetMobile';
        const gapOffset = attributes[ gapOffsetKey ] || '';

        // Korekta ustawiona na tym ekranie przy szerokości dziedziczonej - liczona od bazy z góry
        const base = vals.widthBase || ( adj ? inheritedSize.widthBase : '' );
        const finalVals = base
            ? { ...vals, width: buildWidth( base, adj, gapOffset ) }
            : vals;

        setSizeState( finalVals );
        setAttributes( { [ sizeKey ]: stringify( finalVals ) } );

        const parents = wp.data.select( 'core/block-editor' ).getBlockParents( clientId );
        if ( parents.length > 0 ) triggerGapAnalysis( parents[ parents.length - 1 ], deviceType, 150 );
    }, [ sizeKey, clientId, deviceType, attributes, setAttributes, inheritedSize ] );

    // ── Spacing state ─────────────────────────────────────────────────────────

    // Odstępy tak samo jak size: bok po boku. spacingState to tylko boki tego ekranu,
    // inheritedSpacing - to, co przychodzi z większego ekranu
    const inheritedSpacing = useMemo( () => {
        if ( deviceType === 'Desktop' ) return parseSpacing( '' );
        const desktop = parseSpacing( attributes.spacing );
        return deviceType === 'Tablet' ? desktop : mergeSpacing( desktop, parseSpacing( attributes.spacingTablet ) );
    }, [ deviceType, attributes.spacing, attributes.spacingTablet ] );

    const [ spacingState, setSpacingState ] = useState(
        () => parseSpacing( attributes[ spacingKey ] )
    );

    useEffect( () => {
        setSpacingState( parseSpacing( attributes[ spacingKey ] ) );
    }, [ deviceType, attributes[ spacingKey ] ] );

    const handleSpacingChange = useCallback( ( { margin, padding } ) => {
        setSpacingState( { margin, padding } );
    }, [] );

    const handleSpacingCommit = useCallback( ( { margin, padding } ) => {
        setSpacingState( { margin, padding } );
        setAttributes( { [ spacingKey ]: stringify( { margin, padding } ) } );
        const parents = wp.data.select( 'core/block-editor' ).getBlockParents( clientId );
        if ( parents.length > 0 ) triggerGapAnalysis( parents[ parents.length - 1 ], deviceType, 150 );
    }, [ spacingKey, clientId, deviceType, setAttributes ] );

    // ── Border state ─────────────────────────────────────────────────────────

    const [ borderState, setBorderState ] = useState(
        () => parseBorder( getCascaded( 'border' ) ) || DEFAULT_BORDER
    );

    useEffect( () => {
        setBorderState( parseBorder( getCascaded( 'border' ) ) || DEFAULT_BORDER );
    }, [ deviceType, attributes[ borderKey ] ] );

    const handleBorderChange = useCallback( ( newBorder ) => {
        setBorderState( newBorder );
    }, [] );

    const handleBorderCommit = useCallback( ( newBorder ) => {
        setBorderState( newBorder );
        setAttributes( { [ borderKey ]: stringify( newBorder ) } );
    }, [ borderKey, setAttributes ] );

    // ── Shadow ──────────────────────────────────────────────────────────────

    const generateShadowStyle = useCallback( () => {
        if ( ! getToggleValue( 'enableShadow' ) ) return '';
        const color  = getValue( 'shadowColor' ) || 'rgba(0,0,0,0.5)';
        const h      = getValue( 'shadowHorizontal' ) || 0;
        const v      = getValue( 'shadowVertical' )   || 0;
        const blur   = getValue( 'shadowBlur' )       || 5;
        const spread = getValue( 'shadowSpread' )     || 0;
        return `${ h }px ${ v }px ${ blur }px ${ spread }px ${ color }`;
    }, [ getValue, getToggleValue ] );

    // ── Editor styles ───────────────────────────────────────────────────────

    const editorStyles = useMemo( () => {
        const sel   = `.wp-block[data-block="${ clientId }"]`;
        const css   = [];

        // Position
        css.push( `position: ${ getValue( 'keepRelativeInEditor' ) ? 'relative' : getValue( 'position' ) };` );

        const display = getValue( 'display' );
        if ( display ) css.push( `display: ${ display };` );

        if ( getValue( 'leftValue' )   ) css.push( `left: ${ getValue( 'leftValue' ) };` );
        if ( getValue( 'topValue' )    ) css.push( `top: ${ getValue( 'topValue' ) };` );
        if ( getValue( 'rightValue' )  ) css.push( `right: ${ getValue( 'rightValue' ) };` );
        if ( getValue( 'bottomValue' ) ) css.push( `bottom: ${ getValue( 'bottomValue' ) };` );

        if ( typeof getValue( 'zIndex' ) === 'number' ) css.push( `z-index: ${ getValue( 'zIndex' ) };` );

        // Build transform from translateX/Y
        const translateX = getValue( 'translateX' );
        const translateY = getValue( 'translateY' );
        if ( translateX || translateY ) {
            css.push( `transform: translate(${ translateX || '0px' }, ${ translateY || '0px' });` );
        }

        const overflow = getValue( 'overflow' );
        if ( overflow ) css.push( `overflow: ${ overflow };` );

        // Size - with the fields inherited from the larger screen, like on the page
        const sz = mergeFields( inheritedSize, sizeState );
        if ( sz.width && sz.width !== 'auto' ) {
            css.push( `width: ${ sz.width };` );
        }
        if ( sz.minWidth  && sz.minWidth  !== '0px'  ) css.push( `min-width: ${ sz.minWidth };` );
        if ( sz.maxWidth  && sz.maxWidth  !== 'none' ) css.push( `max-width: ${ sz.maxWidth } !important;` );
        if ( sz.height    && sz.height    !== 'auto' ) css.push( `height: ${ sz.height };` );
        if ( sz.minHeight && sz.minHeight !== '0px'  ) css.push( `min-height: ${ sz.minHeight };` );
        if ( sz.maxHeight && sz.maxHeight !== 'none' ) css.push( `max-height: ${ sz.maxHeight };` );

        // Spacing - with the sides inherited from the larger screen, like on the page
        const sp = mergeSpacing( inheritedSpacing, spacingState );
        if ( sp.margin.left   ) css.push( `margin-left: ${ sp.margin.left } !important;` );
        if ( sp.margin.right  ) css.push( `margin-right: ${ sp.margin.right } !important;` );
        if ( sp.margin.top    ) css.push( `margin-top: ${ sp.margin.top } !important;` );
        if ( sp.margin.bottom ) css.push( `margin-bottom: ${ sp.margin.bottom } !important;` );
        if ( sp.padding.top    ) css.push( `padding-top: ${ sp.padding.top };` );
        if ( sp.padding.right  ) css.push( `padding-right: ${ sp.padding.right };` );
        if ( sp.padding.bottom ) css.push( `padding-bottom: ${ sp.padding.bottom };` );
        if ( sp.padding.left   ) css.push( `padding-left: ${ sp.padding.left };` );

        // Background
        const bg         = getValue( 'backgroundColor' );
        const gradient   = getValue( 'gradient' );
        const customGrad = getValue( 'customGradient' );
        const bgImage    = getValue( 'backgroundImage' );
        const bgLayers   = [];

        if ( bgImage ) {
            bgLayers.push( `url(${ matchProtocol( bgImage ) })` );
            css.push( `background-size: ${ getValue( 'backgroundSize' ) || 'cover' };` );
            css.push( `background-position: ${ getValue( 'backgroundPosition' ) || 'center center' };` );
            css.push( `background-repeat: ${ getValue( 'backgroundRepeat' ) || 'no-repeat' };` );
        }

        const activeGrad = ( customGrad && customGrad.trim() ) ? customGrad : ( gradient && gradient.trim() ) ? gradient : null;
        if ( activeGrad ) {
            bgLayers.push( activeGrad );
        } else if ( bg ) {
            css.push( `background-color: ${ bg };` );
        }
        if ( bgLayers.length > 0 ) css.push( `background-image: ${ bgLayers.join( ', ' ) };` );

        // Typography
        const textColor = getValue( 'textColor' );
        if ( textColor ) css.push( `color: ${ textColor };` );
        const fontSize  = getValue( 'fontSize' );
        if ( fontSize   ) css.push( `font-size: ${ fontSize };` );
        const fontWeight = getValue( 'fontWeight' );
        if ( fontWeight ) css.push( `font-weight: ${ fontWeight };` );
        const textAlign  = getValue( 'textAlign' );
        if ( textAlign  ) css.push( `text-align: ${ textAlign };` );
        const lineHeight = getValue( 'lineHeight' );
        if ( lineHeight ) css.push( `line-height: ${ lineHeight };` );
        const letterSpacing = getValue( 'letterSpacing' );
        if ( letterSpacing ) css.push( `letter-spacing: ${ letterSpacing };` );

        // Border from JSON
        const bd = borderState;
        const getBorderSide = ( prop, side ) => prop.linked ? prop.top : ( prop[ side ] ?? prop.top );

        [ 'top', 'right', 'bottom', 'left' ].forEach( ( side ) => {
            const w  = getBorderSide( bd.width, side );
            const st = getBorderSide( bd.style, side );
            const c  = getBorderSide( bd.color, side );
            if ( parseFloat( w ) > 0 ) {
                // no colour = text colour (currentColor), as on the page
                css.push( `border-${ side }: ${ w } ${ st }${ c ? ` ${ c }` : '' };` );
            }
        } );

        const r = bd.radius;
        if ( parseFloat( r.topLeft )     > 0 ) css.push( `border-top-left-radius: ${ r.topLeft };` );
        if ( parseFloat( r.topRight )    > 0 ) css.push( `border-top-right-radius: ${ r.topRight };` );
        if ( parseFloat( r.bottomRight ) > 0 ) css.push( `border-bottom-right-radius: ${ r.bottomRight };` );
        if ( parseFloat( r.bottomLeft )  > 0 ) css.push( `border-bottom-left-radius: ${ r.bottomLeft };` );

        // Shadow
        if ( getToggleValue( 'enableShadow' ) ) {
            const shadow = generateShadowStyle();
            if ( shadow ) css.push( `box-shadow: ${ shadow };` );
        }

        // Flex
        const flexDir  = getValue( 'flexDirection' ) || 'row';
        const flexWrap = getValue( 'flexWrap' )       || 'wrap';
        const vAlign   = getValue( 'contentVerticalAlign' );
        const hAlign   = getValue( 'contentHorizontalAlign' );
        const gapVal   = getValue( 'gap' );

        if ( display === 'flex' ) {
            css.push( `flex-direction: ${ flexDir };` );
            css.push( `flex-wrap: ${ flexWrap };` );
            if ( gapVal ) css.push( `gap: ${ gapVal };` );

            const sanitize = ( v ) =>
                [ 'space-between', 'space-around', 'space-evenly' ].includes( v ) ? 'flex-start' : v;

            if ( flexDir === 'column' || flexDir === 'column-reverse' ) {
                if ( vAlign ) css.push( `justify-content: ${ vAlign };` );
                if ( hAlign ) css.push( `align-items: ${ sanitize( hAlign ) };` );
            } else {
                if ( hAlign ) css.push( `justify-content: ${ hAlign };` );
                if ( vAlign ) css.push( `align-items: ${ sanitize( vAlign ) };` );
            }
        }

        return `${ sel } { ${ css.join( '\n' ) } }`;
    }, [
        getValue, getToggleValue, clientId,
        sizeState, inheritedSize, spacingState, inheritedSpacing, borderState,
        generateShadowStyle, deviceType
    ] );

    // ── Class names ─────────────────────────────────────────────────────────

    const classNames = [];
    if ( getValue( 'fontSize' )   !== '' ) classNames.push( 'has-font-size' );
    if ( getValue( 'fontWeight' ) !== '' ) classNames.push( 'has-font-weight' );

    const blockProps = useBlockProps( {
        ref: blockRef,
        className: `device-${ deviceType.toLowerCase() } ${ attributes.blockId || 'temp' } ${ classNames.join( ' ' ) }`,
    } );

    return (
        <>
            <InspectorControls>
                <DeviceTypePanel
                    deviceType={ deviceType }
                    onDeviceTypeChange={ setDeviceType }
                />

                <div ref={ ( el ) => registerPanel( 'alignment', el ) } data-panel="alignment">
                    <ContentAlignmentPanel
                        attributes={ attributes }
                        setAttributes={ setAttributes }
                        deviceType={ deviceType }
                        getValue={ getValue }
                        handleAttributeChange={ handleAttributeChange }
                        initialOpen={ isOpen( 'alignment' ) }
                        onToggle={ toggle( 'alignment' ) }
                        clientId={ clientId }
                    />
                </div>

                <div ref={ ( el ) => registerPanel( 'spacing', el ) } data-panel="spacing">
                    <PanelBody
                        title={ __( 'Spacing & Border', 'arcanov-wp-enhancer' ) }
                        opened={ isOpen( 'spacing' ) }
                        onToggle={ toggle( 'spacing' ) }
                    >
                        <SpacingControl
                            margin={ spacingState.margin }
                            padding={ spacingState.padding }
                            inherited={ inheritedSpacing }
                            border={ borderState }
                            onChange={ handleSpacingChange }
                            onBorderChange={ handleBorderChange }
                            onCommit={ handleSpacingCommit }
                            onBorderCommit={ handleBorderCommit }
                        />
                    </PanelBody>
                </div>

                <div ref={ ( el ) => registerPanel( 'sizing', el ) } data-panel="sizing">
                    <PanelBody
                        title={ __( 'Sizing', 'arcanov-wp-enhancer' ) }
                        opened={ isOpen( 'sizing' ) }
                        onToggle={ toggle( 'sizing' ) }
                    >
                        <SizeControl
                            widthBase={ sizeState.widthBase }
                            width={ sizeState.width }
                            height={ sizeState.height }
                            minWidth={ sizeState.minWidth }
                            minHeight={ sizeState.minHeight }
                            maxWidth={ sizeState.maxWidth }
                            maxHeight={ sizeState.maxHeight }
                            widthAdjustment={ sizeState.widthAdjustment }
                            inherited={ inheritedSize }
                            onChange={ handleSizeChange }
                            onCommit={ handleSizeCommit }
                        />
                        <div style={{ marginTop: 8 }}>
                            <OptimizedSelectControl
                                label={ __( 'Overflow', 'arcanov-wp-enhancer' ) }
                                value={ getValue( 'overflow' ) || 'visible' }
                                onChange={ ( value ) => handleAttributeChange( 'overflow', value ) }
                                options={ [
                                    { value: 'visible', label: __( 'Visible' ) },
                                    { value: 'clip',    label: __( 'Clip'    ) },
                                    { value: 'hidden',  label: __( 'Hidden'  ) },
                                    { value: 'scroll',  label: __( 'Scroll'  ) },
                                    { value: 'auto',    label: __( 'Auto'    ) },
                                ] }
                            />
                        </div>
                    </PanelBody>
                </div>

                <div ref={ ( el ) => registerPanel( 'position', el ) } data-panel="position">
                    <PanelBody
                        title={ __( 'Position Settings', 'arcanov-wp-enhancer' ) }
                        opened={ isOpen( 'position' ) }
                        onToggle={ toggle( 'position' ) }
                    >
                        <PositionControl
                            top={ getValue( 'topValue' ) }
                            right={ getValue( 'rightValue' ) }
                            bottom={ getValue( 'bottomValue' ) }
                            left={ getValue( 'leftValue' ) }
                            translateX={ getValue( 'translateX' ) || '' }
                            translateY={ getValue( 'translateY' ) || '' }
                            position={ getValue( 'position' ) || 'relative' }
                            zIndex={ getValue( 'zIndex' ) }
                            keepRelativeInEditor={ getValue( 'keepRelativeInEditor' ) || false }
                            onChange={ ( vals ) => {
                                setAttr( 'topValue',            vals.top );
                                setAttr( 'rightValue',          vals.right );
                                setAttr( 'bottomValue',         vals.bottom );
                                setAttr( 'leftValue',           vals.left );
                                setAttr( 'translateX',          vals.translateX );
                                setAttr( 'translateY',          vals.translateY );
                                setAttr( 'position',            vals.position );
                                setAttr( 'zIndex',              vals.zIndex );
                                setAttr( 'keepRelativeInEditor',vals.keepRelativeInEditor );
                            } }
                            onCommit={ ( vals ) => {
                                handleAttributeChange( 'topValue',            vals.top );
                                handleAttributeChange( 'rightValue',          vals.right );
                                handleAttributeChange( 'bottomValue',         vals.bottom );
                                handleAttributeChange( 'leftValue',           vals.left );
                                handleAttributeChange( 'translateX',          vals.translateX );
                                handleAttributeChange( 'translateY',          vals.translateY );
                                handleAttributeChange( 'position',            vals.position );
                                handleAttributeChange( 'zIndex',              vals.zIndex );
                                handleAttributeChange( 'keepRelativeInEditor',vals.keepRelativeInEditor );
                            } }
                        />
                    </PanelBody>
                </div>

                <div ref={ ( el ) => registerPanel( 'background', el ) } data-panel="background">
                    <BackgroundPanel
                        attributes={ attributes }
                        setAttributes={ setAttributes }
                        deviceType={ deviceType }
                        getValue={ getValue }
                        handleAttributeChange={ handleAttributeChange }
                        initialOpen={ isOpen( 'background' ) }
                        onToggle={ toggle( 'background' ) }
                    />
                </div>

                <div ref={ ( el ) => registerPanel( 'typography', el ) } data-panel="typography">
                    <TypographyPanel
                        attributes={ attributes }
                        setAttributes={ setAttributes }
                        deviceType={ deviceType }
                        getValue={ getValue }
                        handleAttributeChange={ handleAttributeChange }
                        initialOpen={ isOpen( 'typography' ) }
                        onToggle={ toggle( 'typography' ) }
                    />
                </div>

                <div ref={ ( el ) => registerPanel( 'shadow', el ) } data-panel="shadow">
                    <ShadowPanel
                        attributes={ attributes }
                        setAttributes={ setAttributes }
                        deviceType={ deviceType }
                        getValue={ getValue }
                        handleAttributeChange={ handleAttributeChange }
                        initialOpen={ isOpen( 'shadow' ) }
                        onToggle={ toggle( 'shadow' ) }
                    />
                </div>
            </InspectorControls>

            <style>{ editorStyles }</style>

            <div { ...useInnerBlocksProps( {} ) } { ...blockProps } />
        </>
    );
}

// ---------------------------------------------------------------------------
// Save
// ---------------------------------------------------------------------------

function Save({ attributes }) {
    const finalId   = attributes.blockId || `cnstr-${ Date.now() }`;
    const blockProps = useBlockProps.save();

    const classNames = [];
    [ 'Desktop', 'Tablet', 'Mobile' ].forEach( ( device ) => {
        const suffix = device === 'Desktop' ? '' : device;
        if ( attributes[ `fontSize${ suffix }` ]   !== '' ) classNames.push( `has-font-size${ suffix ? '-' + suffix.toLowerCase() : '' }` );
        if ( attributes[ `fontWeight${ suffix }` ] !== '' ) classNames.push( `has-font-weight${ suffix ? '-' + suffix.toLowerCase() : '' }` );
    } );

    return (
        <div { ...{ ...blockProps, className: `${ blockProps.className || '' } ${ finalId } ${ classNames.join( ' ' ) }`.trim() } }>
            <InnerBlocks.Content />
        </div>
    );
}

// ---------------------------------------------------------------------------
// Register
// ---------------------------------------------------------------------------

registerBlockType( metadata.name, { edit: Edit, save: Save, icon: icons.main, deprecated } );

initializeWrapUnwrap();