# Scrollspy

Track sections in a scrollable region with native ScrollSpy.

## Usage

```html
<nav class="nav nav-pills mb-3" id="collection-sections" aria-label="Collection steps">
  <a class="nav-link" href="#spy-pack">Pack</a>
  <a class="nav-link" href="#spy-label">Label</a>
  <a class="nav-link" href="#spy-leave">Leave</a>
</nav>
<div
  class="overflow-auto border rounded-5 p-5"
  style="height: 12rem"
  data-bs-spy="scroll"
  data-bs-target="#collection-sections"
  tabindex="0"
  aria-label="Collection instructions"
>
  <section id="spy-pack">...</section>
  <section id="spy-label">...</section>
  <section id="spy-leave">...</section>
</div>
```

The scroll region points to a nav whose links target real section IDs. Native ScrollSpy uses IntersectionObserver to mark the active link; it is not a document router.

Give the region a name and keyboard access, and keep its height bounded. Call `refresh()` after changing the observed sections.

## Examples

- `reference`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
