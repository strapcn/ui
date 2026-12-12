# Pip & Play

A fictional Bristol play centre for children aged 1–6. The six pages use strapcn Lite, local Inter and Fredoka fonts, eight generated photographs and inline drawings.

Extract the full ZIP and open `index.html` in a modern browser. All site links work locally. Keep `assets/`, `images/`, `website.css` and `website.js` alongside the home page. Retain the licenses when redistributing.

## Adapt the template

- Replace the demo address, hours, prices, class descriptions, dates, images and email before launch. The photos are illustrations of a fictional venue.
- Edit the exported HTML pages directly, or edit `examples/website/pip-and-play/content.mjs`, `site.mjs` and `art.mjs` in the repository and run `bun run generate`. The archive is written to `apps/docs/public/downloads/strapcn-website-pip-and-play.zip`.
- Keep the session options and timetable in sync. Session weekdays use Sunday as 0 and Saturday as 6. Set the display colours in `website.css`.
- The form makes a local email draft. The address ends in `.example`. No availability is checked, no payment is taken and no registration is stored. Connect your own booking service and server validation before taking real bookings.
