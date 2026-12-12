# Datepicker

Select dates with the calendar included in strapcn.

## Usage

Attach `data-bs-toggle="datepicker"` to a text input or a button:

```html
<button
  class="btn-outline theme-secondary"
  type="button"
  data-bs-toggle="datepicker"
  data-strapcn-calendar
  data-strapcn-calendar-caption="static"
>
  <span data-bs-datepicker-display>Choose a date</span>
</button>
```

The calendar JavaScript and styling ship in the strapcn bundle. `getSelectedDates()` returns ISO date strings; `setSelectedDates([...])` updates the selection.

Add `data-strapcn-calendar` for compact weekday labels and `data-strapcn-calendar-caption="static"` for a static month caption. Containers with `data-strapcn-date-range` connect a ranged selection to hidden native form fields.

## Examples

- `reference`
- `basic`
- `range-picker`
- `input`
- `date-of-birth`
- `time-picker`
- `natural-language-picker`
- `rtl`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
