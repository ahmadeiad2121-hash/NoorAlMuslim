const DEFAULT_TIMINGS = {
  Fajr: "05:17",
  Sunrise: "06:49",
  Dhuhr: "11:57",
  Asr: "14:46",
  Maghrib: "17:05",
  Isha: "18:28"
};

const PRAYER_NAMES = {
  Fajr: "الفجر",
  Dhuhr: "الظهر",
  Asr: "العصر",
  Maghrib: "المغرب",
  Isha: "العشاء"
};

let todayTimings = JSON.parse(localStorage.getItem('noor_sinnuris_timings')) || DEFAULT_TIMINGS;
let lastAdhanPlayed = "";

function format12(time24) {
  let [h, m] = time24.split(':').map(Number);
  h = h % 12 || 12;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

async function fetchLivePrayers() {
  try {
    const res = await fetch('https://aladhan.com');
    const data = await res.json();
    if (data && data.data && data.data.timings) {
      const t = data.data.timings;
      todayTimings = {
        Fajr: t.Fajr.slice(0, 5),
        Sunrise: t.Sunrise.slice(0, 5),
        Dhuhr: t.Dhuhr.slice(0, 5),
        Asr: t.Asr.slice(0, 5),
        Maghrib: t.Maghrib.slice(0, 5),
        Isha: t.Isha.slice(0, 5)
      };
      localStorage.setItem('noor_sinnuris_timings', JSON.stringify(todayTimings));
    }
  } catch (e) {}
  updatePrayerUI();
}

function updatePrayerUI() {
  const now = new Date();
  const order = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  let nextKey = 'Fajr';
  let nextDate = null;

  for (let key of order) {
    const [h, m] = todayTimings[key].split(':').map(Number);
    const pDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0);
    if (pDate > now) {
      nextKey = key;
      nextDate = pDate;
      break;
    }
  }

  if (!nextDate) {
    const [h, m] = todayTimings.Fajr.split(':').map(Number);
    nextDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, h, m, 0);
  }

  // تحديث البطاقة الرئيسية
  const nameEl = document.getElementById('next-prayer-name');
  const timeEl = document.getElementById('next-prayer-time');
  const countEl = document.getElementById('next-prayer-countdown');
  const sunriseEl = document.getElementById('sunrise-time');

  if (nameEl) nameEl.innerText = PRAYER_NAMES[nextKey];
  if (timeEl) timeEl.innerText = format12(todayTimings[nextKey]);
  if (sunriseEl) sunriseEl.innerText = `${format12(todayTimings.Sunrise)} ص`;

  // حساب المتبقي
  const diff = Math.max(0, Math.floor((nextDate - now) / 1000));
  const hrs = String(Math.floor(diff / 3600)).padStart(2, '0');
  const mins = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
  const secs = String(diff % 60).padStart(2, '0');
  if (countEl) countEl.innerText = `متبقي ${hrs}:${mins}:${secs}`;

  // تشغيل الأذان تلقائياً عند دخول الوقت
  const currentHM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  for (let key of order) {
    if (todayTimings[key] === currentHM && lastAdhanPlayed !== currentHM && now.getSeconds() < 3) {
      lastAdhanPlayed = currentHM;
      if (typeof playAdhan === 'function') {
        playAdhan(key === 'Fajr' ? 'fajr' : 'other');
      }
    }
  }

  // تحديث مربعات الصلوات الخمس
  const row = document.getElementById('prayers-grid');
  if (row) {
    const icons = { Fajr: '🌙', Dhuhr: '☀️', Asr: '⛅', Maghrib: '🌇', Isha: '✨' };
    row.innerHTML = order.map(k => `
      <div class="prayer-box ${k === nextKey ? 'next' : ''}">
        <div style="font-size:12px; color:${k === nextKey ? 'var(--accent)' : 'var(--muted)'};">${PRAYER_NAMES[k]}</div>
        <div>${icons[k]}</div>
        <strong>${format12(todayTimings[k])}</strong>
      </div>
    `).join('');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  fetchLivePrayers();
  setInterval(updatePrayerUI, 1000);
});
