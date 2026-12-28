(function(){
  const reciters = [
    { name: "الشيخ إسلام صبحي", offline: true, url: "reciters/audio/islam-sobhi/" },
    { name: "الشيخ محمد صديق المنشاوي", offline: false, url: "https://mp3quran.net" },
    { name: "الشيخ محمود خليل الحصري", offline: false, url: "https://mp3quran.net" },
    { name: "الشيخ عبد الباسط عبد الصمد", offline: false, url: "https://mp3quran.net" },
    { name: "الشيخ مصطفى إسماعيل", offline: false, url: "https://mp3quran.net" },
    { name: "الشيخ مشاري راشد العفاسي", offline: false, url: "https://mp3quran.net" },
    { name: "الشيخ ماهر المعيقلي", offline: false, url: "https://mp3quran.net" },
    { name: "الشيخ عبد الرحمن السديس", offline: false, url: "https://mp3quran.net" },
    { name: "الشيخ سعود الشريم", offline: false, url: "https://mp3quran.net" },
    { name: "الشيخ ياسر الدوسري", offline: false, url: "https://mp3quran.net" },
    { name: "الشيخ ناصر القطامي", offline: false, url: "https://mp3quran.net" },
    { name: "الشيخ سعد الغامدي", offline: false, url: "https://mp3quran.net" },
    { name: "الشيخ فارس عباد", offline: false, url: "https://mp3quran.net" },
    { name: "الشيخ أحمد العجمي", offline: false, url: "https://mp3quran.net" },
    { name: "الشيخ محمود علي البنا", offline: false, url: "https://mp3quran.net" }
  ];

  let current = reciters[0];
  let lastSurahNum = "001";

  function buildCustomDropdown() {
    const sel = document.querySelector("#page-quran select, #reciter-select");
    if (!sel || document.getElementById("custom-reciter-box")) return;
    sel.style.display = "none";

    const box = document.createElement("div");
    box.id = "custom-reciter-box";
    box.style.cssText = "position:relative;margin-bottom:10px;width:100%;";
    box.innerHTML = `
      <button id="reciter-btn" type="button" style="width:100%;background:var(--card,#1e293b);color:var(--text,#fff);border:1.5px solid #f59e0b;border-radius:14px;padding:11px 14px;display:flex;justify-content:space-between;align-items:center;font-weight:bold;font-size:14px;cursor:pointer;">
        <span id="reciter-btn-label">🎙️ ${current.name} <small style="background:#16a34a;color:#fff;padding:2px 7px;border-radius:8px;font-size:10px;margin-right:6px;">بدون نت</small></span>
        <span>▾</span>
      </button>
      <div id="reciter-menu" style="display:none;position:absolute;top:110%;left:0;right:0;max-height:260px;overflow-y:auto;background:var(--card,#1e293b);border:1.5px solid var(--border,#334155);border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,0.45);z-index:2500;">
        ${reciters.map((r, i) => `
          <div onclick="selectProReciter(${i})" style="padding:11px 14px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.06);cursor:pointer;font-size:13px;">
            <span style="font-weight:bold;">${r.name}</span>
            <span style="background:${r.offline ? '#16a34a' : '#0284c7'};color:#fff;padding:2px 8px;border-radius:8px;font-size:10px;flex-shrink:0;">${r.offline ? 'بدون نت' : 'يحتاج نت'}</span>
          </div>
        `).join("")}
      </div>
    `;
    sel.parentNode.insertBefore(box, sel);

    document.getElementById("reciter-btn").onclick = (e) => {
      e.stopPropagation();
      const m = document.getElementById("reciter-menu");
      m.style.display = m.style.display === "none" ? "block" : "none";
    };
    document.addEventListener("click", () => {
      const m = document.getElementById("reciter-menu");
      if (m) m.style.display = "none";
    });
  }

  function getAudioUrl(reciter, num) {
    return reciter.offline ? (reciter.url + num + ".ogg") : (reciter.url + num + ".mp3");
  }

  window.selectProReciter = function(idx) {
    current = reciters[idx];
    const badge = current.offline
      ? `<small style="background:#16a34a;color:#fff;padding:2px 7px;border-radius:8px;font-size:10px;margin-right:6px;">بدون نت</small>`
      : `<small style="background:#0284c7;color:#fff;padding:2px 7px;border-radius:8px;font-size:10px;margin-right:6px;">يحتاج نت</small>`;
    document.getElementById("reciter-btn-label").innerHTML = `🎙️ ${current.name} ${badge}`;
    document.getElementById("reciter-menu").style.display = "none";

    const audio = document.querySelector("audio:not(#adhan-player)");
    if (audio) {
      const m = (audio.src || "").match(/(\d{3})\.(ogg|mp3)/);
      if (m) lastSurahNum = m[1];
      audio.removeAttribute("crossorigin");
      audio.src = getAudioUrl(current, lastSurahNum);
      audio.load();
      audio.play().catch(() => {
        if (!current.offline && !navigator.onLine) {
          alert("⚠️ يرجى الاتصال بالإنترنت للاستماع لتلاوة " + current.name);
        }
      });
    }
  };

  const origSrcDesc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
  if (origSrcDesc && origSrcDesc.set) {
    Object.defineProperty(HTMLMediaElement.prototype, "src", {
      set: function(val) {
        if (this.id !== "adhan-player" && typeof val === "string") {
          const m = val.match(/(\d{3})\.(ogg|mp3)/);
          if (m) {
            lastSurahNum = m[1];
            val = getAudioUrl(current, lastSurahNum);
          }
          this.removeAttribute("crossorigin");
        }
        origSrcDesc.set.call(this, val);
      },
      get: origSrcDesc.get
    });
  }

  setInterval(buildCustomDropdown, 500);
})();
