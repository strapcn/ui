# Data table

Components and Full include local sorting and filtering. Copy the [complete example](examples/filter-and-sort.html) or wrap a semantic table with `data-strapcn-data-table`.

```html
<section data-strapcn-data-table>
  <label for="queue-filter">Filter parcels</label>
  <input id="queue-filter" type="search" data-table-filter />
  <p role="status" data-table-status></p>
  <div class="table-responsive">
    <table class="table">
      <caption>
        Collection queue
      </caption>
      <thead>
        <tr>
          <th scope="col" aria-sort="none"><button type="button" data-sort="parcel">Parcel</button></th>
          <th scope="col">Destination</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">P-204</th>
          <td>Library desk</td>
        </tr>
        <tr>
          <th scope="row">P-203</th>
          <td>Reception</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>
```

Each sortable header updates its `aria-sort` state. The filter operates on the rows of its own table and the status region announces the visible row count. Call `strapcn.init(root)` after inserting a new table into the page. Connect large or remote datasets to your own server-side sorting and pagination.

## Examples

- `filter-and-sort`
- `payments`
- `rtl`
- `payments-rtl`
