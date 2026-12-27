window.loopPointA = null;
window.loopPointB = null;
window.autoSilenceLoop = false;

// كاشف الصمت الحقيقي في صوت الشيخ إسلام صبحي لإعادة الآية عند سكتة الشيخ بالملي
let audioCtx = null, analyser = null, dataArray = null, silenceStart = null;

function setupSilenceDetector(player) {
  if (audioCtx) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
    const src = audioCtx.createMediaElementSource(player);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    src.connect(analyser);
    analyser.connect(audioCtx.destination);
    dataArray = new Uint8Array(analyser.frequencyBinCount);
  } catch (e) {}
}

document.addEventListener('DOMContentLoaded', () => {
  const player = document.getElementById('audio-player');
  if (!player) return;

  player.addEventListener('play', () => {
    setupSilenceDetector(player);
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  });

  // محرك فحص الموجة الصوتية 60 مرة في الثانية
  function monitorAudioLoop() {
    if (!player.paused && player.duration) {
      // 1. إذا حدد المستخدم نقطة بداية A ونهاية B يدوياً
      if (window.loopPointA !== null && window.loopPointB !== null && window.loopPointB > window.loopPointA) {
        if (player.currentTime >= window.loopPointB || player.currentTime < window.loopPointA - 0.1) {
          player.currentTime = window.loopPointA;
        }
      }
      // 2. تكرار الآية الذكي بكشف وقفة الشيخ الحقيقية (Silence Detection)
      else if (window.autoSilenceLoop && window.loopPointA !== null && analyser) {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        const avgVolume = sum / dataArray.length;

        // إذا مر أكثر من 1.5 ثانية من بداية الآية وسكت الشيخ للتنفس (وقفة رأس الآية)
        if (player.currentTime - window.loopPointA > 1.5 && avgVolume < 8) {
          if (!silenceStart) silenceStart = performance.now();
          else if (performance.now() - silenceStart > 350) { // سكتة 0.35 ثانية = انتهت الآية
            player.currentTime = window.loopPointA;
            silenceStart = null;
          }
        } else {
          silenceStart = null;
        }
      }
    }
    requestAnimationFrame(monitorAudioLoop);
  }
  requestAnimationFrame(monitorAudioLoop);

  // ترقية النافذة العائمة لتصبح بتصميم Samsung One UI الحقيقي
  setTimeout(() => {
    const bar = document.getElementById('mini-audio-bar');
    if (!bar) return;

    bar.style.borderRadius = '28px';
    bar.style.background = 'rgba(18, 24, 38, 0.94)';
    bar.style.border = '1px solid rgba(255, 255, 255, 0.14)';
    bar.style.boxShadow = '0 14px 35px rgba(0, 0, 0, 0.45)';
    bar.style.padding = '10px 16px 14px';

    // استبدال الشريط العلوي بمقبض Samsung One UI المنحني الأنيق
    const oldHandle = bar.firstElementChild;
    if (oldHandle) {
      oldHandle.innerHTML = `
        <div style="display:flex; align-items:center; gap:6px;">
          <button id="oneui-dock-btn" title="ركن جانبي" style="background:rgba(255,255,255,0.14); color:#fff; border:none; border-radius:50%; width:26px; height:26px; font-size:12px; cursor:pointer;">◧</button>
          <button id="oneui-min-btn" title="تصغير" style="background:rgba(255,255,255,0.14); color:#fff; border:none; border-radius:50%; width:26px; height:26px; font-size:14px; cursor:pointer;">−</button>
        </div>
        <div style="width:42px; height:5px; background:rgba(255,255,255,0.35); border-radius:10px;" title="اسحب للتحريك"></div>
        <button id="oneui-close-btn" title="إغلاق" style="background:rgba(239,68,68,0.85); color:#fff; border:none; border-radius:50%; width:26px; height:26px; font-size:12px; cursor:pointer;">✕</button>
      `;

      document.getElementById('oneui-dock-btn').onclick = () => {
        const tab = document.getElementById('samsung-edge-tab');
        if (tab) { bar.style.display = 'none'; tab.style.display = 'flex'; }
      };
      document.getElementById('oneui-min-btn').onclick = () => {
        const bub = document.getElementById('floating-mini-bubble');
        if (bub) { bar.style.display = 'none'; bub.style.display = 'flex'; }
      };
      document.getElementById('oneui-close-btn').onclick = () => {
        player.pause();
        bar.style.display = 'none';
      };
    }

    // تحديث زر "تكرار آية" ليعمل بكشف سكتة الشيخ الحقيقية + زر A-B للتثبيت اليدوي
    const btnAyah = document.getElementById('btn-repeat-ayah');
    if (btnAyah) {
      btnAyah.innerText = 'تكرار الآية 🎯';
      btnAyah.onclick = () => {
        window.autoSilenceLoop = !window.autoSilenceLoop;
        window.noorRepeatAyah = false; // إيقاف الحساب التقديري القديم
        window.loopPointB = null;
        if (window.autoSilenceLoop) {
          window.loopPointA = Math.max(0, player.currentTime - 0.3);
          btnAyah.style.background = '#16a34a';
          btnAyah.innerText = 'مفعل (بصوت الشيخ) 🔁';
        } else {
          window.loopPointA = null;
          btnAyah.style.background = 'rgba(255,255,255,0.15)';
          btnAyah.innerText = 'تكرار الآية 🎯';
        }
      };
    }
  }, 1200);
});
