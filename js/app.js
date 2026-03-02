const EXT = ".png.png";

const IMG = {
  bgDark:  `assets/img/bg-D-main${EXT}`,
  bgLight: `assets/img/bg-L-main${EXT}`,
  mineDark: (lv) => `assets/img/mine-D-lv${lv}${EXT}`,
  mineLight:(lv) => `assets/img/mine-L-lv${lv}${EXT}`,
  prize6: (baseNameNoExt) => `assets/img/${baseNameNoExt}${EXT}`
};

const LS_KEY = "sua_gacha_save_v7";

function loadSave() {
  try { const raw = localStorage.getItem(LS_KEY); return raw ? JSON.parse(raw) : null; }
  catch { return null; }
}
function saveNow() { localStorage.setItem(LS_KEY, JSON.stringify(state)); }

const PHRASES = {
  male: {
    1: ["{{name}}, ты сегодня выглядишь классно.","Мне нравится твой стиль, {{name}}.","Ты держишься уверенно — это цепляет, {{name}}."],
    2: ["{{name}}, рядом с тобой спокойно. И тепло.","Ты умеешь поддержать так, как мало кто умеет, {{name}}.","С тобой хочется смеяться чаще."],
    3: ["{{name}}, я ловлю себя на мысли, что ищу тебя взглядом.","Ты мне нравишься сильнее, чем я ожидала, {{name}}.","Если бы ты знал, как часто я думаю о тебе…"],
    4: ["{{name}}, у меня от тебя мурашки. Реально.","Я хочу быть ближе к тебе, {{name}}. Не на словах.","Ты сводишь меня с ума, {{name}}… и мне это нравится."],
    5: ["{{name}}, я хочу, чтобы ты прижал меня к себе. Сильно.","Я хочу твоего внимания полностью. Сегодня. Сейчас.","Скажи, {{name}}… ты выдержишь, если я стану смелее?"]
  },
  female: {
    1: ["{{name}}, ты очень милая сегодня.","Тебе идёт твой образ, {{name}}.","У тебя такой красивый взгляд…"],
    2: ["{{name}}, рядом с тобой хочется быть нежнее.","Ты умеешь делать мир приятнее, {{name}}.","Я улыбаюсь, когда думаю о тебе."],
    3: ["{{name}}, ты мне правда нравишься… всё сильнее.","Я хочу чаще быть рядом с тобой, {{name}}.","Ты такая притягательная… это нечестно."],
    4: ["{{name}}, мне хочется целовать тебя дольше, чем “можно”.","Я хочу быть ближе к тебе. Очень близко.","Ты заставляешь меня краснеть, {{name}}… и не останавливаться."],
    5: ["{{name}}, я хочу, чтобы ты взяла меня за руку и не отпускала.","Сегодня я хочу быть твоей. Без лишних слов.","Ты такая… что я забываю, как дышать. Сделай со мной что-нибудь."]
  }
};

const ORES = [
  { id: "stone",   name: "Камень",   value: 1,  weight: 40, qtyMin: 1, qtyMax: 5 },
  { id: "coal",    name: "Уголь",    value: 3,  weight: 25, qtyMin: 1, qtyMax: 4 },
  { id: "iron",    name: "Железо",   value: 5,  weight: 18, qtyMin: 1, qtyMax: 3 },
  { id: "silver",  name: "Серебро",  value: 12, weight: 10, qtyMin: 1, qtyMax: 2 },
  { id: "gold",    name: "Золото",   value: 25, weight: 6,  qtyMin: 1, qtyMax: 2 },
  { id: "crystal", name: "Кристалл", value: 60, weight: 1,  qtyMin: 1, qtyMax: 1 }
];

const GACHA = { rollCost: 25, pity5Max: 20, pity6Max: 70, softPityStart: 50 };

/**
 * IMPORTANT:
 * prize names WITHOUT .png and WITHOUT .png.png
 * examples: "prize-6-1", "prize-6-2"
 */
const SIX_IMAGES = ["prize-6-1", "prize-6-2", "prize-6-3", "prize-6-4"];
const SIX_COUNT = SIX_IMAGES.length;

// map: baseName -> 1..N
const SIX_INDEX = Object.fromEntries(SIX_IMAGES.map((name, i) => [name, i + 1]));

const MINE_BALANCE = {
  basePassivePerSec: 0.8,
  passivePerLevel: 0.55,
  baseCapPerHour: 120,
  capPerToolLevel: 60,
  baseWarehouseRatePer10s: 0.01,
  warehouseRateBonusPerTool: 0.003
};

const defaultState = {
  user: { name: "", gender: "male" },
  theme: "dark",
  currency: 0,

  rolls: 0,
  pity5: 0,
  pity6: 0,
  history: [],
  sixFound: {},

  mineLevel: 1,
  toolsLevel: 1,
  oreInventory: {},

  hourWindowStart: Date.now(),
  minedThisHour: 0,

  lastTick: Date.now(),
  lastWarehouseTick: Date.now()
};

let state = loadSave() ?? structuredClone(defaultState);

/* DOM */
const el = (id) => document.getElementById(id);

const registration = el("registration");
const app = el("app");

const startBtn = el("startBtn");
const resetAllBtn = el("resetAllBtn");
const usernameInput = el("username");
const genderSelect = el("gender");

const helloLine = el("helloLine");
const currencyEl = el("currency");

const themeToggle = el("themeToggle");
const themeIcon = el("themeIcon");

const tabs = Array.from(document.querySelectorAll(".tab"));
const tabPages = { gacha: el("tab-gacha"), mine: el("tab-mine"), collection: el("tab-collection") };

const rollCostEl = el("rollCost");
const rollBtn = el("rollBtn");
const roll10Btn = el("roll10Btn");

const rollsEl = el("rolls");
const pity5El = el("pity5");
const pity6El = el("pity6");

const fxOverlay = el("fxOverlay");
const dropCard = el("dropCard");
const dropRarity = el("dropRarity");
const dropContent = el("dropContent");
const multiResults = el("multiResults");
const backTo10Btn = el("backTo10Btn");

const mineBg = el("mineBg");
const mineClick = el("mineClick");
const mineFloat = el("mineFloat");

const mineLevelEl = el("mineLevel");
const minePerSecEl = el("minePerSec");
const mineCapEl = el("mineCap");
const toolsLevelEl = el("toolsLevel");
const warehouseRateEl = el("warehouseRate");
const warehouseValueEl = el("warehouseValue");

const upgradeMineBtn = el("upgradeMineBtn");
const upgradeToolsBtn = el("upgradeToolsBtn");
const sellAllBtn = el("sellAllBtn");
const upgradeInfo = el("upgradeInfo");

const oreList = el("oreList");
const historyEl = el("history");
const sixGallery = el("sixGallery");

/* ===== Theme ===== */
function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  themeIcon.textContent = state.theme === "dark" ? "🌙" : "☀️";
  document.body.style.backgroundImage = `url(${state.theme === "dark" ? IMG.bgDark : IMG.bgLight})`;
  applyMineBackground();
}
function applyMineBackground() {
  const lv = clampMineVisualLevel(state.mineLevel);
  const path = state.theme === "dark" ? IMG.mineDark(lv) : IMG.mineLight(lv);
  mineBg.style.backgroundImage = `url(${path})`;
  mineBg.style.backgroundPosition = "center";
  mineBg.style.backgroundSize = "cover";
  mineBg.style.backgroundRepeat = "no-repeat";
}

/* ===== Economy ===== */
function passivePerSecond() {
  return MINE_BALANCE.basePassivePerSec + (state.mineLevel - 1) * MINE_BALANCE.passivePerLevel;
}
function capPerHour() {
  return MINE_BALANCE.baseCapPerHour + (state.toolsLevel - 1) * MINE_BALANCE.capPerToolLevel;
}
function warehouseRatePer10s() {
  return MINE_BALANCE.baseWarehouseRatePer10s + (state.toolsLevel - 1) * MINE_BALANCE.warehouseRateBonusPerTool;
}
function currentWarehouseValue() {
  let total = 0;
  for (const ore of ORES) total += (state.oreInventory[ore.id] || 0) * ore.value;
  return total;
}

/* ===== Hour cap ===== */
function refreshHourWindowIfNeeded() {
  const now = Date.now();
  const hourMs = 3600000;
  if (!state.hourWindowStart) state.hourWindowStart = now;
  if (typeof state.minedThisHour !== "number") state.minedThisHour = 0;
  if (now - state.hourWindowStart >= hourMs) {
    state.hourWindowStart = now;
    state.minedThisHour = 0;
  }
}
function canMineClick() { refreshHourWindowIfNeeded(); return state.minedThisHour < capPerHour(); }
function consumeMineClick() { refreshHourWindowIfNeeded(); state.minedThisHour += 1; }

/* ===== Upgrade costs ===== */
function mineUpgradeCost() { return Math.floor(120 * Math.pow(1.42, state.mineLevel - 1)); }
function toolsUpgradeCost() { return Math.floor(160 * Math.pow(1.38, state.toolsLevel - 1)); }

/* ===== Render ===== */
function renderAll() {
  rollCostEl.textContent = String(GACHA.rollCost);

  currencyEl.textContent = String(Math.floor(state.currency));
  helloLine.textContent = `Привет, ${state.user.name} — Суа уже рядом.`;

  rollsEl.textContent = String(state.rolls);
  pity5El.textContent = `${state.pity5}/${GACHA.pity5Max}`;
  pity6El.textContent = `${state.pity6}/${GACHA.pity6Max}`;

  mineLevelEl.textContent = String(state.mineLevel);
  minePerSecEl.textContent = `+${passivePerSecond().toFixed(1)} ✦`;

  refreshHourWindowIfNeeded();
  mineCapEl.textContent = `${state.minedThisHour}/${capPerHour()}`;

  toolsLevelEl.textContent = String(state.toolsLevel);
  warehouseRateEl.textContent = `${(warehouseRatePer10s() * 100).toFixed(1)}% / 10с`;
  warehouseValueEl.textContent = `${currentWarehouseValue()} ✦`;

  upgradeInfo.textContent =
    `Улучшить шахту: ${mineUpgradeCost()} ✦ (пассив ↑)\n` +
    `Улучшить инструменты: ${toolsUpgradeCost()} ✦ (лимит/час ↑ + % склада ↑)`;

  renderOreInventory();
  renderHistory();
  renderSixGallery();
}

function renderOreInventory() {
  oreList.innerHTML = "";
  const entries = ORES.map(o => ({ ...o, count: state.oreInventory[o.id] || 0 })).filter(x => x.count > 0);

  if (entries.length === 0) {
    oreList.innerHTML = `<div class="muted">Склад пуст. Добывай руду ⛏️</div>`;
    return;
  }

  for (const it of entries) {
    const totalValue = it.count * it.value;
    const row = document.createElement("div");
    row.className = "ore-item";
    row.innerHTML = `
      <div>
        <div class="ore-name">${it.name}</div>
        <div class="muted small">x${it.count} • цена: ${it.value} ✦ • всего: ${totalValue} ✦</div>
      </div>
      <div class="ore-actions">
        <button class="btn ghost" data-sell="${it.id}">Продать</button>
      </div>
    `;
    oreList.appendChild(row);
  }

  oreList.querySelectorAll("[data-sell]").forEach(btn => {
    btn.addEventListener("click", () => sellOre(btn.getAttribute("data-sell")));
  });
}

function renderHistory() {
  historyEl.innerHTML = "";
  if (!state.history?.length) {
    historyEl.innerHTML = `<div class="muted">Пока нет выпадений.</div>`;
    return;
  }

  for (const h of state.history) {
    const item = document.createElement("div");
    item.className = "hist-item";
    const when = new Date(h.ts).toLocaleString();

    let bodyHtml = "";
    if (h.type === "text") {
      bodyHtml = escapeHtml(h.text);
    } else {
      const idx = SIX_INDEX[h.image] ?? 1;
      bodyHtml = `<span class="muted">Фоточки для моей умнички —</span> <b>Приз ${idx}/${SIX_COUNT}</b>`;
    }

    item.innerHTML = `
      <div class="hist-top">
        <span class="badge">★${h.rarity}</span>
        <div class="muted small">${when}</div>
      </div>
      <div style="margin-top:8px;">${bodyHtml}</div>
    `;
    historyEl.appendChild(item);
  }
}

function renderSixGallery() {
  const keys = Object.keys(state.sixFound || {}).filter(k => state.sixFound[k]);
  if (keys.length === 0) { sixGallery.classList.add("muted"); sixGallery.innerHTML = "Пока пусто."; return; }

  sixGallery.classList.remove("muted");
  sixGallery.innerHTML = "";
  for (const base of keys) {
    const img = document.createElement("img");
    const idx = SIX_INDEX[base] ?? 1;
    img.alt = `Приз ${idx}/${SIX_COUNT}`;
    img.title = `Приз ${idx}/${SIX_COUNT}`;
    img.src = IMG.prize6(base);
    sixGallery.appendChild(img);
  }
}

/* ===== Tabs ===== */
tabs.forEach(t => {
  t.addEventListener("click", () => {
    tabs.forEach(x => x.classList.remove("active"));
    t.classList.add("active");
    const name = t.dataset.tab;
    Object.entries(tabPages).forEach(([k, node]) => node.classList.toggle("hidden", k !== name));
  });
});

/* ===== Registration ===== */
function enterApp() {
  registration.classList.add("hidden");
  app.classList.remove("hidden");
  applyTheme();
  renderAll();
}
function enterRegistration() {
  registration.classList.remove("hidden");
  app.classList.add("hidden");
  usernameInput.value = state.user.name || "";
  genderSelect.value = state.user.gender || "male";
}

startBtn.addEventListener("click", () => {
  const name = usernameInput.value.trim();
  if (!name) return alert("Введи имя!");
  state.user.name = name;
  state.user.gender = genderSelect.value;
  saveNow();
  enterApp();
});

resetAllBtn.addEventListener("click", () => {
  if (!confirm("Точно сбросить всё сохранение?")) return;
  localStorage.removeItem(LS_KEY);
  state = structuredClone(defaultState);
  enterRegistration();
});

/* ===== Theme ===== */
themeToggle.addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  saveNow();
  applyTheme();
});

/* ===== Mine events ===== */
upgradeMineBtn.addEventListener("click", () => {
  const cost = mineUpgradeCost();
  if (state.currency < cost) return alert("Не хватает валюты!");
  state.currency -= cost;
  state.mineLevel += 1;
  saveNow();
  applyMineBackground();
  renderAll();
});

upgradeToolsBtn.addEventListener("click", () => {
  const cost = toolsUpgradeCost();
  if (state.currency < cost) return alert("Не хватает валюты!");
  state.currency -= cost;
  state.toolsLevel += 1;
  saveNow();
  renderAll();
});

mineClick.addEventListener("click", () => {
  if (!canMineClick()) { spawnFloatText("Лимит на час достигнут ⏳"); return; }
  consumeMineClick();
  const ore = weightedPick(ORES);
  const qty = randInt(ore.qtyMin, ore.qtyMax);
  state.oreInventory[ore.id] = (state.oreInventory[ore.id] || 0) + qty;
  spawnFloatText(`+${ore.name} x${qty}`);
  saveNow();
  renderAll();
});

sellAllBtn.addEventListener("click", () => sellAll());

function sellOre(oreId) {
  const ore = ORES.find(o => o.id === oreId);
  if (!ore) return;
  const count = state.oreInventory[oreId] || 0;
  if (count <= 0) return;
  const gain = count * ore.value;
  state.currency += gain;
  state.oreInventory[oreId] = 0;
  spawnFloatText(`Продано: +${gain} ✦`);
  saveNow();
  renderAll();
}

function sellAll() {
  let gain = 0;
  for (const ore of ORES) {
    const c = state.oreInventory[ore.id] || 0;
    if (c > 0) { gain += c * ore.value; state.oreInventory[ore.id] = 0; }
  }
  if (gain <= 0) { spawnFloatText("Нечего продавать"); return; }
  state.currency += gain;
  spawnFloatText(`Продано всё: +${gain} ✦`);
  saveNow();
  renderAll();
}

function spawnFloatText(text) {
  const node = document.createElement("div");
  node.className = "float-text";
  node.textContent = text;
  node.style.left = `${18 + Math.random() * 64}%`;
  node.style.top  = `${52 + Math.random() * 16}%`;
  mineFloat.appendChild(node);
  setTimeout(() => node.remove(), 950);
}

function clampMineVisualLevel(level) {
  if (level >= 20) return 4;
  if (level >= 10) return 3;
  if (level >= 5) return 2;
  return 1;
}

/* ===== Offline + tickers ===== */
function applyOfflineProgress() {
  const now = Date.now();

  const last = state.lastTick || now;
  const diffSec = Math.max(0, Math.floor((now - last) / 1000));
  if (diffSec > 0) state.currency += diffSec * passivePerSecond();
  state.lastTick = now;

  const lastW = state.lastWarehouseTick || now;
  const diff10s = Math.max(0, Math.floor((now - lastW) / 10000));
  if (diff10s > 0) {
    const rate = warehouseRatePer10s();
    const baseValue = currentWarehouseValue();
    state.currency += diff10s * (baseValue * rate);
    state.lastWarehouseTick = lastW + diff10s * 10000;
  } else {
    state.lastWarehouseTick = lastW;
  }

  saveNow();
}

function startTicker() {
  setInterval(() => {
    state.currency += passivePerSecond();
    state.lastTick = Date.now();
    saveNow();
    renderAll();
  }, 1000);

  setInterval(() => {
    const value = currentWarehouseValue();
    if (value > 0) state.currency += value * warehouseRatePer10s();
    state.lastWarehouseTick = Date.now();
    saveNow();
    renderAll();
  }, 10000);
}

/* =======================
   GACHA FIXES (IMPORTANT)
   ======================= */
rollBtn.addEventListener("click", () => doRoll(1));
roll10Btn.addEventListener("click", () => doRoll(10));

let rollingLock = false;
let lastTen = null;

function resetGachaStage() {
  // Close overlays and restore normal state
  multiResults.classList.add("hidden");
  multiResults.innerHTML = "";
  backTo10Btn.classList.add("hidden");

  fxOverlay.innerHTML = "";

  dropCard.classList.remove("shake-strong");
  dropCard.classList.remove("glow-1","glow-2","glow-3","glow-4","glow-5","glow-6");

  // reset aspect ratio
  document.documentElement.style.setProperty("--prizeAR", `1/1`);
}

async function doRoll(n) {
  if (rollingLock) return;
  rollingLock = true;

  try {
    const totalCost = GACHA.rollCost * n;
    if (state.currency < totalCost) { alert("Не хватает валюты. Иди в шахту ⛏️"); return; }

    // IMPORTANT: Always reset visual stage BEFORE any roll
    resetGachaStage();

    state.currency -= totalCost;

    if (n === 10) {
      // keep last ten for back button
      const drops = [];
      for (let i = 0; i < 10; i++) drops.push(rollOnce());
      lastTen = drops;

      playTenMixFX();
      await wait(520);

      showMultiResults(drops);

      for (const d of drops) pushHistory(d);
      saveNow();
      renderAll();
      return;
    }

    // single roll must NOT keep lastTen
    lastTen = null;

    const drop = rollOnce();
    await playDropAnimation(drop, false);
    pushHistory(drop);

    saveNow();
    renderAll();
  } finally {
    rollingLock = false;
  }
}

function rollOnce() {
  state.rolls += 1;
  state.pity5 += 1;
  state.pity6 += 1;

  if (state.pity6 >= GACHA.pity6Max) {
    state.pity6 = 0; state.pity5 = 0;
    return makeSixDrop();
  }
  if (state.pity5 >= GACHA.pity5Max) {
    state.pity5 = 0;
    return makeTextDrop(5);
  }

  let chance6 = 1;
  if (state.pity6 > GACHA.softPityStart) chance6 += (state.pity6 - GACHA.softPityStart) * 0.55;

  const r = Math.random() * 100;

  if (r < chance6) {
    state.pity6 = 0; state.pity5 = 0;
    return makeSixDrop();
  }
  if (r < 7)  { state.pity5 = 0; return makeTextDrop(5); }
  if (r < 17) return makeTextDrop(4);
  if (r < 35) return makeTextDrop(3);
  if (r < 60) return makeTextDrop(2);
  return makeTextDrop(1);
}

function makeTextDrop(rarity) {
  const gender = state.user.gender || "male";
  const pool = PHRASES[gender][rarity];
  const text = pool[Math.floor(Math.random() * pool.length)].replaceAll("{{name}}", state.user.name);
  return { type: "text", rarity, text, ts: Date.now() };
}

function makeSixDrop() {
  const img = SIX_IMAGES[Math.floor(Math.random() * SIX_IMAGES.length)];
  state.sixFound[img] = true;
  return { type: "image", rarity: 6, image: img, ts: Date.now() };
}

function pushHistory(drop) {
  state.history.unshift(drop);
  state.history = state.history.slice(0, 120);
}

/* x10 */
function playTenMixFX(){
  const mix = document.createElement("div");
  mix.className = "multi-mix";
  fxOverlay.appendChild(mix);
  setTimeout(() => mix.remove(), 950);
}

function showMultiResults(drops) {
  multiResults.classList.remove("hidden");
  multiResults.innerHTML = "";
  backTo10Btn.classList.add("hidden");

  dropRarity.textContent = "x10";
  dropContent.innerHTML = `<span class="muted">Результаты x10</span>`;

  const topRarity = Math.max(...drops.map(d => d.rarity));
  if (topRarity >= 5) dropCard.classList.add("glow-5");
  if (topRarity >= 6) dropCard.classList.add("glow-6");

  drops.forEach((d) => {
    const card = document.createElement("div");
    card.className = "multi-card";
    card.style.borderColor = rarityColor(d.rarity);

    const badge = document.createElement("div");
    badge.className = "multi-badge";
    badge.textContent = `★${d.rarity}`;
    badge.style.color = rarityColor(d.rarity);

    const hint = document.createElement("div");
    hint.className = "multi-hint";
    hint.innerHTML = d.type === "text" ? "Сообщение от Суа" : "Фоточка";

    card.appendChild(badge);
    card.appendChild(hint);

    if (d.type === "image") {
      const img = document.createElement("img");
      img.className = "multi-thumb";
      img.alt = `Приз ${SIX_INDEX[d.image] ?? 1}/${SIX_COUNT}`;
      img.title = `Приз ${SIX_INDEX[d.image] ?? 1}/${SIX_COUNT}`;
      img.src = IMG.prize6(d.image);
      card.appendChild(img);
    } else {
      const preview = document.createElement("div");
      preview.className = "multi-hint";
      preview.innerHTML = escapeHtml(d.text);
      card.appendChild(preview);
    }

    card.addEventListener("click", async () => {
      multiResults.classList.add("hidden");
      backTo10Btn.classList.remove("hidden");
      await playDropAnimation(d, true);
    });

    multiResults.appendChild(card);
  });
}

backTo10Btn.addEventListener("click", () => {
  if (!lastTen) return;
  resetGachaStage();         // IMPORTANT: remove any residual FX/glows
  showMultiResults(lastTen);
});

/* Drop anims */
function rarityColor(rarity) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--r${rarity}`).trim() || "rgba(255,255,255,0.8)";
}
function rarityColorVar(rarity) { return `var(--r${rarity})`; }
function rarityDuration(rarity, quick=false) {
  if (quick) return 550;
  if (rarity <= 2) return 700;
  if (rarity === 3) return 1050;
  if (rarity === 4) return 1600;
  if (rarity === 5) return 2200;
  return 3200;
}

function makeFlash(){ const d=document.createElement("div"); d.className="fx-flash"; return d; }
function makeSweep(){ const d=document.createElement("div"); d.className="fx-sweep"; return d; }
function makeTint(r){ const d=document.createElement("div"); d.className="fx-tint"; d.style.background=`radial-gradient(circle at 50% 45%, ${rarityColorVar(r)} 0%, rgba(0,0,0,0) 62%)`; return d; }
function makeAura(r){ const d=document.createElement("div"); d.className="fx-aura"; d.style.background=`radial-gradient(circle at center, ${rarityColorVar(r)} 0%, rgba(0,0,0,0) 60%)`; return d; }
function makeRays(r){
  const d=document.createElement("div"); d.className="fx-rays";
  d.style.background = `conic-gradient(from 0deg, rgba(0,0,0,0) 0deg, ${rarityColorVar(r)} 8deg, rgba(0,0,0,0) 18deg, ${rarityColorVar(r)} 28deg, rgba(0,0,0,0) 40deg)`;
  return d;
}
function makeStars(count, rarity){
  const wrap=document.createElement("div");
  wrap.className="fx-stars";
  wrap.style.setProperty("--starColor", rarityColorVar(rarity));
  for(let i=0;i<count;i++){
    const s=document.createElement("span");
    s.style.left=`${10+Math.random()*80}%`;
    s.style.top =`${10+Math.random()*80}%`;
    s.style.setProperty("--dx", `${(-140+Math.random()*280).toFixed(0)}px`);
    s.style.setProperty("--dy", `${(-120+Math.random()*240).toFixed(0)}px`);
    s.style.animationDelay=`${Math.random()*220}ms`;
    wrap.appendChild(s);
  }
  return wrap;
}

function setPrizeAspectRatioFromImage(imgEl){
  const w = imgEl.naturalWidth || 1;
  const h = imgEl.naturalHeight || 1;
  const ar = w / h;
  const bounded = Math.max(0.4, Math.min(2.5, ar));
  document.documentElement.style.setProperty("--prizeAR", `${bounded}/1`);
}

async function playDropAnimation(drop, quick=false) {
  // IMPORTANT: when showing a single drop, ALWAYS remove x10 overlay completely
  multiResults.classList.add("hidden");

  fxOverlay.innerHTML = "";
  dropCard.classList.remove("shake-strong");
  dropCard.classList.remove("glow-1","glow-2","glow-3","glow-4","glow-5","glow-6");

  dropRarity.textContent = `★${drop.rarity}`;
  dropContent.innerHTML = `<span class="muted">Выпадает…</span>`;

  const duration = rarityDuration(drop.rarity, quick);
  dropCard.classList.add(`glow-${drop.rarity}`);

  fxOverlay.appendChild(makeTint(drop.rarity));
  fxOverlay.appendChild(makeFlash());
  fxOverlay.appendChild(makeSweep());
  fxOverlay.appendChild(makeStars(6 + drop.rarity * 7, drop.rarity));
  if (drop.rarity >= 4) fxOverlay.appendChild(makeAura(drop.rarity));
  if (drop.rarity >= 5) fxOverlay.appendChild(makeRays(drop.rarity));

  if (drop.rarity === 6 && !quick) {
    dropCard.classList.add("shake-strong");
    await wait(220);
    fxOverlay.appendChild(makeFlash());
    await wait(200);
    fxOverlay.appendChild(makeAura(6));
    fxOverlay.appendChild(makeFlash());
    fxOverlay.appendChild(makeRays(6));
  }

  await wait(duration);

  if (drop.type === "text") {
    dropContent.innerHTML = escapeHtml(drop.text);
    document.documentElement.style.setProperty("--prizeAR", `1/1`);
    return;
  }

  const idx = SIX_INDEX[drop.image] ?? 1;
  const src = IMG.prize6(drop.image);
  dropContent.innerHTML = `
    <div class="muted" style="margin-bottom:10px;">Фоточки для моей умнички — <b>Приз ${idx}/${SIX_COUNT}</b></div>
    <div class="prize-wrap">
      <img class="prize-img" id="prizeImg" src="${src}" alt="Приз ${idx}/${SIX_COUNT}" />
    </div>
  `;

  const prizeImg = document.getElementById("prizeImg");
  if (prizeImg) {
    if (prizeImg.complete) setPrizeAspectRatioFromImage(prizeImg);
    else {
      prizeImg.addEventListener("load", () => setPrizeAspectRatioFromImage(prizeImg), { once:true });
      prizeImg.addEventListener("error", () => document.documentElement.style.setProperty("--prizeAR", `1/1`), { once:true });
    }
  }
}

/* Utils */
function weightedPick(items){
  const sum = items.reduce((a,it)=>a+it.weight,0);
  let r = Math.random()*sum;
  for(const it of items){ r-=it.weight; if(r<=0) return it; }
  return items[items.length-1];
}
function wait(ms){ return new Promise(res=>setTimeout(res,ms)); }
function escapeHtml(str){
  return String(str)
    .replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")
    .replaceAll('"',"&quot;").replaceAll("'","&#039;")
    .replaceAll("\n","<br/>");
}
function randInt(a,b){ return Math.floor(a + Math.random()*(b-a+1)); }

/* Boot */
(function boot(){
  applyOfflineProgress();
  applyTheme();

  if(state.user.name) enterApp();
  else enterRegistration();

  startTicker();
  renderAll();
})();