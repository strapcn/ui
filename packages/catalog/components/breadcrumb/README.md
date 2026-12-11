# Breadcrumb

Show the current page's position in a hierarchy.

## Usage

Copy an example from `examples/`, or start with the basic markup:

```html
<nav aria-label="Breadcrumb">
  <ol class="breadcrumb">
    <li class="breadcrumb-item"><a href="/">Home</a></li>
    <li class="breadcrumb-item"><a href="/components/">Components</a></li>
    <li class="breadcrumb-item active" aria-current="page">Breadcrumb</li>
  </ol>
</nav>
```

Use `<nav>` with a label and mark the current page with `aria-current="page"`.

## Examples

- `reference`
- `basic`
- `custom-separator`
- `dropdown`
- `collapsed`
- `link-component`
- `rtl`

## Requirements

- strapcn base CSS
