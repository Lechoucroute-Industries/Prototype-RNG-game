const RARITIES = [
  { id:'common',    label:'Common',    icon:'◆', color:'#b0b8c1', weight:50 },
  { id:'uncommon',  label:'Uncommon',  icon:'◈', color:'#1b5e20', weight:25 },
  { id:'rare',      label:'Rare',      icon:'✦', color:'#0d2b6e', weight:12 },
  { id:'epic',      label:'Epic',      icon:'❖', color:'#6a0dad', weight:8 },
  { id:'legendary', label:'Legendary', icon:'★', color:'#f5c518', weight:4 },
  { id:'mythic',    label:'Mythic',    icon:'֍', color:'#c0392b', weight:101 },
  { id:'ancient',       label:'Ancient',        icon:'✶', color:'#8e44ad', weight:100 },
  { id:'divine',        label:'Divine',         icon:'✹', color:'#ffd700', weight:0.25 },
  { id:'celestial',     label:'Celestial',      icon:'✺', color:'#00d4ff', weight:0.12 },
  { id:'arcane',        label:'Arcane',         icon:'✷', color:'#7f00ff', weight:0.06 },
  { id:'transcendent',  label:'Transcendent',   icon:'✵', color:'#ffffff', weight:0.03 },
  { id:'cosmic',        label:'Cosmic',         icon:'✸', color:'#1e3a8a', weight:0.015 },
  { id:'astral',        label:'Astral',         icon:'✴', color:'#38bdf8', weight:0.008 },
  { id:'voidborn',      label:'Voidborn',       icon:'✧', color:'#111827', weight:0.004 },
  { id:'eternal',       label:'Eternal',        icon:'❂', color:'#00ffaa', weight:0.002 },
  { id:'infinite',      label:'Infinite',       icon:'∞', color:'#ff00ff', weight:0.001 },
  { id:'paradox',       label:'Paradox',        icon:'⌘', color:'#ff4d6d', weight:0.0005 },
  { id:'omega',         label:'Omega',          icon:'☬', color:'#ff0000', weight:0.00025 },
  { id:'singularity',   label:'Singularity',    icon:'◉', color:'#000000', weight:0.00012 },
  { id:'omniversal',    label:'Omniversal',     icon:'⟡', color:'#7df9ff', weight:0.00006 },
  { id:'fatebound',     label:'Fatebound',      icon:'☯', color:'#a78bfa', weight:0.00003 },
  { id:'godlike',       label:'Godlike',        icon:'✪', color:'#fff4b0', weight:0.000015 },
  { id:'timeless',      label:'Timeless',       icon:'◌', color:'#94a3b8', weight:0.000008 },
  { id:'realityforged', label:'Reality Forged', icon:'⬡', color:'#22d3ee', weight:0.000004 },
  { id:'impossible',    label:'Impossible',     icon:'※', color:'#ff66ff', weight:0.000002 },
  { id:'absolute',      label:'Absolute',       icon:'⬢', color:'#ffffff', weight:0.000001 },
];

const TOTAL = RARITIES.reduce((s, r) => s + r.weight, 0);
let rollCount = 0;
let inventory = [];
const MAX_INV = 50;
let busy = false;

function formatPercent(value) {
  const percent = value / TOTAL * 100;
  if (percent >= 1) return percent.toFixed(1);
  if (percent >= 0.01) return percent.toFixed(3);
  return percent.toFixed(6);
}

// Odds Grid Initialization
const grid = document.getElementById('oddsGrid');
RARITIES.forEach(r => {
  const pct = formatPercent(r.weight);
  const bar = Math.max(4, r.weight / TOTAL * 100);
  const el = document.createElement('div');
  el.className = 'odds-item';
  el.style.setProperty('--oc', r.color);
  el.innerHTML = `<div class="o-name">${r.label}</div><div class="o-pct">${pct}%</div><div class="o-bar"><div class="o-fill" style="width:${bar}%"></div></div>`;
  grid.appendChild(el);
});

function weightedRoll() {
  let val = Math.random() * TOTAL;
  for (const r of RARITIES) {
    val -= r.weight;
    if (val <= 0) return r;
  }
  return RARITIES[0];
}

function roll() {
  if (busy) return;
  if (inventory.length >= MAX_INV) {
    alert("Inventory full! Delete items to roll again.");
    return;
  }
  
  busy = true;
  const btn = document.getElementById('rollBtn');
  const card = document.getElementById('card');
  const icon = document.getElementById('cardIcon');
  const lbl = document.getElementById('cardLabel');
  const chc = document.getElementById('cardChance');

  btn.disabled = true;
  card.removeAttribute('data-rarity');
  card.classList.remove('revealed');
  card.classList.add('rolling');
  lbl.textContent = '—';
  chc.textContent = '';

  const spinIcons = RARITIES.map(r => r.icon);
  let t = 0;
  const ticker = setInterval(() => { icon.textContent = spinIcons[t++ % spinIcons.length]; }, 80);

  setTimeout(() => {
    clearInterval(ticker);
    card.classList.remove('rolling');
    const result = weightedRoll();
    rollCount++;

    // Anything better than Mythic (Weight < 1) triggers the special reveal
    if (result.weight < 1) {
      triggerRareReveal(result, card, icon, lbl, chc, btn);
    } else {
      finalizeRoll(result, card, icon, lbl, chc, btn);
    }
  }, 900);
}

function triggerRareReveal(result, card, icon, lbl, chc, btn) {
  const overlay = document.getElementById('rareOverlay');
  const overIcon = document.getElementById('overlayIcon');
  
  overIcon.textContent = result.icon;
  overIcon.style.color = result.color;
  overlay.classList.add('active');

  setTimeout(() => {
    overlay.style.background = "white";
    setTimeout(() => {
      overlay.classList.remove('active');
      overlay.style.background = "#000";
      document.body.classList.add('shake');
      setTimeout(() => document.body.classList.remove('shake'), 500);
      finalizeRoll(result, card, icon, lbl, chc, btn);
    }, 200);
  }, 3000);
}

function finalizeRoll(result, card, icon, lbl, chc, btn) {
  card.setAttribute('data-rarity', result.id);
  card.style.setProperty('--rc', result.color);
  icon.textContent = result.icon;
  icon.style.color = result.color;
  lbl.textContent = result.label;
  chc.textContent = formatPercent(result.weight) + '%';
  card.classList.add('revealed');
  
  addToInventory(result);
  pushHistory(result);
  btn.disabled = false;
  busy = false;
}

function addToInventory(item) {
  inventory.push({ ...item, instanceId: Date.now() + Math.random() });
  updateInventoryUI();
}

function updateInventoryUI() {
  const grid = document.getElementById('inventoryGrid');
  document.getElementById('invCount').textContent = inventory.length;
  grid.innerHTML = '';

  // Sorted: Rarest (Absolute) at the top
  const sortedInv = [...inventory].sort((a, b) => {
    return RARITIES.findIndex(r => r.id === b.id) - RARITIES.findIndex(r => r.id === a.id);
  });

  sortedInv.forEach(item => {
    const el = document.createElement('div');
    el.className = 'inv-card';
    el.style.setProperty('--ic', item.color);
    el.innerHTML = `
      <button class="delete-inv-btn" onclick="removeItem(${item.instanceId})">×</button>
      <div class="inv-icon">${item.icon}</div>
      <div class="inv-label">${item.label}</div>`;
    grid.appendChild(el);
  });
}

function removeItem(id) {
  inventory = inventory.filter(i => i.instanceId !== id);
  updateInventoryUI();
}

function pushHistory(result) {
  const list = document.getElementById('historyList');
  const empty = document.getElementById('emptyMsg');
  if (empty) empty.remove();
  const el = document.createElement('div');
  el.className = 'history-entry';
  el.style.setProperty('--hc', result.color);
  el.innerHTML = `<div class="h-left"><span class="h-icon">${result.icon}</span> <span class="h-name">${result.label}</span></div><span class="h-num">#${rollCount}</span>`;
  list.prepend(el);
}

function clearHistory() {
  rollCount = 0; inventory = []; updateInventoryUI();
  document.getElementById('historyList').innerHTML = '<div class="empty-msg" id="emptyMsg">No rolls yet — press Roll to begin</div>';
}
