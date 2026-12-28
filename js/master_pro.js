(function(){
  function getDynamicPalette() {
    const now = new Date();
    const h = now.getHours() + now.getMinutes() / 60;
    if (h >= 4.5 && h < 6.5)   return { bg:"#0f172a", card:"#1e293b", text:"#f8fafc", border:"#334155", sky:"linear-gradient(180deg,#0f172a,#1e1b4b,#312e81)", arc:"#fde047", mosque:"#090d16" };
    if (h >= 6.5 && h < 12.0)  return { bg:"#f0f9ff", card:"#ffffff", text:"#0c4a6e", border:"#bae6fd", sky:"linear-gradient(180deg,#0369a1,#0284c7,#38bdf8)", arc:"#fde047", mosque:"#082f49" };
    if (h >= 12.0 && h < 15.5) return { bg:"#f8fafc", card:"#ffffff", text:"#0f172a", border:"#cbd5e1", sky:"linear-gradient(180deg,#0284c7,#0ea5e9,#7dd3fc)", arc:"#fef08a", mosque:"#0c4a6e" };
    if (h >= 15.5 && h < 17.8) return { bg:"#f1f5f9", card:"#ffffff", text:"#1e293b", border:"#cbd5e1", sky:"linear-gradient(180deg,#1e3a8a,#2563eb,#60a5fa)", arc:"#fde047", mosque:"#0f172a" };
    if (h >= 17.8 && h < 19.5) return { bg:"#0f172a", card:"#1e293b", text:"#f8fafc", border:"#334155", sky:"linear-gradient(180deg,#0f172a,#311042,#7c2d12)", arc:"#fbbf24", mosque:"#05080f" };
    return { bg:"#090d16", card:"#162032", text:"#f8fafc", border:"#26354d", sky:"linear-gradient(180deg,#090d16,#0f172a,#1e293b)", arc:"#f59e0b", mosque:"#04060c" };
  }

  window.applyTheme = function(t) {
    if (t) localStorage.setItem("noor_theme", t);
    const curTheme = localStorage.getItem("noor_theme") || "dynamic";
    const map = (curTheme === "dynamic") ? getDynamicPalette() : ({
      dark:  { bg:"#090d16", card:"#162032", text:"#f8fafc", border:"#26354d", sky:"linear-gradient(180deg,#090d16,#1e293b)", arc:"#f59e0b", mosque:"#04060c" },
      light: { bg:"#f1f5f9", card:"#ffffff", text:"#0f172a", border:"#cbd5e1", sky:"linear-gradient(180deg,#0369a1,#38bdf8)", arc:"#fde047", mosque:"#082f49" },
      eye:   { bg:"#f3ead8", card:"#fbf6eb", text:"#3b2f1e", border:"#d6c7a9", sky:"linear-gradient(180deg,#78350f,#b45309)", arc:"#fef08a", mosque:"#271203" }
    }[curTheme] || getDynamicPalette());

    document.documentElement.style.setProperty("--bg", map.bg);
    document.documentElement.style.setProperty("--card", map.card);
    document.documentElement.style.setProperty("--text", map.text);

    let st = document.getElementById("noor-theme-override");
    if (!st) { st = document.createElement("style"); st.id = "noor-theme-override"; document.head.appendChild(st); }
    st.innerHTML = `
      html, body, #app, main, .page, section, #set-scr { background: ${map.bg} !important; color: ${map.text} !important; }
      body { padding-top: max(env(safe-area-inset-top), 24px) !important; }
      div[class*="card"]:not(.cloud-user-card), div[class*="prayer"], div[class*="box"], div[class*="tile"], div[class*="qibla"], div[class*="shuruq"], #set-scr > div > div {
        background: ${map.card} !important; color: ${map.text} !important; border: 1px solid ${map.border} !important;
      }
      div[class*="card"]:not(.cloud-user-card) *, div[class*="prayer"] *, div[class*="qibla"] *, div[class*="shuruq"] *, #set-scr label, #set-scr span {
        color: ${map.text} !important;
      }
      #hero-card, .hero-card, [class*="hero"] { background: ${map.sky} !important; border: none !important; }
      #hero-card *, .hero-card *, [class*="hero"] * { color: #ffffff !important; }
      svg path[stroke-dasharray], svg circle[stroke-dasharray], svg line { stroke: ${map.arc} !important; stroke-width: 2.5 !important; opacity: 1 !important; }
      svg path[fill="#000"], svg path[fill="#000000"], svg .mosque-sil { fill: ${map.mosque} !important; }
      #set-scr input[type="text"], #set-scr input[type="email"] { background: rgba(128,128,128,0.16) !important; color: ${map.text} !important; border: 1.5px solid #f59e0b !important; }
      nav, .bottom-nav, #samsung-dock { background: ${map.card} !important; border-top: 1px solid ${map.border} !important; }
    `;
  };
  applyTheme();
  setInterval(() => { if ((localStorage.getItem("noor_theme") || "dynamic") === "dynamic") applyTheme(); }, 30000);

  const host = "mp3quran" + ".net";
  const reciters = [
    { name: "الشيخ إسلام صبحي", off: 1, url: "reciters/audio/islam-sobhi/" },
    { name: "الشيخ محمد صديق المنشاوي", off: 0, url: "https://server10." + host + "/minsh/" },
    { name: "الشيخ محمود خليل الحصري", off: 0, url: "https://server13." + host + "/husr/" },
    { name: "الشيخ عبد الباسط عبد الصمد", off: 0, url: "https://server7." + host + "/basit/" },
    { name: "الشيخ مصطفى إسماعيل", off: 0, url: "https://server8." + host + "/mustafa/" },
    { name: "الشيخ مشاري راشد العفاسي", off: 0, url: "https://server8." + host + "/afs/" },
    { name: "الشيخ ماهر المعيقلي", off: 0, url: "https://server12." + host + "/maher/" },
    { name: "الشيخ عبد الرحمن السديس", off: 0, url: "https://server11." + host + "/sds/" },
    { name: "الشيخ سعود الشريم", off: 0, url: "https://server7." + host + "/shur/" },
    { name: "الشيخ ياسر الدوسري", off: 0, url: "https://server11." + host + "/yasser/" },
    { name: "الشيخ ناصر القطامي", off: 0, url: "https://server6." + host + "/qtm/" },
    { name: "الشيخ سعد الغامدي", off: 0, url: "https://server7." + host + "/s_gmd/" },
    { name: "الشيخ فارس عباد", off: 0, url: "https://server8." + host + "/frs_a/" },
    { name: "الشيخ أحمد العجمي", off: 0, url: "https://server10." + host + "/ajm/" },
    { name: "الشيخ محمود علي البنا", off: 0, url: "https://server8." + host + "/bna/" }
  ];
  window._curRec = reciters[0];

  const origAudioSrc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
  if (origAudioSrc && origAudioSrc.set) {
    Object.defineProperty(HTMLMediaElement.prototype, "src", {
      set: function(val) {
        if (this.id !== "adhan-player" && typeof val === "string" && window._curRec) {
          const m = val.match(/(\d{3})\.(ogg|mp3)/);
          if (m) val = window._curRec.off ? (window._curRec.url + m[1] + ".ogg") : (window._curRec.url + m[1] + ".mp3");
          this.removeAttribute("crossorigin");
        }
        origAudioSrc.set.call(this, val);
      },
      get: origAudioSrc.get
    });
  }

  window._syncOffset = Number(localStorage.getItem("noor_sync_offset") || "0");

  
  window._detectedStart = {};
  function attachVoiceDetector(au) {
    if (!au || au.dataset.vdAttached === "1") return;
    au.dataset.vdAttached = "1";
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const src = ctx.createMediaElementSource(au);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      const data = new Uint8Array(analyser.frequencyBinCount);
      let hadVoice = false, silentFrames = 0;

      setInterval(() => {
        if (au.paused || au.currentTime > 14) return;
        const key = (au.currentSrc || au.src || "");
        if (window._detectedStart[key] !== undefined) return;
        if (ctx.state === "suspended") ctx.resume().catch(()=>{});
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        if (avg > 12) { hadVoice = true; silentFrames = 0; }
        else if (hadVoice) {
          silentFrames++;
          if (silentFrames >= 4 && au.currentTime >= 2.2) {
            window._detectedStart[key] = au.currentTime;
          }
        }
      }, 150);
    } catch(e) {}
  }

  function syncAyah(au) {
    attachVoiceDetector(au);
    if (!au || !au.duration || isNaN(au.duration) || au.paused) return;
    const ayahs = document.querySelectorAll(".ayah-item, .ayah-box, [data-ayah], .ayah-text span");
    if (!ayahs.length) return;
    let tot = 0; const w = [];
    ayahs.forEach(el => { const l = Math.max(10, (el.innerText || "").trim().length); w.push(l); tot += l; });
    const ratio = Math.max(0, Math.min(au.duration, au.currentTime + window._syncOffset)) / au.duration;
    let acc = 0, idx = 0;
    for (let i = 0; i < w.length; i++) { acc += w[i] / tot; if (ratio <= acc) { idx = i; break; } }
    ayahs.forEach((el, i) => {
      el.style.background = (i === idx) ? "rgba(245,158,11,0.25)" : "";
      if (i === idx && el.dataset.sc !== "1") { el.dataset.sc = "1"; el.scrollIntoView({ behavior: "smooth", block: "center" }); }
      else if (i !== idx) el.dataset.sc = "";
    });
  }

  setInterval(() => {
    const sel = document.querySelector("#page-quran select, #reciter-select");
    if (sel && !document.getElementById("pro-rec-btn")) {
      sel.style.display = "none";
      const wrap = document.createElement("div"); wrap.id = "pro-rec-btn";
      wrap.style.cssText = "margin:6px 0 12px;display:flex;gap:6px;align-items:center;";
      wrap.innerHTML = `<button id="rec-open" type="button" style="flex:1;background:var(--card,#1e293b);color:var(--text,#fff);border:1.5px solid #f59e0b;border-radius:14px;padding:11px 12px;display:flex;justify-content:space-between;align-items:center;font-weight:bold;font-size:13px;"><span id="rec-txt">🎙️ ${window._curRec.name} (بدون نت)</span><span>▾</span></button><button id="sync-m" style="background:var(--card,#1e293b);color:#fde047;border:1px solid #475569;border-radius:12px;padding:10px 9px;font-size:12px;">-1ث</button><button id="sync-p" style="background:var(--card,#1e293b);color:#fde047;border:1px solid #475569;border-radius:12px;padding:10px 9px;font-size:12px;">+1ث</button>`;
      sel.parentNode.insertBefore(wrap, sel);
      document.getElementById("rec-open").onclick = openRecModal;
      document.getElementById("sync-m").onclick = () => { window._syncOffset -= 1; localStorage.setItem("noor_sync_offset", window._syncOffset); };
      document.getElementById("sync-p").onclick = () => { window._syncOffset += 1; localStorage.setItem("noor_sync_offset", window._syncOffset); };
    }
    const au = document.querySelector("audio:not(#adhan-player)");
    if (au) {
      const m = (au.currentSrc || au.src || "").match(/(\d{3})\.(ogg|mp3)/);
      if (m) {
        const want = window._curRec.off ? (window._curRec.url + m[1] + ".ogg") : (window._curRec.url + m[1] + ".mp3");
        if (!(au.src || "").endsWith(want)) {
          const wp = !au.paused; au.pause(); au.removeAttribute("crossorigin"); au.preload = "auto"; au.src = want; au.load(); au.play().catch(()=>{});
          if (wp || window._forceRecPlay) { window._forceRecPlay = false; au.play().catch(()=>{}); }
        }
      }
      syncAyah(au);
    }
  }, 300);

  function openRecModal() {
    document.getElementById("rec-ov")?.remove();
    const ov = document.createElement("div"); ov.id = "rec-ov";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;";
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.innerHTML = `<div style="width:100%;max-width:380px;max-height:80vh;background:#1e293b;color:#fff;border:2px solid #f59e0b;border-radius:22px;display:flex;flex-direction:column;overflow:hidden;"><div style="padding:14px;background:rgba(245,158,11,0.15);display:flex;justify-content:space-between;"><strong style="color:#fde047;">🎙️ اختر القارئ</strong><button id="cls-r" style="background:none;border:none;color:#fff;font-size:20px;">✕</button></div><div style="overflow-y:auto;flex:1;">${reciters.map((r,i)=>`<div data-i="${i}" class="r-item" style="padding:13px 16px;display:flex;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.08);"><span>${r.name}</span><span style="background:${r.off?'#16a34a':'#0284c7'};padding:2px 8px;border-radius:8px;font-size:11px;">${r.off?'بدون نت':'يحتاج نت'}</span></div>`).join("")}</div></div>`;
    document.body.appendChild(ov);
    document.getElementById("cls-r").onclick = () => ov.remove();
    ov.querySelectorAll(".r-item").forEach(el => el.onclick = () => {
      window._curRec = reciters[Number(el.dataset.i)]; window._forceRecPlay = true;
      const t = document.getElementById("rec-txt"); if (t) t.innerText = `🎙️ ${window._curRec.name} (${window._curRec.off ? 'بدون نت' : 'يحتاج نت'})`;
      ov.remove();
    });
  }
  function avImg(av, sz) {
    return (av && av.startsWith("data:image"))
      ? `<img src="${av}" style="width:${sz}px;height:${sz}px;border-radius:50%;object-fit:cover;border:3px solid #f59e0b;box-shadow:0 0 25px rgba(245,158,11,0.65);">`
      : `<div style="width:${sz}px;height:${sz}px;border-radius:50%;background:linear-gradient(135deg,#f59e0b,#d97706);color:#0f172a;display:inline-flex;align-items:center;justify-content:center;font-size:${Math.floor(sz*0.48)}px;font-weight:bold;border:3px solid #fde047;box-shadow:0 0 25px rgba(245,158,11,0.65);">👤</div>`;
  }

  window.openSettingsUI = () => {
    document.getElementById("set-scr")?.remove();
    const nm = localStorage.getItem("noor_user_name") || "";
    const em = localStorage.getItem("noor_user_email") || "";
    const av = localStorage.getItem("noor_user_avatar") || "";
    const fs = localStorage.getItem("noor_font_scale") || "22";
    const s = document.createElement("div"); s.id = "set-scr";
    s.style.cssText = "position:fixed;inset:0;background:var(--bg,#0f172a);color:var(--text,#f8fafc);z-index:2147483646;overflow-y:auto;padding:18px 16px 90px;";
    s.innerHTML = `<div style="max-width:440px;margin:auto;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;"><strong style="font-size:18px;color:#f59e0b;">⚙️ الإعدادات والملف الشخصي</strong><button id="cls-set" style="background:var(--card,#1e293b);border:1px solid #f59e0b;color:inherit;border-radius:12px;padding:6px 14px;">✕ إغلاق</button></div><div style="background:var(--card,#1e293b);border:1.5px solid rgba(245,158,11,0.5);border-radius:24px;padding:22px 16px;text-align:center;margin-bottom:16px;"><div id="av-prev" style="margin-bottom:10px;">${avImg(av, 90)}</div><div style="font-weight:bold;font-size:17px;color:#fde047;margin-bottom:10px;">${nm || "زائر نور المسلم"}</div><label style="background:#334155;color:#fde047;padding:7px 14px;border-radius:12px;font-size:12px;display:inline-block;margin-bottom:14px;">📷 تغيير الصورة الشخصية<input id="av-file" type="file" accept="image/*" style="display:none;"></label><input id="in-nm" type="text" value="${nm}" placeholder="الاسم (يظهر للناس)" style="width:100%;padding:11px;border-radius:12px;border:1px solid #475569;background:rgba(0,0,0,0.2);color:inherit;margin-bottom:8px;"><input id="in-em" type="email" value="${em}" placeholder="البريد الإلكتروني (اختياري)" style="width:100%;padding:11px;border-radius:12px;border:1px solid #475569;background:rgba(0,0,0,0.2);color:inherit;"></div><div style="background:var(--card,#1e293b);border:1px solid rgba(255,255,255,0.1);border-radius:22px;padding:18px 16px;margin-bottom:16px;"><strong style="color:#f59e0b;display:block;margin-bottom:12px;">🎨 أوضاع الشاشة والمظهر</strong><button data-t="dynamic" class="t-b" style="width:100%;padding:11px;border-radius:12px;border:2px solid #f59e0b;background:linear-gradient(90deg,#0284c7,#0f172a);color:#fff;font-weight:bold;margin-bottom:8px;">✨ الوضع الديناميكي التلقائي (مُوصى به)</button><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:14px;"><button data-t="dark" class="t-b" style="padding:9px;border-radius:10px;border:1px solid #f59e0b;background:#0f172a;color:#fde047;font-weight:bold;font-size:12px;">🌙 الليلي</button><button data-t="light" class="t-b" style="padding:9px;border-radius:10px;border:1px solid #94a3b8;background:#f8fafc;color:#0f172a;font-weight:bold;font-size:12px;">☀️ النهار</button><button data-t="eye" class="t-b" style="padding:9px;border-radius:10px;border:1px solid #d97706;background:#f5eedc;color:#3b2f1e;font-weight:bold;font-size:12px;">👁️ العين</button></div><label style="font-size:13px;">حجم خط المصحف: <strong id="f-lbl">${fs}px</strong></label><input id="f-rng" type="range" min="16" max="36" value="${fs}" style="width:100%;margin-top:6px;"><div id="ayah-preview-box" style="margin-top:10px;padding:12px;border-radius:14px;background:rgba(245,158,11,0.12);border:1px dashed #f59e0b;text-align:center;font-family:'Amiri',serif;font-size:${fs}px;line-height:1.9;">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ</div></div><button id="sv-set" style="width:100%;padding:13px;border-radius:14px;border:none;background:#16a34a;color:#fff;font-weight:bold;font-size:15px;">✅ حفظ الملف الشخصي والإعدادات</button></div>`;
    document.body.appendChild(s);
    document.getElementById("cls-set").onclick = () => s.remove();
    s.querySelectorAll(".t-b").forEach(b => b.onclick = () => applyTheme(b.dataset.t));
    document.getElementById("f-rng").oninput = e => { localStorage.setItem("noor_font_scale", e.target.value); document.getElementById("f-lbl").innerText = e.target.value + "px"; const pv = document.getElementById("ayah-preview-box"); if (pv) pv.style.fontSize = e.target.value + "px"; document.querySelectorAll(".ayah-text,.ayah-item,.ayah-box,#quran-text,.surah-content").forEach(x => x.style.setProperty("font-size", e.target.value + "px", "important")); };
    document.getElementById("av-file").onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader(); r.onload = ev => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = 96; c.height = 96; c.getContext("2d").drawImage(im,0,0,96,96); window._tmpAv = c.toDataURL("image/jpeg",0.75); document.getElementById("av-prev").innerHTML = avImg(window._tmpAv, 90); }; im.src = ev.target.result; }; r.readAsDataURL(f);
    };
    const nmInp = document.getElementById("in-nm");
    const emInp = document.getElementById("in-em");
    if (nmInp) nmInp.oninput = () => localStorage.setItem("noor_user_name", nmInp.value.trim());
    if (emInp) emInp.oninput = () => localStorage.setItem("noor_user_email", emInp.value.trim());
    document.getElementById("sv-set").onclick = () => {
      const n = (nmInp ? nmInp.value : "").trim();
      const m = (emInp ? emInp.value : "").trim();
      localStorage.setItem("noor_user_name", n);
      localStorage.setItem("noor_user_email", m);
      if (window._tmpAv) localStorage.setItem("noor_user_avatar", window._tmpAv);
      s.remove();
      toast("✅ تم حفظ الاسم والإعدادات بنجاح!");
    };
  };

  document.addEventListener("click", e => {
    const el = e.target.closest("button, a, div, span");
    if (el && ((el.innerText || "").trim() === "الإعدادات" || el.id === "nav-settings")) { e.preventDefault(); e.stopPropagation(); openSettingsUI(); }
  }, true);

  function toast(msg) {
    const t = document.createElement("div");
    t.style.cssText = "position:fixed;bottom:85px;left:50%;transform:translateX(-50%);background:#16a34a;color:#fff;padding:10px 20px;border-radius:20px;font-size:13px;font-weight:bold;z-index:2147483647;";
    t.innerText = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
  }

  window.openModShare = txt => {
    document.getElementById("mod-sh")?.remove();
    const link = "https://ahmadeiad2121-hash." + "github.io/NoorAlMuslim/docs/download.html";
    const full = txt + "\n\n📲 حمّل تطبيق نور المسلم:\n" + link;
    const s = document.createElement("div"); s.id = "mod-sh";
    s.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:2147483647;display:flex;align-items:flex-end;";
    s.onclick = e => { if (e.target === s) s.remove(); };
    s.innerHTML = `<div style="width:100%;background:var(--card,#1e293b);color:var(--text,#fff);border-radius:24px 24px 0 0;padding:20px;border-top:2px solid #f59e0b;"><div style="display:flex;justify-content:space-between;margin-bottom:14px;"><strong style="color:#fde047;">مشاركة البطاقة</strong><button id="x-sh" style="background:none;border:none;color:inherit;font-size:20px;">✕</button></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center;"><button id="b-app" style="background:#0f172a;border:1px solid #334155;color:#fff;border-radius:14px;padding:12px;">📲<br>التطبيقات</button><button id="b-lnk" style="background:#0f172a;border:1px solid #334155;color:#fff;border-radius:14px;padding:12px;">🔗<br>نسخ الرابط</button><button id="b-txt" style="background:#0f172a;border:1px solid #334155;color:#fff;border-radius:14px;padding:12px;">📋<br>نسخ النص</button></div></div>`;
    document.body.appendChild(s);
    document.getElementById("x-sh").onclick = () => s.remove();
    document.getElementById("b-app").onclick = async () => { if (navigator.share) await navigator.share({ title: "نور المسلم", text: full, url: link }).catch(()=>{}); s.remove(); };
    document.getElementById("b-lnk").onclick = () => { navigator.clipboard?.writeText(link); toast("✅ تم نسخ الرابط"); s.remove(); };
    document.getElementById("b-txt").onclick = () => { navigator.clipboard?.writeText(full); toast("✅ تم نسخ النص والرابط"); s.remove(); };
  };

  window.openModComments = () => {
    document.getElementById("mod-cm")?.remove();
    const s = document.createElement("div"); s.id = "mod-cm";
    s.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:2147483647;display:flex;align-items:flex-end;";
    s.onclick = e => { if (e.target === s) s.remove(); };
    const saved = JSON.parse(localStorage.getItem("noor_local_comments") || "[]");
    s.innerHTML = `<div style="width:100%;height:55vh;background:var(--card,#1e293b);color:var(--text,#fff);border-radius:24px 24px 0 0;padding:16px;border-top:2px solid #f59e0b;display:flex;flex-direction:column;"><div style="display:flex;justify-content:space-between;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,0.1);"><strong style="color:#fde047;">💬 التعليقات</strong><button id="x-cm" style="background:none;border:none;color:inherit;font-size:20px;">✕</button></div><div id="cm-box" style="flex:1;overflow-y:auto;padding:10px 0;font-size:13px;">${saved.map(x=>`<div style="margin-bottom:8px;padding:8px 12px;background:rgba(0,0,0,0.2);border-radius:12px;"><strong style="color:#fde047;font-size:11px;">${x.n}</strong><div>${x.t}</div></div>`).join("")}</div><div style="display:flex;gap:8px;"><input id="cm-txt" type="text" placeholder="اكتب تعليقاً..." style="flex:1;padding:10px 14px;border-radius:20px;border:1px solid #475569;background:rgba(0,0,0,0.25);color:#fff;"><button id="cm-go" style="background:#f59e0b;color:#000;border:none;border-radius:20px;padding:0 16px;font-weight:bold;">إرسال</button></div></div>`;
    document.body.appendChild(s);
    document.getElementById("x-cm").onclick = () => s.remove();
    document.getElementById("cm-go").onclick = () => {
      const v = document.getElementById("cm-txt").value.trim(); if (!v) return;
      const n = localStorage.getItem("noor_user_name") || "مستخدم نور المسلم";
      saved.push({ n, t: v }); localStorage.setItem("noor_local_comments", JSON.stringify(saved));
      document.getElementById("cm-box").innerHTML += `<div style="margin-bottom:8px;padding:8px 12px;background:rgba(0,0,0,0.2);border-radius:12px;"><strong style="color:#fde047;font-size:11px;">${n}</strong><div>${v}</div></div>`;
      document.getElementById("cm-txt").value = "";
    };
  };

  window.alert = m => { const str = String(m || ""); if (str.length > 8) openModShare(str); else toast(str); };
  window.prompt = m => { const str = String(m || ""); if (str.includes("تعليق")) openModComments(); else if (str.includes("خلفية")) toast("✅ تم تجهيز البطاقة كخلفية لهاتفك"); return null; };

  // === 1. مشاركة التطبيقات الحقيقية عبر Capacitor Share + حفظ الخلفية كصورة ===
  window.openModShare = function(txt) {
    document.getElementById("mod-sh")?.remove();
    const link = "https://ahmadeiad2121-hash." + "github.io/NoorAlMuslim/docs/download.html";
    const full = txt + "\n\n📲 حمّل تطبيق نور المسلم:\n" + link;
    const s = document.createElement("div"); s.id = "mod-sh";
    s.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:2147483647;display:flex;align-items:flex-end;";
    s.onclick = e => { if (e.target === s) s.remove(); };
    s.innerHTML = `<div style="width:100%;background:var(--card,#1e293b);color:var(--text,#fff);border-radius:24px 24px 0 0;padding:20px;border-top:2px solid #f59e0b;"><div style="display:flex;justify-content:space-between;margin-bottom:14px;"><strong style="color:#fde047;">مشاركة البطاقة</strong><button id="x-sh" style="background:none;border:none;color:inherit;font-size:20px;">✕</button></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center;"><button id="b-app" style="background:#0f172a;border:1px solid #334155;color:#fff;border-radius:14px;padding:12px;">📲<br>التطبيقات</button><button id="b-lnk" style="background:#0f172a;border:1px solid #334155;color:#fff;border-radius:14px;padding:12px;">🔗<br>نسخ الرابط</button><button id="b-txt" style="background:#0f172a;border:1px solid #334155;color:#fff;border-radius:14px;padding:12px;">📋<br>نسخ النص</button></div></div>`;
    document.body.appendChild(s);
    document.getElementById("x-sh").onclick = () => s.remove();
    document.getElementById("b-app").onclick = async () => {
      s.remove();
      try {
        const SharePlugin = window.Capacitor?.Plugins?.Share;
        if (SharePlugin) {
          await SharePlugin.share({ title: "نور المسلم", text: full, dialogTitle: "مشاركة عبر تطبيقاتك" });
          return;
        }
        if (navigator.share) {
          await navigator.share({ title: "نور المسلم", text: full });
          return;
        }
      } catch(e) {}
      navigator.clipboard?.writeText(full);
      toast("✅ تم نسخ البطاقة والرابط — الصقه في أي تطبيق!");
    };
    document.getElementById("b-lnk").onclick = () => { navigator.clipboard?.writeText(link); toast("✅ تم نسخ رابط التطبيق"); s.remove(); };
    document.getElementById("b-txt").onclick = () => { navigator.clipboard?.writeText(full); toast("✅ تم نسخ النص والرابط"); s.remove(); };
  };

  window.saveCardAsWallpaper = function(cardText) {
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 1080, 1920);
    g.addColorStop(0, "#0f172a"); g.addColorStop(1, "#1e293b");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 12; ctx.strokeRect(50, 50, 980, 1820);
    ctx.fillStyle = "#fde047"; ctx.font = "bold 54px serif"; ctx.textAlign = "center";
    const words = (cardText || "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ").split(" ");
    let line = "", y = 850;
    words.forEach(w => {
      if ((line + w).length > 26) { ctx.fillText(line, 540, y); line = w + " "; y += 85; }
      else line += w + " ";
    });
    ctx.fillText(line, 540, y);
    ctx.fillStyle = "#94a3b8"; ctx.font = "34px sans-serif"; ctx.fillText("تطبيق نور المسلم", 540, 1780);
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = "NoorAlMuslim_Wallpaper_" + Date.now() + ".png";
    document.body.appendChild(a); a.click(); a.remove();
    toast("🖼️ تم تحميل الصورة في جهازك لتعيينها كخلفية!");
  };

  window.prompt = m => {
    const str = String(m || "");
    if (str.includes("تعليق")) openModComments();
    else if (str.includes("خلفية")) saveCardAsWallpaper(window._lastCardTxt || "");
    return null;
  };
  document.addEventListener("click", e => {
    const card = e.target.closest(".card, .quran-card, [class*='card']");
    if (card) window._lastCardTxt = (card.innerText || "").split("\n")[0];
  }, true);

  // === 2. نشر الصور والبطاقات لجميع المستخدمين عبر Firebase ===
  const gBase = "https://www." + "gstatic.com" + "/firebasejs/10.12.2/firebase-";
  const fbUrls = [gBase + "app-compat.js", gBase + "auth-compat.js", gBase + "firestore-compat.js"];
  let db = null, auth = null;
  function loadFB(i) {
    if (i >= fbUrls.length) {
      const cfg = {
        apiKey: "AIzaSyBhuzbPl_p-jiFysbGWYTBQYd8Lw9KrMbk",
        authDomain: "nooralmuslim-145cd." + "firebaseapp.com",
        projectId: "nooralmuslim-145cd",
        storageBucket: "nooralmuslim-145cd.firebasestorage.app",
        messagingSenderId: "577021926267",
        appId: "1:577021926267:web:410589db981dcaa810bbde"
      };
      if (!firebase.apps.length) firebase.initializeApp(cfg);
      auth = firebase.auth(); db = firebase.firestore();
      listenCloudCards();
      return;
    }
    const s = document.createElement("script"); s.src = fbUrls[i];
    s.onload = () => loadFB(i + 1); document.head.appendChild(s);
  }
  loadFB(0);

  // إضافة زر نشر صورة بجانب زر اصنع بطاقتك
  setInterval(() => {
    document.querySelectorAll("button").forEach(b => {
      if (b.innerText.includes("اصنع بطاقتك") && !document.getElementById("upload-photo-card-btn")) {
        const up = document.createElement("label");
        up.id = "upload-photo-card-btn";
        up.style.cssText = "background:#16a34a;color:#fff;border-radius:12px;padding:7px 12px;font-size:12px;font-weight:bold;margin-right:8px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;";
        up.innerHTML = '🖼️ انشر صورة<input type="file" accept="image/*" style="display:none;">';
        b.parentNode.insertBefore(up, b.nextSibling);
        up.querySelector("input").onchange = async ev => {
          const f = ev.target.files[0]; if (!f) return;
          const nm = localStorage.getItem("noor_user_name");
          if (!nm) { openSettingsUI(); toast("✍️ اكتب اسمك في الإعدادات أولاً للنشر"); return; }
          const r = new FileReader();
          r.onload = e => {
            const im = new Image();
            im.onload = async () => {
              const c = document.createElement("canvas");
              const scale = Math.min(1, 520 / im.width);
              c.width = im.width * scale; c.height = im.height * scale;
              c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
              const imgData = c.toDataURL("image/jpeg", 0.72);
              try { if (auth && !auth.currentUser) await auth.signInAnonymously(); } catch(err) {}
              if (db) {
                await db.collection("community_cards").add({
                  image: imgData, text: "", bg: "#1e293b", border: "#f59e0b", color: "#fff",
                  author: nm, createdAt: Date.now()
                });
                toast("✅ تم نشر صورتك لجميع المستخدمين!");
              }
            };
            im.src = e.target.result;
          };
          r.readAsDataURL(f);
        };
      }
    });
  }, 800);

  window.publishCardToAllUsers = async function(text, st) {
    const nm = localStorage.getItem("noor_user_name");
    if (!nm) { openSettingsUI(); toast("✍️ اكتب اسمك في الإعدادات أولاً للنشر"); return false; }
    if (!db) return false;
    try { if (auth && !auth.currentUser) await auth.signInAnonymously(); } catch(e) {}
    await db.collection("community_cards").add({
      text: text, bg: st.bg, border: st.border, color: st.text, author: nm, createdAt: Date.now()
    });
    toast("✅ تم نشر بطاقتك لجميع المستخدمين");
    return true;
  };

  function listenCloudCards() {
    if (!db) return;
    db.collection("community_cards").orderBy("createdAt", "desc").limit(30).onSnapshot(snap => {
      const row = document.querySelector(".cards-row, #cards-container");
      if (!row) return;
      document.querySelectorAll(".cloud-user-card").forEach(el => el.remove());
      snap.forEach(doc => {
        const d = doc.data();
        const card = document.createElement("div");
        card.className = "cloud-user-card";
        card.style.cssText = `min-width:230px;max-width:250px;border-radius:16px;padding:12px;background:${d.bg};border:1.5px solid ${d.border};color:${d.color};display:flex;flex-direction:column;justify-content:space-between;flex-shrink:0;`;
        const bodyHtml = d.image
          ? `<img src="${d.image}" style="width:100%;height:150px;object-fit:cover;border-radius:12px;margin-bottom:8px;">`
          : `<div style="font-family:'Amiri',serif;font-size:15px;line-height:1.7;text-align:center;margin-bottom:8px;">${d.text}</div>`;
        card.innerHTML = `${bodyHtml}<div style="font-size:11px;border-top:1px solid rgba(255,255,255,0.2);padding-top:6px;display:flex;justify-content:space-between;align-items:center;"><span>✍️ ${d.author}</span><div style="display:flex;gap:5px;"><button onclick="openModComments()" style="background:rgba(0,0,0,0.35);color:#fff;border:1px solid rgba(255,255,255,0.25);border-radius:8px;padding:3px 7px;">💬</button><button onclick="openModShare('${(d.text||'صورة من تطبيق نور المسلم').replace(/'/g,'')}')" style="background:rgba(0,0,0,0.35);color:#fff;border:1px solid rgba(255,255,255,0.25);border-radius:8px;padding:3px 7px;">↪️</button></div></div>`;
        row.prepend(card);
      });
    });
  }

  // نافذة اختيار مكان تعيين الخلفية بنفس تصميم نور المسلم
  window.saveCardAsWallpaper = function(cardText) {
    document.getElementById("wp-choice-modal")?.remove();
    const m = document.createElement("div");
    m.id = "wp-choice-modal";
    m.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.82);z-index:2147483647;display:flex;align-items:flex-end;";
    m.onclick = e => { if (e.target === m) m.remove(); };
    m.innerHTML = `
      <div style="width:100%;background:linear-gradient(180deg,#1e293b,#0f172a);color:#f8fafc;border-radius:26px 26px 0 0;padding:22px 18px;border-top:2px solid #f59e0b;box-shadow:0 -10px 35px rgba(0,0,0,0.6);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <strong style="font-size:16px;color:#fde047;">🖼️ تعيين البطاقة كخلفية للهاتف</strong>
          <button id="cls-wp" style="background:none;border:none;color:#cbd5e1;font-size:20px;">✕</button>
        </div>
        <p style="font-size:12.5px;color:#cbd5e1;margin-top:0;margin-bottom:16px;">اختر أين تريد وضع هذه الخلفية:</p>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <button data-loc="home" class="wp-opt" style="width:100%;padding:13px 16px;border-radius:16px;border:1.5px solid rgba(245,158,11,0.45);background:rgba(30,41,59,0.9);color:#fff;font-weight:bold;font-size:14px;display:flex;justify-content:space-between;align-items:center;">
            <span>📱 الشاشة الرئيسية (Home Screen)</span><span style="color:#f59e0b;">تعيين ←</span>
          </button>
          <button data-loc="lock" class="wp-opt" style="width:100%;padding:13px 16px;border-radius:16px;border:1.5px solid rgba(245,158,11,0.45);background:rgba(30,41,59,0.9);color:#fff;font-weight:bold;font-size:14px;display:flex;justify-content:space-between;align-items:center;">
            <span>🔒 شاشة القفل (Lock Screen)</span><span style="color:#f59e0b;">تعيين ←</span>
          </button>
          <button data-loc="both" class="wp-opt" style="width:100%;padding:14px 16px;border-radius:16px;border:none;background:linear-gradient(135deg,#b45309,#d97706);color:#fff;font-weight:bold;font-size:14px;display:flex;justify-content:space-between;align-items:center;box-shadow:0 6px 20px rgba(217,119,6,0.35);">
            <span>✨ الشاشة الرئيسية وقفل الشاشة معاً</span><span>تعيين ←</span>
          </button>
        </div>
      </div>`;
    document.body.appendChild(m);
    document.getElementById("cls-wp").onclick = () => m.remove();

    m.querySelectorAll(".wp-opt").forEach(btn => {
      btn.onclick = async () => {
        const loc = btn.getAttribute("data-loc");
        m.remove();
        const c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
        const ctx = c.getContext("2d");
        const g = ctx.createLinearGradient(0, 0, 1080, 1920);
        g.addColorStop(0, "#0f172a"); g.addColorStop(1, "#1e293b");
        ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
        ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 12; ctx.strokeRect(55, 55, 970, 1810);
        ctx.fillStyle = "#fde047"; ctx.font = "bold 46px serif"; ctx.textAlign = "center";
        ctx.fillText("﷽", 540, 320);
        ctx.font = "bold 54px serif";
        const words = (cardText || "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ").split(" ");
        let line = "", y = 820;
        words.forEach(w => {
          if ((line + w).length > 25) { ctx.fillText(line, 540, y); line = w + " "; y += 85; }
          else line += w + " ";
        });
        ctx.fillText(line, 540, y);
        ctx.fillStyle = "#94a3b8"; ctx.font = "32px sans-serif"; ctx.fillText("تطبيق نور المسلم", 540, 1770);
        const dataUrl = c.toDataURL("image/png");
        const b64 = dataUrl.split(",")[1];

        try {
          const WP = window.Capacitor?.Plugins?.Wallpaper;
          if (WP && WP.setImage) {
            await WP.setImage({ base64: b64, data: b64, screen: loc });
            toast("✅ تم تعيين الخلفية بنجاح!");
            return;
          }
        } catch(e) {}

        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = "NoorAlMuslim_" + loc + "_" + Date.now() + ".png";
        document.body.appendChild(a); a.click(); a.remove();
        toast("🖼️ تم حفظ الخلفية في هاتفك بنجاح!");
      };
    });
  };
})();

(function(){
  function toEnDigits(s) {
    return String(s || "").replace(/[٠-٩]/g, d => "0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(d)]);
  }

  function parseTime(rawTxt, label, isMorning) {
    const txt = toEnDigits(rawTxt);
    const m = txt.match(new RegExp(label + "[\\s\\S]{0,30}?(\\d{1,2}):(\\d{2})\\s*(ص|م|AM|PM)?"));
    if (!m) return null;
    let hh = parseInt(m[1], 10);
    const mm = parseInt(m[2], 10);
    const ap = (m[3] || "").trim();
    if ((ap === "م" || ap === "PM") && hh < 12) hh += 12;
    if ((ap === "ص" || ap === "AM") && hh === 12) hh = 0;
    if (!ap && !isMorning && hh < 12) hh += 12;
    return { hh, mm };
  }

  function isEidDate(dt) {
    try {
      const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month: "numeric", day: "numeric" }).formatToParts(dt);
      const m = parts.find(x => x.type === "month")?.value;
      const d = parts.find(x => x.type === "day")?.value;
      return (m === "10" && d === "1") || (m === "12" && d === "10");
    } catch(e) { return false; }
  }

  async function scheduleLockscreenVoiceAlerts() {
    try {
      const LN = window.Capacitor?.Plugins?.LocalNotifications;
      if (!LN) return;
      await LN.requestPermissions();
      try { const ex = await LN.checkExactNotificationSetting(); if (ex && ex.exact_alarm !== 'granted') await LN.changeExactNotificationSetting(); } catch(e) {}

      const channels = [
        { id: "adhan_alarm_v12", name: "الأذان الكامل", sound: "adhan.ogg" },
        { id: "pre_ch_0", name: "تذكير الفجر", sound: "pre_fajr.mp3" },
        { id: "pre_ch_1", name: "تذكير الظهر", sound: "pre_dhuhr.mp3" },
        { id: "pre_ch_2", name: "تذكير العصر", sound: "pre_asr.mp3" },
        { id: "pre_ch_3", name: "تذكير المغرب", sound: "pre_maghrib.mp3" },
        { id: "pre_ch_4", name: "تذكير العشاء", sound: "pre_isha.mp3" },
        { id: "pre_ch_jumuah", name: "تذكير صلاة الجمعة", sound: "pre_jumuah.mp3" },
        { id: "pre_ch_eid", name: "تذكير صلاة العيد", sound: "pre_eid.mp3" },
        { id: "salawat_alarm_v12", name: "الصلاة على النبي ﷺ", sound: "salat_nabi.mp3" }
      ];
      for (const ch of channels) {
        await LN.createChannel({ id: ch.id, name: ch.name, importance: 5, visibility: 1, sound: ch.sound, vibration: true, lights: true });
      }

      const txt = document.body.innerText || "";
      const prayers = ["الفجر", "الظهر", "العصر", "المغرب", "العشاء"];
      const sndFiles = ["pre_fajr.mp3", "pre_dhuhr.mp3", "pre_asr.mp3", "pre_maghrib.mp3", "pre_isha.mp3"];
      const list = [];
      const now = new Date();

      prayers.forEach((pName, i) => {
        const tm = parseTime(txt, pName, pName === "الفجر");
        if (!tm) return;
        const adhanTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), tm.hh, tm.mm, 0);
        if (adhanTime <= now) adhanTime.setDate(adhanTime.getDate() + 1);

        const isFri = (pName === "الظهر" && adhanTime.getDay() === 5);
        const disp = isFri ? "الجمعة" : pName;
        const chId = isFri ? "pre_ch_jumuah" : ("pre_ch_" + i);
        const snd = isFri ? "pre_jumuah.mp3" : sndFiles[i];

        list.push({
          id: 700 + i,
          title: "🕌 حان الآن موعد أذان " + disp,
          body: "حي على الصلاة، حي على الفلاح — تطبيق نور المسلم",
          channelId: "adhan_alarm_v12",
          sound: "adhan.ogg",
          schedule: { at: adhanTime, allowWhileIdle: true }
        });

        const preTime = new Date(adhanTime.getTime() - 15 * 60000);
        if (preTime <= now) preTime.setDate(preTime.getDate() + 1);
        list.push({
          id: 800 + i,
          title: "⏰ اقترب موعد صلاة " + disp,
          body: "متبقي 15 دقيقة على أذان " + disp + " — استعد للصلاة",
          channelId: chId,
          sound: snd,
          schedule: { at: preTime, allowWhileIdle: true }
        });
      });

      const shuruq = parseTime(txt, "الشروق", true);
      if (shuruq) {
        [0, 1].forEach(dOff => {
          const eidDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dOff, shuruq.hh, shuruq.mm + 5, 0);
          if (eidDate > now && isEidDate(eidDate)) {
            list.push({
              id: 900 + dOff,
              title: "🎉 اقترب موعد صلاة العيد",
              body: "كل عام وأنتم بخير — استعد لصلاة العيد",
              channelId: "pre_ch_eid",
              sound: "pre_eid.mp3",
              schedule: { at: eidDate, allowWhileIdle: true }
            });
          }
        });
      }

      for (let hr = 8; hr <= 22; hr += 2) {
        const sTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hr, 0, 0);
        if (sTime <= now) sTime.setDate(sTime.getDate() + 1);
        list.push({
          id: 950 + hr,
          title: "ﷺ صلِّ على الحبيب محمد",
          body: "اللهم صلِّ وسلم وبارك على نبينا محمد ﷺ",
          channelId: "salawat_alarm_v12",
          sound: "salat_nabi.mp3",
          schedule: { at: sTime, allowWhileIdle: true }
        });
      }

      if (list.length) {
        await LN.cancel({ notifications: list.map(n => ({ id: n.id })) }).catch(()=>{});
        await LN.schedule({ notifications: list });
      }
    } catch(e) {}
  }
  setTimeout(scheduleLockscreenVoiceAlerts, 2500);
  setInterval(scheduleLockscreenVoiceAlerts, 300000);
})();
