window.noorRepeatAyah = false;
window.noorLockedIdx = -1;
window.noorCurrentIdx = 0;
window.noorWeights = [];

function computeAyahWeights() {
  const spans = Array.from(document.querySelectorAll('.ayah-span'));
  if (!spans.length) return [];
  let totalW = 0;
  const weights = spans.map(el => {
    const len = el.innerText.replace(/[\u064B-\u065F\u0670]/g, '').length;
    const w = (len * 1.3) + 30;
    const start = totalW;
    totalW += w;
    return { start, end: totalW };
  });
  weights.forEach(w => { w.start /= totalW; w.end /= totalW; });
  window.noorWeights = weights;
  return weights;
}

document.addEventListener('DOMContentLoaded', () => {
  const player = document.getElementById('audio-player');
  if (!player) return;

  // ربط زر تكرار الآية مباشرة
  setTimeout(() => {
    const btnAyah = document.getElementById('btn-repeat-ayah');
    if (btnAyah) {
      btnAyah.onclick = () => {
        window.noorRepeatAyah = !window.noorRepeatAyah;
        window.noorLockedIdx = window.noorRepeatAyah ? window.noorCurrentIdx : -1;
        btnAyah.style.background = window.noorRepeatAyah ? '#16a34a' : 'rgba(255,255,255,0.15)';
        btnAyah.innerText = window.noorRepeatAyah ? `آية ${toArDigits(window.noorLockedIdx + 1)} 🔁` : 'تكرار آية';
      };
    }
  }, 800);

  // فحص دقيق كل 200 مللي ثانية لضمان التظليل وتكرار الآية بدقة 100%
  setInterval(() => {
    if (player.paused || !player.duration) return;
    const spans = Array.from(document.querySelectorAll('.ayah-span'));
    if (!spans.length) return;
    if (window.noorWeights.length !== spans.length) computeAyahWeights();

    const startDelay = (typeof currentSurahId !== 'undefined' && currentSurahId === 1) ? 2.0 : 5.0;
    const effectiveDur = Math.max(1, player.duration - startDelay);

    // 1. إذا كان تكرار الآية مفعلاً
    if (window.noorRepeatAyah && window.noorLockedIdx >= 0 && window.noorWeights[window.noorLockedIdx]) {
      const w = window.noorWeights[window.noorLockedIdx];
      const sSec = startDelay + (w.start * effectiveDur);
      const eSec = startDelay + (w.end * effectiveDur);

      if (player.currentTime >= eSec - 0.1 || player.currentTime < sSec - 0.3) {
        player.currentTime = sSec;
      }
      spans.forEach((el, i) => el.classList.toggle('active-ayah', i === window.noorLockedIdx));
      return;
    }

    // 2. الوضع العادي: تظليل الآية الحالية وتحريك الصفحة معها
    const progress = Math.min(1, Math.max(0, player.currentTime - startDelay) / effectiveDur);
    const activeIdx = window.noorWeights.findIndex(w => progress >= w.start && progress <= w.end);

    if (activeIdx !== -1) {
      window.noorCurrentIdx = activeIdx;
      spans.forEach((el, i) => {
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
  }, 200);
});
