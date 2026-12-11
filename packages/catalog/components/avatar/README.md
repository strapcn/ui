# Avatar

An image or initials avatar with optional status badges, groups, sizing and a dropdown.

## Usage

Copy an example from `examples/`, or start with the basic markup:

```html
<span class="avatar" role="img" aria-label="Avery Morgan" data-strapcn-avatar>
  <img class="avatar-img" src="/avatar.jpg" alt="" aria-hidden="true" />
  <span class="avatar-fallback" aria-hidden="true">AM</span>
</span>
```

The base JavaScript shows the image after it loads and keeps the initials visible when the image fails. Name the outer avatar with `role="img"` and `aria-label`; the image and fallback are decorative.

Use `.avatar-sm` or `.avatar-lg` for size, `.avatar-badge` for a status marker, and `.avatar-group` with `.avatar-group-count` for overlapping members.

## Examples

- `reference`
- `basic`
- `badge`
- `badge-with-icon`
- `avatar-group`
- `avatar-group-count`
- `avatar-group-with-icon`
- `sizes`
- `dropdown`
- `rtl`
- `bootstrap-features`
- `dynamic-images`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
