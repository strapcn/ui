# List group

Present related rows with clear link or action semantics.

## Usage

Copy `examples/reference.html`:

```html
<nav class="list-group" aria-label="Guide links">
  <a class="list-group-item list-group-item-action" href="/components/">Build the request form</a>
  <a class="list-group-item list-group-item-action active" href="/components/list-group/" aria-current="page"
    >List group</a
  >
</nav>
```

Add `.list-group-item-action` only when the row is interactive, and use a real link or button.

## Examples

- `reference`

## Requirements

- strapcn base CSS
