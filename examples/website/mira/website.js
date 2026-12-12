// Local tools and examples. Form review and navigation come from the shared script.
(() => {
  const one = (selector) => document.querySelector(selector);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const click = (id, action) => one(id)?.addEventListener('click', action);
  const update = (id, label) => (one(id).textContent = label);
  function save(name, data, type) {
    const link = document.createElement('a');
    const url = URL.createObjectURL(new Blob([data], { type: type + ';charset=utf-8' }));
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  async function copy(button, value) {
    if (button.dataset.busy) return;
    button.dataset.busy = '1';
    let success = false;
    try {
      await navigator.clipboard.writeText(value);
      success = true;
    } catch {
      const temp = document.createElement('textarea');
      temp.value = value;
      temp.style.cssText = 'position:fixed;inset:0 auto auto 0;opacity:0';
      (button.closest('dialog') || document.body).append(temp);
      temp.select();
      try {
        success = document.execCommand('copy');
      } catch {}
      temp.remove();
      button.focus();
    }
    const original = button.innerHTML;
    button.textContent = success ? 'Copied' : 'Select text to copy';
    setTimeout(() => {
      button.innerHTML = original;
      delete button.dataset.busy;
    }, 2200);
  }
  for (const b of all('[data-copy],[data-code]'))
    b.addEventListener('click', () => copy(b, b.dataset.copy || document.getElementById(b.dataset.code).textContent));
  click('[data-print]', () => window.print());
  click('#contact', () => {
    const clean = (s) => s.replace(/([,;\\])/g, '\\$1').replace(/\r?\n/g, '\\n');
    const email = one('.coordinates a').textContent;
    const name = one('.resume h1').textContent;
    save(
      'contact.vcf',
      [
        'BEGIN:VCARD',
        'VERSION:4.0',
        'FN:' + clean(name),
        'TITLE:' + clean(one('.resume header p').textContent),
        'EMAIL:' + email,
        'END:VCARD',
        ''
      ].join('\r\n'),
      'text/vcard'
    );
  });
  // The shared filters handle the active button. Narrow that selection with the query.
  if (one('#projects')) {
    for (const b of all('[data-filter]'))
      b.addEventListener('click', () => {
        const count = all('.piece:not([hidden])').length;
        update('[data-count=projects]', count + (count === 1 ? ' project' : ' projects'));
      });
  }
  const find = one('#find');
  if (find) {
    function search() {
      const tag = one('[data-filter][aria-pressed=true]').dataset.filter;
      const query = find.value.trim().toLowerCase();
      let count = 0;
      for (const row of all('#entries .entry')) {
        row.hidden = (!!tag && tag !== row.dataset.tags) || !row.textContent.toLowerCase().includes(query);
        if (!row.hidden) count++;
      }
      one('#clear').hidden = !tag && !query;
      update(
        '#matches',
        count === 0 ? 'No matching notes. Try another title or topic.' : count + (count === 1 ? ' note' : ' notes')
      );
    }
    find.addEventListener('input', search);
    for (const b of all('[data-filter]')) b.addEventListener('click', search);
    click('#clear', () => {
      find.value = '';
      one('[data-filter=""]').click();
      find.focus();
    });
    search();
  }

  for (const option of all('[name=shipping]'))
    option.addEventListener('change', () => {
      update('#total', '£' + (12 + Number(option.value)));
      update('#arrival', option.dataset.time);
    });
  click('#rest', () => {
    const rest = one('#midweek').classList.toggle('recovery');
    update('#distance', rest ? '18.8 km' : '24.8 km');
    update('#training', rest ? '3 runs · 2 walks · 2 rest days' : '4 runs · 2 walks · 1 rest day');
    update('#run', rest ? 'Rest day' : '6 km run');
    update('#midweek .sr-only', rest ? 'Rest' : '6 km');
    update('#rest', rest ? 'Restore 6 km run' : 'Make it a rest day');
  });
  click('#save', () => {
    const button = one('#save');
    if (button.getAttribute('aria-disabled') === 'true') return;
    const success = one('#response').value === 'Success';
    button.setAttribute('aria-disabled', 'true');
    one('#notify').disabled = true;
    one('#response').disabled = true;
    update('#outcome', 'Saving…');
    setTimeout(() => {
      button.removeAttribute('aria-disabled');
      one('#notify').disabled = false;
      one('#response').disabled = false;
      update(
        '#outcome',
        success
          ? 'Saved. Delivery updates are ' + (one('#notify').checked ? 'on.' : 'off.')
          : 'Unable to save. Your choice is still here.'
      );
      update('#save', success ? 'Save preference' : 'Try again');
    }, 700);
  });
  // Two short, locally synthesised idents. Browsing the guide never replaces the sound.
  if (one('#play')) {
    const shows = [
      {
        name: 'Night Shift',
        text: 'A late set of low synths with Nia. Fridays at 10 pm.',
        notes: [146.83, 220, 293.66, 329.63, 220, 196, 174.61, 220]
      },
      {
        name: 'Soft Focus',
        text: 'Bright keys and quiet loops with Theo. Sundays at 9 am.',
        notes: [329.63, 392, 493.88, 587.33, 493.88, 392, 293.66, 246.94]
      }
    ];
    let audio,
      selected = 0,
      playing,
      timer;
    function stop() {
      clearTimeout(timer);
      if (audio) audio.close();
      audio = null;
      playing = undefined;
      update('#playing', 'Player stopped');
      one('#stop').hidden = true;
      update('#play', 'Play ' + shows[selected].name);
    }
    for (const button of all('[data-show]'))
      button.addEventListener('click', () => {
        for (const b of all('[data-show]')) b.setAttribute('aria-pressed', String(b === button));
        selected = Number(button.dataset.show);
        update('#show', shows[selected].text);
        update('#play', (playing === selected ? 'Restart ' : 'Play ') + shows[selected].name);
      });
    click('#play', async () => {
      stop();
      if (!window.AudioContext) {
        update('#playing', 'Audio is unavailable in this browser.');
        return;
      }
      const track = shows[selected];
      const context = new AudioContext();
      audio = context;
      try {
        await context.resume();
        if (context !== audio) return;
        playing = selected;
        for (let i = 0; i < 40; i++) {
          const tone = context.createOscillator(),
            envelope = context.createGain();
          tone.type = selected ? 'sine' : 'triangle';
          tone.frequency.value = track.notes[i % 8] * (Math.floor(i / 8) % 2 ? 0.75 : 1);
          const at = context.currentTime + i * 0.5;
          envelope.gain.setValueAtTime(0, at);
          envelope.gain.linearRampToValueAtTime(0.08, at + 0.035);
          envelope.gain.exponentialRampToValueAtTime(0.0001, at + 0.49);
          tone.connect(envelope).connect(context.destination);
          tone.start(at);
          tone.stop(at + 0.5);
        }
        update('#playing', 'Playing · ' + track.name);
        update('#play', 'Restart ' + track.name);
        one('#stop').hidden = false;
        timer = setTimeout(stop, 20050);
      } catch {
        if (context === audio) {
          stop();
          update('#playing', 'Could not start audio. Check your browser settings.');
        }
      }
    });
    click('#stop', stop);
    window.addEventListener('pagehide', stop);
  }

  if (one('#sample')) {
    const sample = one('#sample'),
      word = one('#word'),
      weight = one('#weight'),
      tracking = one('#tracking');
    const papers = ['#ff7955', '#c2baff', '#bde8c6', '#fddd72'];
    let paper = 0;
    function fit() {
      const width = sample.parentElement.clientWidth;
      sample.style.fontSize = Math.min(width * 0.15, 175) + 'px';
      if (sample.scrollWidth > width * 0.91)
        sample.style.fontSize = (parseFloat(sample.style.fontSize) * width * 0.91) / sample.scrollWidth + 'px';
    }
    function render() {
      sample.textContent = word.value || 'Studio';
      sample.style.fontWeight = weight.value;
      sample.style.letterSpacing = Number(tracking.value) / 1000 + 'em';
      sample.parentElement.style.background = papers[paper];
      one('#weight-value').value = weight.value;
      one('#tracking-value').value = tracking.value;
      update(
        '#font-code',
        `font-family: Inter, sans-serif;\nfont-weight: ${weight.value};\nletter-spacing: ${sample.style.letterSpacing};\ncolor: #241d18;\nbackground-color: ${papers[paper]};`
      );
      fit();
    }
    for (const input of [word, weight, tracking]) input.addEventListener('input', render);
    click('#paper', () => {
      paper = (paper + 1) % papers.length;
      render();
    });
    click('#reset', () => {
      paper = 0;
      for (const input of [word, weight, tracking]) input.value = input.defaultValue;
      render();
    });
    render();
    document.fonts.ready.then(fit);
    new ResizeObserver(fit).observe(sample.parentElement);
    const ink = one('#ink'),
      sheet = one('#sheet');
    function luminance(hex) {
      const [r, g, b] = hex
        .slice(1)
        .match(/../g)
        .map((part) => parseInt(part, 16) / 255)
        .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    function paint() {
      const fg = luminance(ink.value),
        bg = luminance(sheet.value);
      const ratio = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
      one('#palette').style.color = ink.value;
      one('#palette').style.backgroundColor = sheet.value;
      one('#ink-value').value = ink.value;
      one('#sheet-value').value = sheet.value;
      update('#ratio', ratio.toFixed(2) + ' : 1');
      update(
        '#contrast-note',
        ratio >= 4.5
          ? 'Meets the 4.5 to 1 target for body text.'
          : 'Try a darker and a lighter shade to reach 4.5 to 1.'
      );
      update('#colour-code', 'color: ' + ink.value + ';\nbackground-color: ' + sheet.value + ';');
    }
    click('#swap', () => {
      [ink.value, sheet.value] = [sheet.value, ink.value];
      paint();
    });
    click('#original', () => {
      ink.value = ink.defaultValue;
      sheet.value = sheet.defaultValue;
      paint();
    });
    for (const control of [ink, sheet]) control.addEventListener('input', paint);
    paint();
  }

  const form = one('.request');
  if (form) {
    const zone = one('[data-zone]');
    const time = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone.dataset.zone,
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short'
    });
    const clock = () => {
      zone.textContent = ' · ' + time.format(new Date());
    };
    clock();
    setInterval(clock, 60000);
    const role = form.elements.role;
    const prompts = [
      [
        'Ideal start',
        'Budget range',
        'What would you like to make?',
        'What should change, who is it for and what work is already underway?'
      ],
      [
        'Launch date',
        'Budget range',
        'What does the website need to do?',
        'Tell me about your audience, content and current publishing tools.'
      ],
      [
        'Preferred date',
        'Workshop budget',
        'What should the workshop resolve?',
        'Who will attend, how many people are joining and where will we meet?'
      ],
      [
        'Start date',
        'Salary range',
        'Tell me about the role',
        'What would I own, who would I work with and where is the team based?'
      ]
    ];
    function describe() {
      const [when, range, prompt, hint] = prompts[role.selectedIndex];
      update('#when', when);
      update('#range', range);
      update('#prompt', prompt);
      form.elements.details.placeholder = hint;
      form.dataset.subject = 'Work enquiry · ' + role.value;
    }
    describe();
    role.addEventListener('change', describe);
    const dialog = one('.draft'),
      message = one('.draft textarea'),
      details = form.elements.details;
    details.addEventListener('input', () =>
      details.setCustomValidity(details.value.trim() ? '' : 'Please add a few details.')
    );
    click('#edit', () => {
      dialog.close();
      details.focus();
    });
    click('#copy-brief', () => copy(one('#copy-brief'), message.value));
    click('#download-brief', () => save('work-enquiry.txt', message.value, 'text/plain'));
    const submit = one('#submit-enquiry');
    if (form.dataset.online === 'true' && location.protocol !== 'file:') {
      submit.hidden = false;
      one('[data-mail]').className = 'textlink';
      update(
        '#privacy',
        'Sending the enquiry shares these details with the portfolio owner so they can reply. You can review everything first.'
      );
      let key, previous;
      click('#submit-enquiry', async () => {
        submit.disabled = true;
        update('#response-status', 'Sending…');
        try {
          const brief = Object.fromEntries(new FormData(form));
          const body = JSON.stringify(brief);
          if (previous !== body) {
            key = crypto.randomUUID();
            previous = body;
          }
          const response = await fetch('/enquiries', {
            method: 'POST',
            redirect: 'error',
            signal: AbortSignal.timeout(15000),
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...brief, key })
          });
          if (response.status === 422) {
            update('#response-status', 'Please check your name, email address and project details.');
            return;
          }
          if (response.status === 429) {
            update('#response-status', 'Please wait a minute before trying again.');
            return;
          }
          if (!response.ok || !(await response.json()).received) throw new Error();
          one('#delivery').hidden = true;
          update('#review-title', 'Enquiry received');
          update('#response-status', 'Thanks for sharing your brief. I’ll reply to ' + form.elements.email.value + '.');
          form.reset();
          describe();
          form.querySelector('[type=submit]').disabled = true;
          dialog.querySelector('[data-close]').focus();
        } catch {
          update('#response-status', 'I couldn’t confirm delivery. Retry or save a copy and use email.');
        } finally {
          submit.disabled = false;
        }
      });
      dialog.addEventListener('close', () => {
        if (one('#delivery').hidden) {
          const thanks = document.createElement('p');
          thanks.className = 'confirmation';
          thanks.textContent = one('#response-status').textContent;
          form.replaceChildren(thanks);
        } else update('#response-status', '');
      });
    }
  }
})();
