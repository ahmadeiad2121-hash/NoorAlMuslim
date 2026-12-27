let repeatSingleAyah = false;
let lockedAyahIdx = -1;
let currentActiveAyahIdx = 0;

// تحسين لون التظليل ليكون واضحاً ومريحاً للعين
const styleTag = document.createElement('style');
styleTag.innerHTML = `
  .ayah-span.active-ayah {
    background-color: rgba(217, 119, 6, 0.28) !important;
    color: #b45309 !important;
    border-radius: 8px !important;
    padding: 2px 6px !important;
    box-shadow: 0 0 0 1px rgba(217, 119, 6, 0.4);
  }
  body.dark-mode .ayah-span.active-ayah {
    background-color: rgba(245, 158, 11, 0.3) !important;
    color: #fde047 !important;
  }
`;
document.head.appendChild(styleTag);

// تحديث منطق التظليل وتكرار الآية
window.onAudioTick = function() {
  const player = document.getElementById('audio-player');
  if (!player || !player.duration || isDraggingSlider) return;

  const slider = document.getElementById('mini-seek-slider');
  if (slider) slider.value = Math.floor((player.currentTime / player.duration) * 1000);

  if (!ayahWeights.length) return;
  const startDelay = currentSurahId === 1 ? 2.0 : 5.0;
  const effectiveDur = Math.max(1, player.duration - startDelay);
  const progress = Math.min(1, Math.max(0, player.currentTime - startDelay) / effectiveDur);

  // إذا كان تكرار الآية مفعلاً، أعد الصوت لبداية الآية المقفولة فور نهايتها
  if (repeatSingleAyah && lockedAyahIdx !== -1 && ayahWeights[lockedAyahIdx]) {
    const w = ayahWeights[lockedAyahIdx];
    const startSec = startDelay + (w.start * effectiveDur);
    const endSec = startDelay + (w.end * effectiveDur);
    if (player.currentTime >= endSec - 0.15 || player.currentTime < startSec - 0.5) {
      player.currentTime = startSec;
    }
    highlightSpecificAyah(lockedAyahIdx);
    return;
  }

  const activeIdx = ayahWeights.findIndex(w => progress >= w.start && progress <= w.end);
  if (activeIdx !== -1) {
    currentActiveAyahIdx = activeIdx;
    highlightSpecificAyah(activeIdx);
  }
};

function highlightSpecificAyah(idx) {
  document.querySelectorAll('.ayah-span').forEach((el, i) => {
    if (i === idx) {
      if (!el.classList.contains('active-ayah')) {
        el.classList.add('active-ayah');
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } else {
      el.classList.remove('active-ayah');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    const bar = document.getElementById('mini-audio-bar');
    const tools = document.getElementById('custom-audio-tools');
    if (!bar) return;

    // 1. تفعيل مقبض الست نقاط لتكبير وتصغير حجم اللوحة العائمة
    const handleSpan = bar.querySelector('span');
    if (handleSpan) {
      handleSpan.innerHTML = `<span id="resize-dots" style="cursor:ew-resize; padding:2px 6px; background:rgba(255,255,255,0.15); border-radius:4px; margin-left:6px;" title="اسحب لتغيير الحجم">⠿</span> اسحب للتحريك`;
      const dots = document.getElementById('resize-dots');
      let startX, startW;
      dots.addEventListener('touchstart', (e) => {
        e.stopPropagation();
        startX = e.touches[0].clientX;
        startW = bar.offsetWidth;
      }, { passive: true });
      dots.addEventListener('touchmove', (e) => {
        e.stopPropagation();
        const dx = startX - e.touches[0].clientX;
        const newW = Math.max(220, Math.min(window.innerWidth - 20, startW + dx));
        bar.style.width = newW + 'px';
        bar.style.right = 'auto';
      }, { passive: true });
    }

    // 2. إضافة زر "تكرار الآية" داخل شريط الأدوات
    if (tools && !document.getElementById('btn-repeat-ayah')) {
      const btnAyah = document.createElement('button');
      btnAyah.id = 'btn-repeat-ayah';
      btnAyah.className = 'mini-btn';
      btnAyah.style.flex = '1';
      btnAyah.innerText = 'تكرار آية';
      btnAyah.onclick = () => {
        repeatSingleAyah = !repeatSingleAyah;
        lockedAyahIdx = repeatSingleAyah ? currentActiveAyahIdx : -1;
        btnAyah.style.background = repeatSingleAyah ? '#16a34a' : 'rgba(255,255,255,0.15)';
        btnAyah.innerText = repeatSingleAyah ? `آية ${toArDigits(lockedAyahIdx + 1)} 🔁` : 'تكرار آية';
      };
      tools.appendChild(btnAyah);
    }
  }, 600);
});
