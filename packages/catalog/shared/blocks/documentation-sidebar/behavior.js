import { sameDocument, sidebarUrl, bindBlocks, ownsShortcut } from '../mount.js';
export default function init(root = document) {
  bindBlocks(root, '[data-sidebar-block]', (shell) => {
    const e = shell;
    let t = e.querySelector(`#sidebar-block-nav`),
      n = e.querySelector(`[data-sidebar-toggle]`),
      r = e.querySelector(`[data-sidebar-close]`),
      i = window.matchMedia(`(min-width: 768px)`),
      a = !1,
      o = () => {
        ((a = !1),
          i.matches
            ? (t.open && t.matches(`:modal`) && t.close(),
              t.open || t.show(),
              e.classList.remove(`is-collapsed`),
              n.setAttribute(`aria-expanded`, `true`))
            : (t.open && t.close(), e.classList.remove(`is-collapsed`), n.setAttribute(`aria-expanded`, `false`)));
      },
      s = () => {
        i.matches
          ? t.open
            ? (n.focus({ preventScroll: !0 }),
              t.close(),
              e.classList.add(`is-collapsed`),
              n.setAttribute(`aria-expanded`, `false`))
            : (t.show(), e.classList.remove(`is-collapsed`), n.setAttribute(`aria-expanded`, `true`))
          : t.open
            ? t.close()
            : (t.showModal(), (a = !0), n.setAttribute(`aria-expanded`, `true`), t.focus({ preventScroll: !0 }));
      };
    (n.addEventListener(`click`, s),
      r.addEventListener(`click`, () => t.close()),
      t.addEventListener(`close`, () => {
        !i.matches &&
          !t.open &&
          (n.setAttribute(`aria-expanded`, `false`), a && n.focus({ preventScroll: !0 }), (a = !1));
      }),
      t.addEventListener(`click`, (e) => {
        if (i.matches || e.target !== t) return;
        let n = t.getBoundingClientRect();
        (e.clientX < n.left || e.clientX > n.right || e.clientY < n.top || e.clientY > n.bottom) && t.close();
      }),
      document.addEventListener(`keydown`, (e) => {
        if (!ownsShortcut(shell, e)) return;
        (e.ctrlKey || e.metaKey) &&
          e.key.toLowerCase() === `b` &&
          ((e.target instanceof window.Element &&
            e.target.closest(`input, textarea, select, [contenteditable="true"]`)) ||
            (e.preventDefault(), s()));
      }),
      i.addEventListener(`change`, o),
      o());
    let c = [...e.querySelectorAll(`[data-sidebar-link]`)],
      l = (t) => {
        if (t) {
          for (let e of c) {
            let n = e === t;
            (e.classList.toggle(`is-active`, n),
              n ? e.setAttribute(`aria-current`, `page`) : e.removeAttribute(`aria-current`));
          }
          ((e.querySelector(`[data-sidebar-current]`).textContent = t.dataset.sidebarLabel),
            (e.querySelector(`[data-sidebar-current-group]`).textContent = t.dataset.sidebarGroup),
            (e.querySelector(`[data-sidebar-content-title]`).textContent = t.dataset.sidebarLabel));
        }
      },
      u = () => {
        let e = new URL(window.location.href).searchParams.get(`topic`) || `data-fetching`;
        l(c.find((t) => sidebarUrl(t).searchParams.get(`topic`) === e));
      };
    for (let e of c)
      e.addEventListener(`click`, (n) => {
        if (sameDocument(e) && !(n.button !== 0 || n.ctrlKey || n.metaKey || n.shiftKey || n.altKey)) {
          n.preventDefault();
          try {
            window.history.pushState({}, ``, sidebarUrl(e));
          } catch {}
          (l(e), !i.matches && t.open && t.close());
        }
      });
    (window.addEventListener(`popstate`, u), u());
    for (let t of e.querySelectorAll(`[data-sidebar-version]`))
      t.addEventListener(`click`, () => {
        e.querySelector(`[data-sidebar-version-label]`).textContent = `v${t.dataset.sidebarVersion}`;
        for (let n of e.querySelectorAll(`[data-sidebar-version]`))
          n === t ? n.setAttribute(`aria-current`, `true`) : n.removeAttribute(`aria-current`);
      });
    let d = e.querySelector(`[data-sidebar-search]`);
    d &&
      (d.form.addEventListener(`submit`, (e) => e.preventDefault()),
      d.addEventListener(`input`, () => {
        let t = d.value.trim().toLowerCase(),
          n = 0;
        for (let r of e.querySelectorAll(`.sidebar-block-group`)) {
          let e = r
              .querySelector(`.sidebar-block-group-title, .sidebar-block-group-label`)
              .textContent.toLowerCase()
              .includes(t),
            i = 0;
          for (let n of r.querySelectorAll(`.sidebar-block-link`)) {
            let r = !t || e || n.textContent.toLowerCase().includes(t);
            ((n.parentElement.hidden = !r), r && i++);
          }
          ((r.hidden = i === 0),
            (n += i),
            r instanceof window.HTMLDetailsElement &&
              (t
                ? (r.hasAttribute(`data-previous-open`) || (r.dataset.previousOpen = String(r.open)),
                  i && (r.open = !0))
                : r.hasAttribute(`data-previous-open`) &&
                  ((r.open = r.dataset.previousOpen === `true`), delete r.dataset.previousOpen)));
        }
        e.querySelector(`[data-sidebar-empty]`).hidden = n > 0;
      }));
  });
}
