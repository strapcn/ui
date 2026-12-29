# Carousel

Move through related panels with the rebuilt native carousel.

## Usage

```html
<div
  id="route-carousel"
  class="carousel"
  data-bs-ends="stop"
  role="region"
  aria-roledescription="carousel"
  aria-label="Collection stops"
>
  <div class="carousel-inner">
    <section class="carousel-item active" role="group" aria-roledescription="slide" aria-label="1 of 2">
      <h2>Reception shelf</h2>
    </section>
    <section class="carousel-item" role="group" aria-roledescription="slide" aria-label="2 of 2">
      <h2>Workshop desk</h2>
    </section>
  </div>
  <button
    class="btn-outline theme-secondary btn-sm"
    type="button"
    data-bs-target="#route-carousel"
    data-bs-slide="prev"
  >
    Previous
  </button>
  <button
    class="btn-outline theme-secondary btn-sm"
    type="button"
    data-bs-target="#route-carousel"
    data-bs-slide="next"
  >
    Next
  </button>
</div>
```

Put equal-sized `.carousel-item` panels inside `.carousel-inner`, with one initial `.active` item. Controls target the unique carousel ID.

Keep manual controls available and avoid putting essential content only in a timed slide. If enabling autoplay, provide pause/resume and honor reduced motion.

## Examples

- `basic`
- `multiple`
- `spacing`
- `orientation` — Copy all three files for a vertical track with two visible cards, scroll snapping and keyboard controls.
- `events`
- `autoplay`
- `rtl`
- `numbered`

## Requirements

- Strapcn base CSS
- Strapcn base JavaScript
