window.ayahEndPad = 1.2; // إعطاء 1.2 ثانية إضافية تلقائياً لإكمال الكلمة الأخيرة والوقف عليها

window.loadExactTimings = async function(surahId) {
  window.noorExactTimings = null;
  const cacheKey = `noor_exact_v3_${surahId}`;
  const cached = localStorage.getItem(cacheKey);
  if (cached) {
    window.noorExactTimings = JSON.parse(cached);
    return;
  }
  try {
    const res = await fetch(`https://quran.com{surahId}?segments=true`);
    const data = await res.json();
    const file = data?.audio_file;
    if (file && file.timestamps && file.timestamps.length) {
      const totalMs = file.timestamps[file.timestamps.length - 1].timestamp_to;
      const ratios = file.timestamps.map(v => ({
        startRatio: v.timestamp_from / totalMs,
        endRatio: v.timestamp_to / totalMs
      }));
      window.noorExactTimings = ratios;
      localStorage.setItem(cacheKey, JSON.stringify(ratios));
    }
  } catch (e) {}
};

// الإبقاء على هامش الأمان 1.2 ثانية عند تفعيل تكرار الآية حتى لا يقطع آخر كلمة أبداً
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    const btnAyah = document.getElementById('btn-repeat-ayah');
    if (btnAyah) {
      const prevClick = btnAyah.onclick;
      btnAyah.onclick = () => {
        if (prevClick) prevClick();
        window.ayahEndPad = 1.2;
      };
    }
  }, 1200);
});
