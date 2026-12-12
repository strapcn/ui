# Table

Present related data with captions, headers and local overflow.

## Usage

```html
<div class="table-responsive">
  <table class="table">
    <caption>
      Today's reception collections
    </caption>
    <thead>
      <tr>
        <th scope="col">Parcel</th>
        <th scope="col">Destination</th>
        <th scope="col">Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">P-204</th>
        <td>Library desk</td>
        <td>Label ready</td>
      </tr>
      <tr>
        <th scope="row">P-205</th>
        <td>Workshop</td>
        <td>Awaiting seal</td>
      </tr>
    </tbody>
  </table>
</div>
```

Use a table for comparable rows, not page layout. Add a caption, column headers and `scope`. Use `<tfoot>` for totals and keep essential actions keyboard-reachable.

## Examples

- `basic`
- `footer`
- `badges`
- `actions`
- `rtl`

## Requirements

- strapcn base CSS
