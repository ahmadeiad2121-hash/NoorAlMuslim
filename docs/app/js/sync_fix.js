let syncSpeedFactor = 1.0; // معامل ضبط سرعة التظليل (كلما قل أصبح أبطأ)

window.openSurah = function(id) {
  if (!quranData || !quranData[id]) return;
  currentSurahId = id;
  const surah = quranData[id];
  
  document.getElementById('reader-title').innerText = surah.name;
  const miniTitle = document.getElementById('mini-title');
  if (miniTitle) miniTitle.innerText = surah.name;

  const textBox = document.getElementById('reader-text');
  const showBasmalaHeader = (id !== 1 && id !== 9);

  const processedAyahs = surah.ayahs.map((a, idx) => {
    let txt = a.text.trim();
    if (showBasmalaHeader && idx === 0) {
      txt = txt.split(/\s+/).slice(4).join(' ');
    }
    return { num: toArDigits(a.numberInSurah), text: txt };
  });

  // حساب زمن تقريبي واقعي للترتيل البطيء المتأني (مع حساب المدود والوقفات)
  let totalWeight = 0;
  ayahWeights = processedAyahs.map(a => {
    const cleanLen = a.text.replace(/[\u064B-\u065F\u0670]/g, '').length;
    const weight = (cleanLen * 1.35) + 35; // إعطاء وقت كافٍ للوقف والتنفس والمدود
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
    <div style="padding-bottom: 110px;">
      ${processedAyahs.map((a, idx) => `
        <span id="ayah-el-${idx}" class="ayah-span" onclick="jumpToAyah(${idx})">
          ${a.text} ﴿${a.num}﴾
        </span>
      `).join(' ')}
    </div>
  `;

  openPage('page-reader');
  loadAudio(id);
};

window.onAudioTick = function() {
  const player = document.getElementById('audio-player');
  if (!player || !player.duration || isDraggingSlider) return;

  const slider = document.getElementById('mini-seek-slider');
  const timeEl = document.getElementById('mini-time-display');
  if (slider) slider.value = Math.floor((player.currentTime / player.duration) * 1000);
  if (timeEl) timeEl.innerText = `${fmtTime(player.currentTime)} / ${fmtTime(player.duration)}`;

  if (!ayahWeights.length) return;
  const startDelay = currentSurahId === 1 ? 2.5 : 5.5; // انتظار الاستعاذة والبسملة في البداية
  const effectiveDur = Math.max(1, player.duration - startDelay);
  const progress = Math.min(1, Math.max(0, (player.currentTime - startDelay) * syncSpeedFactor) / effectiveDur);

  const activeIdx = ayahWeights.findIndex(w => progress >= w.start && progress <= w.end);
  if (activeIdx !== -1) {
    document.querySelectorAll('.ayah-span').forEach((el, i) => {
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
};
