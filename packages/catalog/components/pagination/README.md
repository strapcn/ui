# Pagination

Move through a sequence of pages or results.

## Usage

Copy `examples/reference.html`, or start with the basic markup:

```html
<nav aria-label="Pagination">
  <ul class="pagination">
    <li class="page-item"><a class="page-link" href="?page=2">Previous</a></li>
    <li class="page-item"><a class="page-link" href="?page=1">1</a></li>
    <li class="page-item active" aria-current="page"><span class="page-link">2</span></li>
    <li class="page-item"><a class="page-link" href="?page=3">3</a></li>
    <li class="page-item"><a class="page-link" href="?page=4">Next</a></li>
  </ul>
</nav>
```

Keep pagination in a labelled `<nav>` and mark the current page with `aria-current="page"`.

## Examples

- `reference`
- `simple`
- `icons-only`
- `rtl`

## Requirements

- strapcn base CSS
