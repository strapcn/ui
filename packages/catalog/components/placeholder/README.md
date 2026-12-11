# Placeholder

Reserve the shape of content while it loads.

## Usage

```html
<section class="border rounded-5 p-5" aria-busy="true" aria-label="Collection summary loading">
  <p role="status">Loading collection summary.</p>
  <div aria-hidden="true"><span class="placeholder w-75"></span><span class="placeholder w-50"></span></div>
</section>
```

Keep the live region present and describe what is loading. Placeholders are decorative, so mark them `aria-hidden`. Use `.placeholder-glow` or `.placeholder-wave` for motion, and honor reduced motion through the shared motion reset.

## Examples

- `reference`

## Requirements

- strapcn base CSS
