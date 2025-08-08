// Live Transformed Countdown — final with Days + HH:MM:SS
(() => {
  const KEYS = {
    birthdate: 'ltc.birthdate',
    lifespan: 'ltc.lifespan',
    slogan: 'ltc.slogan',
    tts: 'ltc.tts',
    quoteInterval: 'ltc.quoteInterval',
    lovedOnes: 'ltc.lovedOnes',
    quoteCategory: 'ltc.quoteCategory',
    bgMode: 'ltc.bgMode',
    bgColor: 'ltc.bgColor',
    bgKeys: 'ltc.bgKeys'
  };

  // Elements
  const elDays = document.getElementById('cd-days');
  const elTime = document.getElementById('cd-time');
  const elPercent   = document.getElementById('percentage-lived');
  const elQuote     = document.getElementById('quote');
  const elLocalTime = document.getElementById('local-time');
  const elSloganDisp= document.getElementById('slogan-display');
  const elSettings  = document.getElementById('settings-dialog');
  const elLovedDlg  = document.getElementById('loved-one-dialog');
  const elLovedList = document.getElementById('loved-ones-list');
  const bgOverlay   = document.getElementById('bg-overlay');

  // Settings form elements
  const openSettingsBtn = document.getElementById('open-settings');
  const birthInput  = document.getElementById('user-birthdate');
  const lifeInput   = document.getElementById('lifespan');
  const sloganInput = document.getElementById('slogan-input');
  const ttsInput    = document.getElementById('tts-enabled');
  const qIntInput   = document.getElementById('quote-interval');

  const catBible    = document.getElementById('cat-bible');
  const catMot      = document.getElementById('cat-motivational');
  const catTheo     = document.getElementById('cat-theologians');
  const catMixed    = document.getElementById('cat-mixed');

  const bgRandom    = document.getElementById('bg-random');
  const bgSolid     = document.getElementById('bg-solid');
  const bgImages    = document.getElementById('bg-images');
  const bgColor     = document.getElementById('bg-color');
  const bgUpload    = document.getElementById('bg-upload');

  const exportBtn   = document.getElementById('export-settings');
  const importInput = document.getElementById('import-settings');

  const saveSettings= document.getElementById('save-settings');

  // Loved one form
  const loForm      = document.getElementById('loved-one-form');
  const loTitle     = document.getElementById('loved-one-title');
  const loIndex     = document.getElementById('loved-one-index');
  const loName      = document.getElementById('lo-name');
  const loBirth     = document.getElementById('lo-birthdate');
  const loPhoto     = document.getElementById('lo-photo');
  const addLovedBtn = document.getElementById('add-loved-one');

  // Local state
  let lovedOnes = load(KEYS.lovedOnes, []);
  let quoteIdx = 0;
  let quoteTimer = null;
  let last = {days:null, hh:null, mm:null, ss:null};
  let activePool = getQuotePool(load(KEYS.quoteCategory, 'mixed'));

  function registerSW(){
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js');
      });
    }
  }

  function tickLocalClock(){
    elLocalTime.textContent = new Date().toLocaleTimeString();
  }
  setInterval(tickLocalClock, 1000); tickLocalClock();

  function load(key, fallback){
    try { const v = localStorage.getItem(key); return v !== null ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  }
  function save(key, value){
    localStorage.setItem(key, JSON.stringify(value));
  }

  // Defaults if not set
  const defaultBirth = load(KEYS.birthdate, null);
  const defaultLifeYears = load(KEYS.lifespan, 80);
  const defaultSlogan = load(KEYS.slogan, 'live like it matters');
  const defaultTTS = load(KEYS.tts, false);
  const defaultQInt = load(KEYS.quoteInterval, 30);
  const defaultCat = load(KEYS.quoteCategory, 'mixed');
  const defaultBgMode = load(KEYS.bgMode, 'random');
  const defaultBgColor = load(KEYS.bgColor, '#111111');

  // Seed UI
  if (defaultBirth) birthInput.value = defaultBirth;
  lifeInput.value = defaultLifeYears;
  sloganInput.value = defaultSlogan;
  ttsInput.checked = !!defaultTTS;
  qIntInput.value = defaultQInt;
  elSloganDisp.textContent = defaultSlogan;

  ({bible:catBible.checked, motivational:catMot.checked, theologians:catTheo.checked, mixed:catMixed.checked}[defaultCat] = true);
  bgColor.value = defaultBgColor;
  if (defaultBgMode === 'random') bgRandom.checked = true;
  else if (defaultBgMode === 'solid') bgSolid.checked = true;
  else bgImages.checked = true;

  // Background handlers
  async function setBackground(){
    const mode = load(KEYS.bgMode, 'random');
    if (mode === 'solid'){
      const color = load(KEYS.bgColor, '#111111');
      document.body.style.backgroundColor = color;
      bgOverlay.style.backgroundImage = 'none';
      return;
    }
    if (mode === 'images'){
      const keys = await window.ltcIDB.keys();
      if (keys.length){
        const dayIndex = Math.floor(Date.now()/(1000*60*60*24)) % keys.length;
        const blob = await window.ltcIDB.get(keys[dayIndex]);
        if (blob){
          const url = URL.createObjectURL(blob);
          bgOverlay.style.backgroundImage = `url(${url})`;
          document.body.style.backgroundColor = '#000';
          return;
        }
      }
    }
    // random color per day
    const seed = Math.floor(Date.now()/(1000*60*60*24));
    const rng = mulberry32(seed);
    const hue = Math.floor(rng()*360);
    const color = `hsl(${hue} 20% 10%)`;
    document.body.style.backgroundColor = color;
    bgOverlay.style.backgroundImage = 'none';
  }
  function mulberry32(a){return function(){var t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}

  // Countdown calc
  function addYears(date, years){
    const d = new Date(date);
    d.setFullYear(d.getFullYear() + years);
    return d;
  }
  function percentLived(birth, lifespanYears){
    const start = new Date(birth);
    const end   = addYears(start, lifespanYears);
    const now   = new Date();
    const total = end - start;
    const elapsed = Math.max(0, now - start);
    const pct = Math.min(100, Math.max(0, (elapsed / total) * 100));
    return { pct, end };
  }

  function two(n){ return String(n).padStart(2,'0'); }

  function updateCountdown(){
    const birth = load(KEYS.birthdate, null);
    const lifespan = load(KEYS.lifespan, 80);
    if (!birth){
      elDays.textContent = "Set your birthdate";
      elTime.textContent = "";
      elPercent.textContent = "";
      return;
    }
    const start = new Date(birth);
    const end = addYears(start, lifespan);
    const now = new Date();
    const remaining = Math.max(0, end - now);

    const totalSec = Math.floor(remaining / 1000);
    const days = Math.floor(totalSec / 86400);
    const dayRemainder = totalSec % 86400;
    const hh  = Math.floor(dayRemainder / 3600);
    const mm  = Math.floor((dayRemainder % 3600) / 60);
    const ss  = dayRemainder % 60;

    // Update text
    elDays.textContent  = `${days} days`;
    elTime.textContent  = `${two(hh)}:${two(mm)}:${two(ss)}`;

    // Pulse logic
    if (last.ss !== ss) pulse(elTime); // always pulse the time line each second
    if (last.mm !== mm) pulse(elTime);
    if (last.hh !== hh) pulse(elTime);
    if (last.days !== days){ pulse(elDays); pulse(elTime); }
    last = {days, hh, mm, ss};

    const { pct } = percentLived(start, lifespan);
    elPercent.textContent = `${pct.toFixed(1)}% lived`;
  }
  setInterval(updateCountdown, 1000); updateCountdown();

  function pulse(el){
    el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
  }

  // Quotes rotation + TTS
  function speak(text){
    if (!load(KEYS.tts, false)) return;
    if (!('speechSynthesis' in window)) return;
    try{
      window.speechSynthesis.cancel();
      const ut = new SpeechSynthesisUtterance(text);
      ut.rate = 1; ut.pitch = 1;
      window.speechSynthesis.speak(ut);
    }catch(e){ /* no-op */ }
  }

  let quoteIdx = 0;
  let quoteTimer = null;
  function setQuote(idx){
    const pool = activePool;
    if (!pool || !pool.length) return;
    const q = pool[idx % pool.length] || "";
    elQuote.classList.remove('quote-show');
    elQuote.classList.add('quote-enter');
    setTimeout(() => {
      elQuote.textContent = q;
      elQuote.classList.remove('quote-enter');
      elQuote.classList.add('quote-show');
      speak(q);
    }, 80);
  }
  function startQuoteRotation(){
    if (quoteTimer) clearInterval(quoteTimer);
    const intervalMs = Math.max(10000, (load(KEYS.quoteInterval, 30) * 1000) || 30000);
    setQuote(quoteIdx++);
    quoteTimer = setInterval(() => setQuote(quoteIdx++), intervalMs);
  }
  startQuoteRotation();
  elQuote.addEventListener('click', () => {
    setQuote(quoteIdx++);
    if (quoteTimer){
      const intervalMs = Math.max(10000, (load(KEYS.quoteInterval, 30) * 1000) || 30000);
      clearInterval(quoteTimer);
      quoteTimer = setInterval(() => setQuote(quoteIdx++), intervalMs);
    }
  });

  // Loved ones
  
function renderLovedOnes(){
  elLovedList.innerHTML = "";
  const timers = new Map(); // per-item hide timers

  lovedOnes.slice(0,5).forEach((lo, i) => {
    const li = document.createElement('li');

    const img = document.createElement('img');
    img.className = 'lo-avatar';
    img.alt = '';

    if (lo.photoKey) {
      window.ltcIDB.get(lo.photoKey).then(blob => {
        if (blob) img.src = URL.createObjectURL(blob);
      });
    }

    const meta = document.createElement('div');
    meta.className = 'lo-meta';
    const daysLeft = calcDaysLeft(lo.birthdate, load(KEYS.lifespan, 80));
    meta.textContent = `${lo.name} — ${daysLeft} days left`;

    const actions = document.createElement('div');
    actions.className = 'lo-actions'; // hidden by default via CSS
    const edit = document.createElement('button');
    edit.textContent = 'Edit';
    edit.addEventListener('click', (evt) => { evt.stopPropagation(); openLovedOneEditor(i); });

    const del = document.createElement('button');
    del.textContent = 'Remove';
    del.addEventListener('click', async (evt) => {
      evt.stopPropagation();
      lovedOnes.splice(i,1);
      saveLovedOnes();
    });

    actions.append(edit, del);

    // Clicking the name/meta reveals actions for 5 seconds
    function revealActions(){
      actions.classList.add('show');
      if (timers.has(i)) clearTimeout(timers.get(i));
      const t = setTimeout(() => actions.classList.remove('show'), 5000);
      timers.set(i, t);
    }
    meta.addEventListener('click', revealActions);
    meta.style.cursor = 'pointer';
    meta.title = 'Tap to edit/remove';

    li.append(img, meta, actions);
    elLovedList.append(li);
  });
  addLovedBtn.style.display = lovedOnes.length >= 5 ? 'none' : 'inline-block';
}
)();
