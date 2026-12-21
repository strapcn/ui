# Relay

Relay is a software website for a team selling webhook delivery tools. It includes a product tour, an integration library, a developer journal, an event workspace, pricing, support and a walkthrough request form. It uses Strapcn Lite and local fonts.

Extract the whole ZIP and open `index.html` in a browser. You can publish the static pages on their own. Run the optional inbox if you want to receive requests directly.

## Make the site yours

1. Set your name, working email address, response time and meeting length in `catalogue.mjs`. Replace `team@relay.example` before sharing. Set your actual plan prices, limits and support terms. Keep plans in ascending order of capacity. The annual offer bills ten months upfront.
2. Adapt the six integration recipes in `catalogue.mjs`. The field list drives the examples, field maps, local checks and JavaScript exports. Each field has an input key, output key, example and explanation. Review the matching text in `articles.mjs` and the homepage examples together.
3. Edit the homepage and navigation in `site.mjs`, shared sections in `sections.mjs`, product and Studio in `product.mjs`, the library and support in `developer.mjs` and pricing and requests in `commercial.mjs`. Keep IDs and links consistent. Use only trusted source content.
4. Run `node build.mjs` in the extracted directory with Node.js 24 or newer. No package install is needed. This rewrites the HTML, so make permanent changes in the source modules. The CSS and browser JavaScript are separate files.
5. Adjust `website.css` or add the CSS exported from [the theme designer](https://strapcn.com/theme-designer/?template=website/relay) after it in `shared/site.mjs` and rebuild. Check both colour modes.

For static hosting, copy the generated HTML files in their original directories, `assets/`, `website.css` and `website.js`. Keep the licence and notice files with your distribution. Leave the Node.js source and private data outside the public directory. Review the product claims, billing language and data handling section against your actual service before launch.

## Try a complete route

Open **Integrations** and choose Warehouse to Storefront. Check the input and output fields, run the local example, then choose **Test a failed delivery**. In Studio, run the event, switch the receiver to Ready, and replay the failed record in the log. Run it again to see a duplicate. Try **Alternate** for an older revision.

Studio validates and transforms JSON locally. You can import a redacted JSON file up to 32 KB, save the input, inspect attempts and download the log. The log holds up to 100 records. Reloading the page or clearing the session drops its history and receipts. Downloaded files stay on your device. The homepage timings and receiver responses are examples. No message is sent to an external endpoint.

**Export mapper** saves a JavaScript module with the selected field transformation. For example, save the orders mapper and input side by side and run the following as `check.mjs` with `node check.mjs`.

```js
import { readFile } from 'node:fs/promises';
import { mapEvent } from './orders.mjs';

const event = JSON.parse(await readFile(new URL('./orders.json', import.meta.url), 'utf8'));
const result = mapEvent(event);
console.log(result.state, result.payload ?? result.message);
```

The mapper returns `Mapped`, `Filtered` or `Invalid`. Your application handles actual delivery, persistent receipts and revision checks. See **Event reference** for the input contract and **Guides** for the six full tutorials. Support can also save a local incident note.

## Collect walkthrough and support requests

Static pages offer a reviewed brief, copy, text download and a draft for the visitor’s email app. The visitor sends the email. Pricing passes the selected plan, billing cycle and estimated capacity into the form. A request does not reserve a calendar slot.

To collect requests in SQLite, run these commands from the extracted folder using Node.js 24 or newer.

```sh
node build.mjs
node server.mjs
```

Visit [the local site](http://127.0.0.1:8080/) and choose **Book a demo**. Only the inbox server enables **Send request** after review. It accepts JSON at `POST /requests`, validates the fields and saves the request once when the browser retries with the same key. There is no public inbox or automatic email. Check the queue and reply from your own mailbox.

In another terminal, list requests and replace `42` with the appropriate ID when closing or permanently removing one.

```sh
node server.mjs list
node server.mjs close 42
node server.mjs remove 42
```

- Set `PORT` to change the loopback port. Use `RELAY_DATA` to select a persistent private directory outside the site. The default is `.relay-requests/inbox.sqlite` in the service account’s home folder. Use the same directory and account for the CLI.
- For a public single-instance site, proxy the site root and `/requests` to the loopback listener over HTTPS. Limit submission traffic at the proxy. The built-in service caps the whole inbox at 30 requests per minute and 8 KB per submission.
- Restrict database and backup access, choose a retention period, publish your own contact and privacy information, and remove requests when you no longer need them. Restart the service after changing the catalogue.

## Working in the Strapcn repository

Edit `examples/website/relay/` and run `bun run generate` at the repository root. The website builder includes the shared shell in the download and combines the shared styles and behaviour with Relay’s files. Use `node build.mjs` only in an extracted ZIP.
