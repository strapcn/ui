# Calendar

Select a date from an inline native Datepicker calendar.

## Usage

A calendar keeps the month grid visible. Use a non-input container with `data-bs-toggle="datepicker"` and `data-bs-inline="true"`:

```html
<div class="strapcn-calendar-frame" data-bs-toggle="datepicker" data-bs-inline="true" data-bs-first-weekday="0">
  <input type="hidden" name="day" />
</div>
```

The Datepicker appends its native calendar inside the labelled container. Selecting a date updates the hidden input and emits `change.bs.datepicker`; read the ISO date from `FormData`.

Use an inline calendar in a booking panel, filter bar or narrow screen where a popup would be clipped. Use the Datepicker popup when the field should stay compact.

The appointment example submits the date and two local times with seconds. The week-number example uses Sunday as the first day of each week and counts the week containing January 1 as week 01.

## Examples

- `basic`
- `persian`
- `range-calendar`
- `month-and-year-selector`
- `booked-dates`
- `rtl`
- `presets`
- `date-and-time-picker`
- `custom-cell-size`
- `week-numbers`

## Requirements

- Strapcn base CSS
- Strapcn base JavaScript
