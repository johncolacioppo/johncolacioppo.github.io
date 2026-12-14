// Homepage interactions: project filters, skill → project highlighting, copy email.
// Plain JS, no dependencies. Everything still reads fine with JavaScript off.
(function () {
  const cardWrap = document.getElementById('cards');
  const cards = cardWrap ? Array.from(cardWrap.querySelectorAll('.card')) : [];
  const filters = Array.from(document.querySelectorAll('.filter'));
  const chips = Array.from(document.querySelectorAll('.chip[data-projects]'));
  const applied = document.getElementById('applied');

  // ---- Category filters ----
  function setFilter(cat) {
    filters.forEach(f => f.setAttribute('aria-pressed', String(f.dataset.filter === cat)));
    cards.forEach(c => {
      const cats = (c.dataset.cat || '').split(/\s+/);
      c.hidden = !(cat === 'all' || cats.includes(cat));
    });
  }
  filters.forEach(f => f.addEventListener('click', () => {
    clearSkill();
    setFilter(f.dataset.filter);
  }));

  // ---- Skill chips ----
  function clearSkill() {
    chips.forEach(c => c.setAttribute('aria-pressed', 'false'));
    cards.forEach(c => c.classList.remove('is-match'));
    if (cardWrap) cardWrap.classList.remove('has-match');
    if (applied) applied.textContent = 'Applied in: select a skill above';
  }

  chips.forEach(chip => chip.addEventListener('click', () => {
    const wasOn = chip.getAttribute('aria-pressed') === 'true';
    clearSkill();
    if (wasOn) return;

    chip.setAttribute('aria-pressed', 'true');
    setFilter('all');
    const ids = chip.dataset.projects.split(/\s+/);
    const matched = cards.filter(c => ids.includes(c.id));
    matched.forEach(c => c.classList.add('is-match'));
    cardWrap.classList.add('has-match');

    // "Applied in:" list with links to the project pages
    applied.textContent = '';
    applied.append(document.createTextNode(chip.textContent + ' → applied in:'));
    matched.forEach(c => {
      const a = c.querySelector('h3 a');
      const link = document.createElement('a');
      link.href = a.getAttribute('href');
      link.textContent = c.id.toUpperCase() + ' ' + c.dataset.title;
      applied.append(link);
    });
    const show = document.createElement('a');
    show.href = '#projects';
    show.textContent = 'Show on grid ↑';
    applied.append(show);
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'clear';
    clear.textContent = 'Clear';
    clear.addEventListener('click', clearSkill);
    applied.append(clear);
  }));

  // ---- Copy email ----
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch (e) {
        // Fallback for browsers without the async clipboard API
        const ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'absolute'; ta.style.left = '-9999px';
        document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
        ta.remove();
      }
      btn.textContent = ok ? 'Copied' : 'Copy failed';
      btn.classList.toggle('done', ok);
      setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('done'); }, 1800);
    });
  });
})();
