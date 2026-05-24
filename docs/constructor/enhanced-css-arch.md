# Constructor v3.1 - Enhanced CSS Architecture Implementation Plan

## Cel: Design Tokens + Component Classes + Specific Overrides

Implementacja hybrydowego systemu CSS który łączy:
- **Design Tokens** (CSS Custom Properties) - dla spójności
- **Component Classes** (reusable styles) - dla wydajności  
- **Specific Overrides** (per-block styles) - dla customization

## Architektura Enhanced CSS Generator

### 1. Struktura klas

```
EnhancedCSSGenerator extends CSSGenerator
├── DesignTokensExtractor (nowa klasa)
├── ComponentClassGenerator (nowa klasa)  
├── StyleOptimizer (nowa klasa)
└── CSSLayerManager (nowa klasa)
```

### 2. Flow generowania CSS

```
Multiple Constructor Blocks
    ↓
1. Extract Design Tokens (analyze all blocks)
    ↓
2. Generate Component Classes (reusable patterns)
    ↓  
3. Generate Specific Overrides (unique styles)
    ↓
4. Optimize & Layer CSS
    ↓
Final CSS File
```

## Implementacja krok po kroku

### Krok 1: Enhanced CSS Generator (główna klasa)

```php
<?php
namespace ArcanovWPEnhancer\Blocks\Constructor;

class EnhancedCSSGenerator extends CSSGenerator {
    
    private $design_tokens_extractor;
    private $component_generator;
    private $style_optimizer;
    private $css_layer_manager;
    
    public function __construct() {
        parent::__construct();
        $this->design_tokens_extractor = new DesignTokensExtractor();
        $this->component_generator = new ComponentClassGenerator();
        $this->style_optimizer = new StyleOptimizer();
        $this->css_layer_manager = new CSSLayerManager();
    }
    
    /**
     * Enhanced CSS generation with tokens + components
     */
    public function generate_css($blocks) {
        if (empty($blocks)) {
            return '';
        }
        
        // 1. Extract design tokens from all blocks
        $design_tokens = $this->design_tokens_extractor->extract_tokens($blocks);
        
        // 2. Generate component classes based on patterns
        $component_classes = $this->component_generator->generate_components($blocks);
        
        // 3. Generate specific block overrides  
        $specific_styles = $this->generate_specific_overrides($blocks, $design_tokens);
        
        // 4. Combine and optimize
        $css = $this->css_layer_manager->combine_layers([
            'tokens' => $design_tokens,
            'components' => $component_classes,
            'overrides' => $specific_styles
        ]);
        
        // 5. Optimize and minify
        return $this->style_optimizer->optimize($css);
    }
    
    private function generate_specific_overrides($blocks, $design_tokens) {
        $css = '';
        
        foreach ($blocks as $block) {
            $selector = '#' . $block['attrs']['blockId'];
            $styles = $this->build_styles_with_tokens($block['attrs'], $design_tokens);
            
            if (!empty($styles)) {
                $css .= $this->css_layer_manager->wrap_media_queries($selector, $styles);
            }
        }
        
        return $css;
    }
}
```

### Krok 2: Design Tokens Extractor

```php
<?php
class DesignTokensExtractor {
    
    private $common_values = [];
    private $threshold = 3; // Minimum occurrences to become a token
    
    public function extract_tokens($blocks) {
        $this->analyze_blocks($blocks);
        return $this->generate_tokens_css();
    }
    
    private function analyze_blocks($blocks) {
        $values = [
            'colors' => [],
            'spacing' => [],
            'typography' => [],
            'borders' => []
        ];
        
        foreach ($blocks as $block) {
            $this->collect_values($block['attrs'], $values);
        }
        
        $this->common_values = $this->find_common_values($values);
    }
    
    private function collect_values($attrs, &$values) {
        // Colors
        if (!empty($attrs['backgroundColor'])) {
            $values['colors'][] = $attrs['backgroundColor'];
        }
        if (!empty($attrs['textColor'])) {
            $values['colors'][] = $attrs['textColor'];
        }
        
        // Spacing
        foreach (['padding', 'margin'] as $property) {
            foreach (['Top', 'Right', 'Bottom', 'Left'] as $side) {
                $key = $property . $side;
                if (!empty($attrs[$key])) {
                    $values['spacing'][] = $attrs[$key];
                }
            }
        }
        
        // Typography
        if (!empty($attrs['fontSize'])) {
            $values['typography'][] = $attrs['fontSize'];
        }
        
        // Borders
        if (!empty($attrs['borderRadius'])) {
            $values['borders'][] = $attrs['borderRadius'];
        }
    }
    
    private function find_common_values($values) {
        $common = [];
        
        foreach ($values as $category => $category_values) {
            $value_counts = array_count_values($category_values);
            
            foreach ($value_counts as $value => $count) {
                if ($count >= $this->threshold) {
                    $common[$category][] = $value;
                }
            }
        }
        
        return $common;
    }
    
    private function generate_tokens_css() {
        $css = ":root {\n";
        
        foreach ($this->common_values as $category => $values) {
            foreach ($values as $index => $value) {
                $token_name = "--constructor-{$category}-" . ($index + 1);
                $css .= "  {$token_name}: {$value};\n";
            }
        }
        
        $css .= "}\n\n";
        return $css;
    }
    
    public function get_token_for_value($value, $category) {
        if (isset($this->common_values[$category])) {
            $index = array_search($value, $this->common_values[$category]);
            if ($index !== false) {
                return "var(--constructor-{$category}-" . ($index + 1) . ")";
            }
        }
        return $value; // Fallback to original value
    }
}
```

### Krok 3: Component Class Generator

```php
<?php
class ComponentClassGenerator {
    
    private $component_patterns = [];
    
    public function generate_components($blocks) {
        $this->analyze_patterns($blocks);
        return $this->generate_component_css();
    }
    
    private function analyze_patterns($blocks) {
        $patterns = [];
        
        foreach ($blocks as $block) {
            $pattern = $this->extract_pattern($block['attrs']);
            $pattern_key = $this->pattern_to_key($pattern);
            
            if (!isset($patterns[$pattern_key])) {
                $patterns[$pattern_key] = [
                    'pattern' => $pattern,
                    'count' => 0,
                    'blocks' => []
                ];
            }
            
            $patterns[$pattern_key]['count']++;
            $patterns[$pattern_key]['blocks'][] = $block['attrs']['blockId'];
        }
        
        // Only create components for patterns used 2+ times
        $this->component_patterns = array_filter($patterns, function($pattern) {
            return $pattern['count'] >= 2;
        });
    }
    
    private function extract_pattern($attrs) {
        // Extract reusable style patterns
        $pattern = [];
        
        // Layout patterns
        if (!empty($attrs['display'])) {
            $pattern['display'] = $attrs['display'];
            
            if ($attrs['display'] === 'flex') {
                $pattern['flex_direction'] = $attrs['flexDirection'] ?? 'row';
                $pattern['justify_content'] = $attrs['contentHorizontalAlign'] ?? 'flex-start';
                $pattern['align_items'] = $attrs['contentVerticalAlign'] ?? 'flex-start';
            }
        }
        
        // Visual patterns
        if (!empty($attrs['backgroundColor']) && !empty($attrs['borderRadius'])) {
            $pattern['card_style'] = [
                'background' => $attrs['backgroundColor'],
                'border_radius' => $attrs['borderRadius']
            ];
        }
        
        // Button patterns
        if (!empty($attrs['backgroundColor']) && !empty($attrs['textColor']) && 
            !empty($attrs['paddingTop']) && !empty($attrs['paddingLeft'])) {
            $pattern['button_style'] = [
                'background' => $attrs['backgroundColor'],
                'color' => $attrs['textColor'],
                'padding' => $attrs['paddingTop'] . ' ' . $attrs['paddingLeft']
            ];
        }
        
        return array_filter($pattern);
    }
    
    private function pattern_to_key($pattern) {
        return md5(serialize($pattern));
    }
    
    private function generate_component_css() {
        $css = "/* Constructor Component Classes */\n";
        
        foreach ($this->component_patterns as $key => $data) {
            $class_name = "constructor-component-" . substr($key, 0, 8);
            $css .= $this->pattern_to_css($class_name, $data['pattern']);
            
            // Add component class to affected blocks
            foreach ($data['blocks'] as $block_id) {
                $css .= "#{$block_id} { @extend .{$class_name}; }\n";
            }
        }
        
        return $css . "\n";
    }
    
    private function pattern_to_css($class_name, $pattern) {
        $css = ".{$class_name} {\n";
        
        foreach ($pattern as $pattern_type => $values) {
            switch ($pattern_type) {
                case 'display':
                    $css .= "  display: {$values};\n";
                    break;
                case 'card_style':
                    $css .= "  background-color: {$values['background']};\n";
                    $css .= "  border-radius: {$values['border_radius']};\n";
                    break;
                case 'button_style':
                    $css .= "  background-color: {$values['background']};\n";
                    $css .= "  color: {$values['color']};\n";
                    $css .= "  padding: {$values['padding']};\n";
                    break;
            }
        }
        
        $css .= "}\n\n";
        return $css;
    }
}
```

### Krok 4: CSS Layer Manager

```php
<?php
class CSSLayerManager {
    
    public function combine_layers($layers) {
        $css = '';
        
        // CSS Layers for better cascade control
        $css .= "@layer constructor-tokens, constructor-components, constructor-overrides;\n\n";
        
        // Layer 1: Design Tokens
        if (!empty($layers['tokens'])) {
            $css .= "@layer constructor-tokens {\n";
            $css .= $layers['tokens'];
            $css .= "}\n\n";
        }
        
        // Layer 2: Component Classes  
        if (!empty($layers['components'])) {
            $css .= "@layer constructor-components {\n";
            $css .= $layers['components'];
            $css .= "}\n\n";
        }
        
        // Layer 3: Specific Overrides
        if (!empty($layers['overrides'])) {
            $css .= "@layer constructor-overrides {\n";
            $css .= $layers['overrides'];
            $css .= "}\n\n";
        }
        
        return $css;
    }
    
    public function wrap_media_queries($selector, $styles) {
        $css = '';
        
        // Desktop styles
        if (!empty($styles['desktop'])) {
            $css .= "{$selector} {\n";
            foreach ($styles['desktop'] as $property => $value) {
                $css .= "  {$property}: {$value};\n";
            }
            $css .= "}\n\n";
        }
        
        // Tablet styles
        if (!empty($styles['tablet'])) {
            $css .= "@media (max-width: 1024px) {\n";
            $css .= "  {$selector} {\n";
            foreach ($styles['tablet'] as $property => $value) {
                $css .= "    {$property}: {$value};\n";
            }
            $css .= "  }\n";
            $css .= "}\n\n";
        }
        
        // Mobile styles
        if (!empty($styles['mobile'])) {
            $css .= "@media (max-width: 700px) {\n";
            $css .= "  {$selector} {\n";
            foreach ($styles['mobile'] as $property => $value) {
                $css .= "    {$property}: {$value};\n";
            }
            $css .= "  }\n";
            $css .= "}\n\n";
        }
        
        return $css;
    }
}
```

### Krok 5: Style Optimizer

```php
<?php
class StyleOptimizer {
    
    public function optimize($css) {
        // 1. Remove duplicate rules
        $css = $this->remove_duplicates($css);
        
        // 2. Merge similar selectors
        $css = $this->merge_selectors($css);
        
        // 3. Optimize token usage
        $css = $this->optimize_tokens($css);
        
        // 4. Minify (same as current system)
        return $this->minify_css($css);
    }
    
    private function remove_duplicates($css) {
        // Remove duplicate CSS rules
        $rules = [];
        $lines = explode("\n", $css);
        
        foreach ($lines as $line) {
            $trimmed = trim($line);
            if (!in_array($trimmed, $rules)) {
                $rules[] = $trimmed;
            }
        }
        
        return implode("\n", $rules);
    }
    
    private function merge_selectors($css) {
        // Merge selectors with identical properties
        // Advanced optimization - can be implemented later
        return $css;
    }
    
    private function optimize_tokens($css) {
        // Replace repeated values with tokens
        // Even if not caught in initial analysis
        return $css;
    }
    
    private function minify_css($css) {
        // Use existing minification from CSSGenerator
        return parent::minify_css($css);
    }
}
```

## Migration Plan v3.0 → v3.1

### Phase 1: Backward Compatible Enhancement
1. Extend current CSSGenerator (nie replace)
2. Add Enhanced mode jako opt-in feature
3. Keep existing file structure and cache

### Phase 2: Enhanced Mode Implementation  
1. Create new classes (DesignTokensExtractor, ComponentClassGenerator, etc.)
2. Add admin toggle: "Enhanced CSS Mode" 
3. Test with existing blocks

### Phase 3: Optimization & Rollout
1. Performance testing (file size reduction)
2. Admin interface dla design tokens management
3. Migration tool dla existing sites

## Expected Benefits

### File Size Reduction
```
Before (v3.0): 50 similar blocks = 50KB CSS
After (v3.1):  50 similar blocks = 25KB CSS (50% reduction)
```

### Maintenance Improvement
```
Before: Change color in 20 places manually
After:  Change --constructor-primary-color token once
```

### Design Consistency
```
Before: Slightly different padding values (16px, 15px, 17px)
After:  Standardized spacing scale (--constructor-spacing-md)
```

## Implementation Checklist

- [ ] Create EnhancedCSSGenerator class
- [ ] Implement DesignTokensExtractor  
- [ ] Build ComponentClassGenerator
- [ ] Add CSSLayerManager
- [ ] Create StyleOptimizer
- [ ] Add admin interface toggle
- [ ] Write migration tool
- [ ] Performance benchmarks
- [ ] Backward compatibility tests
- [ ] Documentation update

## Configuration Options

```php
// Admin interface options
'enhanced_css_mode' => true/false,
'design_tokens_threshold' => 3, // Min occurrences for token
'component_threshold' => 2,     // Min occurrences for component
'optimize_level' => 'basic'|'advanced',
'css_layers_support' => true/false
```

To provides a complete roadmap for implementing enhanced CSS architecture while maintaining v3.0 compatibility.