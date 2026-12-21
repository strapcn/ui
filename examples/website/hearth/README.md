# Hearth

Hearth is a 25-page real estate website built with Strapcn Lite. Extract the ZIP and open `index.html`. The pages, fonts, maps, photos, search, shortlist, printable comparisons and text downloads work locally. Keep the directories together.

## Replace the example material

Alder Bay, the team, listings, walk descriptions, prices and contact details are fictional. The generated photography and sketch maps illustrate the layout. Use authorised photography, verified listing data, real directions and your own business information before taking enquiries. Review your service area, disclosures, privacy text and visitor instructions with your team. Never put personal records or credentials in these public files.

| File                                 | Where to make a change                                                                                                         |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `properties.mjs`                     | Agency email, international phone number, time zone, appointment times, people, districts, homes, prices, facts and room notes |
| `site.mjs` and `sections.mjs`        | Homepage feature, buyer and seller guides, team, navigation, logo, common answers, cards and page sections                     |
| `listings.mjs`                       | Search ranges, property pages, viewing links, galleries and similar homes                                                      |
| `journal.mjs`                        | Walks, stop coordinates, route notes, bylines, neighbourhood pages and maps                                                    |
| `requests.mjs` and `appointments.js` | Forms, visitor instructions, contact and privacy copy, accepted fields, validation and date rules                              |
| `website.css` and `website.js`       | Appearance and interactions. The extracted files include shared styles and behaviour.                                          |

Use trusted editorial content. Some fields intentionally accept HTML. Give each home a stable lowercase key, a distinct address, a valid agent and an area. A home named `pine` uses `images/pine.webp` and a photo for each gallery entry, for example `images/pine-deck.webp`. Update the matching alt text. Adjust the featured home, named images, links and area guides when retiring a listing or district. Remove any retired page directories from the publication copy. Keep the schedule labels, closed days and time zone consistent with your office hours. Days run from Sunday (0) to Saturday (6).

From the extracted folder, rebuild after editing the source modules with Node.js 24 and `node build.mjs`. It rewrites the generated HTML, including the data used by search and forms. It leaves assets and scripts in place. Restart the optional server after a change. From the Strapcn repository, edit `examples/website/hearth/` instead and run `bun run generate`.

## Choose how to receive enquiries

**Static files.** Publish the HTML, `images/`, `assets/`, `website.css`, `website.js`, `appointments.js` and licence files together. The visitor reviews the request and sends it in their email app, or downloads the text. The page does not deliver the message, check live availability or reserve a time. Check `office.email` with a test mailbox before launch. Handle confirmations, access details and changes in your email thread.

The shortlist uses this browser’s local storage on a website. When opened from disk or without storage, internal page links carry only the saved listing keys along with public search or theme options. Download the shortlist to keep a separate copy. Checklists and form drafts are temporary.

**Direct enquiries.** For one office with a shared diary, run the included service from the extracted folder. It uses Node.js 24 with built-in SQLite and requires no package installation.

```sh
node build.mjs
node server.mjs
```

Visit `http://127.0.0.1:8080/`. The server listens on loopback. Use `PORT` to change the port and `HEARTH_DATA` to select a persistent private directory outside the site. The default is `.hearth` in the operator’s home directory. Use the same settings for staff commands. The server enables direct submission only on pages it serves.

A viewing or valuation holds a slot for the entire office until it is cancelled or closed. The default schedule accepts tomorrow through the next 60 days in Pacific time, excluding Mondays. Customers can choose a different available time before the day of the visit. A change releases the old time and needs a fresh staff confirmation. A general enquiry holds no time. Only the request type, number, status, schedule and available actions are shown to the holder of the private link. Customers should download their link immediately. Anyone holding it can manage that request. The server stores a hash of the key and cannot retrieve a lost link.

### Work the diary

Run these commands in a separate terminal, using the actual request number in place of `12`. Use `list` regularly to check for new and changed requests. View details only in a private terminal.

| Command                      | Action                                                                                   |
| ---------------------------- | ---------------------------------------------------------------------------------------- |
| `node server.mjs list`       | List numbers, request types, submission times in UTC, status and local appointment times |
| `node server.mjs show 12`    | See the current details, notes and reply address                                         |
| `node server.mjs confirm 12` | Confirm a pending visit after checking access with the owner                             |
| `node server.mjs cancel 12`  | Cancel an open request and release the slot                                              |
| `node server.mjs close 12`   | Finish a visit or enquiry                                                                |
| `node server.mjs remove 12`  | Permanently delete a closed or cancelled record                                          |

Staff send the replies, confirmations, video links and cancellation notices. The service does not send automated email or sync an external calendar. Check the latest record before contacting anyone. For lost links and same-day changes, verify the customer directly before acting. A cancellation leaves the office record in place until removed.

Before public deployment, put the service behind HTTPS at the site root, set abuse controls at your proxy, restrict operator and database access, and configure secure backups and a retention schedule. Keep private URLs, authorisation headers and bodies out of analytics and logs. Test the complete path with your own details in a separate database, including double booking, rescheduling, cancellation and removal.

## Credits

Keep `LICENSE`, `THIRD_PARTY_NOTICES.md` and the font licences with the distribution.
