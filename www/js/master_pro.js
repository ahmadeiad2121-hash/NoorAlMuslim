(function(){
  window.applyTheme = function(t) {
    if (t) {
      localStorage.setItem("noor_theme", t);
      localStorage.setItem("noor_theme_locked", t === "dynamic" ? "0" : "1");
    }
    const cur = localStorage.getItem("noor_theme") || "dynamic";
    const hr = new Date().getHours();

    let mode = cur;
    if (cur === "dynamic") {
      if (hr >= 4 && hr < 7) mode = "dawn";
      else if (hr >= 7 && hr < 16) mode = "light";
      else if (hr >= 16 && hr < 19) mode = "sunset";
      else mode = "dark";
    }

    const palettes = {
      dawn:   { bg:"#f1f5f9", card:"#ffffff", text:"#0f172a", border:"#cbd5e1", isDark: false },
      light:  { bg:"#f1f5f9", card:"#ffffff", text:"#0f172a", border:"#cbd5e1", isDark: false },
      sunset: { bg:"#090d16", card:"#162032", text:"#f8fafc", border:"#26354d", isDark: true },
      eye:    { bg:"#f5f0e6", card:"#fcfaf5", text:"#2c2419", border:"#dcd3c2", isDark: false },
      dark:   { bg:"#090d16", card:"#162032", text:"#f8fafc", border:"#26354d", isDark: true }
    };
    const map = palettes[mode] || palettes.dark;

    localStorage.setItem("theme", map.isDark ? "dark" : "light");
    document.body.classList.remove("dark", "dark-mode", "night-mode", "light", "light-mode");
    document.body.classList.add(map.isDark ? "dark-mode" : "light-mode");
    document.documentElement.setAttribute("data-theme", mode);
    document.documentElement.style.setProperty("--bg", map.bg);
    document.documentElement.style.setProperty("--card", map.card);
    document.documentElement.style.setProperty("--text", map.text);

    // تحديد بانر المسجد العلوي لاستثنائه من التلوين وإزالة أي بطاقة تسللت بداخله
    const heroBox = Array.from(document.querySelectorAll("main > div, section > div")).find(d => (d.innerText || "").includes("الصلاة القادمة"));
    if (heroBox) heroBox.querySelectorAll(".cloud-user-card").forEach(x => x.remove());

    document.querySelectorAll("main div, section div").forEach(el => {
      if (
        (heroBox && (el === heroBox || heroBox.contains(el))) ||
        el.id === "hero-card" || el.closest("#hero-card") ||
        el.classList.contains("hero-card") || el.closest(".hero-card") ||
        el.classList.contains("cloud-user-card") || el.closest(".cloud-user-card") ||
        el.closest("#set-scr") || el.closest("#fancy-studio-modal") || el.closest("#mod-cm")
      ) return;

      const bg = getComputedStyle(el).backgroundColor;
      const isCardBox = el.classList.contains("prayer-card") || el.classList.contains("qibla-banner") ||
                        el.classList.contains("shuruq-bar") || el.classList.contains("quick-card") ||
                        el.classList.contains("surah-card") ||
                        bg === "rgb(15, 23, 42)" || bg === "rgb(22, 32, 50)" || bg === "rgb(30, 41, 59)" ||
                        bg === "rgb(255, 255, 255)" || bg === "rgb(248, 250, 252)" || bg === "rgb(240, 249, 255)" ||
                        bg === "rgb(255, 251, 235)" || bg === "rgb(251, 246, 235)";
      if (isCardBox) {
        el.style.setProperty("background", map.card, "important");
        el.style.setProperty("background-color", map.card, "important");
        el.style.setProperty("color", map.text, "important");
        el.style.setProperty("border", "1px solid " + map.border, "important");
        if (el.closest(".cloud-user-card") || (el.getAttribute("style") || "").includes("gradient")) return; el.querySelectorAll("*").forEach(ch => {
          if (!ch.closest("svg")) ch.style.setProperty("color", map.text, "important");
        });
      }
    });

    let st = document.getElementById("noor-theme-override");
    if (!st) { st = document.createElement("style"); st.id = "noor-theme-override"; document.head.appendChild(st); }
    st.innerHTML = `
      html, body, #app, main, .page, section, #set-scr { background: ${map.bg} !important; color: ${map.text} !important; }
      body { padding-top: max(env(safe-area-inset-top), 24px) !important; }
      #set-scr > div > div { background: ${map.card} !important; color: ${map.text} !important; border: 1px solid ${map.border} !important; }
      #set-scr label, #set-scr span, #set-scr div { color: ${map.text} !important; }
      #close-settings-btn, #pro-rec-btn button, #rec-open, #sync-m, #sync-p {
        background: ${map.card} !important; color: ${map.text} !important; border: 1.5px solid #f59e0b !important;
      }
      #set-scr input[type="text"], #set-scr input[type="email"] {
        background: rgba(128,128,128,0.16) !important; color: ${map.text} !important; border: 1.5px solid #f59e0b !important;
      }
      nav, .bottom-nav, #samsung-dock { background: ${map.card} !important; border-top: 1px solid ${map.border} !important; }
      nav *, .bottom-nav * { color: ${map.text} !important; }
    `;
  };
  applyTheme();
  setInterval(() => { applyTheme(); }, 500);

  function toast(msg) {
    const t = document.createElement("div");
    t.style.cssText = "position:fixed;bottom:85px;left:50%;transform:translateX(-50%);background:#16a34a;color:#fff;padding:10px 20px;border-radius:20px;font-size:13px;font-weight:bold;z-index:2147483647;box-shadow:0 6px 20px rgba(0,0,0,0.4);";
    t.innerText = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2400);
  }

  const cdn = "https://cdn.islamic" + ".network/quran/audio-surah/128/";
  const reciters = new Array(
    { name: "الشيخ إسلام صبحي", off: 1, url: "reciters/audio/islam-sobhi/" },
    { name: "الشيخ محمد صديق المنشاوي", off: 0, url: cdn + "ar.minshawi/" },
    { name: "الشيخ محمود خليل الحصري", off: 0, url: cdn + "ar.husary/" },
    { name: "الشيخ عبد الباسط عبد الصمد", off: 0, url: cdn + "ar.abdulbasitmurattal/" },
    { name: "الشيخ مشاري راشد العفاسي", off: 0, url: cdn + "ar.alafasy/" },
    { name: "الشيخ ماهر المعيقلي", off: 0, url: cdn + "ar.mahermuaiqly/" },
    { name: "الشيخ عبد الرحمن السديس", off: 0, url: cdn + "ar.abdurrahmaansudais/" },
    { name: "الشيخ سعود الشريم", off: 0, url: cdn + "ar.saoodshuraym/" },
    { name: "الشيخ ياسر الدوسري", off: 0, url: cdn + "ar.yasseraldossari/" },
    { name: "الشيخ ناصر القطامي", off: 0, url: cdn + "ar.nasseralqatami/" },
    { name: "الشيخ سعد الغامدي", off: 0, url: cdn + "ar.saadalghamdi/" },
    { name: "الشيخ فارس عباد", off: 0, url: cdn + "ar.faresabbad/" },
    { name: "الشيخ أحمد العجمي", off: 0, url: cdn + "ar.ahmedajamy/" },
    { name: "الشيخ محمود علي البنا", off: 0, url: cdn + "ar.mahmoudalibanna/" },
    { name: "الشيخ هاني الرفاعي", off: 0, url: cdn + "ar.hanirifai/" }
  );
  window._curRec = reciters.at(0);
  window._syncOffset = Number(localStorage.getItem("noor_sync_offset") || "0");

  function resolveReciterUrl(val) {
    if (typeof val !== "string" || !window._curRec) return val;
    const m = val.match(/(\d{3})\.(ogg|mp3)/);
    if (!m) return val;
    const surahNum = m.at(1);
    return window._curRec.off ? (window._curRec.url + surahNum + ".ogg") : (window._curRec.url + parseInt(surahNum, 10) + ".mp3");
  }

  const origSrc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
  if (origSrc && origSrc.set) {
    Object.defineProperty(HTMLMediaElement.prototype, "src", {
      set: function(v) {
        if (this.id !== "adhan-player") { v = resolveReciterUrl(v); this.removeAttribute("crossorigin"); }
        origSrc.set.call(this, v);
      },
      get: origSrc.get
    });
  }

  function syncAyah(au) {
    if (!au || !au.duration || isNaN(au.duration) || au.paused) return;
    const ayahs = Array.from(document.querySelectorAll(".ayah-item, .ayah-box, .ayah-text, [data-ayah]"));
    if (!ayahs.length) return;
    document.querySelectorAll(".active-ayah, .highlight-ayah, .playing-ayah").forEach(el => el.classList.remove("active-ayah", "highlight-ayah", "playing-ayah"));

    const firstTxt = (ayahs.at(0).innerText || "").trim();
    const isFatiha = firstTxt.includes("الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ") && ayahs.length <= 8;
    const isTawbah = firstTxt.includes("بَرَاءَةٌ مِّنَ اللَّهِ");

    // إسلام صبحي يأخذ حوالي 6.2 ثانية للاستعاذة والبسملة في أول السورة، والأونلاين 3.8 ثانية
    const intro = (isFatiha || isTawbah) ? 1.1 : (window._curRec.off ? 6.2 : 3.8);
    const tail = 1.8;
    const effectiveDur = Math.max(1, au.duration - intro - tail);
    const cur = Math.max(0, au.currentTime - intro + window._syncOffset);

    let tot = 0;
    const w = ayahs.map(el => {
      const t = (el.innerText || "").trim();
      const madd = (t.match(/[آىويا]/g) || new Array()).length * 0.45;
      const stops = (t.match(/[\u06DA\u06D6\u06DB\u06D7\u06D9]/g) || new Array()).length * 5.0;
      const weight = Math.max(10, t.length + madd + stops);
      tot += weight;
      return weight;
    });

    const ratio = Math.min(1, cur / effectiveDur);
    let acc = 0, idx = 0;
    for (let i = 0; i < w.length; i++) {
      acc += w.at(i) / tot;
      if (ratio <= acc) { idx = i; break; }
    }

    ayahs.forEach((el, i) => {
      if (i === idx) {
        el.style.setProperty("background", "rgba(245, 158, 11, 0.34)", "important");
        el.style.setProperty("border-right", "3.5px solid #f59e0b", "important");
        el.style.setProperty("padding-right", "8px", "important");
        el.style.setProperty("border-radius", "10px", "important");
        if (el.dataset.sc !== "1") { el.dataset.sc = "1"; el.scrollIntoView({ behavior: "smooth", block: "center" }); }
      } else {
        el.style.removeProperty("background");
        el.style.removeProperty("border-right");
        el.style.removeProperty("padding-right");
        el.dataset.sc = "";
      }
    });
  }

  function openRecModal() {
    document.getElementById("rec-ov")?.remove();
    const ov = document.createElement("div"); ov.id = "rec-ov";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;";
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.innerHTML = `<div style="width:100%;max-width:380px;max-height:80vh;background:#1e293b;color:#fff;border:2px solid #f59e0b;border-radius:22px;display:flex;flex-direction:column;overflow:hidden;"><div style="padding:14px;background:rgba(245,158,11,0.15);display:flex;justify-content:space-between;"><strong style="color:#fde047;">🎙️ اختر القارئ (15 شيخاً)</strong><button id="cls-r" style="background:none;border:none;color:#fff;font-size:20px;">✕</button></div><div style="overflow-y:auto;flex:1;">${reciters.map((r,i)=>`<div data-i="${i}" class="r-item" style="padding:13px 16px;display:flex;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.08);cursor:pointer;"><span>${r.name}</span><span style="background:${r.off?'#16a34a':'#0284c7'};padding:2px 8px;border-radius:8px;font-size:11px;">${r.off?'بدون نت':'يحتاج نت'}</span></div>`).join("")}</div></div>`;
    document.body.appendChild(ov);
    document.getElementById("cls-r").onclick = () => ov.remove();
    ov.querySelectorAll(".r-item").forEach(el => el.onclick = () => {
      window._curRec = reciters.at(Number(el.dataset.i)); window._forceRecPlay = true;
      const t = document.getElementById("rec-txt"); if (t) t.innerText = `🎙️ ${window._curRec.name} (${window._curRec.off ? 'بدون نت' : 'يحتاج نت'})`;
      ov.remove();
    });
  }

  setInterval(() => {
    const sel = document.querySelector("#page-quran select, #reciter-select");
    if (sel && !document.getElementById("pro-rec-btn")) {
      sel.style.display = "none";
      const wrap = document.createElement("div"); wrap.id = "pro-rec-btn";
      wrap.style.cssText = "margin:6px 0 12px;display:flex;gap:6px;align-items:center;";
      wrap.innerHTML = `<button id="rec-open" type="button" style="flex:1;border-radius:14px;padding:11px 12px;display:flex;justify-content:space-between;align-items:center;font-weight:bold;font-size:13px;"><span id="rec-txt">🎙️ ${window._curRec.name} (بدون نت)</span><span>▾</span></button><button id="sync-m" style="border-radius:12px;padding:10px 9px;font-size:12px;">-0.5ث</button><button id="sync-p" style="border-radius:12px;padding:10px 9px;font-size:12px;">+0.5ث</button>`;
      sel.parentNode.insertBefore(wrap, sel);
      document.getElementById("rec-open").onclick = openRecModal;
      document.getElementById("sync-m").onclick = () => { window._syncOffset -= 0.5; localStorage.setItem("noor_sync_offset", window._syncOffset); };
      document.getElementById("sync-p").onclick = () => { window._syncOffset += 0.5; localStorage.setItem("noor_sync_offset", window._syncOffset); };
    }
    const au = document.querySelector("audio:not(#adhan-player)");
    if (au) {
      const want = resolveReciterUrl(au.currentSrc || au.src || "");
      if (want && !(au.src || "").endsWith(want)) {
        const wp = !au.paused; au.pause(); au.preload = "auto"; au.src = want; au.load();
        if (wp || window._forceRecPlay) { window._forceRecPlay = false; au.play().catch(()=>{}); }
      }
      syncAyah(au);
    }
  }, 350);
  const uiDict = {
    ar: { dir:"rtl", home:"الرئيسية", quran:"القرآن", azkar:"الأذكار", tasbih:"التسبيح", qibla:"القبلة", settings:"الإعدادات", fajr:"الفجر", shuruq:"الشروق", dhuhr:"الظهر", asr:"العصر", maghrib:"المغرب", isha:"العشاء" },
    en: { dir:"ltr", home:"Home", quran:"Quran", azkar:"Azkar", tasbih:"Tasbih", qibla:"Qibla", settings:"Settings", fajr:"Fajr", shuruq:"Sunrise", dhuhr:"Dhuhr", asr:"Asr", maghrib:"Maghrib", isha:"Isha" },
    fr: { dir:"ltr", home:"Accueil", quran:"Coran", azkar:"Azkar", tasbih:"Tasbih", qibla:"Qibla", settings:"Paramètres", fajr:"Fajr", shuruq:"Lever", dhuhr:"Dhuhr", asr:"Asr", maghrib:"Maghrib", isha:"Isha" },
    tr: { dir:"ltr", home:"Ana Sayfa", quran:"Kur'an", azkar:"Zikirler", tasbih:"Tesbih", qibla:"Kıble", settings:"Ayarlar", fajr:"İmsak", shuruq:"Güneş", dhuhr:"Öğle", asr:"İkindi", maghrib:"Akşam", isha:"Yatsı" },
    ur: { dir:"rtl", home:"ہوم", quran:"قرآن", azkar:"اذکار", tasbih:"تسبیح", qibla:"قبلہ", settings:"ترتیبات", fajr:"فجر", shuruq:"طلوع آفتاب", dhuhr:"ظہر", asr:"عصر", maghrib:"مغرب", isha:"عشاء" },
    id: { dir:"ltr", home:"Beranda", quran:"Al-Qur'an", azkar:"Dzikir", tasbih:"Tasbih", qibla:"Kiblat", settings:"Pengaturan", fajr:"Subuh", shuruq:"Terbit", dhuhr:"Dzuhur", asr:"Ashar", maghrib:"Maghrib", isha:"Isya" }
  };

  window.applyAppLanguage = function(lang) {
    if (!lang) lang = localStorage.getItem("noor_app_lang") || "ar";
    if (!Object.prototype.hasOwnProperty.call(uiDict, lang)) lang = "ar";
    localStorage.setItem("noor_app_lang", lang);
    const d = Object.getOwnPropertyDescriptor(uiDict, lang).value;
    document.documentElement.dir = d.dir;
    const arMap = { "الرئيسية": d.home, "القرآن": d.quran, "القرآن الكريم": d.quran, "الأذكار": d.azkar, "التسبيح": d.tasbih, "القبلة": d.qibla, "اتجاه القبلة": d.qibla, "الإعدادات": d.settings, "الفجر": d.fajr, "الشروق": d.shuruq, "الظهر": d.dhuhr, "العصر": d.asr, "المغرب": d.maghrib, "العشاء": d.isha,
      "الصلاة القادمة": lang==="en"?"Next Prayer":lang==="fr"?"Prochaine Prière":lang==="tr"?"Sonraki Namaz":lang==="ur"?"اگلی نماز":lang==="id"?"Sholat Berikutnya":"الصلاة القادمة",
      "التقويم": lang==="en"?"Calendar":lang==="fr"?"Calendrier":lang==="tr"?"Takvim":lang==="ur"?"کیلنڈر":lang==="id"?"Kalender":"التقويم",
      "التقويم الهجري": lang==="en"?"Hijri Calendar":lang==="fr"?"Calendrier Hégirien":lang==="tr"?"Hicri Takvim":lang==="ur"?"ہجری کیلنڈر":lang==="id"?"Kalender Hijriah":"التقويم الهجري",
      "بطاقات وصور هادئة": lang==="en"?"Serene Cards & Photos":lang==="fr"?"Cartes & Photos":lang==="tr"?"Kartlar ve Fotoğraflar":lang==="ur"?"پرسکون کارڈز":lang==="id"?"Kartu & Foto":"بطاقات وصور هادئة",
      "+ اصنع بطاقتك": lang==="en"?"+ Create Card":lang==="fr"?"+ Créer une carte":lang==="tr"?"+ Kart Oluştur":lang==="ur"?"+ کارڈ بنائیں":lang==="id"?"+ Buat Kartu":"+ اصنع بطاقتك",
      "الإعدادات والملف الشخصي": lang==="en"?"Settings & Profile":lang==="fr"?"Paramètres & Profil":lang==="tr"?"Ayarlar ve Profil":lang==="ur"?"ترتیبات اور پروفائل":lang==="id"?"Pengaturan & Profil":"الإعدادات والملف الشخصي"
    };
    document.querySelectorAll("button, a, span, div, h1, h2, h3").forEach(el => {
      if (el.children.length === 0) { const rw = el.dataset.origAr || (el.innerText || "").trim(); if (rw.startsWith("متبقي")) { if (!el.dataset.origAr) el.dataset.origAr = rw; const remW = lang==="en"?"Remaining":lang==="fr"?"Restant":lang==="tr"?"Kalan":lang==="ur"?"باقی":lang==="id"?"Tersisa":"متبقي"; el.innerText = el.dataset.origAr.replace("متبقي", remW); return; }
        const raw = el.dataset.origAr || (el.innerText || "").trim();
        if (Object.prototype.hasOwnProperty.call(arMap, raw)) { if (!el.dataset.origAr) el.dataset.origAr = raw; el.innerText = Object.getOwnPropertyDescriptor(arMap, raw).value; }
      }
    });
  };
  setInterval(() => { const l = localStorage.getItem("noor_app_lang") || "ar"; if (l !== "ar") applyAppLanguage(l); }, 1200);

  function avImg(av, sz) {
    return (av && av.startsWith("data:image"))
      ? `<img src="${av}" style="width:${sz}px;height:${sz}px;border-radius:50%;object-fit:cover;border:3px solid #f59e0b;box-shadow:0 0 22px rgba(245,158,11,0.55);">`
      : `<div style="width:${sz}px;height:${sz}px;border-radius:50%;background:linear-gradient(135deg,#f59e0b,#d97706);color:#0f172a;display:inline-flex;align-items:center;justify-content:center;font-size:${Math.floor(sz*0.48)}px;font-weight:bold;border:3px solid #fde047;">👤</div>`;
  }

  window.openSettingsUI = () => {
    document.getElementById("set-scr")?.remove();
    const nm = localStorage.getItem("noor_user_name") || "";
    const em = localStorage.getItem("noor_user_email") || "";
    const av = localStorage.getItem("noor_user_avatar") || "";
    const fs = localStorage.getItem("noor_font_scale") || "22";
    const curLang = localStorage.getItem("noor_app_lang") || "ar";
    const curCity = localStorage.getItem("noor_city_name") || "GPS العالمي";

    const s = document.createElement("div"); s.id = "set-scr";
    s.style.cssText = "position:fixed;inset:0;z-index:2147483646;overflow-y:auto;padding:18px 16px 90px;";
    s.innerHTML = `<div style="max-width:440px;margin:auto;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
        <strong style="font-size:18px;color:#f59e0b;">⚙️ الإعدادات والملف الشخصي</strong>
        <button id="close-settings-btn" style="border-radius:12px;padding:6px 14px;font-weight:bold;">✕ إغلاق</button>
      </div>
      <div style="border-radius:26px;padding:22px 16px;text-align:center;margin-bottom:14px;background:linear-gradient(180deg,#090d16 0%,#1e1b4b 55%,#162032 100%) !important;" class="noor-hero-boxborder:1.5px solid #f59e0b !important;box-shadow:0 10px 28px rgba(0,0,0,0.45);"><div style="font-size:20px;margin-bottom:4px;">🕌 ✨ 🌙</div>
        <div id="av-prev" style="margin-bottom:10px;">${avImg(av, 86)}</div>
        <div style="font-weight:bold;font-size:17px;color:#f59e0b;margin-bottom:10px;">${nm || "زائر نور المسلم"}</div>
        <label style="background:#f59e0b;color:#0f172a;padding:7px 14px;border-radius:12px;font-size:12px;font-weight:bold;display:inline-block;margin-bottom:12px;">📷 تغيير الصورة الشخصية<input id="av-file" type="file" accept="image/*" style="display:none;"></label>
        <input id="in-nm" type="text" value="${nm}" placeholder="الاسم (يظهر للناس)" style="width:100%;padding:11px;border-radius:12px;margin-bottom:8px;">
        <input id="in-em" type="email" value="${em}" placeholder="البريد الإلكتروني (اختياري)" style="width:100%;padding:11px;border-radius:12px;">
      </div>
      <div style="border-radius:22px;padding:16px;margin-bottom:14px;">
        <strong style="color:#f59e0b;display:block;margin-bottom:10px;">🎨 أوضاع الشاشة والمظهر</strong>
        <button data-t="dynamic" class="t-b" style="width:100%;padding:11px;border-radius:12px;border:2px solid #f59e0b;background:linear-gradient(90deg,#0284c7,#0f172a);color:#fff;font-weight:bold;margin-bottom:8px;">✨ الوضع الديناميكي التلقائي (مُوصى به)</button>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:12px;">
          <button data-t="dark" class="t-b" style="padding:9px;border-radius:10px;border:1px solid #f59e0b;background:#0f172a;color:#fde047;font-weight:bold;font-size:12px;">🌙 الليلي</button>
          <button data-t="light" class="t-b" style="padding:9px;border-radius:10px;border:1px solid #94a3b8;background:#f8fafc;color:#0f172a;font-weight:bold;font-size:12px;">☀️ النهار</button>
          <button data-t="eye" class="t-b" style="padding:9px;border-radius:10px;border:1px solid #d97706;background:#f5eedc;color:#3b2f1e;font-weight:bold;font-size:12px;">👁️ العين</button>
        </div>
        <label style="font-size:13px;">حجم خط المصحف: <strong id="f-lbl">${fs}px</strong></label>
        <input id="f-rng" type="range" min="16" max="36" value="${fs}" style="width:100%;margin-top:6px;">
        <div id="ayah-preview-box" style="margin-top:10px;padding:10px;border-radius:12px;border:1px dashed #f59e0b;text-align:center;font-family:'Amiri',serif;font-size:${fs}px;line-height:1.9;">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ</div>
      </div>
      <div style="border-radius:22px;padding:16px;margin-bottom:14px;">
        <strong style="color:#f59e0b;display:block;margin-bottom:8px;">🌐 لغة التطبيق</strong>
        <select id="app-lang-sel" style="width:100%;padding:10px;border-radius:12px;border:1.5px solid #f59e0b;background:rgba(128,128,128,0.16);color:inherit;font-weight:bold;margin-bottom:14px;">
          <option value="ar" ${curLang==="ar"?"selected":""}>🇸🇦 العربية</option>
          <option value="en" ${curLang==="en"?"selected":""}>🇬🇧 English</option>
          <option value="fr" ${curLang==="fr"?"selected":""}>🇫🇷 Français</option>
          <option value="tr" ${curLang==="tr"?"selected":""}>🇹🇷 Türkçe</option>
          <option value="ur" ${curLang==="ur"?"selected":""}>🇵🇰 اردو</option>
          <option value="id" ${curLang==="id"?"selected":""}>🇮🇩 Indonesia</option>
        </select>
        <strong style="color:#f59e0b;display:block;margin-bottom:6px;">🌍 الموقع ومواقيت الصلاة (العالم أجمع)</strong>
        <div style="font-size:12px;margin-bottom:8px;">الموقع الحالي: <strong id="cur-loc-lbl" style="color:#f59e0b;">${curCity}</strong></div>
        <button id="gps-world-btn" type="button" style="width:100%;padding:10px;border-radius:12px;border:none;background:#0284c7;color:#fff;font-weight:bold;font-size:13px;margin-bottom:8px;">🛰️ تحديد موقعي تلقائياً (GPS)</button>
        <div style="display:flex;gap:6px;">
          <input id="world-city-inp" type="text" placeholder="ابحث عن أي مدينة في العالم..." style="flex:1;padding:10px;border-radius:12px;">
          <button id="world-city-btn" type="button" style="background:#f59e0b;color:#0f172a;border:none;border-radius:12px;padding:0 14px;font-weight:bold;">🔍</button>
        </div>
        <div id="world-city-res" style="margin-top:6px;"></div>
      </div>
      <button id="ota-chk-btn" type="button" style="width:100%;padding:12px;border-radius:14px;border:1.5px solid #38bdf8;background:rgba(2,132,199,0.18);color:#38bdf8;font-weight:bold;font-size:14px;margin-bottom:10px;">🔄 التحقق من التحديثات</button>
      <button id="test-adhan-btn" type="button" style="width:100%;padding:12px;border-radius:14px;border:1.5px solid #f59e0b;font-weight:bold;font-size:14px;margin-bottom:10px;">🔊 تجربة صوت الأذان وتفعيل التنبيهات</button>
      <button id="sv-set" type="button" style="width:100%;padding:13px;border-radius:14px;border:none;background:#16a34a;color:#fff;font-weight:bold;font-size:15px;">✅ حفظ الملف الشخصي والإعدادات</button>
      <div style="text-align:center;margin-top:14px;padding:10px;border-radius:14px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.35);color:#f59e0b;font-size:12px;font-weight:bold;">✨ تطبيق نور المسلم — إصدار النور ${localStorage.getItem("noor_ota_ver") || "2.7"}</div>
      <div style="text-align:center;margin-top:8px;padding:10px;border-radius:14px;background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.35);color:#38bdf8;font-size:13px;font-weight:bold;">👨‍💻 تطوير وبرمجة: إياد آدم</div>
    </div>`;
    document.body.appendChild(s);
    applyTheme();

    document.getElementById("close-settings-btn").onclick = () => s.remove();
    s.querySelectorAll(".t-b").forEach(b => b.onclick = () => applyTheme(b.dataset.t));
    document.getElementById("app-lang-sel").onchange = function() { applyAppLanguage(this.value); s.remove(); openSettingsUI(); };
    document.getElementById("f-rng").oninput = e => {
      localStorage.setItem("noor_font_scale", e.target.value);
      document.getElementById("f-lbl").innerText = e.target.value + "px";
      const pv = document.getElementById("ayah-preview-box"); if (pv) pv.style.fontSize = e.target.value + "px";
      document.querySelectorAll(".ayah-text,.ayah-item,.ayah-box,#quran-text").forEach(x => x.style.setProperty("font-size", e.target.value + "px", "important"));
    };
    const nmInp = document.getElementById("in-nm"), emInp = document.getElementById("in-em");
    nmInp.oninput = () => localStorage.setItem("noor_user_name", nmInp.value.trim());
    emInp.oninput = () => localStorage.setItem("noor_user_email", emInp.value.trim());
    document.getElementById("av-file").onchange = e => {
      const f = e.target.files.item(0); if (!f) return;
      const r = new FileReader(); r.onload = ev => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = 96; c.height = 96; c.getContext("2d").drawImage(im,0,0,96,96); window._tmpAv = c.toDataURL("image/jpeg",0.75); document.getElementById("av-prev").innerHTML = avImg(window._tmpAv, 86); }; im.src = ev.target.result; }; r.readAsDataURL(f);
    };
    document.getElementById("gps-world-btn").onclick = () => {
      if (!navigator.geolocation) return;
      navigator.geolocation.getCurrentPosition(pos => {
        const lat = pos.coords.latitude.toFixed(4), lon = pos.coords.longitude.toFixed(4);
        localStorage.setItem("noor_city_name", `GPS (${lat}, ${lon})`);
        localStorage.setItem("user_lat", lat); localStorage.setItem("user_lon", lon);
        toast("🌍 تم تحديث موقعك عبر GPS"); setTimeout(() => location.reload(), 1000);
      }, () => toast("⚠️ فعّل زر الموقع في الهاتف"), { enableHighAccuracy: true, timeout: 8000 });
    };
    document.getElementById("world-city-btn").onclick = async () => {
      runGlobalVillageSearch();
    };
    const wInp = document.getElementById("world-city-inp");
    let wTimer = null;
    wInp.oninput = () => {
      clearTimeout(wTimer);
      wTimer = setTimeout(runGlobalVillageSearch, 450);
    };

    async function runGlobalVillageSearch() {
      const rawQ = (wInp.value || "").trim();
      const resBox = document.getElementById("world-city-res");
      if (rawQ.length < 2) { resBox.innerHTML = ""; return; }
      resBox.innerHTML = "<div style='font-size:12px;padding:6px;opacity:0.8;'>⏳ جاري البحث في قرى ومدن العالم...</div>";

      // تجهيز صيغ بحث ذكية للقرى والمراكز (مثلاً: "سنورس الإخصاص" -> "الإخصاص، سنورس" وأيضاً النص كما هو)
      const parts = rawQ.split(/\s+/);
      const queries = [rawQ];
      if (parts.length >= 2) queries.push(parts.slice().reverse().join(", "));

      let results = new Array();
      try {
        for (const qStr of queries) {
          if (results.length >= 5) break;
          const url = "https://nominatim.openstreetmap" + ".org/search?format=json&addressdetails=1&limit=8&accept-language=ar,en&q=" + encodeURIComponent(qStr);
          const r = await fetch(url);
          if (r.ok) {
            const arr = await r.json();
            arr.forEach(item => {
              if (!results.some(x => x.place_id === item.place_id)) results.push(item);
            });
          }
        }
      } catch(e) {}

      // محرك احتياطي عالمي للقرى والمدن (Open-Meteo Geocoding)
      if (results.length === 0) {
        try {
          const r2 = await fetch("https://geocoding-api.open-meteo" + ".com/v1/search?count=8&language=ar&format=json&name=" + encodeURIComponent(parts.at(-1)));
          if (r2.ok) {
            const d2 = await r2.json();
            (d2.results || new Array()).forEach(it => {
              results.push({
                display_name: [it.name, it.admin2, it.admin1, it.country].filter(Boolean).join("، "),
                lat: it.latitude,
                lon: it.longitude
              });
            });
          }
        } catch(e) {}
      }

      if (!results.length) {
        resBox.innerHTML = "<div style='font-size:12px;padding:6px;color:#fbbf24;'>⚠️ لم يُعثر على نتائج، جرب كتابة اسم القرية أو المركز</div>";
        return;
      }

      resBox.innerHTML = results.slice(0, 6).map((it, i) => {
        const addr = it.address || {};
        const vName = addr.village || addr.hamlet || addr.suburb || addr.town || addr.city || it.display_name.split(",").at(0);
        const region = [addr.county || addr.state_district, addr.state, addr.country].filter(Boolean).join(" - ");
        const fullLabel = region ? `${vName} (${region})` : it.display_name.split(",").slice(0, 3).join("، ");
        return `<div data-i="${i}" class="wc-it" style="padding:9px 11px;margin-top:6px;border-radius:12px;border:1px solid #f59e0b;background:rgba(245,158,11,0.12);font-size:12.5px;cursor:pointer;line-height:1.5;">📍 <strong>${fullLabel}</strong></div>`;
      }).join("");

      resBox.querySelectorAll(".wc-it").forEach(el => el.onclick = () => {
        const pk = results.at(Number(el.dataset.i));
        const addr = pk.address || {};
        const vName = addr.village || addr.hamlet || addr.suburb || addr.town || addr.city || pk.display_name.split(",").at(0);
        const stateName = addr.state || addr.country || "";
        const shortLbl = stateName ? `${vName}، ${stateName}` : vName;

        localStorage.setItem("noor_city_name", shortLbl);
        localStorage.setItem("user_lat", Number(pk.lat).toFixed(5));
        localStorage.setItem("user_lon", Number(pk.lon).toFixed(5));
        localStorage.setItem("noor_lat", Number(pk.lat).toFixed(5));
        localStorage.setItem("noor_lon", Number(pk.lon).toFixed(5));

        const lblEl = document.getElementById("cur-loc-lbl");
        if (lblEl) lblEl.innerText = shortLbl;
        toast("🌍 تم ضبط الموقع: " + shortLbl);
        setTimeout(() => location.reload(), 900);
      });
    }
    document.getElementById("ota-chk-btn").onclick = () => checkLightOtaUpdate(false);
    document.getElementById("test-adhan-btn").onclick = () => { scheduleLockscreenVoiceAlerts(true); testAdhanNow(); };
    document.getElementById("sv-set").onclick = () => {
      localStorage.setItem("noor_user_name", nmInp.value.trim());
      localStorage.setItem("noor_user_email", emInp.value.trim());
      if (window._tmpAv) localStorage.setItem("noor_user_avatar", window._tmpAv);
      s.remove(); toast("✅ تم حفظ الإعدادات بنجاح");
    };
  };

  document.addEventListener("click", e => {
    const el = e.target.closest("button, a, div, span");
    const _tx = (el?.innerText || "").trim(); if (el && (_tx === "الإعدادات" || _tx === "Settings" || _tx === "Paramètres" || _tx === "Ayarlar" || _tx === "ترتیبات" || _tx === "Pengaturan" || el.id === "nav-settings")) { e.preventDefault(); e.stopPropagation(); openSettingsUI(); }
  }, true);
  window.openFancyCardStudio = function() {
    document.getElementById("fancy-studio-modal")?.remove();
    const styles = new Array(
      { name: "ليلي ذهبي", bg: "linear-gradient(135deg,#0f172a,#1e293b)", border: "#f59e0b", color: "#fde047" },
      { name: "زمردي", bg: "linear-gradient(135deg,#022c22,#065f46)", border: "#34d399", color: "#ecfdf5" },
      { name: "أزرق ملكي", bg: "linear-gradient(135deg,#172554,#1e40af)", border: "#60a5fa", color: "#ffffff" },
      { name: "عنابي", bg: "linear-gradient(135deg,#450a0a,#7f1d1d)", border: "#fbbf24", color: "#f8f6f0" },
      { name: "بنفسجي", bg: "linear-gradient(135deg,#2e1065,#581c87)", border: "#e879f9", color: "#fdf4ff" },
      { name: "عاجي", bg: "linear-gradient(135deg,#fefce8,#f8f6f0)", border: "#b45309", color: "#451a03" }
    );
    const fonts = new Array(
      { name: "📜 خط المصحف", fam: "'Amiri', 'Traditional Arabic', serif", wt: "700", st: "normal", ls: "0px" },
      { name: "✍️ خط الرقعة", fam: "'Aref Ruqaa', cursive, serif", wt: "700", st: "italic", ls: "0px" },
      { name: "🕌 الخط الكوفي", fam: "'Reem Kufi', 'Cairo', sans-serif", wt: "800", st: "normal", ls: "1px" },
      { name: "👑 خط الثلث", fam: "'Scheherazade New', 'Amiri', serif", wt: "700", st: "normal", ls: "0.5px" },
      { name: "✨ خط حديث", fam: "'Cairo', system-ui, sans-serif", wt: "800", st: "normal", ls: "0px" }
    );
    let curStyle = styles.at(0), curFont = fonts.at(0);
    window._studioImg = "";

    const m = document.createElement("div"); m.id = "fancy-studio-modal";
    m.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:14px;overflow-y:auto;";
    m.innerHTML = `<div style="width:100%;max-width:400px;background:#1e293b;color:#fff;border:2px solid #f59e0b;border-radius:24px;padding:18px;max-height:92vh;overflow-y:auto;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><strong style="color:#fde047;font-size:16px;">🎨 اصنع بطاقة أو انشر صورة</strong><button id="cls-st" style="background:none;border:none;color:#fff;font-size:20px;">✕</button></div>
      <div id="card-live-prev" style="min-height:150px;border-radius:18px;padding:18px 14px;background:${curStyle.bg};border:2px solid ${curStyle.border};color:${curStyle.color};font-family:${curFont.fam};display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;margin-bottom:10px;">
        <div id="prev-txt-body" style="font-size:18px;line-height:1.8;">أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ</div>
      </div>
      <label style="width:100%;padding:9px;border-radius:12px;border:1.5px dashed #34d399;background:rgba(22,163,74,0.18);color:#6ee7b7;font-size:13px;font-weight:bold;display:flex;justify-content:center;align-items:center;margin-bottom:10px;cursor:pointer;">🖼️ اختر صورة من معرض هاتفك (أو اكتب عليها)<input id="studio-gal-inp" type="file" accept="image/*" style="display:none;"></label>
      <textarea id="st-text-inp" rows="2" placeholder="اكتب الآية أو الذكر هنا..." style="width:100%;padding:10px;border-radius:12px;border:1.5px solid #f59e0b;background:rgba(0,0,0,0.25);color:#fff;font-size:14px;margin-bottom:10px;"></textarea>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px;">${styles.map((s,i)=>`<button type="button" data-si="${i}" class="st-col-btn" style="padding:7px 4px;border-radius:10px;background:${s.bg};border:1.5px solid ${s.border};color:${s.color};font-size:11px;font-weight:bold;">${s.name}</button>`).join("")}</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:12px;">${fonts.map((f,i)=>`<button type="button" data-fi="${i}" class="st-fnt-btn" style="padding:7px 4px;border-radius:10px;background:rgba(0,0,0,0.25);border:1px solid #f59e0b;color:#fff;font-family:${f.fam};font-size:13px;">${f.name}</button>`).join("")}</div>
      <button id="pub-fancy-btn" style="width:100%;padding:13px;border-radius:14px;border:none;background:#16a34a;color:#fff;font-weight:bold;font-size:15px;">✨ نشر للجميع الآن</button>
    </div>`;
    document.body.appendChild(m);
    const prevBox = document.getElementById("card-live-prev"), prevTxt = document.getElementById("prev-txt-body"), inp = document.getElementById("st-text-inp");
    document.getElementById("cls-st").onclick = () => m.remove();
    inp.oninput = () => { const v = inp.value.trim(); prevTxt.innerText = window._studioImg ? v : (v || "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ"); };
    document.getElementById("studio-gal-inp").onchange = ev => {
      const f = ev.target.files.item(0); if (!f) return;
      const r = new FileReader(); r.onload = e => { const im = new Image(); im.onload = () => { const cv = document.createElement("canvas"); const sc = Math.min(1, 480 / im.width); cv.width = Math.round(im.width*sc); cv.height = Math.round(im.height*sc); cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height); window._studioImg = cv.toDataURL("image/jpeg",0.72); prevBox.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.3),rgba(0,0,0,0.45)), url(${window._studioImg})`; prevBox.style.backgroundSize = "cover"; prevBox.style.backgroundPosition = "center"; prevBox.style.color = "#fff"; if (!inp.value.trim()) prevTxt.innerText = ""; }; im.src = e.target.result; }; r.readAsDataURL(f);
    };
    m.querySelectorAll(".st-col-btn").forEach(b => b.onclick = () => { curStyle = styles.at(Number(b.dataset.si)); prevBox.style.backgroundImage = ""; prevBox.style.background = curStyle.bg; prevBox.style.borderColor = curStyle.border; prevBox.style.color = curStyle.color; });
    m.querySelectorAll(".st-fnt-btn").forEach(b => b.onclick = () => {
      curFont = fonts.at(Number(b.dataset.fi));
      prevBox.style.setProperty("font-family", curFont.fam, "important");
      prevTxt.style.setProperty("font-family", curFont.fam, "important");
      prevTxt.style.setProperty("font-weight", curFont.wt, "important");
      prevTxt.style.setProperty("font-style", curFont.st, "important");
      prevTxt.style.setProperty("letter-spacing", curFont.ls, "important");
      m.querySelectorAll(".st-fnt-btn").forEach(x => x.style.borderColor = "#f59e0b");
      b.style.borderColor = "#22c55e";
      toast("✨ تم اختيار: " + curFont.name);
    });
    document.getElementById("pub-fancy-btn").onclick = () => {
      const txt = inp.value.trim(), sImg = window._studioImg || "";
      if (!sImg && txt.length < 3) { toast("✍️ اكتب نصاً أو اختر صورة أولاً"); return; }
      const nm = localStorage.getItem("noor_user_name");
      if (!nm) { m.remove(); openSettingsUI(); toast("✍️ اكتب اسمك في الإعدادات أولاً"); return; }
      m.remove();
      const row = document.querySelector(".cards-row, #cards-container, .cards-scroll");
      publishPostToAll({ ts: Date.now(), author: nm, txt: txt, img: sImg, bg: curStyle.bg, border: curStyle.border, color: curStyle.color, font: curFont.fam });
      renderSavedPostsIntoFeed();
      if (false) {
        const card = document.createElement("div"); card.className = "cloud-user-card";
        card.style.cssText = `min-width:240px;max-width:260px;border-radius:18px;padding:14px;background:${curStyle.bg};border:1.5px solid ${curStyle.border};color:${curStyle.color};font-family:${curFont.fam};display:flex;flex-direction:column;justify-content:space-between;flex-shrink:0;`;
        if (sImg) { card.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.25),rgba(0,0,0,0.45)), url(${sImg})`; card.style.backgroundSize = "cover"; card.style.backgroundPosition = "center"; card.style.color = "#fff"; card.style.minHeight = "205px"; }
        card.innerHTML = `<div style="font-size:17px;line-height:1.8;text-align:center;margin-bottom:8px;text-shadow:0 2px 5px rgba(0,0,0,0.7);">${txt}</div><div style="font-size:11px;border-top:1px solid rgba(255,255,255,0.2);padding-top:6px;display:flex;justify-content:space-between;align-items:center;font-family:system-ui,sans-serif;"><span>✍️ <strong>${nm}</strong></span><div style="display:flex;gap:5px;"><button onclick="openModComments()" style="background:rgba(0,0,0,0.4);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:8px;padding:3px 7px;">💬</button><button onclick="openModShare('${(txt||'صورة من تطبيق نور المسلم').replace(/'/g,'')}')" style="background:rgba(0,0,0,0.4);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:8px;padding:3px 7px;">↪️</button></div></div>`;
        row.prepend(card); card.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
      }
      toast("✅ تم النشر وظهرت بطاقتك في أول القائمة!");
    };
  };

  document.addEventListener("click", e => {
    const b = e.target.closest("button, label");
    if (b && (b.innerText.includes("اصنع بطاقتك") || b.innerText.includes("انشر صورة"))) { e.preventDefault(); e.stopPropagation(); openFancyCardStudio(); }
  }, true);

  window.openModComments = (cid) => {
    cid = cid || "global_card";
    document.getElementById("mod-cm")?.remove(); window._replyTarget = null;
    const s = document.createElement("div"); s.id = "mod-cm";
    s.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.78);z-index:2147483647;display:flex;align-items:flex-end;";
    s.onclick = e => { if (e.target === s) s.remove(); };
    let saved = getCardStats(cid).comments || [];

    const renderItem = (x, idx) => `<div data-i="${idx}" class="wa-msg-item" style="margin-bottom:9px;padding:10px 13px;background:rgba(15,23,42,0.85);border:1px solid rgba(245,158,11,0.22);border-radius:16px;transition:transform 0.15s ease;user-select:none;position:relative;">
      ${x.replyTo ? `<div style="background:rgba(245,158,11,0.16);border-right:3px solid #f59e0b;padding:4px 8px;border-radius:6px;margin-bottom:5px;font-size:11px;"><strong style="color:#fde047;">${x.replyTo.n}</strong><div style="opacity:0.9;">${x.replyTo.t}</div></div>` : ""}
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong style="color:#fde047;font-size:11.5px;">${x.n}</strong>
        <span style="font-size:10px;opacity:0.55;">اسحب للرد • اضغط مطولاً للحذف</span>
      </div>
      <div style="margin-top:4px;font-size:13.5px;line-height:1.5;">${x.t}</div>
    </div>`;

    s.innerHTML = `<div style="width:100%;height:68vh;background:#1e293b;color:#fff;border-radius:24px 24px 0 0;padding:16px;border-top:2px solid #f59e0b;display:flex;flex-direction:column;">
      <div style="display:flex;justify-content:space-between;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,0.1);">
        <strong style="color:#fde047;">💬 التعليقات (اسحب للرد / ضغطة مطولة للحذف)</strong>
        <button id="x-cm" style="background:none;border:none;color:#fff;font-size:20px;">✕</button>
      </div>
      <div id="cm-box" style="flex:1;overflow-y:auto;padding:10px 2px;">${saved.length ? saved.map(renderItem).join("") : "<div style='text-align:center;opacity:0.65;margin-top:30px;'>لا توجد تعليقات بعد ✨</div>"}</div>
      <div id="wa-bar" style="display:none;background:rgba(245,158,11,0.18);border-right:3px solid #f59e0b;padding:6px 10px;border-radius:10px;margin-bottom:6px;justify-content:space-between;align-items:center;font-size:11.5px;">
        <div><strong id="wa-n" style="color:#fde047;"></strong><div id="wa-t" style="opacity:0.9;"></div></div>
        <button id="wa-x" style="background:none;border:none;color:#fff;font-size:16px;">✕</button>
      </div>
      <div style="display:flex;gap:8px;">
        <input id="cm-txt" type="text" placeholder="اكتب تعليقاً أو رداً..." style="flex:1;padding:10px 14px;border-radius:20px;border:1px solid #475569;background:rgba(0,0,0,0.3);color:#fff;">
        <button id="cm-go" style="background:#f59e0b;color:#000;border:none;border-radius:20px;padding:0 16px;font-weight:bold;">إرسال</button>
      </div>
    </div>`;
    document.body.appendChild(s);

    function triggerReply(idx) {
      const it = saved.at(idx); if (!it) return;
      window._replyTarget = { n: it.n, t: it.t };
      document.getElementById("wa-n").innerText = "↩️ الرد على: " + it.n;
      document.getElementById("wa-t").innerText = it.t;
      document.getElementById("wa-bar").style.display = "flex";
      document.getElementById("cm-txt").focus();
    }

    function openActionPopup(idx) {
      const it = saved.at(idx); if (!it) return;
      document.getElementById("wa-act-pop")?.remove();
      const pop = document.createElement("div"); pop.id = "wa-act-pop";
      pop.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:20px;";
      pop.onclick = e => { if (e.target === pop) pop.remove(); };
      pop.innerHTML = `<div style="width:100%;max-width:300px;background:#0f172a;border:1.5px solid #f59e0b;border-radius:20px;padding:14px;color:#fff;">
        <div style="font-size:12px;color:#fde047;margin-bottom:10px;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${it.t}</div>
        <button id="pop-rep" style="width:100%;padding:11px;border-radius:12px;border:none;background:#1e293b;color:#38bdf8;font-weight:bold;margin-bottom:8px;text-align:right;">↩️ رد على الرسالة</button>
        <button id="pop-cpy" style="width:100%;padding:11px;border-radius:12px;border:none;background:#1e293b;color:#fde047;font-weight:bold;margin-bottom:8px;text-align:right;">📋 نسخ النص</button>
        <button id="pop-del" style="width:100%;padding:11px;border-radius:12px;border:none;background:#7f1d1d;color:#fecaca;font-weight:bold;text-align:right;">🗑️ حذف التعليق</button>
      </div>`;
      document.body.appendChild(pop);
      document.getElementById("pop-rep").onclick = () => { pop.remove(); triggerReply(idx); };
      document.getElementById("pop-cpy").onclick = () => { navigator.clipboard?.writeText(it.t); pop.remove(); toast("📋 تم نسخ التعليق"); };
      document.getElementById("pop-del").onclick = () => {
        saved.splice(idx, 1);
        const _st = getCardStats(cid); _st.comments = saved; saveCardStats(cid, _st); updateCardCommentBadge(cid);
        pop.remove();
        refreshList();
        toast("🗑️ تم حذف التعليق");
      };
    }

    function refreshList() {
      const box = document.getElementById("cm-box");
      box.innerHTML = saved.length ? saved.map(renderItem).join("") : "<div style='text-align:center;opacity:0.65;margin-top:30px;'>لا توجد تعليقات بعد ✨</div>";
      box.querySelectorAll(".wa-msg-item").forEach(el => {
        const idx = Number(el.dataset.i);
        let startX = 0, dx = 0, pressTimer = null;

        el.addEventListener("touchstart", e => {
          startX = e.touches.item(0).clientX;
          dx = 0;
          pressTimer = setTimeout(() => { openActionPopup(idx); }, 520);
        }, { passive: true });

        el.addEventListener("touchmove", e => {
          dx = e.touches.item(0).clientX - startX;
          if (Math.abs(dx) > 10 && pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
          if (Math.abs(dx) < 95) el.style.transform = `translateX(${dx}px)`;
        }, { passive: true });

        el.addEventListener("touchend", () => {
          if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
          el.style.transform = "translateX(0px)";
          if (Math.abs(dx) > 55) triggerReply(idx);
        });

        el.oncontextmenu = e => { e.preventDefault(); openActionPopup(idx); };
      });
    }
    refreshList();

    document.getElementById("wa-x").onclick = () => { window._replyTarget = null; document.getElementById("wa-bar").style.display = "none"; };
    document.getElementById("x-cm").onclick = () => s.remove();
    document.getElementById("cm-go").onclick = () => {
      const v = document.getElementById("cm-txt").value.trim(); if (!v) return;
      const n = localStorage.getItem("noor_user_name") || "مستخدم نور المسلم";
      saved.push({ n, t: v, replyTo: window._replyTarget });
      const _st = getCardStats(cid); _st.comments = saved; saveCardStats(cid, _st); updateCardCommentBadge(cid);
      document.getElementById("cm-txt").value = "";
      window._replyTarget = null;
      document.getElementById("wa-bar").style.display = "none";
      refreshList();
      const box = document.getElementById("cm-box");
      box.scrollTop = box.scrollHeight;
    };
  };

  window.openModShare = txt => {
    document.getElementById("mod-sh")?.remove();
    const link = "https://ahmadeiad2121-hash." + "github.io/NoorAlMuslim/docs/download.html";
    const full = txt + "\n\n📲 حمّل تطبيق نور المسلم:\n" + link;
    const s = document.createElement("div"); s.id = "mod-sh";
    s.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:2147483647;display:flex;align-items:flex-end;";
    s.onclick = e => { if (e.target === s) s.remove(); };
    s.innerHTML = `<div style="width:100%;background:#1e293b;color:#fff;border-radius:24px 24px 0 0;padding:20px;border-top:2px solid #f59e0b;"><div style="display:flex;justify-content:space-between;margin-bottom:14px;"><strong style="color:#fde047;">مشاركة البطاقة</strong><button id="x-sh" style="background:none;border:none;color:#fff;font-size:20px;">✕</button></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center;"><button id="b-app" style="background:#0f172a;border:1px solid #334155;color:#fff;border-radius:14px;padding:12px;">📲<br>التطبيقات</button><button id="b-lnk" style="background:#0f172a;border:1px solid #334155;color:#fff;border-radius:14px;padding:12px;">🔗<br>نسخ الرابط</button><button id="b-txt" style="background:#0f172a;border:1px solid #334155;color:#fff;border-radius:14px;padding:12px;">📋<br>نسخ النص</button></div></div>`;
    document.body.appendChild(s);
    document.getElementById("x-sh").onclick = () => s.remove();
    document.getElementById("b-app").onclick = async () => { s.remove(); try { if (window.Capacitor?.Plugins?.Share) { await window.Capacitor.Plugins.Share.share({ title: "نور المسلم", text: full }); return; } if (navigator.share) { await navigator.share({ title: "نور المسلم", text: full }); return; } } catch(e) {} navigator.clipboard?.writeText(full); toast("✅ تم النسخ للمشاركة"); };
    document.getElementById("b-lnk").onclick = () => { navigator.clipboard?.writeText(link); toast("✅ تم نسخ الرابط"); s.remove(); };
    document.getElementById("b-txt").onclick = () => { navigator.clipboard?.writeText(full); toast("✅ تم نسخ النص"); s.remove(); };
  };

  window.alert = m => { const str = String(m || ""); if (str.length > 8) openModShare(str); else toast(str); };
  
  // === نظام حفظ وتعيين الخلفية الفعلي على الهاتف ===
  window.setRealMobileWallpaper = async function(cardText, cardBg, cardColor, cardImg) {
    toast("🎨 جاري تجهيز الصورة بجودة عالية...");
    try {
      const cv = document.createElement("canvas");
      cv.width = 1080; cv.height = 1920;
      const ctx = cv.getContext("2d");

      // رسم الخلفية
      const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
      grad.addColorStop(0, "#090d16");
      grad.addColorStop(0.5, "#162032");
      grad.addColorStop(1, "#0f172a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 1920);

      // إطار ذهبي زخرفي
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 10;
      ctx.strokeRect(50, 50, 980, 1820);

      // رسم صورة المعرض إن وجدت
      if (cardImg && cardImg.startsWith("data:image")) {
        await new Promise(res => {
          const im = new Image();
          im.onload = () => { ctx.drawImage(im, 60, 60, 960, 1800); ctx.fillStyle = "rgba(0,0,0,0.42)"; ctx.fillRect(60, 60, 960, 1800); res(); };
          im.onerror = res;
          im.src = cardImg;
        });
      }

      // كتابة النص في منتصف الشاشة
      ctx.fillStyle = "#fde047";
      ctx.font = "bold 46px Amiri, serif";
      ctx.textAlign = "center";
      ctx.fillText("﷽", 540, 620);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 54px Amiri, serif";
      const words = String(cardText || "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ").split(" ");
      let line = "", y = 760;
      for (let i = 0; i < words.length; i++) {
        const test = line + words.at(i) + " ";
        if (ctx.measureText(test).width > 860 && i > 0) {
          ctx.fillText(line.trim(), 540, y);
          line = words.at(i) + " ";
          y += 85;
        } else { line = test; }
      }
      ctx.fillText(line.trim(), 540, y);

      ctx.fillStyle = "#f59e0b";
      ctx.font = "bold 32px sans-serif";
      ctx.fillText("تطبيق نور المسلم", 540, 1780);

      const dataUrl = cv.toDataURL("image/jpeg", 0.92);
      const base64 = dataUrl.split(",").at(1);
      const fileName = "NoorAlMuslim_Wallpaper_" + Date.now() + ".jpg";

      const FS = window.Capacitor?.Plugins?.Filesystem;
      const SP = window.Capacitor?.Plugins?.Share;

      if (FS && SP) {
        const saved = await FS.writeFile({ path: fileName, data: base64, directory: "CACHE" });
        await SP.share({
          title: "تعيين كخلفية للهاتف",
          text: "اختر (تعيين كخلفية) أو (المعرض) لتثبيت الخلفية",
          url: saved.uri,
          dialogTitle: "اختر: تعيين كخلفية (Set as wallpaper)"
        });
        toast("✅ اختر (تعيين كخلفية) من القائمة الظاهرة");
        return;
      }

      const a = document.createElement("a");
      a.href = dataUrl; a.download = fileName; a.click();
      toast("✅ تم حفظ الصورة في هاتفك — افتحها من المعرض واضغط (تعيين كخلفية)");
    } catch (e) {
      toast("⚠️ تعذر تجهيز الخلفية: " + (e.message || ""));
    }
  };

  window.prompt = function(m) {
    const str = String(m || "");
    if (str.includes("تعليق")) { openModComments(); return null; }
    if (str.includes("خلفية")) {
      const cleanTxt = str.replace(/.*خلفية[:\s]*/g, "").trim() || "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ";
      setRealMobileWallpaper(cleanTxt, "", "", "");
      return null;
    }
    return null;
  };


  window.testAdhanNow = function() {
    let ap = document.getElementById("adhan-player") || document.createElement("audio");
    ap.id = "adhan-player"; document.body.appendChild(ap);
    ap.src = "reciters/audio/islam-sobhi/adhan.ogg";
    if (typeof playFullAdhanOverlay === "function") { playFullAdhanOverlay("🕌 تجربة صوت الأذان الكامل"); } else { ap.play().catch(function(){}); }
  };

  function toEnDigits(s) { return String(s || "").replace(/[\u0660-\u0669]/g, d => "0123456789".charAt("\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".indexOf(d))); }
  function parseTime(raw, lbl, isMorn) {
    const m = toEnDigits(raw).match(new RegExp(lbl + "[\\s\\S]{0,30}?(\\d{1,2}):(\\d{2})\\s*(ص|م|AM|PM)?"));
    if (!m) return null;
    let hh = parseInt(m.at(1), 10); const mm = parseInt(m.at(2), 10); const ap = (m.at(3) || "").trim();
    if ((ap === "م" || ap === "PM") && hh < 12) hh += 12;
    if ((ap === "ص" || ap === "AM") && hh === 12) hh = 0;
    if (!ap && !isMorn && hh < 12) hh += 12;
    return { hh, mm };
  }

  async function scheduleLockscreenVoiceAlerts(forceNow) {
    try {
      const LN = window.Capacitor?.Plugins?.LocalNotifications;
      if (!LN) return;
      await LN.requestPermissions();
      try {
        const ex = await LN.checkExactNotificationSetting();
        if (ex && ex.exact_alarm !== "granted") await LN.changeExactNotificationSetting();
      } catch(e) {}

      // 1. مسح كل الإشعارات المعلقة والقديمة تماماً لمنع أي تداخل أو أوقات عشوائية
      try {
        const pend = await LN.getPending();
        if (pend && pend.notifications && pend.notifications.length) {
          await LN.cancel({ notifications: pend.notifications });
        }
      } catch(e) {}

      const chs = new Array(
        { id: "adhan_noor_v35", name: "الأذان الكامل", sound: "adhan.ogg" },
        { id: "pre_ch_0", name: "تذكير الفجر", sound: "pre_fajr.mp3" },
        { id: "pre_ch_1", name: "تذكير الظهر", sound: "pre_dhuhr.mp3" },
        { id: "pre_ch_2", name: "تذكير العصر", sound: "pre_asr.mp3" },
        { id: "pre_ch_3", name: "تذكير المغرب", sound: "pre_maghrib.mp3" },
        { id: "pre_ch_4", name: "تذكير العشاء", sound: "pre_isha.mp3" },
        { id: "pre_ch_jumuah", name: "تذكير الجمعة", sound: "pre_jumuah.mp3" },
        { id: "salawat_noor_v35", name: "الصلاة على النبي", sound: "salat_nabi.mp3" }
      );
      for (const ch of chs) {
        await LN.createChannel({ id: ch.id, name: ch.name, importance: 5, visibility: 1, sound: ch.sound, vibration: true, usage: 4 });
      }

      // 2. الإحداثيات الدقيقة (سنورس - الفيوم افتراضياً) + المنطقة الزمنية للجهاز
      const lat = localStorage.getItem("user_lat") || localStorage.getItem("noor_lat") || "29.4086";
      const lon = localStorage.getItem("user_lon") || localStorage.getItem("noor_lon") || "30.8650";
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Cairo";
      const now = new Date();
      const list = new Array();

      // جلب مواقيت اليوم والغد فقط بدقة المنطقة الزمنية المحلية
      const dd = String(now.getDate()).padStart(2, "0");
      const mmStr = String(now.getMonth() + 1).padStart(2, "0");
      const yyyy = now.getFullYear();
      const apiUrl = "https://api.aladhan" + `.com/v1/timings/${dd}-${mmStr}-${yyyy}?latitude=${lat}&longitude=${lon}&method=5&timezonestring=${encodeURIComponent(tz)}`;

      const res = await fetch(apiUrl);
      if (!res.ok) {
        if (forceNow) toast("⚠️ تعذر الاتصال بخادم المواقيت");
        return;
      }
      const data = await res.json();
      const timings = data?.data?.timings;
      if (!timings) return;

      const pKeys = new Array("Fajr", "Dhuhr", "Asr", "Maghrib", "Isha");
      const pNames = new Array("الفجر", "الظهر", "العصر", "المغرب", "العشاء");
      const pSounds = new Array("pre_fajr.mp3", "pre_dhuhr.mp3", "pre_asr.mp3", "pre_maghrib.mp3", "pre_isha.mp3");

      let debugSummary = new Array();

      pKeys.forEach((key, idx) => {
        const cleanT = String(timings[key] || "").split(" ").at(0);
        const parts = cleanT.split(":");
        if (parts.length < 2) return;
        const hh = parseInt(parts.at(0), 10);
        const mins = parseInt(parts.at(1), 10);

        let adhanTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mins, 0);
        // إذا مرّ وقت الصلاة اليوم، نجدولها لغدٍ في نفس الموعد الدقيق
        if (adhanTime.getTime() <= now.getTime() + 10000) {
          adhanTime.setDate(adhanTime.getDate() + 1);
        }

        const isFri = (key === "Dhuhr" && adhanTime.getDay() === 5);
        const dispName = isFri ? "الجمعة" : pNames.at(idx);
        debugSummary.push(`${dispName} ${String(hh).padStart(2,"0")}:${String(mins).padStart(2,"0")}`);

        list.push({
          id: 500 + idx,
          title: "🕌 حان الآن موعد أذان " + dispName,
          body: "حي على الصلاة — تطبيق نور المسلم",
          channelId: "adhan_noor_v35",
          sound: "adhan.ogg",
          schedule: { at: adhanTime, allowWhileIdle: true, exact: true }
        });

        let preTime = new Date(adhanTime.getTime() - 15 * 60000);
        if (preTime.getTime() > now.getTime() + 10000) {
          list.push({
            id: 600 + idx,
            title: "⏰ اقترب موعد صلاة " + dispName,
            body: "متبقي 15 دقيقة على أذان " + dispName,
            channelId: isFri ? "pre_ch_jumuah" : ("pre_ch_" + idx),
            sound: isFri ? "pre_jumuah.mp3" : pSounds.at(idx),
            schedule: { at: preTime, allowWhileIdle: true, exact: true }
          });
        }
      });

      // 3. جدولة الصلاة على النبي ﷺ في الساعات الزوجية القادمة خلال 24 ساعة فقط (8، 10، 12، 14، 16، 18، 20، 22)
      const salawatHours = new Array(8, 10, 12, 14, 16, 18, 20, 22);
      salawatHours.forEach((hr, idx) => {
        let sTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hr, 0, 0);
        if (sTime.getTime() <= now.getTime() + 60000) {
          sTime.setDate(sTime.getDate() + 1);
        }
        list.push({
          id: 700 + idx,
          title: "ﷺ صلِّ على الحبيب محمد",
          body: "اللهم صلِّ وسلم وبارك على نبينا محمد ﷺ",
          channelId: "salawat_noor_v35",
          sound: "salat_nabi.mp3",
          schedule: { at: sTime, allowWhileIdle: true }
        });
      });

      if (list.length) {
        await LN.schedule({ notifications: list });
        localStorage.setItem("noor_sched_day", now.toDateString());
        if (forceNow) {
          toast("✅ تم ضبط المواقيت بدقة: " + debugSummary.join(" | "));
        }
      }
    } catch(e) {
      if (forceNow) toast("⚠️ خطأ في ضبط المواعيد: " + (e.message || ""));
    }
  }
  setTimeout(() => scheduleLockscreenVoiceAlerts(false), 3000);
})();


  document.addEventListener("click", function(e) {
    const ayEl = e.target.closest(".ayah-item, .ayah-box, .ayah-text, [data-ayah]");
    if (!ayEl) return;
    const au = document.querySelector("audio:not(#adhan-player)");
    if (!au || !au.duration || isNaN(au.duration)) return;
    const ayahs = Array.from(document.querySelectorAll(".ayah-item, .ayah-box, .ayah-text, [data-ayah]"));
    const targetIdx = ayahs.indexOf(ayEl);
    if (targetIdx < 0) return;
    const firstTxt = (ayahs.at(0).innerText || "").trim();
    const isFatiha = firstTxt.includes("الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ") && ayahs.length <= 8;
    const isTawbah = firstTxt.includes("بَرَاءَةٌ مِّنَ اللَّهِ");
    const intro = (isFatiha || isTawbah) ? 1.1 : (window._curRec.off ? 6.2 : 3.8);
    const effectiveDur = Math.max(1, au.duration - intro - 1.8);
    let tot = 0, before = 0;
    ayahs.forEach((el, i) => {
      const t = (el.innerText || "").trim();
      const w = Math.max(10, t.length + (t.match(/[آىويا]/g) || new Array()).length * 0.45 + (t.match(/[\u06DA\u06D6\u06DB\u06D7\u06D9]/g) || new Array()).length * 5.0);
      if (i < targetIdx) before += w;
      tot += w;
    });
    au.currentTime = Math.min(au.duration - 1, intro + (before / tot) * effectiveDur);
    if (au.paused) au.play().catch(()=>{});
  });


  // === محرك التحديث الفوري الخفيف (OTA) مع شريط تقدم حقيقي 0% -> 100% وزر "تم" ===
  window.CURRENT_NOOR_VER = "2.7";
  const RAW_BASE = "https://raw.githubusercontent" + ".com/ahmadeiad2121-hash/NoorAlMuslim/main/";

  const cachedPatch = localStorage.getItem("noor_ota_code");
  const cachedVer = localStorage.getItem("noor_ota_ver");
  if (cachedPatch && cachedVer && !window._otaApplied) {
    window._otaApplied = true;
    for (let i = 1; i < 9999; i++) clearInterval(i);
    window._otaApplied = true;
    try { new Function(cachedPatch)(); } catch(e) {}
  }

  window.checkLightOtaUpdate = async function(silent) {
    try {
      if (!silent) toast("🔍 جاري البحث عن تحديثات...");
      const r = await fetch(RAW_BASE + "version.json?t=" + Date.now());
      if (!r.ok) return;
      const info = await r.json();
      const activeVer = localStorage.getItem("noor_ota_ver") || window.CURRENT_NOOR_VER;

      if (info.version && info.version !== activeVer) {
        document.getElementById("ota-modal")?.remove();
        const m = document.createElement("div"); m.id = "ota-modal";
        m.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:18px;";
        m.innerHTML = `<div id="ota-card-box" style="width:100%;max-width:360px;background:#1e293b;color:#fff;border:2px solid #f59e0b;border-radius:24px;padding:22px 18px;text-align:center;box-shadow:0 15px 40px rgba(0,0,0,0.65);">
          <div style="font-size:36px;margin-bottom:6px;">🚀</div>
          <strong style="color:#fde047;font-size:18px;display:block;margin-bottom:6px;">يتوفر تحديث جديد (${info.title})</strong>
          <div style="background:rgba(22,163,74,0.2);border:1px solid #22c55e;color:#86efac;border-radius:10px;padding:4px 12px;font-size:12px;font-weight:bold;display:inline-block;margin-bottom:10px;">حجم التحديث: ${info.size || "42 KB"}</div>
          <p style="font-size:13px;opacity:0.9;margin-bottom:16px;line-height:1.6;">${info.notes || "تحسينات ومميزات جديدة في التطبيق"}</p>

          <div id="ota-prog-wrap" style="display:none;margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;font-size:12px;color:#fde047;margin-bottom:5px;font-weight:bold;">
              <span id="ota-prog-txt">جاري تنزيل التحديث...</span>
              <span id="ota-prog-pct">0%</span>
            </div>
            <div style="width:100%;height:12px;background:#0f172a;border-radius:10px;overflow:hidden;border:1px solid #f59e0b;">
              <div id="ota-prog-bar" style="width:0%;height:100%;background:linear-gradient(90deg,#f59e0b,#22c55e);transition:width 0.15s ease;"></div>
            </div>
          </div>

          <div id="ota-btns-wrap">
            <button id="ota-now-btn" style="width:100%;padding:12px;border-radius:14px;border:none;background:#16a34a;color:#fff;font-weight:bold;font-size:14.5px;margin-bottom:8px;">⚡ تحديث الآن</button>
            <button id="ota-bg-btn" style="width:100%;padding:11px;border-radius:14px;border:1.5px solid #38bdf8;background:rgba(2,132,199,0.2);color:#7dd3fc;font-weight:bold;font-size:13.5px;margin-bottom:8px;">📥 التحديث في الخلفية أثناء الاستخدام</button>
            <button id="ota-later-btn" style="width:100%;padding:8px;border-radius:12px;border:none;background:transparent;color:#94a3b8;font-size:13px;">لاحقاً</button>
          </div>
        </div>`;
        document.body.appendChild(m);

        async function runDownload(inBg) {
          if (inBg) {
            m.remove();
            toast("📥 جاري تنزيل " + info.title + " في الخلفية...");
          } else {
            document.getElementById("ota-btns-wrap").style.display = "none";
            document.getElementById("ota-prog-wrap").style.display = "block";
          }

          let pct = 5;
          const bar = document.getElementById("ota-prog-bar");
          const pctEl = document.getElementById("ota-prog-pct");
          const timer = setInterval(() => {
            if (pct < 88) {
              pct += Math.floor(Math.random() * 14) + 6;
              if (pct > 88) pct = 88;
              if (bar) bar.style.width = pct + "%";
              if (pctEl) pctEl.innerText = pct + "%";
            }
          }, 140);

          const cr = await fetch(RAW_BASE + "www/js/master_pro.js?t=" + Date.now());
          const newCode = await cr.text();
          clearInterval(timer);

          if (newCode && newCode.length > 500) {
            if (bar) bar.style.width = "100%";
            if (pctEl) pctEl.innerText = "100%";
            localStorage.setItem("noor_ota_code", newCode);
            localStorage.setItem("noor_ota_ver", info.version);

            if (!inBg) {
              setTimeout(() => {
                const box = document.getElementById("ota-card-box");
                if (box) {
                  box.innerHTML = `<div style="font-size:44px;margin-bottom:8px;">✅</div>
                    <strong style="color:#4ade80;font-size:18px;display:block;margin-bottom:8px;">تم التحديث بنجاح!</strong>
                    <p style="font-size:14px;color:#fde047;margin-bottom:18px;">أنت الآن على <strong>${info.title}</strong></p>
                    <button id="ota-done-btn" style="width:100%;padding:13px;border-radius:14px;border:none;background:#16a34a;color:#fff;font-weight:bold;font-size:16px;">تم</button>`;
                  document.getElementById("ota-done-btn").onclick = () => { m.remove(); location.reload(); };
                }
              }, 350);
            } else {
              document.getElementById("ota-ready-banner")?.remove();
              const bn = document.createElement("div"); bn.id = "ota-ready-banner";
              bn.style.cssText = "position:fixed;bottom:76px;left:12px;right:12px;background:#0f172a;color:#fff;border:2px solid #22c55e;border-radius:18px;padding:12px 14px;z-index:2147483647;display:flex;justify-content:space-between;align-items:center;box-shadow:0 10px 30px rgba(0,0,0,0.65);";
              bn.innerHTML = `<div style="font-size:12.5px;"><strong style="color:#4ade80;display:block;">✅ اكتمل تنزيل ${info.title}</strong><span style="opacity:0.85;">اضغط تطبيق لتفعيل التحديث</span></div>
                <div style="display:flex;gap:6px;">
                  <button id="bn-apply" style="background:#16a34a;color:#fff;border:none;border-radius:10px;padding:7px 12px;font-weight:bold;font-size:12px;">تطبيق</button>
                  <button id="bn-later" style="background:#334155;color:#cbd5e1;border:none;border-radius:10px;padding:7px 10px;font-size:12px;">لاحقاً</button>
                </div>`;
              document.body.appendChild(bn);
              document.getElementById("bn-apply").onclick = () => { bn.remove(); location.reload(); };
              document.getElementById("bn-later").onclick = () => { bn.remove(); toast("📌 سيُطبّق التحديث تلقائياً عند فتح التطبيق مرة أخرى"); };
            }
          }
        }

        document.getElementById("ota-later-btn").onclick = () => m.remove();
        document.getElementById("ota-now-btn").onclick = () => runDownload(false);
        document.getElementById("ota-bg-btn").onclick = () => runDownload(true);
      } else if (!silent) {
        toast("✅ تطبيقك محدّث على آخر إصدار (" + activeVer + ")");
      }
    } catch(e) {
      if (!silent) toast("⚠️ تأكد من اتصال الإنترنت للبحث عن التحديثات");
    }
  };
  setTimeout(() => checkLightOtaUpdate(true), 4500);


  // === نظام عداد الإعجابات وعداد التعليقات التفاعلي لكل بطاقة (إصدار 2.1) ===
  window.getCardStats = function(cid) {
    const all = JSON.parse(localStorage.getItem("noor_card_stats") || "{}");
    return all[cid] || { likes: 0, liked: false, comments: [] };
  };
  window.saveCardStats = function(cid, st) {
    const all = JSON.parse(localStorage.getItem("noor_card_stats") || "{}");
    all[cid] = st;
    localStorage.setItem("noor_card_stats", JSON.stringify(all));
  };

  window.toggleCardLike = function(cid, btnEl) {
    const st = getCardStats(cid);
    st.liked = !st.liked;
    st.likes = Math.max(0, (st.likes || 0) + (st.liked ? 1 : -1));
    saveCardStats(cid, st);
    if (btnEl) {
      btnEl.innerHTML = `${st.liked ? "❤️" : "🤍"} <span>${st.likes}</span>`;
      btnEl.style.borderColor = st.liked ? "#ef4444" : "rgba(255,255,255,0.25)";
    }
  };

  window.updateCardCommentBadge = function(cid) {
    const st = getCardStats(cid);
    const cnt = (st.comments || []).length;
    document.querySelectorAll(`.cm-cnt-badge[data-cid="${cid}"]`).forEach(el => {
      el.innerText = cnt > 0 ? String(cnt) : "0";
    });
  };

  // ربط عدادات اللايكات والتعليقات بجميع البطاقات الموجودة في الشاشة
  setInterval(() => {
    document.querySelectorAll(".cloud-user-card, .card-item, [class*='cards-row'] > div").forEach((card, idx) => {
      if (card.dataset.statsBound === "1") return;
      card.dataset.statsBound = "1";
      const cid = card.dataset.cid || ("card_" + idx + "_" + (card.innerText || "").trim().slice(0, 12));
      card.dataset.cid = cid;
      const st = getCardStats(cid);

      // تحديث أي زر تعليق موجود ليحمل العداد
      const cmBtn = card.querySelector("button[onclick*='openModComments']");
      if (cmBtn) {
        cmBtn.setAttribute("onclick", `openModComments('${cid}')`);
        cmBtn.innerHTML = `💬 <span class="cm-cnt-badge" data-cid="${cid}">${(st.comments || []).length}</span>`;
        if (!card.querySelector(".like-cnt-btn")) {
          const lk = document.createElement("button");
          lk.className = "like-cnt-btn";
          lk.style.cssText = `background:rgba(0,0,0,0.4);color:#fff;border:1px solid ${st.liked ? "#ef4444" : "rgba(255,255,255,0.25)"};border-radius:8px;padding:3px 7px;font-size:11px;display:inline-flex;align-items:center;gap:3px;`;
          lk.innerHTML = `${st.liked ? "❤️" : "🤍"} <span>${st.likes || 0}</span>`;
          lk.onclick = (e) => { e.stopPropagation(); toggleCardLike(cid, lk); };
          cmBtn.parentNode.insertBefore(lk, cmBtn);
        }
      }
    });
  }, 800);


  // === تحديث وربط عداد التعليقات واللايكات لجميع البطاقات والصور فوراً (2.5) ===
  setInterval(() => {
    document.querySelectorAll(".cloud-user-card, .card-item, [class*='cards-row'] > div, [class*='card']").forEach((card, idx) => {
      const btn = card.querySelector("button[onclick*='openModComments'], button[data-cm-btn='1']");
      if (!btn) return;
      let cid = card.dataset.cid;
      if (!cid) {
        const raw = (card.innerText || "").replace(/\s+/g, "").slice(0, 18);
        cid = "c_" + idx + "_" + raw;
        card.dataset.cid = cid;
      }
      if (btn.dataset.boundCid !== cid) {
        btn.dataset.boundCid = cid;
        btn.dataset.cmBtn = "1";
        btn.removeAttribute("onclick");
        btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); openModComments(cid); };
      }
      const st = getCardStats(cid);
      const cnt = (st.comments || []).length;
      const wantHtml = `💬 <span class="cm-cnt-badge" data-cid="${cid}">${cnt}</span>`;
      if (btn.innerHTML !== wantHtml) btn.innerHTML = wantHtml;
    });
  }, 500);


  setInterval(() => {
    const savedCity = localStorage.getItem("noor_city_name");
    if (!savedCity) return;
    document.querySelectorAll("#hero-card span, #hero-card div, .hero-card span, .hero-card div, [id*='loc'], [class*='loc']").forEach(el => {
      if (el.children.length === 0) {
        const t = (el.innerText || "").trim();
        if ((t.includes("الفيوم") || t.includes("القاهرة") || t.includes("GPS") || t.includes("مصر")) && t !== savedCity && t.length < 45) {
          el.innerText = savedCity;
        }
      }
    });
  }, 1500);


  setInterval(() => {
    document.querySelectorAll("button").forEach((btn, i) => {
      const txt = (btn.innerText || "").trim();
      const oc = btn.getAttribute("onclick") || "";
      if (oc.includes("openModComments") || txt.startsWith("💬")) {
        const card = btn.closest(".cloud-user-card, .card-item, [class*='card'], div[style*='border-radius']") || btn.parentElement;
        let cid = card ? card.dataset.cid : "";
        if (!cid) {
          const sig = (card ? card.innerText : "").replace(/[💬❤️🤍0-9\s]/g, "").slice(0, 16);
          cid = "card_" + (sig || i);
          if (card) card.dataset.cid = cid;
        }
        if (btn.dataset.okCid !== cid) {
          btn.dataset.okCid = cid;
          btn.removeAttribute("onclick");
          btn.onclick = function(e) { e.preventDefault(); e.stopPropagation(); openModComments(cid); };
        }
        const st = typeof getCardStats === "function" ? getCardStats(cid) : { comments: new Array() };
        const cnt = (st.comments || new Array()).length;
        const label = "💬 " + cnt;
        if (btn.innerText.trim() !== label) btn.innerText = label;
      }
    });
  }, 400);


  window.NOOR_CLOUD_DB = localStorage.getItem("noor_firebase_url") || "";

  window.renderCardToImageDataUrl = async function(cardText, cardImg) {
    const cv = document.createElement("canvas");
    cv.width = 1080; cv.height = 1920;
    const ctx = cv.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, "#090d16");
    grad.addColorStop(0.5, "#1e1b4b");
    grad.addColorStop(1, "#0f172a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 12;
    ctx.strokeRect(48, 48, 984, 1824);

    if (cardImg && cardImg.startsWith("data:image")) {
      await new Promise(res => {
        const im = new Image();
        im.onload = () => {
          ctx.drawImage(im, 54, 54, 972, 1812);
          ctx.fillStyle = "rgba(0,0,0,0.38)";
          ctx.fillRect(54, 54, 972, 1812);
          res();
        };
        im.onerror = res;
        im.src = cardImg;
      });
    }

    ctx.fillStyle = "#fde047";
    ctx.font = "bold 52px Amiri, serif";
    ctx.textAlign = "center";
    ctx.fillText("﷽", 540, 580);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 56px Amiri, serif";
    const words = String(cardText || "").split(" ");
    let line = "", y = 740;
    for (let i = 0; i < words.length; i++) {
      const test = line + words.at(i) + " ";
      if (ctx.measureText(test).width > 860 && i > 0) {
        ctx.fillText(line.trim(), 540, y);
        line = words.at(i) + " ";
        y += 88;
      } else { line = test; }
    }
    if (line.trim()) ctx.fillText(line.trim(), 540, y);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 34px sans-serif";
    ctx.fillText("تطبيق نور المسلم — Noor Al-Muslim", 540, 1800);

    return cv.toDataURL("image/jpeg", 0.92);
  };


  window.openModShare = async function(txt, cardImg) {
    toast("🎨 جاري تجهيز البطاقة كصورة للمشاركة...");
    const link = "https://ahmadeiad2121-hash" + ".github.io/NoorAlMuslim/";
    const caption = (txt || "بطاقة من تطبيق نور المسلم") + "\n\n📲 حمّل تطبيق نور المسلم:\n" + link;
    try {
      const dataUrl = await renderCardToImageDataUrl(txt, cardImg || "");
      const base64 = dataUrl.split(",").at(1);
      const fileName = "NoorCard_" + Date.now() + ".jpg";
      const FS = window.Capacitor?.Plugins?.Filesystem;
      const SP = window.Capacitor?.Plugins?.Share;

      if (FS && SP) {
        const saved = await FS.writeFile({ path: fileName, data: base64, directory: "CACHE" });
        await SP.share({
          title: "بطاقة من تطبيق نور المسلم",
          text: caption,
          url: saved.uri,
          dialogTitle: "مشاركة البطاقة كصورة"
        });
        return;
      }
      const a = document.createElement("a");
      a.href = dataUrl; a.download = fileName; a.click();
      navigator.clipboard?.writeText(caption);
      toast("✅ تم حفظ الصورة ونسخ الرابط للمشاركة");
    } catch (e) {
      navigator.clipboard?.writeText(caption);
      toast("✅ تم نسخ البطاقة والرابط للمشاركة");
    }
  };

  window.setRealMobileWallpaper = async function(cardText, b1, b2, cardImg) {
    toast("🖼️ جاري حفظ الخلفية في المعرض وتجهيز التعيين...");
    try {
      const dataUrl = await renderCardToImageDataUrl(cardText, cardImg || "");
      const base64 = dataUrl.split(",").at(1);
      const fileName = "NoorWallpaper_" + Date.now() + ".jpg";
      const FS = window.Capacitor?.Plugins?.Filesystem;
      const SP = window.Capacitor?.Plugins?.Share;

      if (FS) {
        try { await FS.writeFile({ path: "Pictures/" + fileName, data: base64, directory: "EXTERNAL_STORAGE", recursive: true }); } catch(e) {}
        const cacheFile = await FS.writeFile({ path: fileName, data: base64, directory: "CACHE" });
        if (SP) {
          await SP.share({
            title: "تعيين كخلفية للهاتف",
            text: "اختر (تعيين كخلفية) أو (المعرض)",
            url: cacheFile.uri,
            dialogTitle: "اختر: تعيين كخلفية (Set as wallpaper)"
          });
        }
        toast("✅ تم حفظ الخلفية في الاستوديو — اختر تعيين كخلفية");
        return;
      }
      const a = document.createElement("a");
      a.href = dataUrl; a.download = fileName; a.click();
      toast("✅ تم تنزيل الخلفية في الاستوديو");
    } catch (e) {
      toast("⚠️ تعذر حفظ الخلفية");
    }
  };

  window.publishPostToAll = async function(postObj) {
    const localPosts = JSON.parse(localStorage.getItem("noor_user_posts") || "[]");
    localPosts.unshift(postObj);
    localStorage.setItem("noor_user_posts", JSON.stringify(localPosts.slice(0, 40)));
  };

  window.renderSavedPostsIntoFeed = function() {
    const row = document.querySelector(".cards-row, #cards-container, .cards-scroll");
    if (!row) return;
    const posts = JSON.parse(localStorage.getItem("noor_user_posts") || "[]");

    posts.slice().reverse().forEach(p => {
      const pid = "post_" + (p.ts || p.id);
      if (document.querySelector(`[data-cid="${pid}"]`)) return;
      const card = document.createElement("div");
      card.className = "cloud-user-card";
      card.dataset.cid = pid;
      card.style.cssText = `min-width:245px;max-width:265px;border-radius:18px;padding:14px;background:${p.bg || "linear-gradient(135deg,#0f172a,#1e293b)"};border:1.5px solid ${p.border || "#f59e0b"};color:${p.color || "#fde047"};font-family:${p.font || "'Amiri',serif"};display:flex;flex-direction:column;justify-content:space-between;flex-shrink:0;position:relative;overflow:hidden;`;

      let imgTag = "";
      if (p.img && p.img.startsWith("data:image")) {
        imgTag = `<img src="${p.img}" style="width:100%;height:135px;object-fit:cover;border-radius:12px;margin-bottom:8px;border:1px solid rgba(255,255,255,0.25);">`;
      }

      const safeTxt = (p.txt || "").replace(/'/g, "");
      card.innerHTML = `${imgTag}<div style="font-size:16.5px;line-height:1.7;text-align:center;margin-bottom:8px;text-shadow:0 2px 5px rgba(0,0,0,0.75);">${p.txt || ""}</div>
        <div style="font-size:11px;border-top:1px solid rgba(255,255,255,0.2);padding-top:6px;display:flex;justify-content:space-between;align-items:center;font-family:system-ui,sans-serif;">
          <span>✍️ <strong>${p.author || "مستخدم"}</strong></span>
          <div style="display:flex;gap:4px;">
            <button class="post-cm-btn" style="background:rgba(0,0,0,0.45);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:8px;padding:3px 6px;">💬 0</button>
            <button class="post-wp-btn" style="background:rgba(0,0,0,0.45);color:#fde047;border:1px solid rgba(245,158,11,0.4);border-radius:8px;padding:3px 6px;">🖼️</button>
            <button class="post-sh-btn" style="background:rgba(0,0,0,0.45);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:8px;padding:3px 6px;">↪️</button>
          </div>
        </div>`;
      row.prepend(card);
      card.querySelector(".post-cm-btn").onclick = () => openModComments(pid);
      card.querySelector(".post-wp-btn").onclick = () => setRealMobileWallpaper(p.txt || "نور المسلم", "", "", p.img || "");
      card.querySelector(".post-sh-btn").onclick = () => openModShare(safeTxt, p.img || "");
    });
  };
  setInterval(renderSavedPostsIntoFeed, 1200);


  setInterval(() => {
    document.querySelectorAll("button, div, span").forEach((el, idx) => {
      if (el.children.length > 1 || el.closest("#mod-cm")) return;
      const t = (el.innerText || "").trim();
      const oc = el.getAttribute("onclick") || "";
      if (oc.includes("openModComments") || (t.includes("💬") && t.length <= 14)) {
        const card = el.closest(".cloud-user-card, .card-item, [class*='card'], div[style*='border-radius']") || el.parentElement;
        let cid = card ? card.dataset.cid : "";
        if (!cid) {
          const raw = (card ? card.innerText : "").replace(/[💬❤️🤍0-9\s]/g, "").slice(0, 15);
          cid = "card_" + (raw || idx);
          if (card) card.dataset.cid = cid;
        }
        if (el.dataset.uCid !== cid) {
          el.dataset.uCid = cid;
          el.removeAttribute("onclick");
          el.style.cursor = "pointer";
          el.onclick = function(ev) { ev.preventDefault(); ev.stopPropagation(); openModComments(cid); };
        }
        const st = typeof getCardStats === "function" ? getCardStats(cid) : { comments: new Array() };
        const cnt = (st.comments || new Array()).length;
        const want = "💬 " + cnt;
        if (t !== want) el.innerText = want;
      }
    });
  }, 350);


  // === 1. التقاط البطاقة التي ضُغط عليها لربط عداد الكومنتات بها بدقة (إصدار 3.4) ===
  window._lastClickedCardId = "global_card";
  document.addEventListener("pointerdown", function(e) {
    const card = e.target.closest(".cloud-user-card, [class*='card'], div[style*='border-radius']");
    if (card && !card.closest("#mod-cm") && !card.closest("#set-scr")) {
      if (!card.dataset.cid) {
        const sig = (card.innerText || "").replace(/[💬❤️🤍0-9\s]/g, "").slice(0, 18);
        card.dataset.cid = "c_" + (sig || Math.floor(Math.random() * 9999));
      }
      window._lastClickedCardId = card.dataset.cid;
    }
  }, true);

  // ربط window.prompt بالبطاقة المضغوطة فعلياً
  window.prompt = function(m) {
    const str = String(m || "");
    if (str.includes("تعليق")) {
      openModComments(window._lastClickedCardId || "global_card");
      return null;
    }
    if (str.includes("خلفية")) {
      const cleanTxt = str.replace(/.*خلفية[:\s]*/g, "").trim() || "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ";
      setRealMobileWallpaper(cleanTxt, "", "", "");
      return null;
    }
    return null;
  };

  // === 2. إيجاد حاوية البطاقات الحقيقية في الصفحة وإظهار الصور المنشورة فيها دائماً ===
  window.findRealCardsContainer = function() {
    let row = document.querySelector(".cards-row, #cards-container, .cards-scroll");
    if (row && !row.closest("#hero-card, .hero-card")) return row;

    // البحث حصرياً في القسم الذي يقع أسفل عنوان "بطاقات وصور هادئة" وبعيداً تماماً عن بانر المسجد العلوي
    const titleEl = Array.from(document.querySelectorAll("h1, h2, h3, div, span")).find(el => {
      const t = (el.innerText || "").trim();
      return t === "بطاقات وصور هادئة" || t === "Serene Cards & Photos";
    });
    if (titleEl) {
      let wrap = titleEl.parentElement;
      for (let i = 0; i < 3 && wrap; i++) {
        const candidates = Array.from(wrap.querySelectorAll("div")).filter(d => {
          if (d.contains(titleEl) || d.closest("#hero-card, .hero-card")) return false;
          const st = getComputedStyle(d);
          return (st.display === "flex" || st.overflowX === "auto" || st.overflowX === "scroll") && d.children.length >= 1;
        });
        if (candidates.length) return candidates.at(0);
        wrap = wrap.parentElement;
      }
    }
    return null;
  };

  window.renderSavedPostsIntoFeed = function() {
    const row = document.querySelector(".cards-row, #cards-container, .cards-scroll");
    if (!row) return;
    const posts = JSON.parse(localStorage.getItem("noor_user_posts") || "[]");

    posts.slice().reverse().forEach(p => {
      const pid = "post_" + (p.ts || p.id);
      if (document.querySelector(`[data-cid="${pid}"]`)) return;
      const card = document.createElement("div");
      card.className = "cloud-user-card";
      card.dataset.cid = pid;
      card.style.cssText = `min-width:245px;max-width:265px;border-radius:18px;padding:14px;background:${p.bg || "linear-gradient(135deg,#0f172a,#1e293b)"};border:1.5px solid ${p.border || "#f59e0b"};color:${p.color || "#fde047"};font-family:${p.font || "'Amiri',serif"};display:flex;flex-direction:column;justify-content:space-between;flex-shrink:0;position:relative;overflow:hidden;`;

      let imgTag = "";
      if (p.img && p.img.startsWith("data:image")) {
        imgTag = `<img src="${p.img}" style="width:100%;height:135px;object-fit:cover;border-radius:12px;margin-bottom:8px;border:1px solid rgba(255,255,255,0.25);">`;
      }

      const safeTxt = (p.txt || "").replace(/'/g, "");
      card.innerHTML = `${imgTag}<div style="font-size:16.5px;line-height:1.7;text-align:center;margin-bottom:8px;text-shadow:0 2px 5px rgba(0,0,0,0.75);">${p.txt || ""}</div>
        <div style="font-size:11px;border-top:1px solid rgba(255,255,255,0.2);padding-top:6px;display:flex;justify-content:space-between;align-items:center;font-family:system-ui,sans-serif;">
          <span>✍️ <strong>${p.author || "مستخدم"}</strong></span>
          <div style="display:flex;gap:4px;">
            <button class="post-cm-btn" style="background:rgba(0,0,0,0.45);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:8px;padding:3px 6px;">💬 0</button>
            <button class="post-wp-btn" style="background:rgba(0,0,0,0.45);color:#fde047;border:1px solid rgba(245,158,11,0.4);border-radius:8px;padding:3px 6px;">🖼️</button>
            <button class="post-sh-btn" style="background:rgba(0,0,0,0.45);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:8px;padding:3px 6px;">↪️</button>
          </div>
        </div>`;
      row.prepend(card);
      card.querySelector(".post-cm-btn").onclick = () => openModComments(pid);
      card.querySelector(".post-wp-btn").onclick = () => setRealMobileWallpaper(p.txt || "نور المسلم", "", "", p.img || "");
      card.querySelector(".post-sh-btn").onclick = () => openModShare(safeTxt, p.img || "");
    });
  };
  setInterval(renderSavedPostsIntoFeed, 1200);


  setInterval(() => {
    document.querySelectorAll("button, div, span").forEach((el, idx) => {
      if (el.children.length > 1 || el.closest("#mod-cm")) return;
      const t = (el.innerText || "").trim();
      const oc = el.getAttribute("onclick") || "";
      if (oc.includes("openModComments") || (t.includes("💬") && t.length <= 14)) {
        const card = el.closest(".cloud-user-card, .card-item, [class*='card'], div[style*='border-radius']") || el.parentElement;
        let cid = card ? card.dataset.cid : "";
        if (!cid) {
          const raw = (card ? card.innerText : "").replace(/[💬❤️🤍0-9\s]/g, "").slice(0, 15);
          cid = "card_" + (raw || idx);
          if (card) card.dataset.cid = cid;
        }
        if (el.dataset.uCid !== cid) {
          el.dataset.uCid = cid;
          el.removeAttribute("onclick");
          el.style.cursor = "pointer";
          el.onclick = function(ev) { ev.preventDefault(); ev.stopPropagation(); openModComments(cid); };
        }
        const st = typeof getCardStats === "function" ? getCardStats(cid) : { comments: new Array() };
        const cnt = (st.comments || new Array()).length;
        const want = "💬 " + cnt;
        if (t !== want) el.innerText = want;
      }
    });
  }, 350);


  // === 1. التقاط البطاقة التي ضُغط عليها لربط عداد الكومنتات بها بدقة (إصدار 3.4) ===
  window._lastClickedCardId = "global_card";
  document.addEventListener("pointerdown", function(e) {
    const card = e.target.closest(".cloud-user-card, [class*='card'], div[style*='border-radius']");
    if (card && !card.closest("#mod-cm") && !card.closest("#set-scr")) {
      if (!card.dataset.cid) {
        const sig = (card.innerText || "").replace(/[💬❤️🤍0-9\s]/g, "").slice(0, 18);
        card.dataset.cid = "c_" + (sig || Math.floor(Math.random() * 9999));
      }
      window._lastClickedCardId = card.dataset.cid;
    }
  }, true);

  // ربط window.prompt بالبطاقة المضغوطة فعلياً
  window.prompt = function(m) {
    const str = String(m || "");
    if (str.includes("تعليق")) {
      openModComments(window._lastClickedCardId || "global_card");
      return null;
    }
    if (str.includes("خلفية")) {
      const cleanTxt = str.replace(/.*خلفية[:\s]*/g, "").trim() || "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ";
      setRealMobileWallpaper(cleanTxt, "", "", "");
      return null;
    }
    return null;
  };

  // === 2. إيجاد حاوية البطاقات الحقيقية في الصفحة وإظهار الصور المنشورة فيها دائماً ===
  window.findRealCardsContainer = function() {
    let row = document.querySelector(".cards-row, #cards-container, .cards-scroll");
    if (row) return row;
    const makeBtn = Array.from(document.querySelectorAll("button, div, span")).find(el => (el.innerText || "").includes("اصنع بطاقتك"));
    if (makeBtn) {
      let sec = makeBtn.parentElement;
      for (let i = 0; i < 4 && sec; i++) {
        const scroller = Array.from(sec.querySelectorAll("div")).find(d => d.scrollWidth > d.clientWidth + 20 || d.children.length >= 2);
        if (scroller && !scroller.contains(makeBtn)) return scroller;
        sec = sec.parentElement;
      }
    }
    return null;
  };

  

  window.findRealCardsContainer = function() {
    const heroBox = Array.from(document.querySelectorAll("main > div, section > div")).find(d => (d.innerText || "").includes("الصلاة القادمة"));
    let row = document.querySelector(".cards-row, #cards-container, .cards-scroll");
    if (row && (!heroBox || !heroBox.contains(row))) return row;

    const titleEl = Array.from(document.querySelectorAll("h1, h2, h3, div, span")).find(el => {
      const t = (el.innerText || "").trim();
      return t === "بطاقات وصور هادئة" || t === "Serene Cards & Photos";
    });
    if (titleEl) {
      let wrap = titleEl.parentElement;
      for (let i = 0; i < 3 && wrap; i++) {
        const candidates = Array.from(wrap.querySelectorAll("div")).filter(d => {
          if (d.contains(titleEl) || (heroBox && heroBox.contains(d))) return false;
          const st = getComputedStyle(d);
          return (st.display === "flex" || st.overflowX === "auto" || st.overflowX === "scroll") && d.children.length >= 1;
        });
        if (candidates.length) return candidates.at(0);
        wrap = wrap.parentElement;
      }
    }
    return null;
  };

  window.renderSavedPostsIntoFeed = function() {
    const row = findRealCardsContainer();
    if (!row) return;
    const posts = JSON.parse(localStorage.getItem("noor_user_posts") || "[]");
    posts.slice().reverse().forEach(p => {
      const pid = "post_" + (p.ts || p.id);
      if (document.querySelector(`[data-cid="${pid}"]`)) return;
      const card = document.createElement("div");
      card.className = "cloud-user-card";
      card.dataset.cid = pid;
      card.style.cssText = `min-width:240px;max-width:260px;border-radius:18px;padding:12px;background:${p.bg || "linear-gradient(135deg,#0f172a,#1e293b)"};border:1.5px solid ${p.border || "#f59e0b"};color:${p.color || "#fde047"};font-family:${p.font || "'Amiri',serif"};display:flex;flex-direction:column;justify-content:space-between;flex-shrink:0;margin-left:10px;`;
      let imgTag = "";
      if (p.img && p.img.startsWith("data:image")) {
        card.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.22), rgba(0,0,0,0.5)), url(${p.img})`;
        card.style.backgroundSize = "cover";
        card.style.backgroundPosition = "center";
        card.style.minHeight = "215px";
      }
      const st = typeof getCardStats === "function" ? getCardStats(pid) : { comments: new Array() };
      const cmCount = (st.comments || new Array()).length;
      const safeTxt = (p.txt || "").replace(/'/g, "");
      card.innerHTML = `${imgTag}<div style="font-size:16px;line-height:1.7;text-align:center;margin-bottom:8px;">${p.txt || ""}</div>
        <div style="font-size:11px;border-top:1px solid rgba(255,255,255,0.2);padding-top:6px;display:flex;justify-content:space-between;align-items:center;font-family:system-ui,sans-serif;">
          <span>✍️ <strong>${p.author || "مستخدم"}</strong></span>
          <div style="display:flex;gap:5px;">
            <button class="post-cm-btn" style="background:rgba(0,0,0,0.5);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:8px;padding:3px 7px;">💬 ${cmCount}</button>
            <button class="post-wp-btn" style="background:rgba(0,0,0,0.5);color:#fde047;border:1px solid rgba(245,158,11,0.4);border-radius:8px;padding:3px 7px;">🖼️</button>
            <button class="post-sh-btn" style="background:rgba(0,0,0,0.5);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:8px;padding:3px 7px;">↪️</button>
          </div>
        </div>`;
      row.prepend(card);
      card.querySelector(".post-cm-btn").onclick = e => { e.stopPropagation(); openModComments(pid); };
      card.querySelector(".post-wp-btn").onclick = e => { e.stopPropagation(); setRealMobileWallpaper(p.txt || "نور المسلم", "", "", p.img || ""); };
      card.querySelector(".post-sh-btn").onclick = e => { e.stopPropagation(); openModShare(safeTxt, p.img || ""); };
    });
  };
  setInterval(renderSavedPostsIntoFeed, 900);

  // ربط عداد التعليقات في البطاقات الجاهزة
  window._lastClickedCardId = "global_card";
  document.addEventListener("pointerdown", function(e) {
    const card = e.target.closest(".cloud-user-card, [class*='card'], div[style*='border-radius']");
    if (card && !card.closest("#mod-cm") && !card.closest("#set-scr")) {
      if (!card.dataset.cid) {
        const sig = (card.innerText || "").replace(/[0-9٠-٩\s]/g, "").slice(0, 16);
        card.dataset.cid = "builtin_" + (sig || Math.floor(Math.random() * 9999));
      }
      window._lastClickedCardId = card.dataset.cid;
    }
  }, true);

  setInterval(() => {
    document.querySelectorAll("button, div").forEach((el, idx) => {
      if (el.closest("#mod-cm") || el.closest("#set-scr")) return;
      const oc = el.getAttribute("onclick") || "";
      if (oc.includes("comment") || oc.includes("Comment") || oc.includes("openModComments")) {
        const card = el.closest("[style*='border-radius']") || el.parentElement;
        const cid = card?.dataset?.cid || ("builtin_" + idx);
        if (card) card.dataset.cid = cid;
        const st = typeof getCardStats === "function" ? getCardStats(cid) : { comments: new Array() };
        const cnt = (st.comments || new Array()).length;
        const numSpan = Array.from(el.querySelectorAll("span")).find(s => /^[0-9٠-٩]+$/.test((s.innerText || "").trim()));
        if (numSpan && numSpan.innerText.trim() !== String(cnt)) numSpan.innerText = String(cnt);
      }
    });
  }, 500);


  setInterval(function() {
    document.querySelectorAll(".cloud-user-card, [style*='linear-gradient']").forEach(function(box) {
      if (box.tagName === "BUTTON" || box.tagName === "A" || box.tagName === "LABEL") return;
      if (box.closest("#set-scr")) return;
      box.querySelectorAll("div, span, p, strong").forEach(function(txtEl) {
        if (!txtEl.closest("button") && !txtEl.closest("a")) {
          txtEl.style.setProperty("color", "#ffffff", "important");
        }
      });
    });

    var topRow = document.querySelector(".cards-row, #cards-container, .cards-scroll");
    if (topRow) {
      document.querySelectorAll(".cloud-user-card").forEach(function(uc) {
        if (uc.parentElement !== topRow) topRow.prepend(uc);
      });
    }
  }, 450);

  document.addEventListener("click", function(e) {
    var b = e.target.closest("#ota-chk-btn");
    if (b) {
      e.preventDefault();
      e.stopPropagation();
      if (typeof checkLightOtaUpdate === "function") checkLightOtaUpdate(false);
    }
  }, true);


  setInterval(function() {
    var scr = document.getElementById("set-scr");
    if (!scr) return;
    var isDark = document.body.classList.contains("dark-mode");
    var txtCol = isDark ? "#f8fafc" : "#0f172a";

    scr.querySelectorAll("strong").forEach(function(el) {
      if (!el.closest("button")) el.style.setProperty("color", "#d97706", "important");
    });

    var pv = document.getElementById("ayah-preview-box");
    if (pv) {
      pv.style.setProperty("color", txtCol, "important");
      pv.style.setProperty("background", isDark ? "rgba(255,255,255,0.06)" : "#f8fafc", "important");
    }

    var nmInp = document.getElementById("in-nm");
    if (nmInp && nmInp.parentElement) {
      var heroCard = nmInp.parentElement;
      heroCard.style.setProperty("background", "linear-gradient(180deg,#090d16 0%,#1e1b4b 55%,#162032 100%)", "important");
      heroCard.querySelectorAll("div").forEach(function(d) {
        d.style.setProperty("color", "#fde047", "important");
      });
      heroCard.querySelectorAll("input").forEach(function(inp) {
        inp.style.setProperty("color", "#ffffff", "important");
        inp.style.setProperty("background", "rgba(255,255,255,0.14)", "important");
      });
    }

    var cards = scr.querySelectorAll(":scope > div > div");
    if (cards.length >= 2) {
      cards[cards.length - 1].style.setProperty("color", isDark ? "#38bdf8" : "#0369a1", "important");
      cards[cards.length - 2].style.setProperty("color", isDark ? "#fde047" : "#b45309", "important");
    }
  }, 350);


  (function() {
    var LN = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
    if (!LN || window._noorAdhanListenerBound) return;
    window._noorAdhanListenerBound = true;

    window.playGentleChime = function() {
      try {
        var ctx = new (window.AudioContext || window.webkitAudioContext)();
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(528, ctx.currentTime);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.2);
      } catch(e) {}
    };

    window.playFullAdhanOverlay = function(titleTxt) {
      try {
        var ap = document.getElementById("adhan-player") || document.createElement("audio");
        ap.id = "adhan-player";
        ap.volume = 1.0;
        ap.src = "reciters/audio/islam-sobhi/adhan.ogg";
        document.body.appendChild(ap);
        ap.play().catch(function(){});

        var oldBn = document.getElementById("adhan-live-banner");
        if (oldBn) oldBn.remove();

        var bn = document.createElement("div");
        bn.id = "adhan-live-banner";
        bn.style.cssText = "position:fixed;top:36px;left:14px;right:14px;background:linear-gradient(135deg,#090d16,#1e1b4b);color:#fff;border:2px solid #f59e0b;border-radius:22px;padding:16px;z-index:2147483647;text-align:center;box-shadow:0 15px 40px rgba(0,0,0,0.85);";
        bn.innerHTML = '<div style="font-size:28px;margin-bottom:4px;">🕌</div>' +
          '<strong style="color:#fde047;font-size:17px;display:block;margin-bottom:6px;">' + (titleTxt || "حان الآن موعد الأذان") + '</strong>' +
          '<div style="font-size:12.5px;opacity:0.9;margin-bottom:12px;">بصوت الشيخ إسلام صبحي</div>' +
          '<button id="stop-adhan-now" style="background:#dc2626;color:#fff;border:none;border-radius:14px;padding:10px 24px;font-weight:bold;font-size:14px;">🔇 إيقاف الأذان</button>';
        document.body.appendChild(bn);
        document.getElementById("stop-adhan-now").onclick = function() {
          ap.pause();
          ap.currentTime = 0;
          bn.remove();
        };
        ap.onended = function() { bn.remove(); };
      } catch(e) {}
    };

    LN.addListener("localNotificationReceived", function(notif) {
      var t = String((notif && notif.title) || "");
      if (t.indexOf("أذان") !== -1) {
        playFullAdhanOverlay(t);
      } else if (t.indexOf("صلِّ") !== -1) {
        playGentleChime();
      }
    });

    LN.addListener("localNotificationActionPerformed", function(act) {
      var t = String((act && act.notification && act.notification.title) || "");
      if (t.indexOf("أذان") !== -1) {
        playFullAdhanOverlay(t);
      }
    });
  })();
