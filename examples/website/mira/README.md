# Mira Sen

A personal portfolio built with strapcn Lite. The download includes the finished site, editable source, local fonts and photographs, a one-page résumé and an optional private enquiry inbox.

## Open the portfolio

Extract the entire ZIP and open `index.html`. The project interactions, notes, playground and résumé work offline. The hiring page prepares a local brief that a visitor can copy, save or open in their email app. Sending an email requires a configured email app and a real recipient. Opening a draft never sends it.

## Make it yours

Use Node.js 24 or later for the included tools. No package install is required. Keep an original copy before rebuilding.

1. Edit `profile.mjs`. Set your public name, first name, job title, email, working hours, time zone and availability. Add optional HTTPS profile links. Replace the roles, education, services and testimonial with your information. Set `feedback` to `null` if you have no approved quote. Use plain text for personal details.
2. Replace the WebP images under `images/` and update their descriptions. The supplied character, work history, clients and quote are fictional. The photos were generated for the portfolio. Publish only work and endorsements you can share.
3. Update the introduction and playground in `site.mjs`, About and hiring content in `career.mjs` and supporting sections in `sections.mjs`. Keep each project ID stable in `projects.mjs`, `cases.mjs` and `notes.mjs`. Each project needs a matching note, artwork and a working example. The interactions live in `website.js`. Put new articles first in `notes.mjs`. Use `writing.mjs` for journal layouts. Treat these files as trusted code.
4. Set `pdf: ''` to hide the download while preparing your own résumé. Run `node build.mjs` from the extracted folder to regenerate the HTML. This overwrites generated pages. The command leaves images, CSS, JavaScript and PDFs alone.
5. Open `resume/index.html`, select **Print résumé** and save to PDF on A4 paper with browser headers and footers disabled. Review page breaks and the email address. Save the result in the site root under a simple name such as `my-resume.pdf`. Set `pdf` to that filename and run `node build.mjs` again. Remove the unused sample PDF from your deployment.
6. Check every link, contact download and hiring option. Adjust colours in `website.css`. Load any CSS exported from the [theme designer](https://strapcn.com/theme-designer/?template=website/mira) after that file.

For static hosting publish the HTML pages, `assets/`, `images/`, `website.css`, `website.js`, the current PDF and licence files. Keep the folders together. Leave the source modules, build tools and private inbox out of your public file tree. Remove stale pages when retiring a project.

## Receive enquiries directly

For direct submissions, run `node server.mjs` from the extracted folder. Open [the portfolio](http://127.0.0.1:8080/). Review an enquiry and select **Send enquiry**. The server validates the brief and saves it in SQLite. Visitors can still use their own email app. The inbox has no public read route and sends no notifications.

- `node server.mjs list` lists requests in a private terminal, newest first. Reply to the supplied email yourself.
- `node server.mjs remove 42` deletes the entry with that ID. Check the number before removing a message.
- The default file is `.mira-inbox/inbox.sqlite` in the operating system account’s home directory. Set `MIRA_DATA` to a persistent private folder outside the site to change it. Use the same account and folder for the server and the commands. Keep private data and backups out of Git.
- Set `PORT` to change the loopback port. For a public site, forward the site root and `/enquiries` to the server through an HTTPS reverse proxy. Limit submissions at the proxy and avoid logging request bodies. The included server accepts up to 30 submission attempts per minute across the process. Publish your contact and privacy terms, set your retention schedule and test delivery before accepting personal information. Restart the server after changing the source.
- The audio sketches run locally with Web Audio. The case-study controls illustrate the projects and never place orders or modify real accounts.

## Working in the source repository

Edit `examples/website/mira/`. The site uses the shared renderer, navigation and theme files in `examples/website/shared/`. Run `bun run generate` to rebuild the static assets and ZIP. Refresh the PDF separately after résumé changes.
