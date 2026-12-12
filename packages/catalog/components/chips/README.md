# Chips

Represent people, places, tags and values with chips, or collect them with the chips input.

## Usage

Use `.chip` for static values, `.chip-dismiss` for removal and `data-bs-chips` for the multi-value editor.

Copy an example from `examples/` and keep the native HTML and accessibility attributes intact.

Copy the example JavaScript to register the `formdata` handler. Set `data-strapcn-name="tags"` on the chips wrapper and leave the editor unnamed. Each committed chip adds one `tags` entry to the form. Read them with `new FormData(form).getAll("tags")`. A draft stays out of the submitted values.

## Examples

- `standalone-chips`
- `active-and-interactive`
- `multiple-value-input`

## Requirements

- strapcn base CSS
- strapcn base JavaScript where the example uses copy, chips, questionnaires or scrollers
