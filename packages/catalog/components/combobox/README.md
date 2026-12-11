# Combobox

Autocomplete input with a list of suggestions.

## Usage

```html
<div style="width: 14.825rem; max-width: 100%">
  <div
    class="combobox-control strapcn-combobox"
    data-strapcn-combobox-empty
    data-bs-offset="0,6"
    data-bs-name="framework"
  >
    <input class="combobox-input" type="text" placeholder="Select a framework" aria-label="Framework" />
    <button
      type="button"
      class="combobox-trigger"
      data-combobox-trigger
      aria-label="Toggle framework choices"
      aria-haspopup="listbox"
      aria-expanded="false"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>
  </div>
  <div class="menu" role="listbox" aria-label="Framework">
    <button type="button" class="menu-item" data-bs-value="next">Next.js</button>
    <button type="button" class="menu-item" data-bs-value="svelte">SvelteKit</button>
    <div class="combobox-no-results d-none" role="status">No items found.</div>
  </div>
</div>
```

The wrapper with `data-strapcn-combobox-empty` is immediately followed by a `.menu`. `data-bs-name` creates a hidden input for the chosen value. For a chip control without a chevron, use `data-bs-toggle="combobox"` and `data-bs-multiple="true"` as shown in the multiple example.

Search, arrow keys, Enter and Escape belong to the bundled Combobox.

## Examples

- `basic`
- `multiple`
- `clear-button`
- `groups`
- `custom-items`
- `invalid`
- `disabled`
- `auto-highlight`
- `popup`
- `input-group`
- `rtl`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
