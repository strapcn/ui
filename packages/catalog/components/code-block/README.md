# Code Block

Display highlighted code, terminal output and diffs with line numbers, copy, wrap and download actions.

## Usage

Wrap a title, actions and a `<pre><code>` in `.strapcn-code-block` with `data-strapcn-code-block`.

Copy an example from `examples/` and keep the native HTML and accessibility attributes intact.

For syntax highlighting, use Shiki with `themes: { light: "github-light-default", dark: "github-dark-default" }` and `defaultColor: false`. Place the `pre.shiki` from `codeToHtml` directly in the block. See the [setup and example](https://strapcn.com/components/code-block/#syntax-highlighting). The downloaded HTML already includes the highlighted tokens.

## Examples

- `demo`
- `basic`
- `header`
- `actions`
- `floating-actions`
- `line-numbers`
- `start-line`
- `wrap`
- `highlighted-lines`
- `diff`
- `height`
- `show-more`
- `show-more-2`
- `size`
- `destructive`
- `trace`
- `tabs`
- `message`
- `typeset`
- `rtl`
- `syntax-highlighting`
- `syntax-highlighting-2`
- `syntax-highlighting-3`
- `streaming`
- `markdown`

## Requirements

- strapcn base CSS
- strapcn base JavaScript where the example uses copy, chips, questionnaires or scrollers
