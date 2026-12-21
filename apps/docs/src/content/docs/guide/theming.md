---
title: Theming
description: Set the color mode, use theme classes and override tokens safely.
---

Strapcn sets its default palette through Bootstrap 6’s `--bs-` theme tokens. [Design a theme and export its CSS](/theme-designer/).

Use the template picker in the top bar to try [Default admin](/theme-designer/?template=admin/default), [Forma](/theme-designer/?template=website/forma) or [Pip & Play](/theme-designer/?template=website/pip-and-play). Each preview loads the same Strapcn edition as its download. You can navigate the template, switch modes or change templates without losing applied edits.

The buttons beside the template picker toggle the **Token library** on the left and the **Inspector** on the right. **Expand preview** hides both and restores your previous layout when you press it again. On small screens, open one panel at a time. Tap its button again to return to the preview.

Select a palette swatch to edit that color in the current mode. In the **Inspector**, choose **Both modes** for a shared value or select a single mode. Use **Apply value** to see the result. **Shuffle theme** keeps your applied edits.

Choose **Export CSS** to download or copy the stylesheet for the selected template. Follow the setup instructions for [Default admin](/guide/admin/default/#apply-a-custom-theme), [Forma](/guide/website/forma/#apply-a-custom-theme) or [Pip & Play](/guide/website/pip-and-play/#apply-a-custom-theme). For a project that uses Bootstrap without Strapcn, select **Bootstrap 6 only** in the export dialog. This leaves out Strapcn component rules and keeps the preview unchanged.

## Color mode

Set `data-bs-theme` on `<html>` or a container:

```html
<html lang="en" data-bs-theme="dark"></html>
```

The `light`, `dark` and `auto` values are supported. Components use `light-dark()` for their own surfaces, so a local `data-bs-theme` also works.

## Theme classes

Apply a theme class to the component or a wrapper:

```html
<button class="btn-solid theme-primary" type="button">Primary</button>
<button class="btn-outline theme-secondary" type="button">Secondary</button>
<span class="badge badge-subtle theme-success">Ready</span>
```

Use `theme-primary`, `theme-secondary`, `theme-success`, `theme-info`, `theme-warning` and `theme-danger`. The class changes the component role; it does not create new utility classes such as `bg-brand`.

## Tokens

| Token                     | Purpose                           |
| ------------------------- | --------------------------------- |
| `--bs-primary-base`       | Base color for the primary role   |
| `--bs-primary-bg`         | Primary background color          |
| `--bs-primary-fg`         | Primary foreground color          |
| `--bs-primary-contrast`   | Text on a primary background      |
| `--bs-secondary-base`     | Base color for the secondary role |
| `--bs-secondary-bg`       | Secondary background color        |
| `--bs-secondary-contrast` | Text on a secondary background    |
| `--bs-bg-body`            | Page background                   |
| `--bs-fg-body`            | Body text                         |
| `--bs-border-color`       | Default border                    |

## Scoped overrides

Set the Bootstrap tokens on a container to customize the components inside it. This example changes primary controls, solid buttons and primary text.

```css
.brand-scope {
  --bs-primary-base: light-dark(#0f766e, #5eead4);
  --bs-primary-bg: var(--bs-primary-base);
  --bs-primary-fg: var(--bs-primary-base);
  --bs-primary-contrast: light-dark(#fff, #042f2e);
}
```

Use `light-dark()` for scopes that support both color modes. Set derived roles such as `--bs-primary-bg-subtle` in the same scope when you also want to change the tint used by alerts and badges.

## Typography

The examples use Geist. Load it in your page to match the screenshots:

```html
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@100..900&display=swap" rel="stylesheet" />
```

Without it, the system font stack remains usable. The documentation also loads Remix Icon for the AI and trace examples.

## Motion

Respect `prefers-reduced-motion`. Strapcn already reduces transitions and disclosure motion when that preference is set. Keep any application animations behind the same check.
