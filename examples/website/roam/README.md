# Roam · Outdoor shop

Extract the full archive and open `index.html`. The site includes strapcn Lite, Inter, local WebP photography, eight products, five field articles and the source to rebuild the pages. No build step is needed to explore the shop.

## Choose how to take orders

- **Static site or local files.** Customers can compare gear, save a kit, choose variants and delivery, then review a priced request and open it in their email app or save it as text. They must send it themselves. Check prices and availability against your own records before accepting a request. Stock is illustrative until you edit it and does not change on a static host.
- **Order service.** Run the included Node.js server to take requests directly. It recalculates prices, holds available stock in SQLite and issues a private status link. The shop reviews orders and sends invoices, confirmations and dispatch emails separately. The service does not collect payments, send email, buy shipping labels or calculate taxes. Contact and repair forms always prepare local email drafts.

## Set up your shop

1. Edit `catalogue.mjs`. Replace `shop@roam.example`, dispatch terms, UK delivery options, return window, size ranges, product data, recommendations and opening stock. Use whole GBP amounts with any applicable taxes included. Template content and image names are trusted source code. Keep text safe for HTML.
2. Replace the fictional descriptions, field reports and generated photos with your own. Match `images/<product id>.webp` and keep the five landscape filenames or edit their references in `sections.mjs`. For an accurate second colour, replace the illustrative Black filter in `website.js` and `website.css` with your own variant photography. Check the product fit, care and material claims.
3. Edit the homepage, navigation and product layout in `site.mjs`, shared shop sections in `sections.mjs`, editorial content in `journal.mjs`, contact and policies in `support.mjs` and checkout copy in `orders.mjs`. Update the business identity, terms, privacy information, shipping regions and returns process before trading. Styles live in `website.css`. The ZIP includes the shared shell and combines the common browser code into `website.js`.
4. From the extracted directory run `node build.mjs` with Node.js 24 or newer. No npm install is needed. Rebuild after changing the source modules. Keep a backup of any hand-edited HTML as the build rewrites the route files. For static hosting publish only HTML, CSS, JavaScript, `assets/` and `images/`.
5. Open the shop and check filters, the guide, a sold-out variant, bag totals, contact address and a complete test request. The bag, delivery preference and saved list use browser storage. Local files and browsers without persistent storage carry non-personal shop selections in page links. Addresses and email are never put in navigation links.

Prices and weights are calculated from product records. Each stock row corresponds to one colour and each cell to one size in display order. The stock key joins a product ID and its zero-based colour and size indices, for example `drift11` for the second colour and second size. Use unique lowercase letter IDs, a maximum of ten options on each axis and keep existing variant positions stable once customers have bags or you start taking orders.

## Optional direct orders

Use Node.js 24 or newer with `node:sqlite`. Run these commands from the extracted shop directory.

```sh
node build.mjs
node server.mjs
```

Visit `http://127.0.0.1:8080/`. The server injects current stock into HTML and enables direct submission only on its own pages. It listens on loopback. Set `PORT` to change the port. Set `ROAM_DATA` to a private persistent directory outside the published files for both server and operator commands. The default is `.roam` in the operator’s home directory. Keep test data separate from live data.

### Manage requests

Use a second terminal under the same account and environment. Substitute the order number from `list` or variant key from `stock`.

```sh
node server.mjs list
node server.mjs show 1
node server.mjs confirm 1
node server.mjs dispatch 1
node server.mjs stock
node server.mjs restock drift11 3
```

- `list` returns order numbers, UTC timestamps and statuses. `show` includes customer contact, address, line items and total. Restrict access to these commands and their output.
- A pending request holds stock for 72 hours. The next page, API request or operator command clears expired holds. Review the address and delivery, confirm the request, then send an invoice through your payment provider. Confirmed orders remain allocated until dispatch or cancellation.
- After payment and shipping, record dispatch and send the customer tracking details. `node server.mjs cancel 1` releases a pending or confirmed order. Handle any refund separately. `node server.mjs remove 1` permanently deletes a cancelled, expired or dispatched record. Deletion does not restock dispatched goods.
- The customer can download the private status link immediately after submitting. Anyone with that link can view the order summary and cancel while pending. The server stores a hash of the link token. Verify the customer separately if they lose it. No customer address is returned by the public status endpoint.
- Opening stock seeds each new key just once. Changing a value in the catalogue and rebuilding will not reset the live count. Use `restock` to add units after replenishment or a return. Restart the service after rebuilding. Back up and restore-test `orders.sqlite` before changing product identities.

### Before public use

Serve at the origin root behind HTTPS. Forward `/api/orders` and all pages to the same process, preserve the Authorization header and bypass HTML caching. Configure request limits and abuse controls at the proxy for your traffic. Keep authorization headers, request bodies, database files, backups and operator output private. Set a retention policy, monitor pending orders and test cancellation, payment and fulfilment with staff. Adapt the postcode rules, size guide, invoice flow and policies if you change markets.

## Repository

For a source checkout edit `examples/website/roam/` and run `bun run generate` at the repository root. The website builder adds the shared shell and Lite assets to the ZIP. The archive rebuild command is for the extracted directory.
