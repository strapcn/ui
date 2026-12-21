# Fern · Garden design and care

Extract the archive and open `index.html`. The 21 pages include a service finder, four detailed services, four garden transformations, four seasonal articles, a postcode checker and an enquiry workflow. The ZIP includes Strapcn Lite, Inter, 14 local photographs and the source for rebuilding the pages.

## Set up the studio

1. Edit `studio.mjs` for your studio name, public email, hours, districts, services, fees and enquiry choices. Replace `studio@fern.example` before taking enquiries. Adjust location names and studio details throughout the copy. Prices are in pounds. If you change budget bands, update the corresponding comparison in `website.js`.
2. Replace the illustrative team, projects, fees, timelines, plant lists and generated photographs with your own records. Set project information in `gardens.mjs`. For each comparison, provide `images/<key>.webp` and `images/<key>-old.webp` with matching framing. Update the alt text and captions too.
3. Edit the seasonal notebook in `journal.mjs`. The homepage initially selects the current northern hemisphere season. Keep stable service, project and season IDs when changing existing entries. Check references between services, gardens and articles. The gallery filters use the leading number in each garden size.
4. Update the homepage, services, team, coverage, privacy and contact pages in `site.mjs`. Common sections live in `parts.mjs`. Enquiry and visit screens live in `requests.mjs`. The template interpolates trusted HTML. Keep user-submitted content out of these modules.
5. Use Node.js 24 or newer to run `node build.mjs` from the extracted folder after editing the modules. It rewrites route HTML, so keep any custom changes in the source modules. No dependency installation is needed. Shared styles and scripts are already combined into `website.css` and `website.js`. `brief.js` supplies the same postcode handling and validation rules to the browser and server.

## Static and offline use

Publish the HTML, CSS, browser JavaScript, fonts and images together. Visitors can find a service, compare gardens, save plant lists and seasonal checklists, and check their postcode district without an account. The area checker uses your configured routes. An unlisted area prompts a manual check and can still enquire.

From **Get a quote**, a visitor reviews the brief, then opens an email draft or saves the text. They must send the message from their own mail app. They can attach photographs there. No enquiry is submitted to a server in static mode, and no time is reserved. Follow up and agree visits directly by email.

## Optional enquiry service

For direct enquiries, run the Node.js server from the extracted site using Node.js 24 or newer with `node:sqlite`. Use a private data folder outside the published site. Set `FERN_DATA` to that path in both the server and operator terminals. The default is `.fern` under the operating system user’s home folder. Use separate folders for testing and live enquiries.

```sh
node build.mjs
node server.mjs
```

Open `http://127.0.0.1:8080/` or set `PORT` to use another port. The service binds to loopback and enables direct submission on the HTML it serves. It stores requests in `enquiries.sqlite`. Restart the server after changing configuration or rebuilding. Use the same data folder when restarting.

The browser sends the brief to `/api/enquiries`. A repeated submission with the same private token and details returns the existing reference. Only the postcode district is kept from the postcode field. Clients can save their private link on the receipt screen. The database stores a hash of its token. Anyone with a link can see the status and change an active request. Contact details, budget and notes are available only to the operator.

### Run a visit

In a second terminal with the same `FERN_DATA`, list the inbox and inspect the relevant brief. Replace `1` with the reference from the list.

```sh
node server.mjs list
node server.mjs show 1
node server.mjs propose 1 YYYY-MM-DD am
```

- Substitute a future Tuesday to Saturday. Use `am` for 10am or `pm` for 2pm, Bristol local time. Each time holds one visit for the crew. This capacity is separate from external calendars.
- Email the client about the visit and any fee. Ask them to open their saved link to confirm. They can ask for a different time or withdraw. The service does not send email or SMS automatically. If the client lost the link, verify their identity and manage the visit with them directly.
- To change an unconfirmed proposal, run `propose` again. The client must review the new time before accepting. For a time agreed by phone or email, run `node server.mjs confirm 1` after proposing it. Unaccepted proposals return to the inbox on the day of the proposed visit, when the service or operator next checks. Same-day changes to confirmed visits go through the studio.
- After a request for another time, the previous slot is released and the enquiry returns to `received`. Check the inbox regularly. Arrange the full address separately. Send the final written quote and any invoice through your usual business process.
- Use `node server.mjs close 1` to finish an active enquiry. Use `node server.mjs remove 1` to permanently delete a closed or withdrawn record when appropriate. Test this with sample data before going live.

### Before going live

Serve the site at the origin root with HTTPS in front of the loopback server. Forward the pages and API together, preserve the Authorization header and avoid caching private responses. Configure proxy limits for your traffic and keep request bodies, tokens, the SQLite database, backups and operator output private. Decide who can access the inbox, how long to keep requests and how to restore backups. Publish your own customer information and privacy terms.

Test the complete flow from a service or project link, including the budget guidance, out-of-area enquiry, review, receipt, competing time requests and cancellation. Check email delivery separately. The site does not process payments, host visitor uploads or synchronise with external diaries.

## Working in the repository

Edit `examples/website/fern/` and run `bun run generate` at the repository root. The builder includes the shared shell and assets in the archive. The standalone `build.mjs` command is for the extracted ZIP.
