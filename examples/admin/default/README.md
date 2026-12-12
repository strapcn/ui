# strapcn Admin

Open `index.html` in the extracted download. You can also serve the directory with any static server. No runtime dependencies, account or API keys are needed. In a source checkout, run `bun install` and `bun run dev` at the repository root and visit `/admin/default/`. The docs build supplies the local assets and creates `apps/docs/public/downloads/strapcn-admin-default.zip`.

## Customize the example

- Edit navigation, keyboard search and hash routes in `app.js`.
- Change sales, chart and report data in `dashboard.js`. Edit table columns, sample rows and forms in `tables.js`.
- Customize integration cards, chats, authentication and error pages in `workspace.js`.
- Change the settings drawer, preference forms and defaults in `settings.js` and `core.js`. The color and layout rules are in `admin.css`.
- Use Ctrl or Command with K for search and B for the sidebar. Try the gear for theme, sidebar, layout and reading direction.

Open [Default admin in the theme designer](https://strapcn.com/theme-designer/?template=admin/default). Choose **Export CSS** and save the exported stylesheet as `custom.css` next to `index.html`. In `index.html`, load the included `theme.css` and then `custom.css` immediately after `admin.css`.

The demo uses one data set shared by its example workspaces. It stores sample edits in `localStorage` under `strapcn-admin-v1` when available. Removing that key restores the original records. Authentication and recovery are interface examples. Use sample values and the verification code `123456`. No password is saved. Invitations, chat, app connections and notifications only change local demo state. Connect an authenticated service and implement server-side authorization and validation before using real data.

## Credits

Built with [strapcn](https://github.com/strapcn/ui) and Bootstrap 6. The design and settings are adapted from [Shadcn Admin](https://github.com/satnaing/shadcn-admin) by Sat Naing. See [the MIT license](LICENSE-shadcn-admin.txt). The download contains the library licenses and the Inter, Lucide and Remix Icon notices.
