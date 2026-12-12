# Common Room

A 36-page volunteer-run library website built with strapcn Lite. Extract the entire archive and open `index.html`. No external assets or package installation are needed. The website supports light and dark themes, local search, a saved reading list, printable lists, visit notes, calendar reminders and reviewed email drafts.

## Prepare your library

The library, people, stories, book titles, excerpts, opening hours, address, quotes and amounts are fictional. The photographs are generated. Use your own verified details, authorised photographs and catalogue material. Review your access information, privacy notice, borrowing terms and arrangements for family activities before inviting visitors. The example expects an adult to handle requests.

Use trusted content in these modules. Some fields deliberately accept HTML. Keep private records, credentials and keys out of all public files.

| File                           | What to edit                                                                                                                     |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `library.mjs`                  | Public contacts, hours, exceptional closures, yearly funding figures, book cost, weekly sessions, group and volunteer capacities |
| `collection.mjs`               | Books, editions, shelf marks, inventory, extracts, discussion notes and cover colours                                            |
| `books.mjs`                    | Illustrated book jackets, catalogue, reading list and book pages                                                                 |
| `activities.mjs`               | Arrival instructions, access, weekly calendar and event pages                                                                    |
| `support.mjs`                  | Membership, volunteering, donations, pledges, contact, privacy and request management                                            |
| `news.mjs`                     | Noticeboard dates, interviews, pictures, project spending and next steps                                                         |
| `site.mjs` and `sections.mjs`  | Homepage, about page, brand, navigation, shared sections, questions and forms                                                    |
| `requests.js`                  | Date rules and validation shared by browser and server                                                                           |
| `website.css` and `website.js` | Presentation and interactions. The ZIP includes the shared styles and scripts in these files.                                    |

Build from the extracted directory with Node.js 24 using `node build.mjs`. This regenerates the HTML, including public data used by the browser. Restart the service after updating data. The build does not remove retired pages. Remove those from the publication copy. In the repository, edit `examples/website/common/` and run `bun run generate` from the root instead.

Use stable lowercase keys and check references between reports, sessions and books. Update named links, cover artwork and `images/` when changing the collection. Keep the corresponding image descriptions in `library.mjs` up to date. Copy counts include copies on loan through this service. Record all holds and loans here if you want availability to reflect the physical collection. Reconcile existing requests before changing inventory, dates, capacities or keys.

The opening schedule runs Sunday (0) through Saturday (6) in Leeds time. Set a closed day to `null`. Use whole hours, local dates in `YYYY-MM-DD` format for extra closures and daytime weekly sessions within opening hours. The booking window starts tomorrow. A capacity of zero designates a drop-in event. Helpers have separate capacity. Calendar downloads are individual reminders and reserve no seats. Update the location, directions and editorial copy together with schedule changes.

## Static hosting or offline use

Keep the generated HTML, `assets/`, `images/`, `requests.js`, `website.js`, `website.css` and licences together. Visitors can prepare a message to the team, review it, download the text or send it in their email app. Check both email addresses before launch. The team checks availability and replies manually. No form data is submitted to the website in this mode.

Reading lists use local storage. When opened from disk or with storage blocked, internal links carry book keys. Download the list to keep it across devices. Clear the list before sharing a browser or a link containing saved titles.

## Direct requests with a local desk

For one library, run `node server.mjs` in the extracted directory with Node.js 24 and open `http://127.0.0.1:8080/`. This starts the optional first-party service with built-in SQLite. Only pages served by it enable direct requests. The service binds to loopback. Set `PORT` for another port or `COMMON_DATA` for a persistent private directory outside the published site. The default directory is `.common-room` in the operator’s home directory. Use the same settings for all staff commands.

Use a separate test database for rehearsals. Before public use, serve at the site root through HTTPS, configure rate limits at the proxy, restrict operator and database access, protect backups and agree a retention schedule. Keep private fragments, request bodies and authorisation headers out of analytics and logs.

A pending request holds the requested book, places or first volunteer shift immediately. Another request cannot take the same remaining capacity. A drop-in visitor does not need a seat request. Staff review each request, confirm availability with the reader and release unused holds. There is no automatic expiry, reminder email, member login or connection to an external library catalogue.

Readers should save the private request link immediately. The link gives access to the status, reference, type, any session date and eligible cancellation. No name, contact details, book title or message appears on that page. Only a hash of the key is stored. For a lost link or same-day change, verify the reader’s identity directly before acting. A visitor can cancel an open request before the day of a session. Books already issued must be returned through the desk.

## Staff workflow

Open a separate terminal in the extracted folder. Replace `12` with the request number. Review the queue regularly and contact visitors yourself. Use a private terminal when viewing contact details.

| Command                      | Action                                                                                       |
| ---------------------------- | -------------------------------------------------------------------------------------------- |
| `node server.mjs list`       | Review numbers, UTC creation times, states and inventory or session allocations              |
| `node server.mjs show 12`    | Read details and the reply address                                                           |
| `node server.mjs confirm 12` | Confirm a session, introduction, book donation or card request. Prepare the card separately. |
| `node server.mjs ready 12`   | Set a requested book aside and tell the reader to collect                                    |
| `node server.mjs issue 12`   | Mark a ready book on loan. Check the card and stamp the due date at the desk.                |
| `node server.mjs return 12`  | Record the return and release the copy                                                       |
| `node server.mjs close 12`   | Finish an enquiry, completed event, membership, donation, volunteer introduction or pledge   |
| `node server.mjs cancel 12`  | Release an unused hold or cancel a request before issue                                      |
| `node server.mjs remove 12`  | Permanently remove a cancelled, closed or returned record                                    |

Handle renewal requests through the contact queue. Update any agreed due date in your lending records. Volunteer frequency is a preference. Only the introductory date uses a place. Card issuance, loan limits and recurring rotas stay with the team.

A pledge records interest only. It never charges a visitor, creates a subscription or increases the amount raised. Arrange contributions through your own payment process. Reconcile actual receipts and update the total, date and budget in `library.mjs`.

Keep `LICENSE`, `THIRD_PARTY_NOTICES.md` and the font licences when distributing. Load exported theme CSS after `website.css`.
