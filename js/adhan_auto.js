(function(){
  let unlocked = false, lastPlayed = "";
  const adhanSrc = "./reciters/audio/islam-sobhi/adhan.mp3";
  const fallbackSrc = "https://aladhan.com";

  function getAudio() {
    let a = document.getElementById("adhan-player");
    if (!a) { a = document.createElement("audio"); a.id = "adhan-player"; document.body.appendChild(a); }
    if (!a.src) a.src = adhanSrc;
    a.onerror = () => { if (a.src !== fallbackSrc) a.src = fallbackSrc; };
    return a;
  }

  // فك قفل الصوت في المتصفح مع أول لمسة للشاشة
  const unlock = () => {
    if (unlocked) return;
    const a = getAudio();
    a.muted = true;
    a.play().then(() => { a.pause(); a.currentTime = 0; a.muted = false; unlocked = true; }).catch(() => {});
  };
  document.addEventListener("touchstart", unlock, { passive: true });
  document.addEventListener("click", unlock, { passive: true });

  const toEn = s => String(s).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));

  function playAdhanNow(name) {
    const a = getAudio();
    a.muted = false; a.volume = 1; a.currentTime = 0;
    a.play().catch(() => {});
    document.getElementById("adhan-toast")?.remove();
    const t = document.createElement("div");
    t.id = "adhan-toast";
    t.style.cssText = "position:fixed;top:16px;left:16px;right:16px;background:#0f172a;color:#fff;padding:14px 18px;border-radius:16px;display:flex;justify-content:space-between;align-items:center;z-index:3000;box-shadow:0 10px 25px rgba(0,0,0,0.35);border:1px solid var(--accent);";
    t.innerHTML = `<div><strong style="color:#fde047;">حان الآن موعد أذان ${name}</strong><div style="font-size:12px;opacity:0.85;">حي على الصلاة</div></div><button onclick="document.getElementById('adhan-player').pause();this.parentElement.remove();" style="background:#ef4444;color:#fff;border:none;border-radius:10px;padding:6px 12px;font-weight:bold;">إيقاف</button>`;
    document.body.appendChild(t);
  }

  // فحص وقت الصلاة كل 5 ثوانٍ بدقة (نظام 24 ساعة)
  setInterval(() => {
    const boxes = document.querySelectorAll("#prayers-grid .prayer-box");
    if (boxes.length < 5) return;
    const now = new Date();
    const curMin = now.getHours() * 60 + now.getMinutes();

    boxes.forEach((box, idx) => {
      const m = toEn(box.innerText).match(/(\d{1,2}):(\d{2})/);
      if (!m) return;
      let h = parseInt(m[1], 10), min = parseInt(m[2], 10);
      if (idx >= 2 && h < 12) h += 12; // العصر والمغرب والعشاء مساءً
      if (idx === 1 && h < 10) h += 12; // الظهر
      const targetMin = h * 60 + min;
      const key = `${now.toDateString()}_${idx}`;

      if (curMin === targetMin && lastPlayed !== key) {
        lastPlayed = key;
        const name = box.querySelector("div, span, strong")?.innerText || "الصلاة";
        playAdhanNow(name);
      }
    });
  }, 5000);
})();
