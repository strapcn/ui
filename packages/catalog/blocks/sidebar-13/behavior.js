import { sameDocument, sidebarUrl, bindBlocks } from '../../shared/blocks/mount.js';
export default function init(root = document) {
  bindBlocks(root, '[data-settings-preview]', (shell) => {
    const e = shell;
    let t = e.querySelector(`[data-settings-dialog]`),
      n = e.querySelector(`[data-settings-open]`),
      r = e.querySelector(`[data-settings-select]`),
      i = [...e.querySelectorAll(`[data-settings-link]`)],
      a = (t) => {
        if (t) {
          for (let e of i) {
            let n = e === t;
            (e.classList.toggle(`is-active`, n),
              n ? e.setAttribute(`aria-current`, `page`) : e.removeAttribute(`aria-current`));
          }
          ((e.querySelector(`[data-settings-current]`).textContent = t.dataset.settingsLabel),
            (r.value = sidebarUrl(t).searchParams.get(`section`)));
        }
      },
      o = () => {
        let e = new URL(window.location.href).searchParams.get(`section`) || `messages-media`;
        a(i.find((t) => sidebarUrl(t).searchParams.get(`section`) === e));
      },
      s = (e) => {
        if (!e) return;
        if (!sameDocument(e)) {
          window.location.assign(e.href);
          return;
        }
        try {
          window.history.pushState({}, ``, sidebarUrl(e));
        } catch {}
        a(e);
      };
    for (let e of i)
      e.addEventListener(`click`, (t) => {
        !sameDocument(e) ||
          t.button !== 0 ||
          t.ctrlKey ||
          t.metaKey ||
          t.shiftKey ||
          t.altKey ||
          (t.preventDefault(), s(e));
      });
    (r.addEventListener(`change`, () => s(i.find((e) => sidebarUrl(e).searchParams.get(`section`) === r.value))),
      window.addEventListener(`popstate`, o),
      o(),
      n.addEventListener(`click`, () => t.showModal()),
      e.querySelector(`[data-settings-close]`).addEventListener(`click`, () => t.close()),
      t.addEventListener(`close`, () => n.focus({ preventScroll: !0 })),
      t.addEventListener(`click`, (e) => {
        if (e.target !== t) return;
        let n = t.getBoundingClientRect();
        (e.clientX < n.left || e.clientX > n.right || e.clientY < n.top || e.clientY > n.bottom) && t.close();
      }));
  });
}
