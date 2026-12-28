(function(){
  let notifiedKey = "";
  const toEn = s => String(s).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));

  function speakAlert(prayerName) {
    try {
      const msg = new SpeechSynthesisUtterance("اقتربت صلاة " + prayerName);
      msg.lang = "ar-SA";
      msg.rate = 0.95;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(msg);
    } catch(e) {}
  }

  function showPreAlert(prayerName) {
    speakAlert(prayerName);
    document.getElementById("pre-prayer-toast")?.remove();
    const t = document.createElement("div");
    t.id = "pre-prayer-toast";
    t.style.cssText = "position:fixed;top:16px;left:16px;right:16px;background:#1e293b;color:#fff;padding:14px 18px;border-radius:16px;display:flex;justify-content:space-between;align-items:center;z-index:3500;box-shadow:0 10px 25px rgba(0,0,0,0.35);border:1px solid #f59e0b;";
    t.innerHTML = `<div><strong style="color:#fde047;font-size:15px;">⏳ اقتربت صلاة ${prayerName}</strong><div style="font-size:12px;opacity:0.9;margin-top:2px;">متبقي ١٥ دقيقة على الأذان</div></div><button onclick="this.parentElement.remove()" style="background:#334155;color:#fff;border:none;border-radius:10px;padding:6px 12px;font-weight:bold;">حسناً</button>`;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 25000);
  }

  setInterval(() => {
    const boxes = document.querySelectorAll("#prayers-grid .prayer-box");
    if (boxes.length < 5) return;
    const now = new Date();
    const curMin = now.getHours() * 60 + now.getMinutes();

    boxes.forEach((box, idx) => {
      const m = toEn(box.innerText).match(/(\d{1,2}):(\d{2})/);
      if (!m) return;
      let h = parseInt(m[1], 10), min = parseInt(m[2], 10);
      if (idx >= 2 && h < 12) h += 12;
      if (idx === 1 && h < 10) h += 12;
      const targetMin = h * 60 + min;
      const key = `pre_${now.toDateString()}_${idx}`;

      if (targetMin - curMin === 15 && notifiedKey !== key) {
        notifiedKey = key;
        const name = box.querySelector("div, span, strong")?.innerText?.trim() || "الصلاة";
        showPreAlert(name);
      }
    });
  }, 15000);
})();
