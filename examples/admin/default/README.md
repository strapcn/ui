# strapcn Admin

Extract the ZIP and open `index.html` for the dashboard. All 26 pages include their own HTML, navigation and sample content. Open `tasks.html`, `users.html` or `settings-appearance.html` directly, or serve the directory on any static host. Styles, scripts, icons and fonts are included for offline use.

When served over HTTP or HTTPS, the template reads the next HTML file and updates the main content in place. The header and sidebar stay in place, and Back and Forward restore your position. Opening the files directly from disk or disabling JavaScript uses ordinary page links. Refresh after editing a page to clear the in-memory page cache.

## Customize the example

- Edit each HTML file directly. The shared styles are in `admin.css`. The ZIP includes a single `app.js` for interactive controls. If you edit sample rows or chart values, update the matching data in that script for filters and CSV downloads.
- Use Ctrl or Command with K for search and B for the sidebar. Try the gear for theme, sidebar, layout and reading direction.

Open [Default admin in the theme designer](https://strapcn.com/theme-designer/?template=admin/default). Choose **Export CSS** and save the exported stylesheet as `custom.css` next to `index.html`. On each page, load the included `theme.css` and then `custom.css` immediately after `admin.css`.

The demo uses one data set shared by its example workspaces. It stores sample edits in `localStorage` under `strapcn-admin-v1` when available. Removing that key restores the original records. Authentication and recovery are interface examples. Use sample values and the verification code `123456`. No password is saved. Invitations, chat, app connections and notifications only change local demo state. Connect an authenticated service and implement server-side authorization and validation before using real data.

## Rebuild from source

In a [source checkout](https://github.com/strapcn/ui/tree/main/examples/admin/default), run `bun install` and `bun run dev` at the repository root and visit `/admin/default/`. Run `bun run build` to generate the site and `apps/docs/public/downloads/strapcn-admin-default.zip`.

- Edit the shared layout in `site.mjs` and page links in `navigation.mjs`. The demo uses paths like `/admin/default/settings/appearance/`. The ZIP uses relative links such as `settings-appearance.html`.
- Change metrics and reports in `dashboard.js`, records in `tables.js`, apps, chats and sign-in screens in `workspace.js`, and preferences in `settings.js`.
- Shared markup and defaults live in `shared.mjs`. The build writes complete HTML and bundles the interactive controls from `app.js` and `core.js` with the page navigation from `navigate.js`.

## Credits

Built with [strapcn](https://github.com/strapcn/ui) and Bootstrap 6. The design and settings are adapted from [Shadcn Admin](https://github.com/satnaing/shadcn-admin) by Sat Naing. See [the MIT license](LICENSE-shadcn-admin.txt). The download contains the library licenses and the Inter, Lucide and Remix Icon notices.
