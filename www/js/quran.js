const reciters = [
  { id: "islam-sobhi", name: "إسلام صبحي (بدون نت ✓)", url: "./reciters/audio/islam-sobhi/", offline: true },
  { id: "minshawi", name: "محمد صديق المنشاوي (نت)", url: "https://mp3quran.net" },
  { id: "husary", name: "محمود خليل الحصري (نت)", url: "https://mp3quran.net" },
  { id: "abdulbasit", name: "عبد الباسط عبد الصمد (نت)", url: "https://mp3quran.net" },
  { id: "afasy", name: "مشاري راشد العفاسي (نت)", url: "https://mp3quran.net" },
  { id: "sudais", name: "عبد الرحمن السديس (نت)", url: "https://mp3quran.net" },
  { id: "shuraim", name: "سعود الشريم (نت)", url: "https://mp3quran.net" },
  { id: "maher", name: "ماهر المعيقلي (نت)", url: "https://mp3quran.net" },
  { id: "yasser", name: "ياسر الدوسري (نت)", url: "https://mp3quran.net" },
  { id: "qatami", name: "ناصر القطامي (نت)", url: "https://mp3quran.net" }
];

let quranData = null;
let currentReciter = reciters[0];
let currentSurahId = 1;
let ayahWeights = [];

function fmtTime(sec) {
  if (!sec || isNaN(sec)) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

async function initQuran() {
  const select = document.getElementById('reciter-select');
  if (select) {
    select.innerHTML = reciters.map((r, idx) => `<option value="${idx}">${r.name}</option>`).join('');
    select.addEventListener('change', (e) => {
      currentReciter = reciters[e.target.value];
      if (document.getElementById('page-reader').classList.contains('active')) {
        loadAudio(currentSurahId);
      }
    });
  }

  document.getElementById('mini-audio-bar')?.remove();
  const bar = document.createElement('div');
  bar.id = 'mini-audio-bar';
  bar.className = 'mini-player';
  bar.innerHTML = `
    <div style="display:flex; align-items:center; gap:10px; width:100%;">
      <button class="mini-btn play" id="mini-play-btn" style="padding:8px 14px; font-size:15px;" onclick="togglePlay()">⏸</button>
      <div style="flex:1;">
        <div style="display:flex; justify-content:space-between; font-size:11px; margin-bottom:4px;">
          <strong id="mini-title">السورة</strong>
          <span id="mini-time-display" style="direction:ltr;">00:00 / 00:00</span>
        </div>
        <input type="range" id="mini-seek-slider" min="0" max="1000" value="0" style="width:100%; accent-color:var(--accent); height:6px; cursor:pointer;" oninput="scrubAudio(this.value)">
      </div>
    </div>
  `;
  document.body.appendChild(bar);

  try {
    const res = await fetch('./quran_offline.json');
    quranData = await res.json();
    renderSurahs();
  } catch (e) {
    document.getElementById('surah-list').innerHTML = '<div class="card">تعذر تحميل ملف المصحف المحلي.</div>';
  }

  const player = document.getElementById('audio-player');
  if (player) {
    player.addEventListener('timeupdate', onAudioTick);
    player.addEventListener('play', () => {
      document.getElementById('mini-audio-bar')?.classList.add('visible');
      const btn = document.getElementById('mini-play-btn');
      if (btn) btn.innerText = '⏸';
    });
    player.addEventListener('pause', () => {
      const btn = document.getElementById('mini-play-btn');
      if (btn) btn.innerText = '▶';
    });
  }
}

function scrubAudio(val) {
  const player = document.getElementById('audio-player');
  if (!player || !player.duration) return;
  player.currentTime = (val / 1000) * player.duration;
  onAudioTick();
}

function renderSurahs(filter = "") {
  const list = document.getElementById('surah-list');
  if (!list || !quranData) return;

  const surahsArray = Object.values(quranData);
  list.innerHTML = surahsArray
    .filter(s => s.name.includes(filter))
    .map(s => `
      <div class="card surah-item" onclick="openSurah(${s.number})">
        <div>
          <strong>${s.number}. ${s.name}</strong>
          <div style="font-size:12px; color:var(--muted); margin-top:3px;">عدد الآيات: ${s.numberOfAyahs}</div>
        </div>
        <button class="btn-accent">فتح / استماع</button>
      </div>
    `).join('');
}

function pad3(num) {
  return String(num).padStart(3, '0');
}

function loadAudio(id) {
  const player = document.getElementById('audio-player');
  const reciterBadge = document.getElementById('reader-reciter');
  if (reciterBadge) reciterBadge.innerText = `القارئ: ${currentReciter.name}`;
  player.src = `${currentReciter.url}${pad3(id)}.ogg`;
  player.play().catch(() => {});
}

function openSurah(id) {
  if (!quranData || !quranData[id]) return;
  currentSurahId = id;
  const surah = quranData[id];
  
  document.getElementById('reader-title').innerText = surah.name;
  const miniTitle = document.getElementById('mini-title');
  if (miniTitle) miniTitle.innerText = surah.name;

  const textBox = document.getElementById('reader-text');

  // فصل البسملة عن بداية الآية الأولى في جميع السور ما عدا الفاتحة (1) والتوبة (9)
  let showBasmalaHeader = (id !== 1 && id !== 9);
  const processedAyahs = surah.ayahs.map((a, idx) => {
    let txt = (showBasmalaHeader && idx === 0 ? a.text.trim().split(/\s+/).slice(4).join(" ") : a.text.trim());
    if (showBasmalaHeader && idx === 0) {
      txt = txt.replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/, '')
               .replace(/^بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\s*/, '');
    }
    return { num: a.numberInSurah, text: txt };
  });

  // حساب وزن كل آية لتتحرك مع صوت الشيخ بدقة
  let totalWeight = 0;
  ayahWeights = processedAyahs.map(a => {
    const weight = a.text.length + 18;
    const start = totalWeight;
    totalWeight += weight;
    return { start, end: totalWeight };
  });
  ayahWeights.forEach(w => { w.start /= totalWeight; w.end /= totalWeight; });

  const basmalaHTML = showBasmalaHeader 
    ? `<div style="text-align:center; font-size:24px; font-weight:bold; color:var(--accent); margin:10px 0 20px; padding:10px; border-bottom:1px solid rgba(217,119,6,0.2);">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>` 
    : '';

  textBox.innerHTML = `
    ${basmalaHTML}
    <div style="padding-bottom: 90px;">
      ${processedAyahs.map((a, idx) => `
        <span id="ayah-el-${idx}" class="ayah-span" onclick="jumpToAyah(${idx})">
          ${a.text} ﴿${a.num}﴾
        </span>
      `).join(' ')}
    </div>
  `;

  openPage('page-reader');
  loadAudio(id);
}

function onAudioTick() {
  const player = document.getElementById('audio-player');
  if (!player || !player.duration) return;

  // 1. تحديث شريط التمرير والوقت
  const slider = document.getElementById('mini-seek-slider');
  const timeEl = document.getElementById('mini-time-display');
  if (slider) slider.value = Math.floor((player.currentTime / player.duration) * 1000);
  if (timeEl) timeEl.innerText = `${fmtTime(player.currentTime)} / ${fmtTime(player.duration)}`;

  // 2. تحديث تظليل الآية وتحريك الصفحة معها
  if (!ayahWeights.length) return;
  const startDelay = currentSurahId === 1 ? 1.5 : 4.0;
  const effectiveDur = Math.max(1, player.duration - startDelay - 1.5);
  const progress = Math.min(1, Math.max(0, player.currentTime - startDelay) / effectiveDur);

  const activeIdx = ayahWeights.findIndex(w => progress >= w.start && progress <= w.end);
  if (activeIdx !== -1) {
    const allSpans = document.querySelectorAll('.ayah-span');
    allSpans.forEach((el, i) => {
      if (i === activeIdx) {
        if (!el.classList.contains('active-ayah')) {
          el.classList.add('active-ayah');
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      } else {
        el.classList.remove('active-ayah');
      }
    });
  }
}

function jumpToAyah(idx) {
  const player = document.getElementById('audio-player');
  if (!player || !player.duration || !ayahWeights[idx]) return;
  const startDelay = currentSurahId === 1 ? 1.5 : 4.0;
  const effectiveDur = Math.max(1, player.duration - startDelay - 1.5);
  player.currentTime = startDelay + (ayahWeights[idx].start * effectiveDur);
  player.play().catch(() => {});
}

function togglePlay() {
  const player = document.getElementById('audio-player');
  if (!player) return;
  player.paused ? player.play() : player.pause();
}

document.addEventListener('DOMContentLoaded', initQuran);

// تحسين البحث عن السور ليتجاهل التشكيل والهمزات ويعمل بالاسم والرقم
window.renderSurahs = function(filter = "") {
  const list = document.getElementById('surah-list');
  if (!list || !quranData) return;
  const norm = s => String(s||"").replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[ٱأإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').trim();
  const q = norm(filter);
  const res = Object.values(quranData).filter(s => norm(s.name).includes(q) || String(s.number) === filter.trim());
  list.innerHTML = res.length ? res.map(s => `
    <div class="card surah-item" onclick="openSurah(${s.number})">
      <div><strong>${String(s.number).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])}. ${s.name}</strong>
      <div style="font-size:12px;color:var(--muted);margin-top:3px;">عدد الآيات: ${String(s.numberOfAyahs).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])}</div></div>
      <button class="btn-accent">فتح / استماع</button>
    </div>`).join('') : '<div class="card" style="text-align:center;color:var(--muted);">لا توجد سورة بهذا الاسم</div>';
};
if (quranData) renderSurahs();
