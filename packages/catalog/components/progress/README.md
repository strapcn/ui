# Progress

A measured value shown as a labeled progress bar.

## Usage

Copy an example from `examples/`, or start with the basic markup:

```html
<p id="upload-label">Uploading: 60%</p>
<div
  class="progress"
  role="progressbar"
  aria-labelledby="upload-label"
  aria-valuenow="60"
  aria-valuemin="0"
  aria-valuemax="100"
>
  <div class="progress-bar" style="width: 60%"></div>
</div>
```

Keep the visible label, `aria-valuenow` and the bar width in step. A zero value still needs the same range and label so assistive technology can report it.

## Examples

- `basic`
- `values`
- `label`
- `controlled`
- `rtl`
- `file-upload-list`

## Requirements

- strapcn base CSS
