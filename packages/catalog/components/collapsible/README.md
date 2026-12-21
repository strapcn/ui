# Collapsible

Reveal extra content with native HTML or Bootstrap Collapse. All examples work with Strapcn Lite, Components and Full.

## Native disclosure

```html
<details class="collapsible">
  <summary class="collapsible-trigger">
    <span>Collection instructions</span>
    <span class="collapsible-chevron" aria-hidden="true"></span>
  </summary>
  <div class="collapsible-content">
    <p class="mb-0">Seal the parcel and keep the barcode visible.</p>
  </div>
</details>
```

The summary works without JavaScript. Add `open` to the details element for an expanded initial state.

## Examples

Copy the HTML and any CSS and JavaScript shown with it. In the download, each example has its own matching filenames.

| Example          | Behavior                                                                         |
| ---------------- | -------------------------------------------------------------------------------- |
| `reference`      | Show the shipping address and items while keeping the order status visible.      |
| `basic`          | Reveal product details and a Learn More link with a native summary.              |
| `packing-note`   | Toggle a separate panel by ID with Bootstrap Collapse.                           |
| `settings-panel` | Expand two radius inputs to four without losing edits.                           |
| `file-tree`      | Toggle nested folders, select a file and switch tabs without resetting the tree. |
| `rtl`            | Change the order language and direction without resetting the open state.        |

Load the Strapcn script for Bootstrap Collapse, tabs and the translation popover. Keep panel IDs unique, update each trigger’s `aria-controls` and `data-bs-target` together, and load example scripts after the markup.
