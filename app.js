/* Bukti Kirim SBU — timestamp camera for LPG delivery proof.
   Plain script, no build step. */
(() => {
'use strict';

const COMPANY = 'PT. SURYA BAJA UTAMA';
const SALT = 'SBU-bukti-kirim-v1';      // part of the verification code
const MAX_SIDE = 2560;                   // longest side of saved photo
const $ = id => document.getElementById(id);
// Running inside the installed Android app (Capacitor) instead of a browser?
const CAP = window.Capacitor;
const NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
const PLUG = NATIVE ? CAP.Plugins : {};
const SITE = 'https://widhinataang-creator.github.io/bukti-kirim/';   // used for the internet clock check in the app
// Online storage (Google Drive + Sheet through the company's Google Apps Script). Empty URL = upload off.
const UPLOAD_URL = 'https://script.google.com/macros/s/AKfycbzCJOp-FFBqqNmZkRs63LYJrptIm4rqURwmwkfRb87L_fTrnRp5fPOo2QzBy9UiAbuR/exec';
const UPLOAD_KEY = 'zmkz4-mla8dsXIBCjFZU7pD_';

/* ---------- text (Indonesian / English) ---------- */
const T = {
  id: {
    history:'Riwayat', settings:'Pengaturan', gpsWait:'Mencari GPS…', timeWait:'Cek jam…',
    deliveryData:'Data pengiriman', customer:'Nama pelanggan / toko', nota:'Nomor nota / invoice',
    qtyTitle:'Jumlah tabung LPG', note:'Catatan (boleh kosong)', notePh:'mis. tabung kosong diambil 10',
    driverIs:'Sopir:', change:'ubah', takePhoto:'Ambil foto bukti', useNative:'Kamera tidak muncul? Pakai kamera HP',
    footHint:'Foto disimpan dengan stempel jam, tanggal, lokasi dan data nota. Tidak bisa diubah setelah diambil.',
    shareWa:'Kirim ke WhatsApp', save:'Simpan ke HP', retake:'Foto ulang', newDelivery:'Selesai – pengiriman berikutnya',
    driverName:'Nama sopir', vehicle:'Nomor polisi kendaraan (boleh kosong)', branch:'Cabang', saveSettings:'Simpan',
    close:'Tutup', histNote:'50 foto terakhir di HP ini. Foto aslinya ada di Galeri / Download.',
    checkTitle:'Cek kode di foto (untuk kantor)', checkHelp:'Ketik persis seperti tertulis di stempel foto. Jika ada yang diubah, kode tidak akan cocok.',
    cDate:'Tanggal & jam (contoh 19/12/2026 14:05:32)', code:'Kode', check:'Cek',
    gpsOk:'GPS ±{m} m', gpsOff:'GPS mati / ditolak', timeOk:'Jam HP cocok', timeOff:'Jam HP beda {m} menit!', timeNo:'Jam belum dicek (offline)',
    needCustomer:'Isi nama pelanggan dulu', needDriver:'Isi nama sopir dulu',
    camDenied:'Kamera tidak bisa dibuka. Izinkan kamera di browser, atau pakai tombol "Pakai kamera HP".',
    noGpsWarn:'Lokasi GPS tidak ada di foto. Nyalakan GPS / Lokasi dan izinkan untuk aplikasi ini.',
    timeWarn:'Jam di HP berbeda {m} menit dari jam internet. Perbaiki jam HP (Pengaturan > Tanggal & waktu > Otomatis).',
    galleryWarn:'Foto ini dipilih dari galeri, bukan diambil langsung. Ini ditulis di stempel.',
    shareFallback:'HP ini tidak bisa kirim langsung. Foto sudah disimpan — buka WhatsApp lalu lampirkan foto dari Galeri/Download.',
    saved:'Foto disimpan', savedIos:'Di iPhone: tekan "Kirim ke WhatsApp" lalu pilih "Simpan Gambar".',
    codeOk:'✓ Kode COCOK — data di foto asli.', codeBad:'✗ Kode TIDAK cocok — data di foto mungkin diubah, atau salah ketik.',
    noHist:'Belum ada foto.', makingPhoto:'Membuat foto…',
    getApp:'Pasang aplikasi Android', getAppSub:'Lebih cepat, foto otomatis masuk Galeri',
    savedGallery:'✓ Tersimpan di Galeri, album "Bukti Kirim".', saveFailed:'Gagal menyimpan ke Galeri. Coba tekan Simpan ke HP lagi.',
    cloudAll:'Semua foto sudah di Drive', cloudWait:'{n} foto menunggu upload', cloudBusy:'Mengupload {n} foto…', cloudSent:'✓ Foto dikirim ke Drive kantor', cloudQueued:'Foto akan dikirim ke Drive saat ada sinyal', upOk:'☁ di Drive', upWait:'⏳ menunggu upload'
  },
  en: {
    history:'History', settings:'Settings', gpsWait:'Finding GPS…', timeWait:'Checking clock…',
    deliveryData:'Delivery details', customer:'Customer / shop name', nota:'Nota / invoice number',
    qtyTitle:'Number of LPG cylinders', note:'Note (optional)', notePh:'e.g. 10 empty cylinders collected',
    driverIs:'Driver:', change:'change', takePhoto:'Take proof photo', useNative:'Camera not showing? Use phone camera',
    footHint:'The photo is saved with a stamp of time, date, location and nota details. It cannot be changed afterwards.',
    shareWa:'Send to WhatsApp', save:'Save to phone', retake:'Retake', newDelivery:'Done – next delivery',
    driverName:'Driver name', vehicle:'Vehicle plate number (optional)', branch:'Branch', saveSettings:'Save',
    close:'Close', histNote:'Last 50 photos on this phone. The full photos are in Gallery / Downloads.',
    checkTitle:'Check the code on a photo (for office)', checkHelp:'Type exactly what is written on the photo stamp. If anything was changed, the code will not match.',
    cDate:'Date & time (e.g. 19/12/2026 14:05:32)', code:'Code', check:'Check',
    gpsOk:'GPS ±{m} m', gpsOff:'GPS off / blocked', timeOk:'Phone clock OK', timeOff:'Phone clock off by {m} min!', timeNo:'Clock not checked (offline)',
    needCustomer:'Enter the customer name first', needDriver:'Enter the driver name first',
    camDenied:'Camera could not open. Allow the camera in the browser, or use "Use phone camera".',
    noGpsWarn:'No GPS location on this photo. Turn on GPS / Location and allow it for this app.',
    timeWarn:'Phone clock is {m} minutes different from internet time. Fix the phone clock (Settings > Date & time > Automatic).',
    galleryWarn:'This photo was picked from the gallery, not taken live. The stamp says so.',
    shareFallback:'This phone cannot send directly. The photo is saved — open WhatsApp and attach it from Gallery/Downloads.',
    saved:'Photo saved', savedIos:'On iPhone: tap "Send to WhatsApp" and choose "Save Image".',
    codeOk:'✓ Code MATCHES — the photo details are original.', codeBad:'✗ Code does NOT match — details may have been changed, or a typing mistake.',
    noHist:'No photos yet.', makingPhoto:'Making photo…',
    getApp:'Install the Android app', getAppSub:'Faster, photos go straight to the Gallery',
    savedGallery:'✓ Saved to Gallery, album "Bukti Kirim".', saveFailed:'Could not save to Gallery. Tap Save to phone again.',
    cloudAll:'All photos are in Drive', cloudWait:'{n} photo(s) waiting to upload', cloudBusy:'Uploading {n} photo(s)…', cloudSent:'✓ Photo sent to the office Drive', cloudQueued:'Photo will be sent to Drive when there is signal', upOk:'☁ in Drive', upWait:'⏳ waiting to upload'
  }
};

/* ---------- storage ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};
const settings = Object.assign({ driver: '', plate: '', branch: 'Samarinda', lang: 'id' }, store.get('sbu_set', {}));
let lang = settings.lang === 'en' ? 'en' : 'id';
const t = (k, vars) => { let s = (T[lang][k] ?? T.id[k] ?? k); if (vars) for (const v in vars) s = s.replace('{' + v + '}', vars[v]); return s; };

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
  document.querySelectorAll('[data-tp]').forEach(e => { e.placeholder = t(e.dataset.tp); });
  $('langBtn').textContent = lang === 'id' ? 'EN' : 'ID';
  renderGps(); renderTime(); renderCloud();
}

/* ---------- toast ---------- */
let toastTimer;
function toast(msg, ms = 3200) {
  const el = $('toast'); el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

/* ---------- date / time helpers ---------- */
const DAYS = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const MONTHS = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const p2 = n => String(n).padStart(2, '0');
function zoneName(d) {
  const off = -d.getTimezoneOffset();            // minutes east of UTC
  const name = { 420: 'WIB', 480: 'WITA', 540: 'WIT' }[off];
  const h = off / 60, gmt = 'GMT' + (h >= 0 ? '+' : '') + (Number.isInteger(h) ? h : h.toFixed(1));
  return name ? name + ' (' + gmt + ')' : gmt;
}
const fmtNum = d => `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`;
const fmtLong = d => `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

/* ---------- clock check against internet time ----------
   Reads the Date header of this site's own server (same origin, so it is allowed). */
const clock = { offset: null, checkedAt: 0, perfAt: 0 };   // offset = server - device (ms)
async function checkClock(timeoutMs = 5000) {
  if (!navigator.onLine) { renderTime(); return clock; }
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const t0 = Date.now();
    let h = null;
    if (NATIVE && PLUG.CapacitorHttp) {
      const r = await PLUG.CapacitorHttp.request({ url: SITE + '?clock=' + t0, method: 'HEAD', connectTimeout: timeoutMs, readTimeout: timeoutMs });
      const hd = r.headers || {}; h = hd.Date || hd.date || hd.DATE || null;
    } else {
      const r = await fetch('./?clock=' + t0, { method: 'HEAD', cache: 'no-store', signal: ctl.signal });
      h = r.headers.get('date');
    }
    const t1 = Date.now();
    if (h) {
      const server = Date.parse(h) + 500;          // header has 1 s precision
      clock.offset = server - (t0 + t1) / 2;
      clock.checkedAt = t1; clock.perfAt = performance.now();
    }
  } catch { /* offline or blocked */ }
  clearTimeout(tm);
  renderTime();
  return clock;
}
function clockState() {
  // fresh = checked in the last 15 minutes (by the phone's own running timer, which ignores clock changes)
  if (clock.offset === null || performance.now() - clock.perfAt > 15 * 60e3) return { ok: null };
  const mins = Math.round(Math.abs(clock.offset) / 60000);
  return { ok: Math.abs(clock.offset) < 90e3, mins, offset: clock.offset };
}
function renderTime() {
  const el = $('chipTime'); if (!el) return;
  const s = clockState();
  el.className = 'chip ' + (s.ok === null ? (navigator.onLine ? 'wait' : 'bad') : s.ok ? 'ok' : 'bad');
  el.lastElementChild.textContent = s.ok === null ? (navigator.onLine ? t('timeWait') : t('timeNo')) : s.ok ? t('timeOk') : t('timeOff', { m: s.mins });
}

/* ---------- GPS + address ---------- */
const gps = { pos: null, err: null, addr: '', addrAt: null };
function startGps() {
  if (!('geolocation' in navigator)) { gps.err = 'none'; renderGps(); return; }
  navigator.geolocation.watchPosition(p => {
    gps.pos = p; gps.err = null; renderGps(); maybeAddress(p.coords);
  }, e => { gps.err = e.code; renderGps(); },
  { enableHighAccuracy: true, maximumAge: 10000, timeout: 30000 });
}
function renderGps() {
  const el = $('chipGps'); if (!el) return;
  if (gps.pos) {
    el.className = 'chip ' + (gps.pos.coords.accuracy <= 100 ? 'ok' : 'wait');
    el.lastElementChild.textContent = t('gpsOk', { m: Math.round(gps.pos.coords.accuracy) });
  } else {
    el.className = 'chip ' + (gps.err ? 'bad' : 'wait');
    el.lastElementChild.textContent = gps.err ? t('gpsOff') : t('gpsWait');
  }
  $('addrLine').textContent = gps.addr;
}
function distM(a, b) {
  const R = 6371e3, r = Math.PI / 180;
  const dLat = (b.latitude - a.latitude) * r, dLon = (b.longitude - a.longitude) * r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.latitude * r) * Math.cos(b.latitude * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
let addrBusy = false;
async function maybeAddress(c) {
  if (addrBusy || !navigator.onLine) return;
  if (gps.addrAt && distM(gps.addrAt, c) < 60) return;
  addrBusy = true;
  try {
    const u = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&accept-language=id&lat=${c.latitude.toFixed(6)}&lon=${c.longitude.toFixed(6)}`;
    const r = await fetch(u, { headers: { Accept: 'application/json' } });
    if (r.ok) {
      const j = await r.json(), a = j.address || {};
      const road = [a.road, a.house_number].filter(Boolean).join(' ');
      const parts = [road, a.neighbourhood || a.hamlet, a.village || a.suburb, a.city_district, a.city || a.town || a.county || a.regency, a.state]
        .filter(Boolean).filter((v, i, arr) => arr.indexOf(v) === i);
      gps.addr = parts.join(', ') || j.display_name || '';
      gps.addrAt = { latitude: c.latitude, longitude: c.longitude };
      renderGps();
    }
  } catch { /* no address, coordinates still used */ }
  setTimeout(() => { addrBusy = false; }, 1500);   // be polite to the free address service
}

/* ---------- form ---------- */
const QK = [['q12', '12 Kg'], ['q55', '5,5 Kg'], ['q50', '50 Kg']];
function qty(k) { const n = parseInt($(k).value, 10); return Number.isFinite(n) && n > 0 ? Math.min(n, 9999) : 0; }
function itemsText() { return QK.filter(([k]) => qty(k)).map(([k, l]) => `${qty(k)} × ${l}`).join(', '); }
function markQty() { QK.forEach(([k]) => $(k).closest('.qty').classList.toggle('on', qty(k) > 0)); }
document.querySelectorAll('.step button').forEach(b => b.addEventListener('click', () => {
  const k = b.dataset.k; $(k).value = Math.max(0, qty(k) + Number(b.dataset.d)); markQty(); saveDraft();
}));
QK.forEach(([k]) => $(k).addEventListener('input', () => { markQty(); saveDraft(); }));
QK.forEach(([k]) => $(k).addEventListener('focus', e => e.target.select()));
['fCustomer', 'fNota', 'fNote'].forEach(id => $(id).addEventListener('input', saveDraft));
function saveDraft() { store.set('sbu_draft', { c: $('fCustomer').value, n: $('fNota').value, o: $('fNote').value, q: QK.map(([k]) => $(k).value) }); }
function loadDraft() {
  const d = store.get('sbu_draft', null); if (!d) return;
  $('fCustomer').value = d.c || ''; $('fNota').value = d.n || ''; $('fNote').value = d.o || '';
  (d.q || []).forEach((v, i) => { $(QK[i][0]).value = v || 0; }); markQty();
}
function clearForm() {
  ['fCustomer', 'fNota', 'fNote'].forEach(id => { $(id).value = ''; });
  QK.forEach(([k]) => { $(k).value = 0; }); markQty(); store.set('sbu_draft', null);
}
function renderWho() {
  $('whoDriver').textContent = settings.driver || '—';
  $('whoBranch').textContent = 'Cabang ' + settings.branch + (settings.plate ? ' · ' + settings.plate : '');
}
function fillCustList() {
  const names = [...new Set(store.get('sbu_hist', []).map(h => h.customer).filter(Boolean))].slice(0, 40);
  $('custList').innerHTML = '';
  names.forEach(n => { const o = document.createElement('option'); o.value = n; $('custList').appendChild(o); });
}

/* ---------- settings dialog ---------- */
function openSettings() {
  $('sDriver').value = settings.driver; $('sPlate').value = settings.plate; $('sBranch').value = settings.branch;
  $('setDlg').showModal();
}
$('setBtn').addEventListener('click', openSettings);
$('whoEdit').addEventListener('click', openSettings);
$('setForm').addEventListener('submit', () => {
  settings.driver = $('sDriver').value.trim(); settings.plate = $('sPlate').value.trim().toUpperCase(); settings.branch = $('sBranch').value;
  store.set('sbu_set', settings); renderWho();
});
$('langBtn').addEventListener('click', () => { lang = lang === 'id' ? 'en' : 'id'; settings.lang = lang; store.set('sbu_set', settings); applyLang(); });

/* ---------- verification code ---------- */
const normNota = s => String(s || '').trim().toUpperCase().replace(/\s+/g, ' ');
const coord = v => (v === null || v === undefined || v === '' || Number.isNaN(Number(v))) ? '-' : Number(v).toFixed(5);
async function makeCode(timeStr, lat, lon, nota) {
  const msg = [SALT, timeStr.trim(), coord(lat), coord(lon), normNota(nota)].join('|');
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(msg));
  const hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return hex.slice(0, 4) + '-' + hex.slice(4, 8);
}

/* ---------- camera ---------- */
let stream = null, facing = 'environment', liveTimer = null;
async function openCamera() {
  if (!validate()) return;
  checkClock(4000);
  $('formView').hidden = true; $('camView').hidden = false; $('camMsg').hidden = true;
  document.body.style.overflow = 'hidden';
  tickLive(); liveTimer = setInterval(tickLive, 500);
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('no camera api');
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1440 } } });
    $('video').srcObject = stream; await $('video').play().catch(() => {});
    $('shutter').disabled = false;
  } catch (e) {
    $('shutter').disabled = true;
    $('camMsg').textContent = t('camDenied'); $('camMsg').hidden = false;
  }
}
function stopCamera() {
  clearInterval(liveTimer);
  if (stream) stream.getTracks().forEach(tr => tr.stop());
  stream = null; $('video').srcObject = null;
  $('camView').hidden = true; document.body.style.overflow = '';
}
function tickLive() {
  const d = new Date();
  $('liveClock').textContent = `${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`;
  $('liveDate').textContent = fmtLong(d) + ' · ' + zoneName(d);
  $('liveGps').textContent = gps.pos ? `${gps.pos.coords.latitude.toFixed(5)}, ${gps.pos.coords.longitude.toFixed(5)} · ±${Math.round(gps.pos.coords.accuracy)} m` : t(gps.err ? 'gpsOff' : 'gpsWait');
}
function validate() {
  if (!settings.driver) { toast(t('needDriver')); openSettings(); return false; }
  if (!$('fCustomer').value.trim()) { toast(t('needCustomer')); $('fCustomer').focus(); return false; }
  return true;
}
$('openCam').addEventListener('click', openCamera);
$('camClose').addEventListener('click', () => { stopCamera(); $('formView').hidden = false; });
$('camFlip').addEventListener('click', async () => { facing = facing === 'environment' ? 'user' : 'environment'; stopCamera(); await openCamera(); });
$('shutter').addEventListener('click', async () => {
  const v = $('video'); if (!v.videoWidth) return;
  const when = new Date();                              // device clock at the moment of capture
  $('shutter').disabled = true;
  const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
  c.getContext('2d').drawImage(v, 0, 0);
  stopCamera();
  await finish(c, when, 'live');
});

// fallback: phone's own camera app through a file input
$('nativeCam').addEventListener('click', () => { if (validate()) { checkClock(4000); $('fileIn').value = ''; $('fileIn').click(); } });
$('fileIn').addEventListener('change', async e => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  const when = new Date();
  // a photo taken just now has a fresh file time; an older one came from the gallery
  const fresh = f.lastModified && Math.abs(when - f.lastModified) < 3 * 60e3;
  const img = await loadImage(f);
  const c = document.createElement('canvas'); c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
  c.getContext('2d').drawImage(img, 0, 0);
  await finish(c, when, fresh ? 'live' : 'gallery');
});
function loadImage(file) {
  return new Promise((res, rej) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { res(i); }; i.onerror = rej; i.src = u; });
}

/* ---------- build the stamped photo ---------- */
let result = null;  // {blob, file, name, text, meta}
async function finish(srcCanvas, when, source) {
  toast(t('makingPhoto'), 1500);
  await Promise.race([checkClock(3000), new Promise(r => setTimeout(r, 3000))]);
  const p = gps.pos;
  const useGps = !!p;
  const lat = useGps ? p.coords.latitude : null, lon = useGps ? p.coords.longitude : null;
  const timeStr = fmtNum(when);
  const nota = $('fNota').value.trim();
  const code = await makeCode(timeStr, lat, lon, nota);
  const cs = clockState();
  const data = {
    when, timeStr, zone: zoneName(when), lat, lon,
    acc: useGps ? Math.round(p.coords.accuracy) : null,
    gpsAgeMin: useGps ? Math.round((Date.now() - p.timestamp) / 60000) : null,
    addr: gps.addr, customer: $('fCustomer').value.trim(), nota, items: itemsText(), note: $('fNote').value.trim(),
    q12: qty('q12'), q55: qty('q55'), q50: qty('q50'),
    driver: settings.driver, plate: settings.plate, branch: settings.branch, code, clock: cs, source
  };
  const out = drawStamp(srcCanvas, data);
  const blob = await new Promise(r => out.toBlob(r, 'image/jpeg', 0.9));
  const safe = s => s.replace(/[^\w-]+/g, '').slice(0, 24);
  const name = `SBU_${when.getFullYear()}${p2(when.getMonth() + 1)}${p2(when.getDate())}_${p2(when.getHours())}${p2(when.getMinutes())}${p2(when.getSeconds())}_${safe(nota || data.customer) || 'foto'}.jpg`;
  const file = new File([blob], name, { type: 'image/jpeg', lastModified: when.getTime() });
  const text = [
    `*Bukti Kirim LPG* – ${COMPANY}`,
    `Pelanggan: ${data.customer}`,
    nota ? `Nota: ${nota}` : '',
    data.items ? `Isi: ${data.items}` : '',
    `Waktu: ${timeStr} ${data.zone.split(' ')[0]}`,
    lat !== null ? `Lokasi: https://maps.google.com/?q=${lat.toFixed(6)},${lon.toFixed(6)}` : 'Lokasi: GPS tidak ada',
    `Sopir: ${data.driver} (${data.branch})`,
    `Kode: ${code}`
  ].filter(Boolean).join('\n');
  if (result?.url) URL.revokeObjectURL(result.url);
  result = { blob, file, name, text, data, url: URL.createObjectURL(blob) };
  addHistory(out, data);
  showResult();
  if (NATIVE) nativeSave().then(ok => { if (ok) { $('saveHint').textContent = t('savedGallery'); $('saveHint').hidden = false; } });
}

function drawStamp(src, d) {
  // scale down very large photos
  let W = src.width, H = src.height;
  const k = Math.min(1, MAX_SIDE / Math.max(W, H)); W = Math.round(W * k); H = Math.round(H * k);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.drawImage(src, 0, 0, W, H);

  const u = Math.min(W, H) / 100;          // 1% of the short side
  const F = (w, px) => `${w} ${Math.round(px)}px system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`;
  // No background box: text is drawn straight on the photo with a dark outline + shadow
  // so it stays readable on bright and dark pictures.
  const m = 2.2 * u, boxW = Math.min(W - 2 * m, 72 * u);
  const fs = 1.9 * u, lh = fs * 1.34;
  const ink = (txt, x, y, col, align) => {
    g.textAlign = align || 'left';
    g.lineJoin = 'round'; g.lineWidth = Math.max(1.5, fs * 0.26);
    g.shadowColor = 'rgba(0,0,0,0.75)'; g.shadowBlur = fs * 0.5; g.shadowOffsetX = 0; g.shadowOffsetY = fs * 0.06;
    g.strokeStyle = 'rgba(0,0,0,0.65)'; g.strokeText(txt, x, y);
    g.shadowColor = 'transparent';
    g.fillStyle = col; g.fillText(txt, x, y);
    g.textAlign = 'left';
  };

  // lines: [label, value, colour]
  const rows = [];
  if (d.addr) rows.push(['Alamat', d.addr]);
  rows.push(['GPS', d.lat !== null ? `${d.lat.toFixed(5)}, ${d.lon.toFixed(5)}  (±${d.acc} m${d.gpsAgeMin > 2 ? `, ${d.gpsAgeMin} mnt lalu` : ''})` : 'Tidak ada – GPS mati', d.lat === null ? '#ffb4a8' : null]);
  rows.push(['Pelanggan', d.customer]);
  if (d.nota) rows.push(['Nota', d.nota]);
  if (d.items) rows.push(['Isi', d.items]);
  rows.push(['Sopir', d.driver + (d.plate ? ' · ' + d.plate : '') + ' · Cabang ' + d.branch]);
  if (d.note) rows.push(['Catatan', d.note]);

  // wrap values
  const labW = 10.5 * u, valW = boxW - labW;
  g.font = F(600, fs);
  const wrap = (txt, maxW, maxLines) => {
    const words = String(txt).split(/\s+/), lines = []; let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (g.measureText(test).width <= maxW || !cur) cur = test; else { lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '…'; }
    return lines;
  };
  const wrapped = rows.map(([l, v, col]) => ({ l, col, lines: wrap(v, valW, 2) }));
  const bodyH = wrapped.reduce((s, r) => s + r.lines.length * lh, 0);

  // status line
  const cs = d.clock;
  const timeFlag = cs.ok === null ? ['Jam tidak dicek (offline)', '#ffd23f'] : cs.ok ? ['✓ Jam dicek internet', '#9cf0bf'] : [`! Jam HP beda ${cs.mins} mnt`, '#ffb4a8'];
  const srcFlag = d.source === 'live' ? ['✓ Foto langsung', '#9cf0bf'] : ['! Dari galeri', '#ffb4a8'];

  const timeFs = 7 * u, headH = timeFs * 1.02;
  const footH = fs * 2.5;
  const totalH = headH + 1 * u + bodyH + 0.8 * u + footH;
  const x = m;
  let y = H - m - totalH;
  g.textBaseline = 'top';

  // big time + date
  const hhmm = `${p2(d.when.getHours())}:${p2(d.when.getMinutes())}`;
  g.font = F(800, timeFs); ink(hhmm, x, y - timeFs * 0.08, '#fff');
  const tw = g.measureText(hhmm).width;
  const sx = x + tw + 2 * u;
  g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = fs * 0.4;
  g.fillStyle = '#ff7a1a'; g.fillRect(sx - 1 * u, y + 0.4 * u, 0.45 * u, timeFs * 0.85);
  g.shadowColor = 'transparent';
  g.font = F(700, fs * 1.15);
  ink(fitText(g, fmtLong(d.when), boxW - (sx - x)), sx, y + 0.3 * u, '#fff');
  g.font = F(600, fs);
  ink(fitText(g, `${d.timeStr}  ${d.zone}`, boxW - (sx - x)), sx, y + 0.3 * u + fs * 1.6, '#fff');
  y += headH + 1 * u;

  // rows
  for (const r of wrapped) {
    g.font = F(700, fs * 0.92); ink(r.l, x, y + fs * 0.06, '#ffc285');
    g.font = F(r.l === 'Pelanggan' || r.l === 'Isi' ? 800 : 600, fs);
    r.lines.forEach((ln, i) => ink(ln, x + labW, y + i * lh, r.col || '#fff'));
    y += r.lines.length * lh;
  }

  // footer: company, code, checks
  y += 0.8 * u;
  g.font = F(800, fs * 0.95); ink(COMPANY, x, y, '#fff');
  const cw = g.measureText(COMPANY).width;
  g.font = F(800, fs * 1.05); ink('Kode ' + d.code, x + cw + 2.5 * u, y - fs * 0.05, '#ffd23f');
  g.font = F(700, fs * 0.85);
  let fx = x; const fy = y + fs * 1.35;
  for (const [txt, col] of [timeFlag, srcFlag]) { ink(txt, fx, fy, col); fx += g.measureText(txt).width + 2.5 * u; }

  // small corner tag (makes cropping the stamp off obvious)
  g.font = F(700, 1.7 * u);
  ink(`${d.timeStr} · ${d.code}`, W - m, m, '#fff', 'right');
  return c;
}
function fitText(g, s, maxW) { if (g.measureText(s).width <= maxW) return s; while (s.length > 3 && g.measureText(s + '…').width > maxW) s = s.slice(0, -1); return s + '…'; }
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/* ---------- result screen ---------- */
function showResult() {
  $('formView').hidden = true; $('camView').hidden = true; $('resView').hidden = false;
  $('resImg').src = result.url; $('saveHint').hidden = true;
  const w = [];
  if (result.data.lat === null) w.push(t('noGpsWarn'));
  if (result.data.clock.ok === false) w.push(t('timeWarn', { m: result.data.clock.mins }));
  if (result.data.source === 'gallery') w.push(t('galleryWarn'));
  $('resWarn').textContent = w.join(' '); $('resWarn').hidden = !w.length;
  window.scrollTo(0, 0);
}
function download() {
  const a = document.createElement('a'); a.href = result.url; a.download = result.name;
  document.body.appendChild(a); a.click(); a.remove();
}
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/* --- installed app: write the photo to a file, then share / save it with Android itself --- */
function blobToB64(blob) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(blob); });
}
async function nativeFile() {
  if (result.uri) return result.uri;
  const w = await PLUG.Filesystem.writeFile({ path: result.name, data: await blobToB64(result.blob), directory: 'CACHE' });
  result.uri = w.uri; return w.uri;
}
let albumIdCache = null;
async function albumId() {
  if (albumIdCache) return albumIdCache;
  const find = async () => ((await PLUG.Media.getAlbums()).albums || []).find(a => a.name === 'Bukti Kirim');
  let a = await find();
  if (!a) { await PLUG.Media.createAlbum({ name: 'Bukti Kirim' }); a = await find(); }
  albumIdCache = a && a.identifier; return albumIdCache;
}
async function nativeSave() {
  if (result.saved) return true;
  try {
    await PLUG.Media.savePhoto({ path: await nativeFile(), albumIdentifier: await albumId(), fileName: result.name.replace(/\.jpg$/, '') });
    result.saved = true; return true;
  } catch (e) { console.warn('save failed', e); return false; }
}
$('shareBtn').addEventListener('click', async () => {
  if (!result) return;
  if (NATIVE) {
    try { await PLUG.Share.share({ title: 'Bukti Kirim', text: result.text, files: [await nativeFile()], dialogTitle: t('shareWa') }); }
    catch (e) { if (!/cancel/i.test(String(e && e.message))) toast(String(e && e.message || e)); }
    return;
  }
  const files = [result.file];
  if (navigator.canShare && navigator.canShare({ files })) {
    try { await navigator.share({ files, text: result.text }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  download(); toast(t('shareFallback'), 6000);
});
$('saveBtn').addEventListener('click', async () => {
  if (!result) return;
  if (NATIVE) {
    const ok = await nativeSave();
    $('saveHint').textContent = ok ? t('savedGallery') : t('saveFailed'); $('saveHint').hidden = false;
    return;
  }
  download();
  $('saveHint').textContent = isIOS ? t('savedIos') : t('saved') + ': ' + result.name; $('saveHint').hidden = false;
});
$('retakeBtn').addEventListener('click', () => { $('resView').hidden = true; $('formView').hidden = false; openCamera(); });
$('newBtn').addEventListener('click', () => { queueResult(); $('resView').hidden = true; $('formView').hidden = false; clearForm(); fillCustList(); window.scrollTo(0, 0); });

/* ---------- online storage: waiting list + upload ----------
   Photos wait in the phone's own storage (IndexedDB) until they reach Google Drive,
   so nothing is lost with no signal or if the app is closed. */
const QDB = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      const r = indexedDB.open('sbu_queue', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('q', { keyPath: 'name' });
      r.onsuccess = () => { this.db = r.result; res(this.db); };
      r.onerror = () => rej(r.error);
    });
  },
  async tx(mode, fn) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const t = db.transaction('q', mode), st = t.objectStore('q'); let out;
      const r = fn(st); if (r) r.onsuccess = () => { out = r.result; };
      t.oncomplete = () => res(out); t.onerror = () => rej(t.error);
    });
  },
  put(item) { return this.tx('readwrite', st => st.put(item)); },
  del(name) { return this.tx('readwrite', st => st.delete(name)); },
  all() { return this.tx('readonly', st => st.getAll()); }
};
function markHistory(name, up) {
  const list = store.get('sbu_hist', []); const h = list.find(x => x.name === name);
  if (h) { h.up = up; store.set('sbu_hist', list); }
}
async function queueResult() {
  if (!UPLOAD_URL || !result || result.queued) return;
  result.queued = true;
  const d = result.data;
  const meta = {
    time: d.timeStr, zone: d.zone, branch: d.branch, driver: d.driver, plate: d.plate, customer: d.customer,
    nota: d.nota, q12: d.q12, q55: d.q55, q50: d.q50, items: d.items, note: d.note, addr: d.addr,
    lat: d.lat === null ? '' : d.lat.toFixed(6), lon: d.lon === null ? '' : d.lon.toFixed(6), acc: d.acc === null ? '' : d.acc,
    code: d.code, clock: d.clock.ok === null ? 'tidak dicek' : d.clock.ok ? 'cocok' : 'beda ' + d.clock.mins + ' mnt',
    source: d.source === 'live' ? 'langsung' : 'galeri'
  };
  try { await QDB.put({ name: result.name, blob: result.blob, meta, added: Date.now(), tries: 0 }); markHistory(result.name, false); }
  catch (e) { console.warn('queue failed', e); result.queued = false; return; }
  toast(navigator.onLine ? t('cloudSent') : t('cloudQueued'), 2500);
  uploadQueue();
}
let upBusy = false;
async function sendOne(item) {
  const body = JSON.stringify({ key: UPLOAD_KEY, name: item.name, meta: item.meta, photo: await blobToB64(item.blob) });
  let j;
  if (NATIVE && PLUG.CapacitorHttp) {
    const r = await PLUG.CapacitorHttp.request({ url: UPLOAD_URL, method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, data: body, connectTimeout: 30000, readTimeout: 60000 });
    j = typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
  } else {
    // text/plain keeps this a "simple" request, which Google Apps Script accepts from a browser
    const r = await fetch(UPLOAD_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, redirect: 'follow' });
    j = await r.json();
  }
  if (!j || !j.ok) throw new Error((j && j.error) || 'upload failed');
  return j;
}
async function uploadQueue() {
  if (!UPLOAD_URL || upBusy || !navigator.onLine) { renderCloud(); return; }
  upBusy = true;
  try {
    let items = (await QDB.all()).sort((a, b) => a.added - b.added);
    for (const it of items) {
      renderCloud(items.length, true);
      try { await sendOne(it); await QDB.del(it.name); markHistory(it.name, true); items = items.filter(x => x !== it); }
      catch (e) { console.warn('upload failed, will retry', e); it.tries = (it.tries || 0) + 1; await QDB.put(it).catch(() => {}); break; }
    }
  } catch (e) { console.warn(e); }
  upBusy = false;
  renderCloud();
}
async function renderCloud(n, busy) {
  const el = $('chipCloud'); if (!el) return;
  if (!UPLOAD_URL) { el.hidden = true; return; }
  el.hidden = false;
  if (n === undefined) { try { n = (await QDB.all()).length; } catch { n = 0; } }
  el.className = 'chip ' + (n ? (busy ? 'wait' : 'bad') : 'ok');
  el.lastElementChild.textContent = n ? t(busy ? 'cloudBusy' : 'cloudWait', { n }) : t('cloudAll');
}

/* ---------- history ---------- */
function addHistory(canvas, d) {
  const th = document.createElement('canvas'); const s = 160 / Math.max(canvas.width, canvas.height);
  th.width = Math.round(canvas.width * s); th.height = Math.round(canvas.height * s);
  th.getContext('2d').drawImage(canvas, 0, 0, th.width, th.height);
  const list = store.get('sbu_hist', []);
  list.unshift({ name: result && result.name, time: d.timeStr, customer: d.customer, nota: d.nota, items: d.items, code: d.code, lat: d.lat, lon: d.lon, thumb: th.toDataURL('image/jpeg', 0.6) });
  list.length = Math.min(list.length, 50);
  while (!store.set('sbu_hist', list) && list.length > 1) list.pop();
}
function renderHistory() {
  const ul = $('histList'); ul.innerHTML = '';
  const list = store.get('sbu_hist', []);
  if (!list.length) { const li = document.createElement('li'); li.textContent = t('noHist'); ul.appendChild(li); return; }
  for (const h of list) {
    const li = document.createElement('li');
    const img = document.createElement('img'); img.src = h.thumb; img.alt = '';
    const div = document.createElement('div');
    const b = document.createElement('b'); b.textContent = h.customer;
    const s1 = document.createElement('div'); s1.textContent = [h.time, h.nota, h.items].filter(Boolean).join(' · ');
    const s2 = document.createElement('code'); s2.textContent = 'Kode ' + h.code + (UPLOAD_URL && h.name && h.up !== undefined ? '  ' + (h.up ? t('upOk') : t('upWait')) : '');
    div.append(b, s1, s2); li.append(img, div); ul.appendChild(li);
  }
}
$('histBtn').addEventListener('click', () => { renderHistory(); $('histDlg').showModal(); });
$('histClose').addEventListener('click', () => $('histDlg').close());
$('cBtn').addEventListener('click', async () => {
  const want = $('cCode').value.trim().toUpperCase().replace(/[^0-9A-F]/g, '');
  const got = (await makeCode($('cTime').value, $('cLat').value.trim(), $('cLon').value.trim(), $('cNota').value)).replace('-', '');
  const ok = want.length === 8 && want === got;
  $('cOut').textContent = ok ? t('codeOk') : t('codeBad'); $('cOut').className = 'cout ' + (ok ? 'ok' : 'bad');
});

/* ---------- start ---------- */
addEventListener('online', () => { checkClock(); uploadQueue(); });
addEventListener('offline', renderTime);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { checkClock(); uploadQueue(); } });
applyLang(); renderWho(); loadDraft(); fillCustList();
if (!NATIVE && /Android/i.test(navigator.userAgent)) $('getApp').hidden = false;
startGps(); checkClock();
setInterval(checkClock, 10 * 60e3);
uploadQueue(); setInterval(uploadQueue, 2 * 60e3);
if (!settings.driver) setTimeout(openSettings, 400);
if (!NATIVE && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

// test hook used only to make sample photos on a computer
window.__sbu = { drawStamp, makeCode, fmtNum, fmtLong, zoneName, gps, clock, finish };
})();
