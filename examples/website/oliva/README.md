# Oliva

Oliva is a restaurant website built with Strapcn Lite. It includes a seasonal food menu, a drinks list, private dining, reservations, a kitchen story, visit information and a recipe book with six full recipes. The site works offline. The optional Node.js service adds a shared reservation book.

## Customise the restaurant

Extract the whole archive and open `index.html`. Keep the files and folders together. The venue, dishes, prices and photographs are illustrative. The images were generated for the template.

1. In `restaurant.mjs`, replace `table@oliva.example`, the address, time zone, weekly schedule, closures, arrival times, contact information and room limits. Opening days use 0 for Sunday through 6 for Saturday. Give lunch and dinner separate arrival times. Check access, transport and booking policies with your team.
2. Edit dishes and pairing suggestions in `menu.mjs`. Update the lunch offer and the three highlighted dishes in `site.mjs` together. Use unique dish names. Check dietary labels, ingredients and pricing with your kitchen before publishing.
3. Change sharing menus and drinks packages in `restaurant.mjs`. The planner uses each person’s meal price plus their drinks package. Choose an empty service for lunch and dinner or the exact service name to limit a menu to one sitting.
4. Write recipes in `recipes.mjs`. Each ingredient quantity starts at two servings. Keep links between recipe IDs and photos consistent. Replace the images in `images/` with your own WebP files and update alternative text in `sections.mjs` and `recipes.mjs`.
5. Customise the copy and layouts in `site.mjs`, `sections.mjs`, `menus.mjs`, `tables.mjs` and `cookbook.mjs`. Replace the remaining mentions of Bath and England and check the map destination. Use trusted source content. Set colours in `website.css` or load an export from [the theme designer](https://strapcn.com/theme-designer/?template=website/oliva) after it in `shared/site.mjs`.
6. In the extracted directory, run `node build.mjs` with Node.js 24 or newer. There are no packages to install. The command rewrites the HTML. Make permanent content changes in the source modules. Reload the site and restart any running reservation service after changing settings.

## Static hosting

Publish the HTML files with their original directory structure, `images/`, `assets/`, `website.css`, `website.js` and `booking.js`. Keep licence files with the distribution. Leave the server, source modules and private data outside the public web root.

The menu remembers favourites on the visitor’s device if browser storage is available. Guests can download a list or print their selection. The recipe book supports serving controls, kitchen checklists, shopping lists and print layouts.

The static reservation form checks the schedule and prepares a summary. Guests can copy or download it or open it in an email app. They must send that email and wait for the restaurant to confirm. Email enquiries stay separate from the optional reservation book. If both channels are used, reconcile them with your team before confirming. Avoid promising the same seats through other channels.

## Optional reservation book

Run these commands in the extracted site directory.

```sh
node build.mjs
node server.mjs
```

Open [the local restaurant](http://127.0.0.1:8080/) and choose **Reserve a table**. There is a **Send request** button inside the review window when the service is running. Use a test address and save the private receipt before leaving the page. Guests can revisit the link to check their status and cancel a pending or confirmed visit before arrival. Anyone with a link can use it. The service stores a hash of the link key.

Use a second terminal with the same account and data directory. Substitute a real request number for `42`. Choose only the commands appropriate to that request.

| Command                           | What it does                                                     |
| --------------------------------- | ---------------------------------------------------------------- |
| `node server.mjs list`            | List requests in service order, including guest contact details. |
| `node server.mjs list 2027-02-06` | Show the desk list for one local service date.                   |
| `node server.mjs confirm 42`      | Confirm a pending request after checking remaining capacity.     |
| `node server.mjs decline 42`      | Decline a pending request.                                       |
| `node server.mjs cancel 42`       | Cancel a pending or confirmed booking.                           |
| `node server.mjs remove 42`       | Permanently delete a closed or past record.                      |

A request starts as **pending**. Only confirmed tables consume capacity. Confirmations are serialised in SQLite. Main-room covers are counted across the whole lunch or dinner service. The garden room accommodates one group per service, even for different arrival times. There is no automatic table turnover, payment or outbound messaging. Contact guests when you accept, decline or change a request.

The default rules use a 90-day window, 90 minutes’ notice, two days’ notice for the garden room and Monday closure. `booking.js` is shared by the browser and server. The server recalculates group totals, validates the request and handles duplicate submissions. Review pending requests when the menu or schedule changes.

## Before opening to guests

- Choose a persistent private folder outside the published site using `OLIVA_DATA`. The default is `.oliva/tables.sqlite` in the service account’s home directory. Restrict access to the database, backups, CLI and contact details. Set your retention policy and update the privacy section.
- Use `PORT` to change the loopback port. For one public instance, proxy the site root over HTTPS to the listener and pass through the `Authorization` header on `/bookings`. Disable caching there and keep private links and credentials out of logs and analytics. Apply traffic limits at the proxy.
- Test a full visit with your own email contact, check private room pricing, confirm the request, reopen its receipt and cancel. Check the confirmation process with staff before accepting real bookings.

## Repository source

In the Strapcn repository, edit `examples/website/oliva/` and run `bun run generate` from the root. The website builder bundles shared navigation, styles, local fonts, images and editable source into the ZIP. The standalone `node build.mjs` command is for an extracted download.
