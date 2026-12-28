(function(){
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

  setInterval(() => {
    document.getElementById("user-auth-bar")?.remove();
    const sel = document.querySelector("#page-quran select, #reciter-select");
    if (sel && !document.getElementById("pro-rec-btn")) {
      sel.style.display = "none";
      const b = document.createElement("button");
      b.id = "pro-rec-btn"; b.type = "button";
      b.style.cssText = "width:100%;margin:6px 0 12px;background:var(--card,#1e293b);color:var(--text,#fff);border:1.5px solid #f59e0b;border-radius:14px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;font-weight:bold;font-size:14px;";
      b.innerHTML = `<span id="rec-txt">🎙️ ${window._curRec.name} (بدون نت)</span><span>▾ اختر القارئ</span>`;
      b.onclick = openRecModal;
      sel.parentNode.insertBefore(b, sel);
    }
    const au = document.querySelector("audio:not(#adhan-player)");
    if (au) {
      const m = (au.currentSrc || au.src || "").match(/(\d{3})\.(ogg|mp3)/);
      if (m) {
        const want = window._curRec.off ? (window._curRec.url + m[1] + ".ogg") : (window._curRec.url + m[1] + ".mp3");
        if (!(au.src || "").endsWith(want)) {
          const wasPlaying = !au.paused;
          au.pause(); au.removeAttribute("crossorigin"); au.src = want; au.load();
          if (wasPlaying || window._forceRecPlay) { window._forceRecPlay = false; au.play().catch(()=>{}); }
        }
      }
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
      window._curRec = reciters[Number(el.dataset.i)];
      window._forceRecPlay = true;
      const t = document.getElementById("rec-txt");
      if (t) t.innerText = `🎙️ ${window._curRec.name} (${window._curRec.off ? 'بدون نت' : 'يحتاج نت'})`;
      ov.remove();
    });
  }
  window.applyTheme = t => {
    localStorage.setItem("noor_theme", t);
    const th = { dark:["#0f172a","#1e293b","#f8fafc"], light:["#f1f5f9","#ffffff","#0f172a"], eye:["#f5eedc","#fbf7ec","#3b2f1e"], emerald:["#022c22","#064e3b","#ecfdf5"] }[t] || ["#0f172a","#1e293b","#f8fafc"];
    document.documentElement.style.setProperty("--bg", th[0]); document.documentElement.style.setProperty("--card", th[1]); document.documentElement.style.setProperty("--text", th[2]);
    document.body.style.background = th[0]; document.body.style.color = th[2];
  };
  applyTheme(localStorage.getItem("noor_theme") || "dark");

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
    s.innerHTML = `<div style="max-width:440px;margin:auto;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;"><strong style="font-size:18px;color:#f59e0b;">⚙️ الإعدادات والملف الشخصي</strong><button id="cls-set" style="background:var(--card,#1e293b);border:1px solid #f59e0b;color:inherit;border-radius:12px;padding:6px 14px;">✕ إغلاق</button></div><div style="background:var(--card,#1e293b);border:1.5px solid rgba(245,158,11,0.5);border-radius:24px;padding:22px 16px;text-align:center;margin-bottom:16px;"><div id="av-prev" style="margin-bottom:10px;">${avImg(av, 90)}</div><div style="font-weight:bold;font-size:17px;color:#fde047;margin-bottom:10px;">${nm || "زائر نور المسلم"}</div><label style="background:#334155;color:#fde047;padding:7px 14px;border-radius:12px;font-size:12px;display:inline-block;margin-bottom:14px;">📷 تغيير الصورة الشخصية<input id="av-file" type="file" accept="image/*" style="display:none;"></label><input id="in-nm" type="text" value="${nm}" placeholder="الاسم (يظهر للناس)" style="width:100%;padding:11px;border-radius:12px;border:1px solid #475569;background:rgba(0,0,0,0.2);color:inherit;margin-bottom:8px;"><input id="in-em" type="email" value="${em}" placeholder="البريد الإلكتروني (اختياري)" style="width:100%;padding:11px;border-radius:12px;border:1px solid #475569;background:rgba(0,0,0,0.2);color:inherit;"></div><div style="background:var(--card,#1e293b);border:1px solid rgba(255,255,255,0.1);border-radius:22px;padding:18px 16px;margin-bottom:16px;"><strong style="color:#f59e0b;display:block;margin-bottom:12px;">🎨 أوضاع الشاشة والمظهر</strong><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;"><button data-t="dark" class="t-b" style="padding:10px;border-radius:12px;border:1.5px solid #f59e0b;background:#0f172a;color:#fde047;font-weight:bold;">🌙 الوضع الليلي</button><button data-t="light" class="t-b" style="padding:10px;border-radius:12px;border:1.5px solid #94a3b8;background:#f8fafc;color:#0f172a;font-weight:bold;">☀️ وضع النهار</button><button data-t="eye" class="t-b" style="padding:10px;border-radius:12px;border:1.5px solid #d97706;background:#f5eedc;color:#3b2f1e;font-weight:bold;">👁️ راحة العين</button><button data-t="emerald" class="t-b" style="padding:10px;border-radius:12px;border:1.5px solid #10b981;background:#064e3b;color:#ecfdf5;font-weight:bold;">🕌 الوضع الزمردي</button></div><label style="font-size:13px;">حجم خط المصحف: <strong id="f-lbl">${fs}px</strong></label><input id="f-rng" type="range" min="16" max="34" value="${fs}" style="width:100%;margin-top:6px;"></div><button id="sv-set" style="width:100%;padding:13px;border-radius:14px;border:none;background:#16a34a;color:#fff;font-weight:bold;font-size:15px;">✅ حفظ الملف الشخصي والإعدادات</button></div>`;
    document.body.appendChild(s);
    document.getElementById("cls-set").onclick = () => s.remove();
    s.querySelectorAll(".t-b").forEach(b => b.onclick = () => applyTheme(b.dataset.t));
    document.getElementById("f-rng").oninput = e => { localStorage.setItem("noor_font_scale", e.target.value); document.getElementById("f-lbl").innerText = e.target.value + "px"; document.querySelectorAll(".ayah-text,#quran-text").forEach(x => x.style.fontSize = e.target.value + "px"); };
    document.getElementById("av-file").onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader(); r.onload = ev => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = 96; c.height = 96; c.getContext("2d").drawImage(im,0,0,96,96); window._tmpAv = c.toDataURL("image/jpeg",0.75); document.getElementById("av-prev").innerHTML = avImg(window._tmpAv, 90); }; im.src = ev.target.result; }; r.readAsDataURL(f);
    };
    document.getElementById("sv-set").onclick = () => {
      const n = document.getElementById("in-nm").value.trim(); const m = document.getElementById("in-em").value.trim();
      if (n.length >= 2) localStorage.setItem("noor_user_name", n);
      if (m) localStorage.setItem("noor_user_email", m);
      if (window._tmpAv) localStorage.setItem("noor_user_avatar", window._tmpAv);
      s.remove();
    };
  };

  document.addEventListener("click", e => {
    const el = e.target.closest("button, a, div, span");
    if (el && ((el.innerText || "").trim() === "الإعدادات" || el.id === "nav-settings")) { e.preventDefault(); e.stopPropagation(); openSettingsUI(); }
  }, true);

  window.alert = m => {
    const txt = String(m || "");
    const link = "https://ahmadeiad2121-hash." + "github.io/NoorAlMuslim/docs/download.html";
    if (navigator.share && txt.length > 5) navigator.share({ title: "نور المسلم", text: txt + "\n\n📲 " + link, url: link }).catch(()=>{});
  };
  window.prompt = () => null;
})();
