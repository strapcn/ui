# Prompt Input

A message field with attachments and a send button.

## Usage

Use a labelled textarea, attachments and a real submit button inside a form.

Copy an example from `examples/` and keep the native HTML and accessibility attributes intact.

Replace the `/messages` POST action with your own endpoint. Only the docs preview intercepts submission. Keep `multipart/form-data` for uploads, include the attachments script, and validate files on the server.

## Examples

- `basic`
- `attachments`
- `model-and-effort`

## Requirements

- strapcn base CSS
- strapcn base JavaScript where the example uses menus, drawers or scrollers
