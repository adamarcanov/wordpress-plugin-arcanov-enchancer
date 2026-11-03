/**
 * Block deprecations — migration from v1 (individual attributes) to v2 (JSON)
 *
 * Triggered automatically by WordPress when a block with old attributes is loaded in the editor.
 * User opens post → WP detects old format → migrate() converts → user saves → new format stored.
 */

import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function str( v ) { return ( v && v !== 'null' ) ? String( v ) : ''; }

/**
 * Old attribute with the old Enhancer's device cascade: Mobile → Tablet → Desktop.
 */
function cascaded( attrs, name, suffix ) {
    const chain = suffix === 'Mobile' ? [ 'Mobile', 'Tablet', '' ] : suffix === 'Tablet' ? [ 'Tablet', '' ] : [ '' ];
    for ( const d of chain ) {
        const v = str( attrs[ `${ name }${ d }` ] );
        if ( v !== '' ) return v;
    }
    return '';
}

/**
 * The old Enhancer spaced children with side margins and subtracted them from
 * the width: width = calc(<widthBase> - <sum of side margins>). That difference
 * moves to widthAdjustment - the gap analysis rebuilds width from widthBase,
 * adjustment and gap, so without it the margins would be lost on the first
 * change of the container. Other differences (gap, mixed units, calc margins)
 * stay in width only.
 */
function marginCompensation( attrs, suffix, widthBase, width ) {
    if ( ! widthBase || ! width ) return '';
    const base = widthBase.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' );
    const m = width.match( new RegExp( `^calc\\(\\s*${ base }\\s*-\\s*(\\d*\\.?\\d+)([a-z%]+)\\s*\\)$` ) );
    if ( ! m || parseFloat( m[ 1 ] ) === 0 ) return '';

    let sum = 0;
    for ( const side of [ 'Left', 'Right' ] ) {
        const v = cascaded( attrs, `margin${ side }`, suffix );
        if ( v === '' ) continue;
        const mv = v.match( /^(-?\d*\.?\d+)([a-z%]+)$/ );
        if ( ! mv || mv[ 2 ] !== m[ 2 ] ) return '';
        sum += parseFloat( mv[ 1 ] );
    }

    return Math.abs( sum - parseFloat( m[ 1 ] ) ) < 1e-6 ? `-${ m[ 1 ] }${ m[ 2 ] }` : '';
}

/**
 * Convert per-device old spacing attributes to new spacing JSON.
 * suffix = '' | 'Tablet' | 'Mobile'
 */
function migrateSpacing( attrs, suffix ) {
    const s = suffix;
    const margin = {
        top:    str( attrs[ `marginTop${ s }` ] ),
        right:  str( attrs[ `marginRight${ s }` ] ),
        bottom: str( attrs[ `marginBottom${ s }` ] ),
        left:   str( attrs[ `marginLeft${ s }` ] ),
    };
    const padding = {
        top:    str( attrs[ `paddingTop${ s }` ] ),
        right:  str( attrs[ `paddingRight${ s }` ] ),
        bottom: str( attrs[ `paddingBottom${ s }` ] ),
        left:   str( attrs[ `paddingLeft${ s }` ] ),
    };

    // Skip if all empty
    const hasMargin  = Object.values( margin ).some( v => v !== '' );
    const hasPadding = Object.values( padding ).some( v => v !== '' );
    if ( ! hasMargin && ! hasPadding ) return null;

    return JSON.stringify( { margin, padding } );
}

/**
 * Convert per-device old border attributes to new border JSON.
 * suffix = '' | 'Tablet' | 'Mobile'
 *
 * Only when the old block set a border value for this screen - an object
 * filled with defaults (0px, solid) covered the larger screen's border.
 */
function migrateBorder( attrs, suffix ) {
    const s      = suffix;
    const own    = [ 'borderStyle', 'borderColor', 'borderRadius',
        'borderWidthTop', 'borderWidthRight', 'borderWidthBottom', 'borderWidthLeft' ];
    if ( ! own.some( ( name ) => str( attrs[ `${ name }${ s }` ] ) !== '' ) ) return null;

    const style  = str( attrs[ `borderStyle${ s }` ] ) || 'solid';
    const color  = str( attrs[ `borderColor${ s }` ] );
    const radius = str( attrs[ `borderRadius${ s }` ] ) || '0px';

    const wTop    = str( attrs[ `borderWidthTop${ s }` ] )    || '0px';
    const wRight  = str( attrs[ `borderWidthRight${ s }` ] )  || '0px';
    const wBottom = str( attrs[ `borderWidthBottom${ s }` ] ) || '0px';
    const wLeft   = str( attrs[ `borderWidthLeft${ s }` ] )   || '0px';

    // Skip if border is 'none' and no width
    const hasStyle = style && style !== 'none';
    const hasWidth = [ wTop, wRight, wBottom, wLeft ].some( w => parseFloat( w ) > 0 );
    if ( ! hasStyle && ! hasWidth ) return null;

    const linked = ( wTop === wRight && wRight === wBottom && wBottom === wLeft );

    return JSON.stringify( {
        width:  { linked, top: wTop, right: wRight, bottom: wBottom, left: wLeft },
        style:  { linked: true, top: style, right: style, bottom: style, left: style },
        color:  { linked: true, top: color, right: color, bottom: color, left: color },
        radius: { linked: true, topLeft: radius, topRight: radius, bottomRight: radius, bottomLeft: radius },
    } );
}

/**
 * Size for Tablet / Mobile - only the values the old block set for that
 * screen, everything else inherits from the larger one, as in the old
 * Enhancer. Defaults (auto, 0px, none) stored as own values covered the
 * desktop size in the panel and in the CSS.
 */
function migrateDeviceSize( attrs, s ) {
    const raw       = ( name ) => str( attrs[ `${ name }${ s }` ] );
    const width     = raw( 'width' );
    const widthBase = raw( 'widthBase' ) || width;
    const size = {
        widthBase,
        width:           width || widthBase,
        height:          raw( 'height' ),
        minWidth:        raw( 'minWidth' ),
        minHeight:       raw( 'minHeight' ),
        maxWidth:        raw( 'maxWidth' ),
        maxHeight:       raw( 'maxHeight' ),
        widthAdjustment: raw( 'widthAdjustment' ) || marginCompensation( attrs, s, widthBase, width ),
    };

    const typeMaxWidth = {
        content: 'var(--wp--style--global--content-size)',
        wide:    'var(--wp--style--global--wide-size)',
        full:    'none',
    }[ raw( 'widthType' ) ];
    if ( typeMaxWidth ) {
        size.width     = '100%';
        size.widthBase = size.widthBase || '100%';
        size.maxWidth  = typeMaxWidth;
    }

    return Object.values( size ).some( Boolean ) ? JSON.stringify( size ) : null;
}

/**
 * Convert per-device old size attributes to new size JSON.
 * suffix = '' | 'Tablet' | 'Mobile'
 */
function migrateSize( attrs, suffix ) {
    if ( suffix ) return migrateDeviceSize( attrs, suffix );

    const s          = suffix;
    const widthBase  = str( attrs[ `widthBase${ s }` ] ) || str( attrs[ `width${ s }` ] );
    const width      = str( attrs[ `width${ s }` ] );
    const height     = str( attrs[ `height${ s }` ] )    || 'auto';
    const minWidth   = str( attrs[ `minWidth${ s }` ] )  || '0px';
    const minHeight  = str( attrs[ `minHeight${ s }` ] ) || '0px';
    const maxWidth   = str( attrs[ `maxWidth${ s }` ] )  || 'none';
    const maxHeight  = str( attrs[ `maxHeight${ s }` ] ) || 'none';
    const adj        = str( attrs[ `widthAdjustment${ s }` ] ) || marginCompensation( attrs, s, widthBase, width );

    // Resolve widthType → width/maxWidth
    const widthType = str( attrs[ `widthType${ s }` ] );
    // Keep the old computed width (e.g. calc(50% - 1rem)) - widthBase alone
    // would change the page on its first save in the editor
    let resolvedWidth   = width || widthBase || 'auto';
    let resolvedMaxWidth = maxWidth;

    if ( widthType === 'content' ) {
        resolvedWidth    = '100%';
        resolvedMaxWidth = 'var(--wp--style--global--content-size)';
    } else if ( widthType === 'wide' ) {
        resolvedWidth    = '100%';
        resolvedMaxWidth = 'var(--wp--style--global--wide-size)';
    } else if ( widthType === 'full' ) {
        resolvedWidth    = '100%';
        resolvedMaxWidth = 'none';
    }

    const hasData = resolvedWidth !== 'auto' || resolvedMaxWidth !== 'none'
        || height !== 'auto' || minWidth !== '0px' || minHeight !== '0px'
        || maxHeight !== 'none' || adj;

    if ( ! hasData ) return null;

    return JSON.stringify( {
        widthBase:       widthBase || resolvedWidth,
        width:           resolvedWidth,
        height,
        minWidth,
        minHeight,
        maxWidth:        resolvedMaxWidth,
        maxHeight,
        widthAdjustment: adj,
    } );
}

// ---------------------------------------------------------------------------
// migrate() — called by WordPress automatically
// ---------------------------------------------------------------------------

function migrate( attributes ) {
    const newAttrs = { ...attributes };

    // Migrate spacing per device
    const spacing       = migrateSpacing( attributes, '' );
    const spacingTablet = migrateSpacing( attributes, 'Tablet' );
    const spacingMobile = migrateSpacing( attributes, 'Mobile' );
    if ( spacing       ) newAttrs.spacing       = spacing;
    if ( spacingTablet ) newAttrs.spacingTablet = spacingTablet;
    if ( spacingMobile ) newAttrs.spacingMobile = spacingMobile;

    // Migrate border per device
    const border       = migrateBorder( attributes, '' );
    const borderTablet = migrateBorder( attributes, 'Tablet' );
    const borderMobile = migrateBorder( attributes, 'Mobile' );
    if ( border       ) newAttrs.border       = border;
    if ( borderTablet ) newAttrs.borderTablet = borderTablet;
    if ( borderMobile ) newAttrs.borderMobile = borderMobile;

    // Migrate size per device
    const size       = migrateSize( attributes, '' );
    const sizeTablet = migrateSize( attributes, 'Tablet' );
    const sizeMobile = migrateSize( attributes, 'Mobile' );
    if ( size       ) newAttrs.size       = size;
    if ( sizeTablet ) newAttrs.sizeTablet = sizeTablet;
    if ( sizeMobile ) newAttrs.sizeMobile = sizeMobile;

    // Clean up old attributes that no longer exist in new block.json
    const OLD_ATTRS = [
        'widthType', 'widthTypeTablet', 'widthTypeMobile',
        'widthBase', 'widthBaseTablet', 'widthBaseMobile',
        'widthAdjustment', 'widthAdjustmentTablet', 'widthAdjustmentMobile',
        'width', 'widthTablet', 'widthMobile',
        'height', 'heightTablet', 'heightMobile',
        'maxWidth', 'maxWidthTablet', 'maxWidthMobile',
        'maxHeight', 'maxHeightTablet', 'maxHeightMobile',
        'minWidth', 'minWidthTablet', 'minWidthMobile',
        'minHeight', 'minHeightTablet', 'minHeightMobile',
        'marginTop', 'marginTopTablet', 'marginTopMobile',
        'marginRight', 'marginRightTablet', 'marginRightMobile',
        'marginBottom', 'marginBottomTablet', 'marginBottomMobile',
        'marginLeft', 'marginLeftTablet', 'marginLeftMobile',
        'paddingTop', 'paddingTopTablet', 'paddingTopMobile',
        'paddingRight', 'paddingRightTablet', 'paddingRightMobile',
        'paddingBottom', 'paddingBottomTablet', 'paddingBottomMobile',
        'paddingLeft', 'paddingLeftTablet', 'paddingLeftMobile',
        'borderStyle', 'borderStyleTablet', 'borderStyleMobile',
        'borderColor', 'borderColorSlug', 'borderColorTablet', 'borderColorTabletSlug',
        'borderColorMobile', 'borderColorMobileSlug',
        'borderWidthTop', 'borderWidthTopTablet', 'borderWidthTopMobile',
        'borderWidthRight', 'borderWidthRightTablet', 'borderWidthRightMobile',
        'borderWidthBottom', 'borderWidthBottomTablet', 'borderWidthBottomMobile',
        'borderWidthLeft', 'borderWidthLeftTablet', 'borderWidthLeftMobile',
        'borderRadius', 'borderRadiusTablet', 'borderRadiusMobile',
    ];

    OLD_ATTRS.forEach( key => delete newAttrs[ key ] );

    return newAttrs;
}

// ---------------------------------------------------------------------------
// isEligible() — returns true if block has old-format attributes
// ---------------------------------------------------------------------------

function isEligible( attributes ) {
    return (
        attributes.marginTop !== undefined ||
        attributes.paddingTop !== undefined ||
        attributes.borderStyle !== undefined ||
        attributes.widthType !== undefined ||
        attributes.width !== undefined
    );
}

// ---------------------------------------------------------------------------
// Deprecated definition
// ---------------------------------------------------------------------------

const deprecated = [
    {
        // Old attributes — superset of old block.json
        attributes: {
            blockId:                        { type: 'string', default: '' },
            widthType:                      { type: 'string', default: '' },
            widthTypeTablet:                { type: 'string', default: '' },
            widthTypeMobile:                { type: 'string', default: '' },
            widthBase:                      { type: [ 'string', 'null' ], default: null },
            widthBaseTablet:                { type: [ 'string', 'null' ], default: null },
            widthBaseMobile:                { type: [ 'string', 'null' ], default: null },
            widthAdjustment:                { type: 'string', default: '' },
            widthAdjustmentTablet:          { type: 'string', default: '' },
            widthAdjustmentMobile:          { type: 'string', default: '' },
            width:                          { type: [ 'string', 'null' ], default: null },
            widthTablet:                    { type: [ 'string', 'null' ], default: null },
            widthMobile:                    { type: [ 'string', 'null' ], default: null },
            height:                         { type: [ 'string', 'null' ], default: null },
            heightTablet:                   { type: [ 'string', 'null' ], default: null },
            heightMobile:                   { type: [ 'string', 'null' ], default: null },
            maxWidth:                       { type: [ 'string', 'null' ], default: null },
            maxWidthTablet:                 { type: [ 'string', 'null' ], default: null },
            maxWidthMobile:                 { type: [ 'string', 'null' ], default: null },
            maxHeight:                      { type: [ 'string', 'null' ], default: null },
            maxHeightTablet:                { type: [ 'string', 'null' ], default: null },
            maxHeightMobile:                { type: [ 'string', 'null' ], default: null },
            minWidth:                       { type: [ 'string', 'null' ], default: null },
            minWidthTablet:                 { type: [ 'string', 'null' ], default: null },
            minWidthMobile:                 { type: [ 'string', 'null' ], default: null },
            minHeight:                      { type: [ 'string', 'null' ], default: null },
            minHeightTablet:                { type: [ 'string', 'null' ], default: null },
            minHeightMobile:                { type: [ 'string', 'null' ], default: null },
            marginTop:                      { type: 'string', default: null },
            marginTopTablet:                { type: [ 'string', 'null' ], default: null },
            marginTopMobile:                { type: [ 'string', 'null' ], default: null },
            marginRight:                    { type: [ 'string', 'null' ], default: null },
            marginRightTablet:              { type: [ 'string', 'null' ], default: null },
            marginRightMobile:              { type: [ 'string', 'null' ], default: null },
            marginBottom:                   { type: [ 'string', 'null' ], default: null },
            marginBottomTablet:             { type: [ 'string', 'null' ], default: null },
            marginBottomMobile:             { type: [ 'string', 'null' ], default: null },
            marginLeft:                     { type: [ 'string', 'null' ], default: null },
            marginLeftTablet:               { type: [ 'string', 'null' ], default: null },
            marginLeftMobile:               { type: [ 'string', 'null' ], default: null },
            paddingTop:                     { type: [ 'string', 'null' ], default: null },
            paddingTopTablet:               { type: [ 'string', 'null' ], default: null },
            paddingTopMobile:               { type: [ 'string', 'null' ], default: null },
            paddingRight:                   { type: [ 'string', 'null' ], default: null },
            paddingRightTablet:             { type: [ 'string', 'null' ], default: null },
            paddingRightMobile:             { type: [ 'string', 'null' ], default: null },
            paddingBottom:                  { type: [ 'string', 'null' ], default: null },
            paddingBottomTablet:            { type: [ 'string', 'null' ], default: null },
            paddingBottomMobile:            { type: [ 'string', 'null' ], default: null },
            paddingLeft:                    { type: [ 'string', 'null' ], default: null },
            paddingLeftTablet:              { type: [ 'string', 'null' ], default: null },
            paddingLeftMobile:              { type: [ 'string', 'null' ], default: null },
            borderStyle:                    { type: 'string', default: 'none' },
            borderStyleTablet:              { type: 'string', default: '' },
            borderStyleMobile:              { type: 'string', default: '' },
            borderColor:                    { type: 'string', default: '' },
            borderColorSlug:                { type: 'string', default: '' },
            borderColorTablet:              { type: 'string', default: '' },
            borderColorTabletSlug:          { type: 'string', default: '' },
            borderColorMobile:              { type: 'string', default: '' },
            borderColorMobileSlug:          { type: 'string', default: '' },
            borderWidthTop:                 { type: 'string', default: '1px' },
            borderWidthTopTablet:           { type: 'string', default: '' },
            borderWidthTopMobile:           { type: 'string', default: '' },
            borderWidthRight:               { type: 'string', default: '1px' },
            borderWidthRightTablet:         { type: 'string', default: '' },
            borderWidthRightMobile:         { type: 'string', default: '' },
            borderWidthBottom:              { type: 'string', default: '1px' },
            borderWidthBottomTablet:        { type: 'string', default: '' },
            borderWidthBottomMobile:        { type: 'string', default: '' },
            borderWidthLeft:                { type: 'string', default: '1px' },
            borderWidthLeftTablet:          { type: 'string', default: '' },
            borderWidthLeftMobile:          { type: 'string', default: '' },
            borderRadius:                   { type: 'string', default: '' },
            borderRadiusTablet:             { type: 'string', default: '' },
            borderRadiusMobile:             { type: 'string', default: '' },
            // Pass-through attributes that stay the same
            position:                       { type: 'string', default: 'relative' },
            positionTablet:                 { type: 'string', default: '' },
            positionMobile:                 { type: 'string', default: '' },
            keepRelativeInEditor:           { type: 'boolean', default: false },
            display:                        { type: 'string', default: 'block' },
            displayTablet:                  { type: 'string', default: '' },
            displayMobile:                  { type: 'string', default: '' },
            flexDirection:                  { type: 'string', default: 'row' },
            flexDirectionTablet:            { type: 'string', default: '' },
            flexDirectionMobile:            { type: 'string', default: '' },
            flexWrap:                       { type: 'string', default: 'wrap' },
            flexWrapTablet:                 { type: 'string', default: '' },
            flexWrapMobile:                 { type: 'string', default: '' },
            gap:                            { type: 'string', default: '' },
            gapTablet:                      { type: 'string', default: '' },
            gapMobile:                      { type: 'string', default: '' },
            gapFixed:                       { type: 'boolean', default: true },
            contentVerticalAlign:           { type: 'string', default: 'flex-start' },
            contentVerticalAlignTablet:     { type: 'string', default: '' },
            contentVerticalAlignMobile:     { type: 'string', default: '' },
            contentHorizontalAlign:         { type: 'string', default: 'flex-start' },
            contentHorizontalAlignTablet:   { type: 'string', default: '' },
            contentHorizontalAlignMobile:   { type: 'string', default: '' },
            overflow:                       { type: 'string', default: 'visible' },
            overflowTablet:                 { type: 'string', default: '' },
            overflowMobile:                 { type: 'string', default: '' },
            leftValue:                      { type: [ 'string', 'null' ], default: null },
            topValue:                       { type: [ 'string', 'null' ], default: null },
            rightValue:                     { type: [ 'string', 'null' ], default: null },
            bottomValue:                    { type: [ 'string', 'null' ], default: null },
            zIndex:                         { type: [ 'boolean', 'number' ], default: false },
            backgroundColor:                { type: 'string', default: '' },
            backgroundColorSlug:            { type: 'string', default: '' },
            backgroundColorTablet:          { type: 'string', default: '' },
            backgroundColorMobile:          { type: 'string', default: '' },
            gradient:                       { type: 'string', default: '' },
            gradientTablet:                 { type: 'string', default: '' },
            gradientMobile:                 { type: 'string', default: '' },
            customGradient:                 { type: 'string', default: '' },
            customGradientTablet:           { type: 'string', default: '' },
            customGradientMobile:           { type: 'string', default: '' },
            backgroundImage:                { type: 'string', default: '' },
            backgroundImageTablet:          { type: 'string', default: '' },
            backgroundImageMobile:          { type: 'string', default: '' },
            backgroundSize:                 { type: 'string', default: 'cover' },
            backgroundSizeTablet:           { type: 'string', default: '' },
            backgroundSizeMobile:           { type: 'string', default: '' },
            backgroundPosition:             { type: 'string', default: 'center center' },
            backgroundPositionTablet:       { type: 'string', default: '' },
            backgroundPositionMobile:       { type: 'string', default: '' },
            backgroundRepeat:               { type: 'string', default: 'no-repeat' },
            backgroundRepeatTablet:         { type: 'string', default: '' },
            backgroundRepeatMobile:         { type: 'string', default: '' },
            textColor:                      { type: 'string', default: '' },
            textColorSlug:                  { type: 'string', default: '' },
            textColorTablet:                { type: 'string', default: '' },
            textColorMobile:                { type: 'string', default: '' },
            fontSize:                       { type: 'string', default: '' },
            fontSizeTablet:                 { type: 'string', default: '' },
            fontSizeMobile:                 { type: 'string', default: '' },
            fontWeight:                     { type: 'string', default: '' },
            fontWeightTablet:               { type: 'string', default: '' },
            fontWeightMobile:               { type: 'string', default: '' },
            textAlign:                      { type: 'string', default: '' },
            textAlignTablet:                { type: 'string', default: '' },
            textAlignMobile:                { type: 'string', default: '' },
            lineHeight:                     { type: 'string', default: '' },
            lineHeightTablet:               { type: 'string', default: '' },
            lineHeightMobile:               { type: 'string', default: '' },
            letterSpacing:                  { type: 'string', default: '' },
            letterSpacingTablet:            { type: 'string', default: '' },
            letterSpacingMobile:            { type: 'string', default: '' },
            enableShadow:                   { type: 'boolean', default: false },
            enableShadowTablet:             { type: 'boolean', default: false },
            enableShadowMobile:             { type: 'boolean', default: false },
            shadowColor:                    { type: 'string', default: 'rgba(0,0,0,0.5)' },
            shadowColorSlug:                { type: 'string', default: '' },
            shadowColorTablet:              { type: 'string', default: '' },
            shadowColorMobile:              { type: 'string', default: '' },
            shadowHorizontal:               { type: 'number', default: 0 },
            shadowHorizontalTablet:         { type: 'number', default: 0 },
            shadowHorizontalMobile:         { type: 'number', default: 0 },
            shadowVertical:                 { type: 'number', default: 0 },
            shadowVerticalTablet:           { type: 'number', default: 0 },
            shadowVerticalMobile:           { type: 'number', default: 0 },
            shadowBlur:                     { type: 'number', default: 5 },
            shadowBlurTablet:               { type: 'number', default: 5 },
            shadowBlurMobile:               { type: 'number', default: 5 },
            shadowSpread:                   { type: 'number', default: 0 },
            shadowSpreadTablet:             { type: 'number', default: 0 },
            shadowSpreadMobile:             { type: 'number', default: 0 },
        },

        isEligible,
        migrate,

        save( { attributes } ) {
            const blockProps = useBlockProps.save();
            return (
                <div { ...{ ...blockProps, className: `${ blockProps.className || '' } ${ attributes.blockId || '' }`.trim() } }>
                    <InnerBlocks.Content />
                </div>
            );
        },
    },
];

export default deprecated;