  const RARITIES = [
    { id:'common',    label:'Common',    icon:'◆', color:'#b0b8c1', weight:50 },
    { id:'uncommon',  label:'Uncommon',  icon:'◈', color:'#1b5e20', weight:25 },
    { id:'rare',      label:'Rare',      icon:'✦', color:'#0d2b6e', weight:12 },
    { id:'epic',      label:'Epic',      icon:'❖', color:'#6a0dad', weight:8  },
    { id:'legendary', label:'Legendary', icon:'★', color:'#f5c518', weight:4  },
    { id:'mythic',    label:'Mythic',    icon:'֍', color:'#c0392b', weight:1  },
  ];

  const TOTAL = RARITIES.reduce((s,r) => s + r.weight, 0);
  let rollCount = 0;

  /* build odds grid */
  const grid = document.getElementById('oddsGrid');
  RARITIES.forEach(r => {
    const pct = (r.weight / TOTAL * 100).toFixed(0);
    const bar = Math.max(4, r.weight / TOTAL * 100);
    const el = document.createElement('div');
    el.className = 'odds-item';
    el.style.setProperty('--oc', r.color);
    el.innerHTML = `<div class="o-name">${r.label}</div><div class="o-pct">${pct}%</div><div class="o-bar"><div class="o-fill" style="width:${bar}%"></div></div>`;
    grid.appendChild(el);
  });

  function weightedRoll() {
    let val = Math.random() * TOTAL;
    for (const r of RARITIES) { val -= r.weight; if (val <= 0) return r; }
    return RARITIES[0];
  }

  let busy = false;

  function roll() {
    if (busy) return;
    busy = true;

    const btn   = document.getElementById('rollBtn');
    const card  = document.getElementById('card');
    const icon  = document.getElementById('cardIcon');
    const lbl   = document.getElementById('cardLabel');
    const chc   = document.getElementById('cardChance');

    btn.disabled = true;

    /* reset card */
    card.removeAttribute('data-rarity');
    card.classList.remove('revealed');
    card.classList.add('rolling');
    icon.style.color = '';
    icon.textContent = '✦';
    lbl.textContent  = '—';
    chc.textContent  = '';

    const spinIcons = ['◆','◈','✦','❖','★','֍'];
    let t = 0;
    const ticker = setInterval(() => { icon.textContent = spinIcons[t++ % spinIcons.length]; }, 80);

    setTimeout(() => {
      clearInterval(ticker);
      card.classList.remove('rolling');

      const result = weightedRoll();
      rollCount++;

      card.setAttribute('data-rarity', result.id);
      icon.textContent = result.icon;
      icon.style.color = result.color;
      lbl.textContent  = result.label;
      chc.textContent  = (result.weight / TOTAL * 100).toFixed(0) + '% chance';

      requestAnimationFrame(() => card.classList.add('revealed'));

      pushHistory(result);
      btn.disabled = false;
      busy = false;
    }, 900);
  }

  function pushHistory(result) {
    const list  = document.getElementById('historyList');
    const empty = document.getElementById('emptyMsg');
    if (empty) empty.remove();

    const el = document.createElement('div');
    el.className = 'history-entry';
    el.style.setProperty('--hc', result.color);
    el.innerHTML = `
      <div class="h-left">
        <span class="h-icon">${result.icon}</span>
        <span class="h-name">${result.label}</span>
      </div>
      <span class="h-num">#${rollCount}</span>`;
    list.prepend(el);

    const all = list.querySelectorAll('.history-entry');
    if (all.length > 30) all[all.length - 1].remove();
  }

  function clearHistory() {
    rollCount = 0;
    const list = document.getElementById('historyList');
    list.innerHTML = '<div class="empty-msg" id="emptyMsg">No rolls yet — press Roll to begin</div>';
  }