import { sameDocument, sidebarUrl, bindBlocks, ownsShortcut } from '../mount.js';
export default function init(root = document) {
  bindBlocks(root, '[data-special-block]', (shell) => {
    const e = shell;
    let t = e.dataset.variant,
      n = e.querySelector(`#special-nav`),
      r = e.querySelector(`[data-special-toggle]`),
      i = window.matchMedia(`(min-width: 768px)`),
      a = t === `09`,
      o = !1,
      s = () => {
        ((o = !1),
          i.matches
            ? (n.open && n.matches(`:modal`) && n.close(),
              n.open || n.show(),
              e.classList.remove(`is-collapsed`),
              r.setAttribute(`aria-expanded`, `true`))
            : (n.open && n.close(), e.classList.remove(`is-collapsed`), r.setAttribute(`aria-expanded`, `false`)));
      },
      c = (focusToggle = true) => {
        if (i.matches) {
          const collapsed = e.classList.toggle(`is-collapsed`);
          if (!a) {
            if (collapsed) n.close();
            else n.show();
          }
          r.setAttribute(`aria-expanded`, String(!collapsed));
          if (focusToggle) r.focus({ preventScroll: !0 });
        } else
          n.open
            ? n.close()
            : (n.showModal(), (o = !0), r.setAttribute(`aria-expanded`, `true`), n.focus({ preventScroll: !0 }));
      };
    (r.addEventListener(`click`, () => c()),
      e.querySelector(`[data-special-close]`).addEventListener(`click`, () => n.close()),
      n.addEventListener(`close`, () => {
        !i.matches &&
          !n.open &&
          (r.setAttribute(`aria-expanded`, `false`), o && r.focus({ preventScroll: !0 }), (o = !1));
      }),
      n.addEventListener(`click`, (e) => {
        if (i.matches || e.target !== n) return;
        let t = n.getBoundingClientRect();
        (e.clientX < t.left || e.clientX > t.right || e.clientY < t.top || e.clientY > t.bottom) && n.close();
      }),
      document.addEventListener(`keydown`, (e) => {
        if (!ownsShortcut(shell, e)) return;
        (e.ctrlKey || e.metaKey) &&
          e.key.toLowerCase() === `b` &&
          ((e.target instanceof window.Element &&
            e.target.closest(`input, textarea, select, [contenteditable="true"]`)) ||
            (e.preventDefault(), c(!a)));
      }),
      i.addEventListener(`change`, s),
      s());
    let l = e.querySelector(`[data-special-title]`),
      u = e.querySelector(`[data-special-heading]`),
      d = (e) => {
        ((l.textContent = e), (u.textContent = e));
      },
      f = e.querySelector(`[data-special-status]`);
    for (let t of e.querySelectorAll(`[data-special-team-choice]`))
      t.addEventListener(`click`, () => {
        e.querySelector(`[data-special-team]`).textContent = t.dataset.specialTeamChoice;
      });
    if (t === `09`) {
      let t = e.querySelector(`[data-mail-search]`),
        a = e.querySelector(`[data-mail-unread-filter]`),
        o = [...e.querySelectorAll(`[data-mail-item]`)],
        s = `Inbox`,
        c = () => {
          let n = t.value.trim().toLowerCase(),
            r = 0;
          for (let e of o) {
            let t = Number(e.dataset.mailIndex),
              i =
                (s === `Inbox` || t % 4 === [`Drafts`, `Sent`, `Junk`, `Trash`].indexOf(s)) &&
                (!a.checked || e.dataset.mailUnread === `true`) &&
                e.textContent.toLowerCase().includes(n);
            ((e.hidden = !i), i && r++);
          }
          e.querySelector(`[data-mail-empty]`).hidden = r > 0;
        };
      (t.addEventListener(`input`, c), a.addEventListener(`change`, c));
      for (let t of e.querySelectorAll(`[data-mail-folder]`))
        t.addEventListener(`click`, () => {
          s = t.dataset.mailFolder;
          for (let n of e.querySelectorAll(`[data-mail-folder]`)) {
            let e = n === t;
            (n.classList.toggle(`is-active`, e), n.setAttribute(`aria-pressed`, String(e)));
          }
          ((e.querySelector(`[data-mail-heading]`).textContent = s),
            d(s),
            i.matches && (e.classList.remove(`is-collapsed`), r.setAttribute(`aria-expanded`, `true`)),
            c());
        });
      for (let e of o)
        e.addEventListener(`click`, () => {
          for (let e of o) e.removeAttribute(`aria-current`);
          (e.setAttribute(`aria-current`, `page`),
            d(e.dataset.mailSubject),
            (e.dataset.mailUnread = `false`),
            c(),
            a.checked && i.matches && t.focus({ preventScroll: !0 }),
            !i.matches && n.open && n.close());
        });
    }
    if (t === `10` || t === `15`) {
      let r = [...e.querySelectorAll(`[data-special-page]`)],
        a = (e) => {
          if (e) {
            d(e.dataset.specialPage);
            for (let t of r) t === e ? t.setAttribute(`aria-current`, `page`) : t.removeAttribute(`aria-current`);
          }
        };
      for (let e of r)
        e.addEventListener(`click`, (t) => {
          if (sameDocument(e) && !(t.button !== 0 || t.ctrlKey || t.metaKey || t.altKey || t.shiftKey)) {
            t.preventDefault();
            try {
              window.history.pushState({}, ``, sidebarUrl(e));
            } catch {}
            (a(e), !i.matches && n.open && n.close());
          }
        });
      let o = () => {
        let e = new URL(window.location.href).searchParams.get(`page`);
        if (e) a(r.find((t) => sidebarUrl(t).searchParams.get(`page`) === e));
        else {
          d(`Project Management & Task Tracking`);
          for (let e of r) e.removeAttribute(`aria-current`);
        }
      };
      (window.addEventListener(`popstate`, o), o());
      for (let t of e.querySelectorAll(`[data-workspace-expand]`))
        t.addEventListener(`click`, () => {
          let e = shell.querySelector('#' + CSS.escape(t.getAttribute('aria-controls'))),
            n = t.getAttribute(`aria-expanded`) !== `true`;
          (t.setAttribute(`aria-expanded`, String(n)), (e.hidden = !n));
        });
      let s = e.querySelector(`[data-favorite]`);
      s &&
        s.addEventListener(`click`, () => {
          let e = s.getAttribute(`aria-pressed`) !== `true`;
          s.setAttribute(`aria-pressed`, String(e));
        });
    }
    if (t === `11`)
      for (let t of e.querySelectorAll(`[data-file-path]`))
        t.addEventListener(`click`, () => {
          let r = t.dataset.filePath.split(`/`);
          (d(r.pop()), (e.querySelector(`[data-file-parents]`).textContent = r.length ? `${r.join(` › `)} ›` : ``));
          for (let n of e.querySelectorAll(`[data-file-path]`))
            n.dataset.filePath === t.dataset.filePath
              ? n.setAttribute(`aria-current`, `page`)
              : n.removeAttribute(`aria-current`);
          !i.matches && n.open && n.close();
        });
    if (t === `12` || t === `15`) {
      let n = e.querySelector(`[data-calendar-grid]`),
        r = e.querySelector(`[data-calendar-month]`),
        i = new Date(),
        a = new Date(i.getFullYear(), i.getMonth(), i.getDate()),
        o = new Date(a),
        s = (e) => `${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`,
        c = (e) => e.toLocaleDateString(`en-US`, { month: `long`, year: `numeric` }),
        l = (e) => {
          let t = o.getDate(),
            n = new Date(o.getFullYear(), o.getMonth() + e, 1);
          (n.setDate(Math.min(t, new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate())), (o = n));
        },
        u = (e = !1) => {
          ((r.textContent = c(o)), n.replaceChildren());
          let p = document.createElement(`div`);
          p.setAttribute(`role`, `row`);
          for (let e of [`Su`, `Mo`, `Tu`, `We`, `Th`, `Fr`, `Sa`]) {
            let t = document.createElement(`span`);
            (t.setAttribute(`role`, `columnheader`), (t.textContent = e), p.append(t));
          }
          n.append(p);
          let m = new Date(o.getFullYear(), o.getMonth(), 1),
            h = new Date(m);
          h.setDate(1 - m.getDay());
          let g = new Date(o.getFullYear(), o.getMonth() + 1, 0),
            _ = Math.ceil((m.getDay() + g.getDate()) / 7);
          for (let e = 0; e < _; e++) {
            let r = document.createElement(`div`);
            ((r.className = `special-calendar-week`), r.setAttribute(`role`, `row`));
            for (let n = 0; n < 7; n++) {
              let p = new Date(h);
              p.setDate(h.getDate() + e * 7 + n);
              let m = document.createElement(`div`);
              (m.setAttribute(`role`, `gridcell`), m.setAttribute(`aria-selected`, String(s(p) === s(a))));
              let g = document.createElement(`button`);
              ((g.type = `button`),
                (g.textContent = String(p.getDate())),
                (g.dataset.outside = String(p.getMonth() !== o.getMonth())),
                g.setAttribute(
                  `aria-label`,
                  p.toLocaleDateString(`en-US`, { weekday: `long`, month: `long`, day: `numeric`, year: `numeric` })
                ),
                s(p) === s(i) && g.setAttribute(`aria-current`, `date`),
                (g.tabIndex = s(p) === s(o) ? 0 : -1),
                g.addEventListener(`click`, () => {
                  ((a = new Date(p)),
                    (o = new Date(p)),
                    t === `12`
                      ? d(c(a))
                      : (f.textContent = `Selected ${a.toLocaleDateString(`en-US`, { dateStyle: `long` })}.`),
                    u(!0));
                }),
                g.addEventListener(`keydown`, (e) => {
                  if (e.key === `ArrowLeft`) o.setDate(o.getDate() - 1);
                  else if (e.key === `ArrowRight`) o.setDate(o.getDate() + 1);
                  else if (e.key === `ArrowUp`) o.setDate(o.getDate() - 7);
                  else if (e.key === `ArrowDown`) o.setDate(o.getDate() + 7);
                  else if (e.key === `Home`) o.setDate(o.getDate() - o.getDay());
                  else if (e.key === `End`) o.setDate(o.getDate() + 6 - o.getDay());
                  else if (e.key === `PageUp`) l(e.shiftKey ? -12 : -1);
                  else if (e.key === `PageDown`) l(e.shiftKey ? 12 : 1);
                  else return;
                  (e.preventDefault(), u(!0));
                }),
                m.append(g),
                r.append(m));
            }
            n.append(r);
          }
          e && n.querySelector(`button[tabindex="0"]`).focus({ preventScroll: !0 });
        };
      (e.querySelector(`[data-calendar-prev]`).addEventListener(`click`, () => {
        (l(-1), u());
      }),
        e.querySelector(`[data-calendar-next]`).addEventListener(`click`, () => {
          (l(1), u());
        }),
        u());
    }
  });
}
