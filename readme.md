# Arcanov WP Enhancer

**Modular WordPress enhancement suite — Constructor Block and more.**

[![WordPress](https://img.shields.io/badge/WordPress-6.0+-blue.svg)](https://wordpress.org/)
[![PHP](https://img.shields.io/badge/PHP-8.0+-purple.svg)](https://php.net/)
[![License](https://img.shields.io/badge/License-GPL%20v2%2B-blue.svg)](https://www.gnu.org/licenses/gpl-2.0.html)

> **Status:** this project is no longer actively developed. The code is published as-is, without support or updates.

---

## What is it?

Arcanov WP Enhancer is a modular WordPress plugin built as a platform for independent feature modules. Each module is self-contained and can be free or premium.

**v1.0.0 ships with one module: Constructor Block (free).**
The Security module is only a placeholder here (`modules/security/Module.php`); the security code itself lives in a separate plugin, Arcanov Security.

---

## Constructor Block

A Gutenberg block giving you precise control over layout, spacing, and styling — per device — without a page builder.

**Layout & positioning**
- Position type: relative, absolute, fixed, sticky
- Flexbox and Grid with full control
- Width, height, padding, margin, z-index, overflow

**Responsive**
- Independent settings for Desktop, Tablet, Mobile
- Configurable breakpoints from admin panel
- Values cascade intelligently between breakpoints

**Styling**
- Background: color, gradient, image with position control
- Borders: per side, border radius
- Box shadow, opacity, display modes
- Font size and weight inheritance

**CSS system**
- CSS auto-generated on content save
- Gzip compressed files stored in `uploads/constructor-css/`
- Multisite-aware — each site gets its own directory
- Cache-free operation — meta-based file verification

---

## Requirements

- WordPress 6.0+
- PHP 8.0+
- Block theme or classic theme with Gutenberg

---

## Installation

1. Upload the `arcanov-wp-enhancer` folder to `wp-content/plugins/`
2. Activate via **Plugins → Arcanov WP Enhancer**
3. Go to **Arcanov Enhancer → Constructor** and click **Regenerate All CSS** to generate CSS for existing content

> **Note:** The plugin ships without compiled admin assets. Run `npm install && npm run build` in the plugin root and `npm install && npm run build` inside `modules/constructor/block/` before activating. See [Development](#development) below.

---

## Admin Panel

```
Arcanov Enhancer
├── Dashboard      — module overview with status
├── License        — enter license key (for future premium modules)
├── Debug          — log viewer for all modules
└── Constructor    — CSS manager, breakpoints, file details
```

---

## Development

### Requirements

- Node.js 18+
- npm 9+

### Build admin assets (CSS + JS)

```bash
# In plugin root
npm install
npm run build
```

### Build Gutenberg block

```bash
cd modules/constructor/block/
npm install
npm run build
```

### Watch mode during development

```bash
# Admin assets
npm run watch

# Block (separate terminal)
npm run watch:constructor:block
```

### Available build commands

| Command | Description |
|---|---|
| `npm run build` | Build everything (admin assets) |
| `npm run build:core` | Core admin CSS/JS only |
| `npm run build:constructor:admin` | Constructor admin CSS/JS only |
| `npm run build:constructor:block` | Gutenberg block only |
| `npm run watch` | Watch admin assets |
| `npm run watch:constructor:block` | Watch block |
| `npm run make-pot` | Generate translation template |

---

## Adding a new module

1. Create `modules/{your-module}/Module.php` implementing `Core\ModuleInterface`
2. Register it in `arcanov-wp-enhancer.php`:
   ```php
   $loader->register( new Modules\YourModule\Module() );
   ```
3. Set `is_free(): bool` — `false` means license required
4. Add admin menu in `modules/{your-module}/admin/YourAdminMenu.php`

---

## Internationalisation

All strings use text domain `arcanov-wp-enhancer`. Generate `.pot`:

```bash
npm run make-pot
```

---

## Security

- Namespace isolation — zero global scope pollution
- All files check `ABSPATH` to prevent direct access
- Capability checks on every admin operation
- Output escaped with `esc_html`, `esc_attr`
- SQL via `$wpdb->prepare()`
- CSS sanitized before saving to disk

---

## License

GPL v2 or later - <https://www.gnu.org/licenses/gpl-2.0.html>  
Arcanov WP Enhancer © 2024-2026 Adam Arcanov

The **License** screen in the admin panel was prepared for paid modules. That service was never launched: a key can be saved, but nothing validates it (`core/License.php` is a stub), so no key unlocks anything. Constructor is free and works without a key.

---

*Made by [Arcanov](https://arcanov.com)*
