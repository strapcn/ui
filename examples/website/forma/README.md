# Forma website template

Forma is a 15-page static HTML website built with [strapcn Lite](https://strapcn.com/guide/cdn/#lite) for Bootstrap 6. The Portland studio, projects, people and address are fictional. The eight architectural illustrations were generated for this example.

## Download and edit

[Download the ZIP](https://strapcn.com/downloads/strapcn-website-forma.zip), extract the entire folder and open `index.html`. Keep the folders together when you copy the site to a static host. No package manager, network connection or development server is needed to browse it.

- Edit the HTML in each folder to replace the text and links. The files in `projects/` and `journal/` include the detail pages.
- Replace the WebP images in `images/` and update their alt text. The originals are 1672 × 941 pixels.
- Keep `assets/strapcn.lite.min.css` and `assets/strapcn.lite.min.js` together. Lite includes the carousel, accordion and form controls. Edit the color tokens at the top of `website.css`. The theme switch saves a preference under `forma-mode` where browser storage is available.
- Open [Forma in the theme designer](https://strapcn.com/theme-designer/?template=website/forma) and try your changes across Forma’s pages. Export the CSS and link it after `website.css` in each HTML file.
- The form prepares an email draft. It does not submit or store inquiries. Replace every occurrence of `hello@forma.example` with your address before publishing. For server delivery, replace the submit handler in `website.js` and connect your own endpoint with server-side validation.
- Replace the sample brand and project details. Keep the included license files and notices.

## Working in the strapcn repository

Edit `examples/website/forma/content.mjs` for shared copy, project records, services and journal posts. Edit `site.mjs` for page layouts, `website.css` for styling and `website.js` for interactions. The strings in the page templates are trusted HTML. Use them only with content you control.

Run `bun run dev` at the repository root and visit `/website/forma/`. The build uses the same layouts for the hosted demo and the downloadable HTML files. Run `bun run build` and `bun run verify:website` to test the generated site and archive.
