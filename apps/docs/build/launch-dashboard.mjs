import { pageTitle } from '../src/site.mjs';

// The same file runs on the site and when saved from the guide. Both asset URLs must be absolute.
export function launchDashboard({ baseUrl, coverage, integrity, siteUrl }) {
  const { stem } = coverage.editions.components;
  const css = stem + '.min.css';
  const js = stem + '.min.js';
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>${pageTitle('Launch dashboard')}</title>
    <link rel="stylesheet" href="${baseUrl}/${css}" integrity="${integrity[css]}" crossorigin="anonymous" />
    <script defer src="${baseUrl}/${js}" integrity="${integrity[js]}" crossorigin="anonymous"></script>
    <style>
      main { max-width: 52rem; margin: 6vh auto; padding: 1rem; }
      .panels { display: grid; gap: 1rem; }
      @media (min-width: 44rem) { .panels { grid-template-columns: 3fr 2fr; } }
      #tasks label { display: flex; align-items: start; gap: .75rem; overflow-wrap: anywhere; cursor: pointer; }
      #tasks label:has(:checked) { color: var(--bs-fg-2); text-decoration: line-through; }
    </style>
  </head>
  <body>
    <main>
      <header class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-5">
        <h1 class="h3 mb-0">Website launch</h1>
        <button class="btn-solid theme-primary" data-bs-toggle="dialog" data-bs-target="#add">Add task</button>
      </header>
      <div class="panels">
        <section class="card">
          <header class="card-header">
            <h2 class="card-title">Checklist</h2>
            <p class="card-description" id="summary" role="status"></p>
          </header>
          <div class="card-body">
            <div class="progress mb-5" role="progressbar" aria-labelledby="summary">
              <div class="progress-bar"></div>
            </div>
            <div class="d-grid gap-4" id="tasks"></div>
          </div>
        </section>
        <section class="card">
          <header class="card-header">
            <h2 class="card-title"><label for="notes">Launch notes</label></h2>
            <p class="card-description">Questions and follow-ups</p>
          </header>
          <div class="card-body">
            <textarea class="form-control" id="notes" rows="8" placeholder="What needs a second look?"></textarea>
          </div>
        </section>
      </div>
      <footer class="d-flex flex-wrap justify-content-between gap-2 fg-2 mt-4">
        <small id="storage" role="status">Changes stay in this browser.</small>
        <small>Built with <a href="${siteUrl}/guide/introduction/#one-file-dashboard">strapcn</a></small>
      </footer>
    </main>

    <dialog class="dialog" id="add" aria-labelledby="title">
      <form method="dialog">
        <div class="dialog-header"><h2 class="dialog-title" id="title">Add task</h2></div>
        <div class="dialog-body">
          <label class="form-label" for="task">Task name</label>
          <input class="form-control" id="task" required maxlength="100" autofocus />
        </div>
        <div class="dialog-footer">
          <button type="button" class="btn-outline" data-bs-dismiss="dialog">Cancel</button>
          <button class="btn-solid theme-primary">Add to checklist</button>
        </div>
      </form>
    </dialog>

    <script>
      const list = document.querySelector('#tasks');
      const notes = document.querySelector('#notes');
      const field = document.querySelector('#task');
      const key = 'strapcn-website-launch-v1';
      let tasks = [
        { name: 'Connect the domain', done: true },
        { name: 'Review the homepage', done: true },
        { name: 'Test the contact form' },
        { name: 'Check mobile navigation' },
        { name: 'Publish the site' }
      ];

      function storageWarning() {
        document.querySelector('#storage').textContent = 'Storage unavailable. Changes last until you close or reload.';
      }

      try {
        const saved = JSON.parse(localStorage.getItem(key));
        if (saved) {
          tasks = saved.tasks;
          notes.value = saved.notes;
        }
      } catch { storageWarning(); }

      function updateProgress() {
        const done = tasks.filter(task => task.done).length;
        const percent = Math.round(100 * done / tasks.length);
        document.querySelector('#summary').textContent = done + ' of ' + tasks.length + ' done · ' + (tasks.length - done) + ' left';
        document.querySelector('.progress').setAttribute('aria-valuenow', percent);
        document.querySelector('.progress-bar').style.width = percent + '%';
      }

      function save() {
        try {
          localStorage.setItem(key, JSON.stringify({ tasks, notes: notes.value }));
        } catch { storageWarning(); }
      }

      function showTask(task) {
        const label = document.createElement('label');
        const check = document.createElement('input');
        check.type = 'checkbox';
        check.className = 'check';
        check.checked = !!task.done;
        check.onchange = () => { task.done = check.checked; updateProgress(); save(); };
        label.append(check, task.name);
        list.append(label);
      }

      document.querySelector('form').onsubmit = event => {
        const name = field.value.trim();
        if (!name) { event.preventDefault(); field.focus(); return; }
        const task = { name };
        tasks.push(task);
        showTask(task);
        field.value = '';
        updateProgress();
        save();
      };
      notes.oninput = save;
      tasks.forEach(showTask);
      updateProgress();
    </script>
  </body>
</html>
`;
}
