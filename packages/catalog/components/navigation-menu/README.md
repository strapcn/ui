# Navigation menu

Build a responsive site navigation with menus and a mobile Drawer.

## Usage

```html
<nav class="navbar sm:navbar-expand bg-1" aria-label="Product documentation">
  <div class="container-fluid">
    <a class="navbar-brand" href="/">strapcn</a>
    <div class="navbar-nav nav">
      <button class="nav-link" type="button" data-bs-toggle="menu" aria-expanded="false">Getting started</button>
      <div class="menu" id="nav-getting-started">
        <a class="menu-item" href="/guide/introduction/">Introduction</a>
        <a class="menu-item" href="/guide/installation/">Installation</a>
      </div>
    </div>
  </div>
</nav>
```

Compose it from `.navbar`, `.nav`, `.nav-link`, native `.menu` and the responsive Drawer pattern. Keep it to a handful of destinations; a mega-menu or a deep tree belongs in a sidebar.

## Examples

- `grouped-links`
- `responsive-site-navigation`
- `rtl`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
