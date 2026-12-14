import { sameDocument, sidebarUrl, bindBlocks, ownsShortcut } from '../mount.js';
export default function init(root = document) {
  bindBlocks(root, '[data-workspace-block]', (shell) => {
    const e = shell;
    let t = e.querySelector(`#workspace-nav`),
      n = e.querySelector(`[data-workspace-toggle]`),
      r = window.matchMedia(`(min-width: 768px)`),
      i = e.dataset.variant === `07`,
      a = !1,
      o = () => {
        ((a = !1),
          r.matches
            ? (t.open && t.matches(`:modal`) && t.close(),
              t.open || t.show(),
              e.classList.remove(`is-collapsed`),
              n.setAttribute(`aria-expanded`, `true`))
            : (t.open && t.close(), e.classList.remove(`is-collapsed`), n.setAttribute(`aria-expanded`, `false`)));
      },
      s = (focusToggle = true) => {
        if (r.matches) {
          const collapsed = e.classList.toggle(`is-collapsed`);
          if (!i) {
            if (collapsed) t.close();
            else t.show();
          }
          n.setAttribute(`aria-expanded`, String(!collapsed));
          if (focusToggle) n.focus({ preventScroll: !0 });
        } else
          t.open
            ? t.close()
            : (t.showModal(), (a = !0), n.setAttribute(`aria-expanded`, `true`), t.focus({ preventScroll: !0 }));
      };
    (n.addEventListener(`click`, () => s()),
      e.querySelector(`[data-workspace-close]`).addEventListener(`click`, () => t.close()),
      t.addEventListener(`close`, () => {
        !r.matches &&
          !t.open &&
          (n.setAttribute(`aria-expanded`, `false`), a && n.focus({ preventScroll: !0 }), (a = !1));
      }),
      t.addEventListener(`click`, (e) => {
        if (r.matches || e.target !== t) return;
        let n = t.getBoundingClientRect();
        (e.clientX < n.left || e.clientX > n.right || e.clientY < n.top || e.clientY > n.bottom) && t.close();
      }),
      document.addEventListener(`keydown`, (e) => {
        if (!ownsShortcut(shell, e)) return;
        (e.ctrlKey || e.metaKey) &&
          e.key.toLowerCase() === `b` &&
          ((e.target instanceof window.Element &&
            e.target.closest(`input, textarea, select, [contenteditable="true"]`)) ||
            (e.preventDefault(), s(!i)));
      }),
      r.addEventListener(`change`, o),
      o());
    let c = [...e.querySelectorAll(`[data-workspace-link]`)],
      l = (t) => {
        if (t) {
          for (let e of c) e === t ? e.setAttribute(`aria-current`, `page`) : e.removeAttribute(`aria-current`);
          ((e.querySelector(`[data-workspace-group]`).textContent = t.dataset.group),
            (e.querySelector(`[data-workspace-current]`).textContent = t.dataset.label),
            (e.querySelector(`[data-workspace-title]`).textContent = t.dataset.label));
        }
      },
      u = () => {
        let t = new URL(window.location.href).searchParams.get(`topic`);
        if (t) l(c.find((e) => sidebarUrl(e).searchParams.get(`topic`) === t));
        else {
          ((e.querySelector(`[data-workspace-group]`).textContent = `Build Your Application`),
            (e.querySelector(`[data-workspace-current]`).textContent = `Data Fetching`),
            (e.querySelector(`[data-workspace-title]`).textContent = `Data Fetching`));
          for (let e of c) e.removeAttribute(`aria-current`);
        }
      };
    for (let e of c)
      e.addEventListener(`click`, (n) => {
        if (sameDocument(e) && !(n.button !== 0 || n.ctrlKey || n.metaKey || n.shiftKey || n.altKey)) {
          n.preventDefault();
          try {
            window.history.pushState({}, ``, sidebarUrl(e));
          } catch {}
          (l(e), !r.matches && t.open && t.close());
        }
      });
    (window.addEventListener(`popstate`, u), u());
    for (let t of e.querySelectorAll(`[data-workspace-disclosure]`))
      t.addEventListener(`click`, () => {
        let e = shell.querySelector('#' + CSS.escape(t.getAttribute('aria-controls'))),
          n = t.getAttribute(`aria-expanded`) !== `true`;
        (t.setAttribute(`aria-expanded`, String(n)), (e.hidden = !n));
      });
    for (let t of e.querySelectorAll(`[data-team]`))
      t.addEventListener(`click`, () => {
        ((e.querySelector(`[data-team-name]`).textContent = t.dataset.team),
          (e.querySelector(`[data-team-plan]`).textContent = t.dataset.teamPlanValue));
      });
    let d = e.querySelector(`[data-workspace-search]`);
    d &&
      (d.form.addEventListener(`submit`, (e) => e.preventDefault()),
      d.addEventListener(`input`, () => {
        let t = d.value.trim().toLowerCase(),
          n = 0;
        for (let r of e.querySelectorAll(`.workspace-platform .workspace-disclosure`)) {
          let e = r.querySelector(`.workspace-parent`),
            i = r.querySelector(`[data-workspace-disclosure]`),
            a = r.querySelector(`.workspace-sublist`),
            o = e.textContent.toLowerCase().includes(t),
            s = 0;
          for (let e of a.querySelectorAll(`a`)) {
            let n = !t || o || e.textContent.toLowerCase().includes(t);
            ((e.parentElement.hidden = !n), n && s++);
          }
          if (((r.hidden = !!t && !o && s === 0), r.hidden || n++, t))
            (i.hasAttribute(`data-previous-expanded`) || (i.dataset.previousExpanded = i.getAttribute(`aria-expanded`)),
              s && (i.setAttribute(`aria-expanded`, `true`), (a.hidden = !1)));
          else if (i.hasAttribute(`data-previous-expanded`)) {
            let e = i.dataset.previousExpanded === `true`;
            (i.setAttribute(`aria-expanded`, String(e)), (a.hidden = !e), delete i.dataset.previousExpanded);
          }
        }
        for (let r of e.querySelectorAll(`.workspace-project`))
          ((r.hidden = !!t && !r.querySelector(`a`).textContent.toLowerCase().includes(t)), r.hidden || n++);
        for (let r of e.querySelectorAll(`.workspace-secondary a`))
          ((r.hidden = !!t && !r.textContent.toLowerCase().includes(t)), r.hidden || n++);
        e.querySelector(`[data-workspace-empty]`).hidden = n > 0;
      }));
  });
}
