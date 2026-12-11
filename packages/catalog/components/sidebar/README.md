# Sidebar

Compose an application sidebar from nav, details and a Drawer.

## Usage

```html
<aside class="app-sidebar d-flex flex-column" aria-label="Workspace sidebar">
  <a class="sidebar-brand" href="/">Parcel desk</a>
  <details class="sidebar-section" open>
    <summary class="sidebar-summary">
      <span>Workspace</span>
      <span class="sidebar-chevron" aria-hidden="true"></span>
    </summary>
    <nav class="nav flex-column" aria-label="Workspace">
      <a class="nav-link active" href="/" aria-current="page">Overview</a>
      <a class="nav-link" href="/components/table/">Manifests</a>
    </nav>
  </details>
</aside>
```

There is no sidebar provider. Build one from an `<aside>`, `.nav` or `.list-group` links, native `<details>` for collapsible groups and a Drawer for the compact layout.

A sidebar should answer “where can I go?” not “what can I do here?”. Keep page actions in the page toolbar and active state in `aria-current="page"`.

## Examples

- `brand-groups-and-a-compact-drawer`
- `badges`
- `rtl`

## Requirements

- strapcn base CSS
- strapcn base JavaScript for the compact drawer
