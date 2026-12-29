window.noorExactTimings = null;

// جلب التوقيت الدقيق لكل آية بالمللي ثانية وحفظه في الجهاز للأوفلاين
async function loadExactTimings(surahId) {
  window.noorExactTimings = null;
  const cacheKey = `noor_timings_${surahId}`;
  const cached = localStorage.getItem(cacheKey);
  if (cached) {
    window.noorExactTimings = JSON.parse(cached);
    return;
  }
  try {
    // جلب توقيتات الآيات الدقيقة للسورة
    const res = await fetch(`https://qurancdn.com{surahId}&segments=true`);
    const data = await res.json();
    const file = data?.audio_files?.[0];
    if (file && file.verse_timings && file.duration) {
      const totalApiMs = file.duration;
      const ratios = file.verse_timings.map(v => ({
        startRatio: v.timestamp_from / totalApiMs,
        endRatio: v.timestamp_to / totalApiMs
      }));
      window.noorExactTimings = ratios;
      localStorage.setItem(cacheKey, JSON.stringify(ratios));
    }
  } catch (e) {}
}

// ربط جلب التوقيت الدقيق عند فتح أي سورة
const origOpenSurah = window.openSurah;
window.openSurah = function(id) {
  loadExactTimings(id);
  if (typeof origOpenSurah === 'function') origOpenSurah(id);
};

// تحديث محرك التظليل وتكرار الآية ليستخدم التوقيت الفعلي الدقيق
document.addEventListener('DOMContentLoaded', () => {
  const player = document.getElementById('audio-player');
  if (!player) return;

  setInterval(() => {
    if (player.paused || !player.duration) return;
    const spans = Array.from(document.querySelectorAll('.ayah-span'));
    if (!spans.length) return;

    let weights = window.noorExactTimings;
    let startDelay = 0;

    // إذا لم تتوفر التوقيتات الدقيقة بعد، استخدم الحساب التقديري كبديل مؤقت
    if (!weights || weights.length !== spans.length) {
      if (window.noorWeights.length !== spans.length && typeof computeAyahWeights === 'function') {
        computeAyahWeights();
      }
      weights = window.noorWeights.map(w => ({ startRatio: w.start, endRatio: w.end }));
      startDelay = (typeof currentSurahId !== 'undefined' && currentSurahId === 1) ? 2.0 : 5.0;
    }

    const effectiveDur = Math.max(1, player.duration - startDelay);
    const curRatio = Math.max(0, player.currentTime - startDelay) / effectiveDur;

    // تكرار الآية الواحدة بدقة تامة
    if (window.noorRepeatAyah && window.noorLockedIdx >= 0 && weights[window.noorLockedIdx]) {
      const w = weights[window.noorLockedIdx];
      const sSec = startDelay + (w.startRatio * effectiveDur);
      const eSec = startDelay + (w.endRatio * effectiveDur);
      if (player.currentTime >= eSec - 0.08 || player.currentTime < sSec - 0.25) {
        player.currentTime = sSec;
      }
      spans.forEach((el, i) => el.classList.toggle('active-ayah', i === window.noorLockedIdx));
      return;
    }

    // تظليل الآية الحالية في نفس لحظة نطق الشيخ
    const activeIdx = weights.findIndex(w => curRatio >= w.startRatio && curRatio <= w.endRatio);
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
  }, 100); // فحص كل 100 مللي ثانية لاستجابة فورية
});
