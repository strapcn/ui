# Pressroom

Pressroom is a design school website built with strapcn Lite. It includes live course listings, a timetable, three interactive lessons, six printable workbook sheets and editable project files. All fonts, images and learning materials are included.

## Open the site

Extract the entire ZIP. Open `index.html` or publish the static files at any base path. In this mode students can download a private request file and a calendar. Nothing is submitted automatically. Set the public school email below to give students a way to send the request from their email app.

## Personalise the download

Keep a working copy of the ZIP. Use Node.js 24 or later. No package installation is required.

1. Set `schoolEmail` in `catalogue.mjs` to your public contact address. Replace the tutors, course details, fees and meeting dates. Each group starts on a UTC date and meets weekly for one hour. Keep the original course IDs and dates for groups with outstanding requests.
2. Edit the home, school and course pages in `site.mjs`, shared sections and questions in `sections.mjs`, lessons in `learning.mjs`, printable exercises in `workbook.mjs` and request pages in `enrolment.mjs`. Replace the WebP photos in `images/`. HTML in these files is trusted school content.
3. From the extracted folder, run `node build.mjs`. This overwrites the generated HTML files. Keep your changes in the source modules. Check the timetable, the contact link and the request flow before publishing. Restart the server if it is running.

For a static host, publish the HTML pages, `assets/`, `files/`, `images/`, `website.css`, `website.js` and licence files. Keep the `.mjs` files private. If you use the strapcn repository instead of the ZIP, edit `examples/website/pressroom/` and run `bun run generate`.

## Receive requests

For a school that accepts enrolments, use Node.js 24 or later with SQLite support. Run this from the extracted directory.

```sh
node server.mjs
```

Open [the school](http://127.0.0.1:8080/). The server binds to loopback. Use `PORT` to choose another port. To serve the school on your domain, forward the site root, including `/enrolments`, to that server through your HTTPS reverse proxy. Preserve the Authorization header, disable caching for the enrolment endpoint and rate-limit public submissions. Do not publish server source, request records or database backups as public files.

The server stores requests in `.pressroom/requests.sqlite` under the operating system user’s home directory. Set `PRESSROOM_DATA` to a persistent, private directory outside the site to change it. Use the same directory and account for the commands below. Run one server per database.

1. A student chooses a group, reviews the details and submits a request. They can download a private receipt. Its link allows anyone who holds it to view, edit or withdraw the request. Keep it private.
2. Run `node server.mjs list` in a private terminal to see the requests and their IDs. The output contains personal information.
3. Contact the student to arrange the next steps. Run `node server.mjs confirm 42` with the actual ID to confirm a place. The server checks group capacity. Confirmation is visible on the receipt.
4. To remove a record, run `node server.mjs remove 42` with its ID. Withdrawal from the private receipt also removes the record. Set your own retention and backup policy.

The service handles requests and status changes. You arrange messages, class invitations and payments separately. A request does not charge the student or guarantee a seat.

## Prepare for launch

- Replace the fictional school information, tutor identities, generated photos and course dates with your own. Add your contact details, terms, refund arrangements and data practices before collecting student information. Avoid publishing unsupported claims.
- Check the timetable in your students’ time zones, especially across daylight saving changes. Past groups close automatically.
- Open `files/` to edit the SVGs in a vector editor. `website.css` and `website.js` in the ZIP include shared navigation and theme code.
- Add any CSS exported from the [theme designer](https://strapcn.com/theme-designer/?template=website/pressroom) after `website.css`. Keep the licence files when redistributing.
