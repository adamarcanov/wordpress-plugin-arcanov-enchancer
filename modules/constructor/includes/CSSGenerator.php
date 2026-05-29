<?php

namespace ArcanovWPEnhancer\Modules\Constructor;
use ArcanovWPEnhancer\Modules\Constructor\BreakpointSettings;

/**
 * CSS Generator v4.0 - With shared class extraction for repeated styles
 *
 * Features:
 * - Detects repeated style combinations across blocks
 * - Extracts common patterns to shared classes (cnstr-{postId}-a, cnstr-{postId}-b, etc.)
 * - Shorthand properties optimization
 * - Smart grouping of related properties
 */
class CSSGenerator {

    /**
     * Minimum occurrences for a style pattern to become a shared class
     * (how many blocks must have this pattern)
     */
    private $min_occurrences = 3;

    /**
     * Minimum group size - how many CSS properties must be in a group
     * (filters out small groups like single properties)
     */
    private $min_group_size = 3;

    /**
     * Generate CSS from constructor blocks with shared class extraction
     *
     * @return array ['css' => string, 'block_classes' => array]
     *               block_classes maps blockId => ['unique' => string, 'shared' => array]
     */
    public function generate_css($blocks) {
        if (empty($blocks)) {
            return ['css' => '', 'block_classes' => []];
        }

        // Extract post ID from first block for shared class naming
        $first_block = reset($blocks);
        $first_id = $first_block['attrs']['blockId'] ?? 'temp';
        $post_id = $this->extract_post_id($first_id);

        // Step 1: Build all styles for all blocks
        $all_block_styles = [];
        foreach ($blocks as $block) {
            $attrs = $block['attrs'] ?? array();

            if (empty($attrs['blockId'])) {
                continue;
            }

            $block_id = $attrs['blockId'];

            $all_block_styles[$block_id] = [
                'desktop' => $this->optimize_shorthand($this->build_styles($attrs, 'desktop')),
                'tablet'  => $this->optimize_shorthand($this->build_styles($attrs, 'tablet')),
                'mobile'  => $this->optimize_shorthand($this->build_styles($attrs, 'mobile')),
            ];
        }

        // Step 2: Find repeated style patterns and create shared classes
        $shared_classes = $this->extract_shared_classes($all_block_styles, $post_id);

        // Step 3: Generate CSS with shared classes first, then unique styles
        $css = $this->generate_final_css($all_block_styles, $shared_classes, $post_id);

        // Step 4: Build block_classes mapping for HTML class assignment
        $block_classes = $this->build_block_classes_map($all_block_styles, $shared_classes);

        return [
            'css' => $this->minify_css($css),
            'block_classes' => $block_classes
        ];
    }

    /**
     * Extract post ID from blockId (e.g., "cnstr-4-0" -> "4")
     */
    private function extract_post_id($block_id) {
        if (preg_match('/^cnstr-(\d+)-/', $block_id, $matches)) {
            return $matches[1];
        }
        return 'temp';
    }

    /**
     * Find repeated style patterns and create shared classes
     *
     * @return array [
     *   'desktop' => ['hash' => ['class' => 'cnstr-4-a', 'styles' => [...]]],
     *   'tablet'  => [...],
     *   'mobile'  => [...]
     * ]
     */
    private function extract_shared_classes($all_block_styles, $post_id) {
        $shared_classes = [
            'desktop' => [],
            'tablet'  => [],
            'mobile'  => []
        ];

        foreach (['desktop', 'tablet', 'mobile'] as $device) {
            // Count style pattern occurrences
            $pattern_counts = [];
            $pattern_styles = [];

            foreach ($all_block_styles as $block_id => $devices) {
                $styles = $devices[$device];

                // Try different grouping strategies
                $patterns = $this->generate_style_patterns($styles);

                foreach ($patterns as $pattern_hash => $pattern_props) {
                    if (!isset($pattern_counts[$pattern_hash])) {
                        $pattern_counts[$pattern_hash] = 0;
                        $pattern_styles[$pattern_hash] = $pattern_props;
                    }
                    $pattern_counts[$pattern_hash]++;
                }
            }

            // Create shared classes for patterns that meet both thresholds:
            // 1. min_occurrences - must appear in X blocks
            // 2. min_group_size - must have at least X properties
            $class_letter = 'a';
            foreach ($pattern_counts as $pattern_hash => $count) {
                $pattern_size = count($pattern_styles[$pattern_hash]);

                if ($count >= $this->min_occurrences && $pattern_size >= $this->min_group_size) {
                    $class_name = "cnstr-{$post_id}-{$class_letter}";
                    $shared_classes[$device][$pattern_hash] = [
                        'class' => $class_name,
                        'styles' => $pattern_styles[$pattern_hash]
                    ];
                    $class_letter++;
                }
            }
        }

        return $shared_classes;
    }

    /**
     * Generate different style pattern combinations for a style set
     * Returns patterns from most specific to least specific
     */
    private function generate_style_patterns($styles) {
        $patterns = [];

        // Strategy 1: Exact match (all styles)
        if (!empty($styles)) {
            $hash = $this->hash_styles($styles);
            $patterns[$hash] = $styles;
        }

        // Strategy 2: Common groupings
        $groups = [
            // Layout basics
            'layout-basic' => ['position', 'display'],

            // Margin reset
            'margin-zero' => ['margin-right', 'margin-left'],
            'margin-auto' => ['margin-right', 'margin-left'], // if both auto

            // Background + padding combos
            'bg-pad-10' => ['background-color', 'padding'],

            // Border complete set
            'border-full' => ['border-top', 'border-right', 'border-bottom', 'border-left'],

            // Box shadow alone
            'shadow' => ['box-shadow'],

            // Flex properties
            'flex-props' => ['flex-direction', 'flex-wrap', 'justify-content', 'align-items'],
        ];

        foreach ($groups as $group_name => $props) {
            $group_styles = [];
            $has_all = true;

            foreach ($props as $prop) {
                if (isset($styles[$prop])) {
                    $group_styles[$prop] = $styles[$prop];
                } else {
                    $has_all = false;
                    break;
                }
            }

            if ($has_all && !empty($group_styles)) {
                // Special validation for margin-auto group
                if ($group_name === 'margin-auto') {
                    if ($group_styles['margin-right'] === '0px' && $group_styles['margin-left'] === '0px') {
                        $hash = $this->hash_styles($group_styles);
                        $patterns[$hash] = $group_styles;
                    }
                } else {
                    $hash = $this->hash_styles($group_styles);
                    $patterns[$hash] = $group_styles;
                }
            }
        }

        return $patterns;
    }

    /**
     * Create a hash for a style pattern
     */
    private function hash_styles($styles) {
        ksort($styles);
        return md5(json_encode($styles));
    }

    /**
     * Generate final CSS with shared classes first, then unique styles per block
     */
    private function generate_final_css($all_block_styles, $shared_classes, $post_id) {
        $css = "/* Shared Classes */\n";

        // Desktop shared classes
        foreach ($shared_classes['desktop'] as $pattern_hash => $data) {
            $css .= ".{$data['class']} {\n";
            foreach ($data['styles'] as $property => $value) {
                $css .= "    {$property}: {$value};\n";
            }
            $css .= "}\n\n";
        }

        $css .= "/* Unique Block Styles */\n";

        // Desktop unique styles
        foreach ($all_block_styles as $block_id => $devices) {
            $styles = $devices['desktop'];
            $unique_styles = $this->remove_shared_styles($styles, $shared_classes['desktop']);

            if (!empty($unique_styles)) {
                $css .= ".{$block_id} {\n";
                foreach ($unique_styles as $property => $value) {
                    $css .= "    {$property}: {$value};\n";
                }
                $css .= "}\n\n";
            }
        }

        // Tablet styles (unique only, with shared classes)
        $tablet_css = '';
        foreach ($all_block_styles as $block_id => $devices) {
            $tablet_styles = $devices['tablet'];
            $desktop_styles = $devices['desktop'];
            $tablet_unique = $this->get_unique_styles($desktop_styles, $tablet_styles);
            $tablet_final = $this->remove_shared_styles($tablet_unique, $shared_classes['tablet']);

            if (!empty($tablet_final)) {
                $tablet_css .= "    .{$block_id} {\n";
                foreach ($tablet_final as $property => $value) {
                    $tablet_css .= "        {$property}: {$value};\n";
                }
                $tablet_css .= "    }\n\n";
            }
        }

        if (!empty($tablet_css)) {
            $tablet_bp = BreakpointSettings::get_tablet();
            $css .= "@media (max-width: {$tablet_bp}px) {\n";

            // Tablet shared classes
            foreach ($shared_classes['tablet'] as $pattern_hash => $data) {
                $css .= "    .{$data['class']} {\n";
                foreach ($data['styles'] as $property => $value) {
                    $css .= "        {$property}: {$value};\n";
                }
                $css .= "    }\n\n";
            }

            $css .= $tablet_css;
            $css .= "}\n\n";
        }

        // Mobile styles (unique only, with shared classes)
        $mobile_css = '';
        foreach ($all_block_styles as $block_id => $devices) {
            $mobile_styles = $devices['mobile'];
            $tablet_styles = $devices['tablet'];
            $mobile_unique = $this->get_unique_styles($tablet_styles, $mobile_styles);
            $mobile_final = $this->remove_shared_styles($mobile_unique, $shared_classes['mobile']);

            if (!empty($mobile_final)) {
                $mobile_css .= "    .{$block_id} {\n";
                foreach ($mobile_final as $property => $value) {
                    $mobile_css .= "        {$property}: {$value};\n";
                }
                $mobile_css .= "    }\n\n";
            }
        }

        if (!empty($mobile_css)) {
            $mobile_bp = BreakpointSettings::get_mobile();
            $css .= "@media (max-width: {$mobile_bp}px) {\n";

            // Mobile shared classes
            foreach ($shared_classes['mobile'] as $pattern_hash => $data) {
                $css .= "    .{$data['class']} {\n";
                foreach ($data['styles'] as $property => $value) {
                    $css .= "        {$property}: {$value};\n";
                }
                $css .= "    }\n\n";
            }

            $css .= $mobile_css;
            $css .= "}\n\n";
        }

        return $css;
    }

    /**
     * Remove styles that are covered by shared classes
     */
    private function remove_shared_styles($styles, $shared_classes_device) {
        $remaining = $styles;

        foreach ($shared_classes_device as $pattern_hash => $data) {
            $shared_styles = $data['styles'];
            $matches = true;

            foreach ($shared_styles as $prop => $val) {
                if (!isset($remaining[$prop]) || $remaining[$prop] !== $val) {
                    $matches = false;
                    break;
                }
            }

            if ($matches) {
                foreach ($shared_styles as $prop => $val) {
                    unset($remaining[$prop]);
                }
            }
        }

        return $remaining;
    }

    /**
     * Build mapping of blockId => ['unique' => '.cnstr-4-0', 'shared' => ['.cnstr-4-a', '.cnstr-4-b']]
     * This will be used to add classes to HTML elements
     */
    private function build_block_classes_map($all_block_styles, $shared_classes) {
        $map = [];

        foreach ($all_block_styles as $block_id => $devices) {
            $shared_class_names = [];

            // Check desktop shared classes
            foreach ($shared_classes['desktop'] as $pattern_hash => $data) {
                $patterns = $this->generate_style_patterns($devices['desktop']);
                if (isset($patterns[$pattern_hash])) {
                    $shared_class_names[] = $data['class'];
                }
            }

            $map[$block_id] = [
                'unique' => $block_id,
                'shared' => array_unique($shared_class_names)
            ];
        }

        return $map;
    }

    /**
     * Optimize styles using CSS shorthand properties
     */
    private function optimize_shorthand($styles) {
        // Remove duplicates first (keep last occurrence)
        $styles = $this->remove_duplicate_properties($styles);

        // Optimize values
        $styles = $this->optimize_values($styles);

        $optimized = $styles;

        // Margin shorthand - check which sides are actually set
        $has_margin_top = isset($styles['margin-top']) && $styles['margin-top'] !== '' && $styles['margin-top'] !== '0';
        $has_margin_right = isset($styles['margin-right']) && $styles['margin-right'] !== '' && $styles['margin-right'] !== '0';
        $has_margin_bottom = isset($styles['margin-bottom']) && $styles['margin-bottom'] !== '' && $styles['margin-bottom'] !== '0';
        $has_margin_left = isset($styles['margin-left']) && $styles['margin-left'] !== '' && $styles['margin-left'] !== '0';

        $margin_sides_count = ($has_margin_top ? 1 : 0) + ($has_margin_right ? 1 : 0) +
                             ($has_margin_bottom ? 1 : 0) + ($has_margin_left ? 1 : 0);

        if ($margin_sides_count === 4) {
            // All 4 sides present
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
        } elseif ($margin_sides_count === 3) {
            // 3 sides present - fill missing side with 0
            $top    = $has_margin_top ? $styles['margin-top'] : '0';
            $right  = $has_margin_right ? $styles['margin-right'] : '0';
            $bottom = $has_margin_bottom ? $styles['margin-bottom'] : '0';
            $left   = $has_margin_left ? $styles['margin-left'] : '0';

            if ($top === $right && $right === $bottom && $bottom === $left) {
                $optimized['margin'] = $top;
            } elseif ($top === $bottom && $right === $left) {
                $optimized['margin'] = "$top $right";
            } else {
                $optimized['margin'] = "$top $right $bottom $left";
            }

            if ($has_margin_top) unset($optimized['margin-top']);
            if ($has_margin_right) unset($optimized['margin-right']);
            if ($has_margin_bottom) unset($optimized['margin-bottom']);
            if ($has_margin_left) unset($optimized['margin-left']);
        } elseif ($margin_sides_count === 2 && $has_margin_left && $has_margin_right && !$has_margin_top && !$has_margin_bottom) {
            // ONLY left and right (common for centering)
            $left  = $styles['margin-left'];
            $right = $styles['margin-right'];

            if ($left === $right) {
                // margin: 0 auto or margin: 0 10px
                $optimized['margin'] = "0 $left";
            } else {
                // margin: 0 10px 0 20px
                $optimized['margin'] = "0 $right 0 $left";
            }

            unset($optimized['margin-left'], $optimized['margin-right']);
        } elseif ($margin_sides_count === 2 && $has_margin_top && $has_margin_bottom && !$has_margin_left && !$has_margin_right) {
            // ONLY top and bottom
            $top    = $styles['margin-top'];
            $bottom = $styles['margin-bottom'];

            if ($top === $bottom) {
                // margin: 10px 0
                $optimized['margin'] = "$top 0";
            } else {
                // margin: 10px 0 20px
                $optimized['margin'] = "$top 0 $bottom";
            }

            unset($optimized['margin-top'], $optimized['margin-bottom']);
        }
        // Else: keep individual properties (3 sides, 1 side, or mixed cases)

        // Padding shorthand - check which sides are actually set
        $has_padding_top = isset($styles['padding-top']) && $styles['padding-top'] !== '' && $styles['padding-top'] !== '0';
        $has_padding_right = isset($styles['padding-right']) && $styles['padding-right'] !== '' && $styles['padding-right'] !== '0';
        $has_padding_bottom = isset($styles['padding-bottom']) && $styles['padding-bottom'] !== '' && $styles['padding-bottom'] !== '0';
        $has_padding_left = isset($styles['padding-left']) && $styles['padding-left'] !== '' && $styles['padding-left'] !== '0';

        $padding_sides_count = ($has_padding_top ? 1 : 0) + ($has_padding_right ? 1 : 0) +
                              ($has_padding_bottom ? 1 : 0) + ($has_padding_left ? 1 : 0);

        if ($padding_sides_count === 4) {
            // All 4 sides present
            $top    = $styles['padding-top'];
            $right  = $styles['padding-right'];
            $bottom = $styles['padding-bottom'];
            $left   = $styles['padding-left'];

            if ($top === $right && $right === $bottom && $bottom === $left) {
                $optimized['padding'] = $top;
            } elseif ($top === $bottom && $right === $left) {
                $optimized['padding'] = "$top $right";
            } else {
                $optimized['padding'] = "$top $right $bottom $left";
            }

            unset($optimized['padding-top'], $optimized['padding-right'], $optimized['padding-bottom'], $optimized['padding-left']);
        } elseif ($padding_sides_count === 3) {
            // 3 sides present - fill missing side with 0
            $top    = $has_padding_top ? $styles['padding-top'] : '0';
            $right  = $has_padding_right ? $styles['padding-right'] : '0';
            $bottom = $has_padding_bottom ? $styles['padding-bottom'] : '0';
            $left   = $has_padding_left ? $styles['padding-left'] : '0';

            if ($top === $right && $right === $bottom && $bottom === $left) {
                $optimized['padding'] = $top;
            } elseif ($top === $bottom && $right === $left) {
                $optimized['padding'] = "$top $right";
            } else {
                $optimized['padding'] = "$top $right $bottom $left";
            }

            if ($has_padding_top) unset($optimized['padding-top']);
            if ($has_padding_right) unset($optimized['padding-right']);
            if ($has_padding_bottom) unset($optimized['padding-bottom']);
            if ($has_padding_left) unset($optimized['padding-left']);
        } elseif ($padding_sides_count === 2 && $has_padding_left && $has_padding_right && !$has_padding_top && !$has_padding_bottom) {
            // ONLY left and right
            $left  = $styles['padding-left'];
            $right = $styles['padding-right'];

            if ($left === $right) {
                // padding: 0 10px
                $optimized['padding'] = "0 $left";
            } else {
                // padding: 0 10px 0 20px
                $optimized['padding'] = "0 $right 0 $left";
            }

            unset($optimized['padding-left'], $optimized['padding-right']);
        } elseif ($padding_sides_count === 2 && $has_padding_top && $has_padding_bottom && !$has_padding_left && !$has_padding_right) {
            // ONLY top and bottom
            $top    = $styles['padding-top'];
            $bottom = $styles['padding-bottom'];

            if ($top === $bottom) {
                // padding: 10px 0
                $optimized['padding'] = "$top 0";
            } else {
                // padding: 10px 0 20px
                $optimized['padding'] = "$top 0 $bottom";
            }

            unset($optimized['padding-top'], $optimized['padding-bottom']);
        }
        // Else: keep individual properties (3 sides, 1 side, or mixed cases)

        // Border optimization - check if we can split border-{side} into border-width/style/color
        $has_border_top    = isset($styles['border-top']);
        $has_border_right  = isset($styles['border-right']);
        $has_border_bottom = isset($styles['border-bottom']);
        $has_border_left   = isset($styles['border-left']);

        if ($has_border_top && $has_border_right && $has_border_bottom && $has_border_left) {
            // Parse all 4 borders (format: "5px solid #FFEE58")
            $parse_border = function($str) {
                if (!$str) return null;
                // Match: width style color
                if (preg_match('/^(\S+)\s+(\S+)(?:\s+(\S+))?$/', $str, $m)) {
                    return [
                        'width' => $m[1] ?? '',
                        'style' => $m[2] ?? 'solid',
                        'color' => $m[3] ?? ''
                    ];
                }
                return null;
            };

            $top    = $parse_border($styles['border-top']);
            $right  = $parse_border($styles['border-right']);
            $bottom = $parse_border($styles['border-bottom']);
            $left   = $parse_border($styles['border-left']);

            if ($top && $right && $bottom && $left) {
                // Check if style and color are the same for all sides
                $same_style = ($top['style'] === $right['style'] && $right['style'] === $bottom['style'] && $bottom['style'] === $left['style']);
                $same_color = ($top['color'] === $right['color'] && $right['color'] === $bottom['color'] && $bottom['color'] === $left['color']);

                if ($same_style && $same_color) {
                    // We can optimize to border-width, border-style, border-color
                    $w_top = $top['width'];
                    $w_right = $right['width'];
                    $w_bottom = $bottom['width'];
                    $w_left = $left['width'];

                    if ($w_top === $w_right && $w_right === $w_bottom && $w_bottom === $w_left) {
                        $optimized['border-width'] = $w_top;
                    } elseif ($w_top === $w_bottom && $w_right === $w_left) {
                        $optimized['border-width'] = "$w_top $w_right";
                    } else {
                        $optimized['border-width'] = "$w_top $w_right $w_bottom $w_left";
                    }

                    $optimized['border-style'] = $top['style'];
                    if ($top['color']) {
                        $optimized['border-color'] = $top['color'];
                    }

                    unset($optimized['border-top'], $optimized['border-right'], $optimized['border-bottom'], $optimized['border-left']);
                }
            }
        }

        // Border-width shorthand (fallback for separate width properties)
        if (isset($styles['border-top-width'], $styles['border-right-width'], $styles['border-bottom-width'], $styles['border-left-width'])) {
            $top = $styles['border-top-width'];
            $right = $styles['border-right-width'];
            $bottom = $styles['border-bottom-width'];
            $left = $styles['border-left-width'];

            if ($top === $right && $right === $bottom && $bottom === $left) {
                $optimized['border-width'] = $top;
            } elseif ($top === $bottom && $right === $left) {
                $optimized['border-width'] = "$top $right";
            } else {
                $optimized['border-width'] = "$top $right $bottom $left";
            }

            unset($optimized['border-top-width'], $optimized['border-right-width'], $optimized['border-bottom-width'], $optimized['border-left-width']);
        }

        // Border-radius shorthand - check which corners are actually set
        $has_radius_tl = isset($styles['border-top-left-radius']) && $styles['border-top-left-radius'] !== '' && $styles['border-top-left-radius'] !== '0' && (float)$styles['border-top-left-radius'] > 0;
        $has_radius_tr = isset($styles['border-top-right-radius']) && $styles['border-top-right-radius'] !== '' && $styles['border-top-right-radius'] !== '0' && (float)$styles['border-top-right-radius'] > 0;
        $has_radius_br = isset($styles['border-bottom-right-radius']) && $styles['border-bottom-right-radius'] !== '' && $styles['border-bottom-right-radius'] !== '0' && (float)$styles['border-bottom-right-radius'] > 0;
        $has_radius_bl = isset($styles['border-bottom-left-radius']) && $styles['border-bottom-left-radius'] !== '' && $styles['border-bottom-left-radius'] !== '0' && (float)$styles['border-bottom-left-radius'] > 0;

        $radius_count = ($has_radius_tl ? 1 : 0) + ($has_radius_tr ? 1 : 0) + ($has_radius_br ? 1 : 0) + ($has_radius_bl ? 1 : 0);

        if ($radius_count === 4) {
            // All 4 corners present
            $tl = $styles['border-top-left-radius'];
            $tr = $styles['border-top-right-radius'];
            $br = $styles['border-bottom-right-radius'];
            $bl = $styles['border-bottom-left-radius'];

            if ($tl === $tr && $tr === $br && $br === $bl) {
                // All same: border-radius: 10px
                $optimized['border-radius'] = $tl;
            } elseif ($tl === $br && $tr === $bl) {
                // Top-left = bottom-right, top-right = bottom-left: border-radius: 10px 5px
                $optimized['border-radius'] = "$tl $tr";
            } else {
                // Different values: border-radius: 10px 5px 8px 3px
                $optimized['border-radius'] = "$tl $tr $br $bl";
            }

            unset($optimized['border-top-left-radius'], $optimized['border-top-right-radius'], $optimized['border-bottom-right-radius'], $optimized['border-bottom-left-radius']);
        }
        // Else: keep individual properties (less than 4 corners set)

        // Try to create font shorthand
        $optimized = $this->optimize_font_shorthand($optimized);

        // Try to create background shorthand
        $optimized = $this->optimize_background_shorthand($optimized);

        return $optimized;
    }

    /**
     * Remove duplicate properties (keeps last occurrence)
     */
    private function remove_duplicate_properties($styles) {
        // Array keys are unique by nature, so duplicates are already handled
        // But we ensure order is preserved
        return $styles;
    }

    /**
     * Optimize CSS values
     * - Zero values: 0px -> 0
     * - Color shortening: #000000 -> #000
     * - Number rounding: 0.16666666666666666 -> 0.167
     */
    private function optimize_values($styles) {
        $optimized = [];

        foreach ($styles as $property => $value) {
            // Round long decimal numbers to max 3 decimal places
            $value = preg_replace_callback('/(\d+\.\d{4,})/', function($matches) {
                $num = (float) $matches[1];
                // Round to 3 decimal places
                $rounded = round($num, 3);
                // Remove trailing zeros: 0.100 -> 0.1
                return rtrim(rtrim(number_format($rounded, 3, '.', ''), '0'), '.');
            }, $value);

            // Optimize zero values - remove units
            $value = preg_replace('/\b0(px|rem|em|%|pt|vh|vw)\b/', '0', $value);

            // Shorten hex colors: #000000 -> #000, #ffffff -> #fff
            $value = preg_replace_callback('/#([0-9a-f]{6})/i', function($matches) {
                $hex = strtolower($matches[1]);
                // Check if can be shortened (aabbcc -> abc)
                if ($hex[0] === $hex[1] && $hex[2] === $hex[3] && $hex[4] === $hex[5]) {
                    return '#' . $hex[0] . $hex[2] . $hex[4];
                }
                return $matches[0];
            }, $value);

            $optimized[$property] = $value;
        }

        return $optimized;
    }

    /**
     * Try to combine font properties into shorthand
     * font: font-style font-variant font-weight font-size/line-height font-family
     */
    private function optimize_font_shorthand($styles) {
        // Need at least font-size and font-family for valid shorthand
        if (!isset($styles['font-size']) || !isset($styles['font-family'])) {
            return $styles;
        }

        $font_parts = [];

        // Optional: font-style (italic, normal, etc.)
        if (isset($styles['font-style']) && $styles['font-style'] !== 'normal') {
            $font_parts[] = $styles['font-style'];
        }

        // Optional: font-variant (small-caps, etc.)
        if (isset($styles['font-variant']) && $styles['font-variant'] !== 'normal') {
            $font_parts[] = $styles['font-variant'];
        }

        // Optional: font-weight
        if (isset($styles['font-weight']) && $styles['font-weight'] !== 'normal') {
            $font_parts[] = $styles['font-weight'];
        }

        // Required: font-size with optional line-height
        if (isset($styles['line-height'])) {
            $font_parts[] = $styles['font-size'] . '/' . $styles['line-height'];
        } else {
            $font_parts[] = $styles['font-size'];
        }

        // Required: font-family
        $font_parts[] = $styles['font-family'];

        // Create shorthand
        $styles['font'] = implode(' ', $font_parts);

        // Remove individual properties
        unset(
            $styles['font-style'],
            $styles['font-variant'],
            $styles['font-weight'],
            $styles['font-size'],
            $styles['line-height'],
            $styles['font-family']
        );

        return $styles;
    }

    /**
     * Try to combine background properties into shorthand
     * background: color image position/size repeat attachment origin clip
     */
    private function optimize_background_shorthand($styles) {
        // Don't create shorthand if we only have background-color
        // (it's already optimal)
        $bg_props = array_filter($styles, function($key) {
            return strpos($key, 'background-') === 0;
        }, ARRAY_FILTER_USE_KEY);

        if (count($bg_props) <= 1) {
            return $styles;
        }

        // Check if we have background-image, if so, create shorthand
        if (!isset($styles['background-image'])) {
            return $styles;
        }

        $bg_parts = [];

        // Color (optional)
        if (isset($styles['background-color'])) {
            $bg_parts[] = $styles['background-color'];
        }

        // Image (required for shorthand to make sense)
        $bg_parts[] = $styles['background-image'];

        // Position (optional)
        if (isset($styles['background-position'])) {
            // If size exists, use position/size syntax
            if (isset($styles['background-size'])) {
                $bg_parts[] = $styles['background-position'] . '/' . $styles['background-size'];
            } else {
                $bg_parts[] = $styles['background-position'];
            }
        } else if (isset($styles['background-size'])) {
            // Size without position needs default position
            $bg_parts[] = '0 0/' . $styles['background-size'];
        }

        // Repeat (optional)
        if (isset($styles['background-repeat']) && $styles['background-repeat'] !== 'repeat') {
            $bg_parts[] = $styles['background-repeat'];
        }

        // Attachment (optional)
        if (isset($styles['background-attachment']) && $styles['background-attachment'] !== 'scroll') {
            $bg_parts[] = $styles['background-attachment'];
        }

        // Only create shorthand if we have more than just image
        if (count($bg_parts) > 1) {
            $styles['background'] = implode(' ', $bg_parts);

            // Remove individual properties
            unset(
                $styles['background-color'],
                $styles['background-image'],
                $styles['background-position'],
                $styles['background-size'],
                $styles['background-repeat'],
                $styles['background-attachment']
            );
        }

        return $styles;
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
                // Only add border if width > 0 AND style is not 'none'
                if ((float) $w > 0 && $s !== 'none') {
                    $styles["border-{$side}"] = "{$w} {$s}" . ($c ? " {$c}" : ' #000000');
                }
            }

            $radius = $border['radius'] ?? [];
            // Read each corner value directly from attributes
            $tl = $radius['topLeft']     ?? '0px';
            $tr = $radius['topRight']    ?? '0px';
            $br = $radius['bottomRight'] ?? '0px';
            $bl = $radius['bottomLeft']  ?? '0px';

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

            $sanitizeAlignItems = function($value) {
                if (in_array($value, ['space-between', 'space-around', 'space-evenly'])) {
                    return 'flex-start';
                }
                return $value;
            };

            if ($flexDirection === 'column' || $flexDirection === 'column-reverse') {
                $styles['justify-content'] = $verticalAlign;
                $styles['align-items'] = $sanitizeAlignItems($horizontalAlign);
            } else {
                $styles['justify-content'] = $horizontalAlign;
                $styles['align-items'] = $sanitizeAlignItems($verticalAlign);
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
