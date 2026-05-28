<?php

namespace ArcanovWPEnhancer\Modules\Constructor;
use ArcanovWPEnhancer\Modules\Constructor\BreakpointSettings;

/**
 * CSS Generator v3.1 - With shorthand properties optimization only
 * No shared classes - just clean, optimized CSS
 */
class CSSGenerator {
    
    /**
     * Generate CSS from constructor blocks with shorthand optimization
     */
    public function generate_css($blocks) {
        $desktop_css = '';
        $tablet_css = '';
        $mobile_css = '';
        
        foreach ($blocks as $block) {
            $attrs = $block['attrs'] ?? array();
            
            if (empty($attrs['blockId'])) {
                continue;
            }
            
            $selector = '.' . $attrs['blockId'];
            
            // Desktop styles
            $desktop_styles = $this->build_styles($attrs, 'desktop');
            $desktop_styles = $this->optimize_shorthand($desktop_styles);
            
            if (!empty($desktop_styles)) {
                $desktop_css .= $selector . " {\n";
                foreach ($desktop_styles as $property => $value) {
                    $desktop_css .= "    {$property}: {$value};\n";
                }
                $desktop_css .= "}\n\n";
            }
            
            // Tablet styles - ONLY differences from desktop
            $tablet_styles = $this->build_styles($attrs, 'tablet');
            $tablet_styles = $this->optimize_shorthand($tablet_styles);
            $tablet_unique = $this->get_unique_styles($desktop_styles, $tablet_styles);
            
            if (!empty($tablet_unique)) {
                $tablet_css .= "    " . $selector . " {\n";
                foreach ($tablet_unique as $property => $value) {
                    $tablet_css .= "        {$property}: {$value};\n";
                }
                $tablet_css .= "    }\n\n";
            }
            
            // Mobile styles - ONLY differences from tablet
            $mobile_styles = $this->build_styles($attrs, 'mobile');
            $mobile_styles = $this->optimize_shorthand($mobile_styles);
            $mobile_unique = $this->get_unique_styles($tablet_styles, $mobile_styles);
            
            if (!empty($mobile_unique)) {
                $mobile_css .= "    " . $selector . " {\n";
                foreach ($mobile_unique as $property => $value) {
                    $mobile_css .= "        {$property}: {$value};\n";
                }
                $mobile_css .= "    }\n\n";
            }
        }
        
        // Combine all CSS with grouped media queries
        $css = $desktop_css;
        $tablet_bp = BreakpointSettings::get_tablet();
        $mobile_bp = BreakpointSettings::get_mobile();
        
        if (!empty($tablet_css)) {
            $css .= "@media (max-width: {$tablet_bp}px) {\n";
            $css .= $tablet_css;
            $css .= "}\n\n";
        }
        
        if (!empty($mobile_css)) {
            $css .= "@media (max-width: {$mobile_bp}px) {\n";
            $css .= $mobile_css;
            $css .= "}\n\n";
        }
        
        return $this->minify_css($css);
    }
    
    /**
     * Optimize styles using CSS shorthand properties
     */
    private function optimize_shorthand($styles) {
        $optimized = $styles;
        
        // Margin shorthand
        if (isset($styles['margin-top'], $styles['margin-right'], $styles['margin-bottom'], $styles['margin-left'])) {
            $top    = $styles['margin-top'];
            $right  = $styles['margin-right'];
            $bottom = $styles['margin-bottom'];
            $left   = $styles['margin-left'];

            if ($top === $right && $right === $bottom && $bottom === $left) {
                $optimized['margin'] = $top;
            } elseif ($top === $bottom && $right === $left) {
                $optimized['margin'] = "$top $right";
            } else {
                $optimized['margin'] = "$top $right $bottom $left";
            }

            unset($optimized['margin-top'], $optimized['margin-right'], $optimized['margin-bottom'], $optimized['margin-left']);
        }
        
        // Padding shorthand
        if (isset($styles['padding-top'], $styles['padding-right'], $styles['padding-bottom'], $styles['padding-left'])) {
            $top = $styles['padding-top'];
            $right = $styles['padding-right'];
            $bottom = $styles['padding-bottom'];
            $left = $styles['padding-left'];
            
            // All same
            if ($top === $right && $right === $bottom && $bottom === $left) {
                $optimized['padding'] = $top;
            }
            // Top/bottom same, left/right same
            elseif ($top === $bottom && $right === $left) {
                $optimized['padding'] = "$top $right";
            }
            // All different
            else {
                $optimized['padding'] = "$top $right $bottom $left";
            }
            
            unset($optimized['padding-top'], $optimized['padding-right'], $optimized['padding-bottom'], $optimized['padding-left']);
        }
        
        // Border-width shorthand
        if (isset($styles['border-top-width'], $styles['border-right-width'], $styles['border-bottom-width'], $styles['border-left-width'])) {
            $top = $styles['border-top-width'];
            $right = $styles['border-right-width'];
            $bottom = $styles['border-bottom-width'];
            $left = $styles['border-left-width'];
            
            // All same
            if ($top === $right && $right === $bottom && $bottom === $left) {
                $optimized['border-width'] = $top;
            }
            // Top/bottom same, left/right same
            elseif ($top === $bottom && $right === $left) {
                $optimized['border-width'] = "$top $right";
            }
            // All different
            else {
                $optimized['border-width'] = "$top $right $bottom $left";
            }
            
            unset($optimized['border-top-width'], $optimized['border-right-width'], $optimized['border-bottom-width'], $optimized['border-left-width']);
        }
        
        return $optimized;
    }
    
    /**
     * Get unique styles that differ from parent breakpoint
     */
    private function get_unique_styles($parent_styles, $current_styles) {
        $unique = array();
        
        foreach ($current_styles as $property => $value) {
            if (!isset($parent_styles[$property]) || $parent_styles[$property] !== $value) {
                $unique[$property] = $value;
            }
        }
        
        return $unique;
    }
    
    /**
     * Build styles for device with responsive fallback
     */
    private function build_styles($attrs, $device = 'desktop') {
        $styles = array();
        $suffix = $device === 'tablet' ? 'Tablet' : ($device === 'mobile' ? 'Mobile' : '');
        
        $getValue = function($attr) use ($attrs, $suffix, $device) {
            $responsive = $attr . $suffix;
            
            if ($device !== 'desktop' && 
                isset($attrs[$responsive]) && 
                $attrs[$responsive] !== null && 
                $attrs[$responsive] !== '') {
                return $attrs[$responsive];
            }
            
            if ($device === 'mobile') {
                $tablet = $attr . 'Tablet';
                if (isset($attrs[$tablet]) && 
                    $attrs[$tablet] !== null && 
                    $attrs[$tablet] !== '') {
                    return $attrs[$tablet];
                }
            }
            
            return $attrs[$attr] ?? null;
        };
        
        // Position & Display
        $position = $getValue('position');
        if ($position) {
            $styles['position'] = $position;
        } elseif ($device === 'desktop') {
            $styles['position'] = 'relative';
        }
        
        $display = $getValue('display');
        if ($display) {
            $styles['display'] = $display;
        } elseif ($device === 'desktop') {
            $styles['display'] = 'block';
        }
        
        // Position values
        if ($getValue('leftValue')) $styles['left'] = $getValue('leftValue');
        if ($getValue('topValue')) $styles['top'] = $getValue('topValue');
        if ($getValue('rightValue')) $styles['right'] = $getValue('rightValue');
        if ($getValue('bottomValue')) $styles['bottom'] = $getValue('bottomValue');
        
        $zIndex = $getValue('zIndex');
        if (is_numeric($zIndex)) $styles['z-index'] = $zIndex;

        // Build transform from translateX/Y
        $translateX = $getValue('translateX');
        $translateY = $getValue('translateY');
        if ($translateX || $translateY) {
            $styles['transform'] = 'translate(' . ($translateX ?: '0px') . ', ' . ($translateY ?: '0px') . ')';
        }

        if ($getValue('overflow')) $styles['overflow'] = $getValue('overflow');
        
        // ── Size (from JSON) ───────────────────────────────────────────────
        $size_json = $getValue('size');
        $size = $size_json ? json_decode($size_json, true) : [];
        if (!is_array($size)) $size = [];

        // Check if this breakpoint has its own size JSON (for reset values like auto/none)
        $has_own_size = $device !== 'desktop' && !empty($attrs['size' . $suffix]);

        $width           = $size['width']           ?? 'auto';
        $height          = $size['height']          ?? 'auto';
        $min_width       = $size['minWidth']        ?? '0px';
        $min_height      = $size['minHeight']       ?? '0px';
        $max_width       = $size['maxWidth']        ?? 'none';
        $max_height      = $size['maxHeight']       ?? 'none';
        $width_adj       = $size['widthAdjustment'] ?? '';

        if ($width === 'auto' && $has_own_size) {
            $styles['width'] = 'auto';
        } elseif ($width && $width !== 'auto') {
            $adj = trim($width_adj ?? '');
            if ($adj !== '') {
                if (str_starts_with($adj, '+')) {
                    $styles['width'] = "calc({$width} + " . ltrim(substr($adj, 1)) . ')';
                } elseif (str_starts_with($adj, '-')) {
                    $styles['width'] = "calc({$width} - " . ltrim(substr($adj, 1)) . ')';
                } else {
                    $styles['width'] = "calc({$width} + {$adj})";
                }
            } else {
                $styles['width'] = $width;
            }
        }
        if ($max_width === 'none' && $has_own_size) {
            $styles['max-width'] = 'none';
        } elseif ($max_width && $max_width !== 'none') {
            $styles['max-width'] = $max_width;
        }

        if ($min_width  && $min_width  !== '0px')  $styles['min-width']  = $min_width;
        if ($max_width  && $max_width  !== 'none' && !isset($styles['max-width'])) $styles['max-width'] = $max_width;
        if ($height === 'auto' && $has_own_size) {
            $styles['height'] = 'auto';
        } elseif ($height && $height !== 'auto') {
            $styles['height'] = $height;
        }
        if ($min_height && $min_height !== '0px')  $styles['min-height'] = $min_height;
        if ($max_height && $max_height !== 'none') $styles['max-height'] = $max_height;

        // ── Spacing (from JSON) ────────────────────────────────────────────
        $spacing_json = $getValue('spacing');
        $spacing = $spacing_json ? json_decode($spacing_json, true) : [];
        if (!is_array($spacing)) $spacing = [];

        $has_own_spacing = $device !== 'desktop' && !empty($attrs['spacing' . $suffix]);

        $margin  = $spacing['margin']  ?? [];
        $padding = $spacing['padding'] ?? [];

        // For own breakpoint: output value even if empty (to reset desktop)
        // For inherited: only output non-empty values
        $margin_sides  = ['top', 'right', 'bottom', 'left'];
        $padding_sides = ['top', 'right', 'bottom', 'left'];

        foreach ($margin_sides as $side) {
            $val = $margin[$side] ?? '';
            if ($val !== '') {
                $styles["margin-{$side}"] = $val;
            } elseif ($has_own_spacing) {
                $styles["margin-{$side}"] = 'unset';
            }
        }

        foreach ($padding_sides as $side) {
            $val = $padding[$side] ?? '';
            if ($val !== '') {
                $styles["padding-{$side}"] = $val;
            } elseif ($has_own_spacing) {
                $styles["padding-{$side}"] = '0';
            }
        }
        
        // Background
        $this->build_background_styles($styles, $getValue);
        
        // Typography
        if ($getValue('textColor')) $styles['color'] = $getValue('textColor');
        if ($getValue('fontSize')) $styles['font-size'] = $getValue('fontSize');
        if ($getValue('fontWeight')) $styles['font-weight'] = $getValue('fontWeight');
        if ($getValue('textAlign')) $styles['text-align'] = $getValue('textAlign');
        if ($getValue('lineHeight')) $styles['line-height'] = $getValue('lineHeight');
        if ($getValue('letterSpacing')) $styles['letter-spacing'] = $getValue('letterSpacing');
        
        // ── Border (from JSON) ─────────────────────────────────────────────
        $border_json = $getValue('border');
        $border = $border_json ? json_decode($border_json, true) : null;

        if (is_array($border)) {
            $get_side = function($prop, $side) use ($border) {
                if (!isset($border[$prop])) return '';
                $p = $border[$prop];
                return ($p['linked'] ?? true) ? ($p['top'] ?? '') : ($p[$side] ?? $p['top'] ?? '');
            };

            foreach (['top', 'right', 'bottom', 'left'] as $side) {
                $w = $get_side('width', $side);
                $s = $get_side('style', $side) ?: 'solid';
                $c = $get_side('color', $side);
                if ((float) $w > 0) {
                    $styles["border-{$side}"] = "{$w} {$s}" . ($c ? " {$c}" : ' #000000');
                }
            }

            $radius = $border['radius'] ?? [];
            $r_linked = $radius['linked'] ?? true;
            $tl = $r_linked ? ($radius['topLeft'] ?? '0px') : ($radius['topLeft'] ?? '0px');
            $tr = $r_linked ? $tl : ($radius['topRight']    ?? '0px');
            $br = $r_linked ? $tl : ($radius['bottomRight'] ?? '0px');
            $bl = $r_linked ? $tl : ($radius['bottomLeft']  ?? '0px');

            if ((float) $tl > 0) $styles['border-top-left-radius']     = $tl;
            if ((float) $tr > 0) $styles['border-top-right-radius']    = $tr;
            if ((float) $br > 0) $styles['border-bottom-right-radius'] = $br;
            if ((float) $bl > 0) $styles['border-bottom-left-radius']  = $bl;
        }
        
        // Flexbox
        if ($getValue('display') === 'flex') {
            $flexDirection = $getValue('flexDirection') ?: 'row';
            $styles['flex-direction'] = $flexDirection;
            $styles['flex-wrap'] = $getValue('flexWrap') ?: 'wrap';
            
            $horizontalAlign = $getValue('contentHorizontalAlign') ?: 'flex-start';
            $verticalAlign = $getValue('contentVerticalAlign') ?: 'flex-start';
            
            // Helper function to sanitize align-items values (no space-* allowed)
            $sanitizeAlignItems = function($value) {
                if (in_array($value, ['space-between', 'space-around', 'space-evenly'])) {
                    return 'flex-start'; // Fallback for invalid align-items values
                }
                return $value;
            };
            
            // Dynamic axis mapping based on flex-direction
            if ($flexDirection === 'column' || $flexDirection === 'column-reverse') {
                // Column: Main axis = vertical, Cross axis = horizontal
                $styles['justify-content'] = $verticalAlign;                    // Main axis (vertical) - all values OK
                $styles['align-items'] = $sanitizeAlignItems($horizontalAlign); // Cross axis (horizontal) - sanitize space-*
            } else {
                // Row: Main axis = horizontal, Cross axis = vertical  
                $styles['justify-content'] = $horizontalAlign;                // Main axis (horizontal) - all values OK
                $styles['align-items'] = $sanitizeAlignItems($verticalAlign); // Cross axis (vertical) - sanitize space-*
            }
            
            if ($getValue('gap')) $styles['gap'] = $getValue('gap');
        }
        
        // Shadow
        if ($getValue('enableShadow')) {
            $color = $getValue('shadowColor') ?: 'rgba(0,0,0,0.5)';
            $h = $getValue('shadowHorizontal') ?: 0;
            $v = $getValue('shadowVertical') ?: 0;
            $blur = $getValue('shadowBlur') ?: 5;
            $spread = $getValue('shadowSpread') ?: 0;
            
            $styles['box-shadow'] = "{$h}px {$v}px {$blur}px {$spread}px {$color}";
        }
        
        return $styles;
    }
    
    /**
     * Build background styles with gradient support
     */
    private function build_background_styles(&$styles, $getValue) {
        $backgroundColor = $getValue('backgroundColor');
        $gradient = $getValue('gradient');
        $customGradient = $getValue('customGradient');
        $backgroundImage = $getValue('backgroundImage');
        
        $background_layers = array();
        
        if ($backgroundImage) {
            $image_url = $this->match_protocol($backgroundImage);
            $bg_size = $getValue('backgroundSize') ?: 'cover';
            $bg_position = $getValue('backgroundPosition') ?: 'center center';
            $bg_repeat = $getValue('backgroundRepeat') ?: 'no-repeat';
            
            $background_layers[] = "url({$image_url})";
            $styles['background-size'] = $bg_size;
            $styles['background-position'] = $bg_position;
            $styles['background-repeat'] = $bg_repeat;
        }
        
        $active_gradient = null;
        
        if ($customGradient && !empty(trim($customGradient))) {
            $active_gradient = trim($customGradient);
        } else if ($gradient && !empty(trim($gradient))) {
            $active_gradient = trim($gradient);
        }
        
        if ($active_gradient) {
            $background_layers[] = $active_gradient;
        } else if ($backgroundColor && !empty(trim($backgroundColor))) {
            $styles['background-color'] = $backgroundColor;
        }
        
        if (!empty($background_layers)) {
            $styles['background-image'] = implode(', ', $background_layers);
            
            if ($backgroundImage && $active_gradient) {
                unset($styles['background-color']);
            }
        }
    }
    
    /**
     * Match protocol for HTTPS support
     */
    private function match_protocol($url) {
        if (empty($url)) {
            return $url;
        }
        
        if (is_ssl() && strpos($url, 'http://') === 0) {
            return str_replace('http://', 'https://', $url);
        }
        
        return $url;
    }
    
    /**
     * Minify CSS
     */
    private function minify_css($css) {
        $css = preg_replace('!/\*[^*]*\*+([^/][^*]*\*+)*/!', '', $css);
        $css = str_replace(["\r\n", "\r", "\n", "\t", '  ', '    ', '    '], '', $css);
        $css = preg_replace('/\s+/', ' ', $css);
        $css = preg_replace('/\s*([\{\}:;,])\s*/', '$1', $css);
        
        return trim($css);
    }
}