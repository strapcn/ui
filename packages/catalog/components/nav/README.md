# Nav

Compose ordinary navigation without pretending it switches panels.

## Usage

Copy `examples/reference.html`:

```html
<nav class="nav nav-pills" aria-label="Documentation paths">
  <a class="nav-link" href="/components/">Start a page</a>
  <a class="nav-link active" href="/components/nav/" aria-current="page">Navigation</a>
</nav>
```

Use a navigation label and meaningful destinations. Set `aria-current` only for the actual current page.

## Examples

- `reference`

## Requirements

- strapcn base CSS
