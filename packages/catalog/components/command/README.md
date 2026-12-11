# Command

Search and run quick actions with a keyboard-friendly command menu.

## Usage

```html
<div class="command" id="command-palette" data-bs-command>
  <div class="command-input-wrapper">
    <div class="command-input-group">
      <input
        class="command-input"
        type="text"
        data-command-input
        placeholder="Type a command or search..."
        aria-label="Search commands"
      />
    </div>
  </div>
  <div class="command-list">
    <div class="command-empty" data-command-empty hidden>No results found.</div>
    <div class="command-group" data-command-group role="group">
      <div class="command-group-label">Suggestions</div>
      <button type="button" class="command-item" data-command-item>Calendar</button>
      <button type="button" class="command-item" data-command-item data-keywords="account user">Profile</button>
    </div>
  </div>
</div>
```

Every `[data-command-item]` is matched against its visible label plus optional `data-keywords`. All whitespace-separated words must match. Listen for `select.bs.command` to run the chosen action.

## Examples

- `inline`
- `basic`
- `shortcuts`
- `groups`
- `scrollable`
- `rtl`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
