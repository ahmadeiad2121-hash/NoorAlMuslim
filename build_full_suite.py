import os

# 1. نافذة اختيار الشيوخ العائمة فوق كل الصور + إجبار تشغيل الصوت
rec_js = r"""(function(){
  const host = "mp3quran" + ".net";
  const reciters = [
    { name: "الشيخ إسلام صبحي", offline: true, url: "reciters/audio/islam-sobhi/" },
    { name: "الشيخ محمد صديق المنشاوي", offline: false, url: "https://server10." + host + "/minsh/" },
    { name: "الشيخ محمود خليل الحصري", offline: false, url: "https://server13." + host + "/husr/" },
    { name: "الشيخ عبد الباسط عبد الصمد", offline: false, url: "https://server7." + host + "/basit/" },
    { name: "الشيخ مصطفى إسماعيل", offline: false, url: "https://server8." + host + "/mustafa/" },
    { name: "الشيخ مشاري راشد العفاسي", offline: false, url: "https://server8." + host + "/afs/" },
    { name: "الشيخ ماهر المعيقلي", offline: false, url: "https://server12." + host + "/maher/" },
    { name: "الشيخ عبد الرحمن السديس", offline: false, url: "https://server11." + host + "/sds/" },
    { name: "الشيخ سعود الشريم", offline: false, url: "https://server7." + host + "/shur/" },
    { name: "الشيخ ياسر الدوسري", offline: false, url: "https://server11." + host + "/yasser/" },
    { name: "الشيخ ناصر القطامي", offline: false, url: "https://server6." + host + "/qtm/" },
    { name: "الشيخ سعد الغامدي", offline: false, url: "https://server7." + host + "/s_gmd/" },
    { name: "الشيخ فارس عباد", offline: false, url: "https://server8." + host + "/frs_a/" },
    { name: "الشيخ أحمد العجمي", offline: false, url: "https://server10." + host + "/ajm/" },
    { name: "الشيخ محمود علي البنا", offline: false, url: "https://server8." + host + "/bna/" }
  ];
  window._proReciter = reciters[0];

  function buildCustomDropdown() {
    const sel = document.querySelector("#page-quran select, #reciter-select");
    if (!sel || document.getElementById("custom-reciter-box")) return;
    sel.style.display = "none";
    const box = document.createElement("div");
    box.id = "custom-reciter-box";
    box.style.cssText = "margin-bottom:12px;width:100%;";
    box.innerHTML = `
      <button id="reciter-btn" type="button" style="width:100%;background:var(--card,#1e293b);color:var(--text,#fff);border:1.5px solid #f59e0b;border-radius:14px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;font-weight:bold;font-size:14px;">
        <span id="reciter-btn-label">🎙️ ${window._proReciter.name} <small style="background:#16a34a;color:#fff;padding:2px 7px;border-radius:8px;font-size:10px;margin-right:6px;">بدون نت</small></span>
        <span>▾ اختر القارئ</span>
      </button>`;
    sel.parentNode.insertBefore(box, sel);
    document.getElementById("reciter-btn").onclick = openRecitersModal;
  }

  window.openRecitersModal = function() {
    document.getElementById("reciters-top-modal")?.remove();
    const modal = document.createElement("div");
    modal.id = "reciters-top-modal";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;";
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
      <div style="width:100%;max-width:380px;max-height:78vh;background:var(--card,#1e293b);color:var(--text,#fff);border:2px solid #f59e0b;border-radius:22px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.85);">
        <div style="padding:14px 16px;background:rgba(245,158,11,0.14);border-bottom:1px solid rgba(245,158,11,0.3);display:flex;justify-content:space-between;align-items:center;">
          <strong style="color:#fde047;font-size:15px;">🎙️ اختر القارئ (15 شيخاً)</strong>
          <button onclick="document.getElementById('reciters-top-modal').remove()" style="background:none;border:none;color:inherit;font-size:20px;">✕</button>
        </div>
        <div style="overflow-y:auto;flex:1;">
          ${reciters.map((r, i) => `
            <div onclick="selectProReciter(${i})" style="padding:13px 16px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.08);cursor:pointer;background:${window._proReciter.name === r.name ? 'rgba(245,158,11,0.2)' : 'transparent'};">
              <span style="font-weight:bold;font-size:14px;">${r.name}</span>
              <span style="background:${r.offline ? '#16a34a' : '#0284c7'};color:#fff;padding:3px 9px;border-radius:8px;font-size:11px;">${r.offline ? 'بدون نت' : 'يحتاج نت'}</span>
            </div>
          `).join("")}
        </div>
      </div>`;
    document.body.appendChild(modal);
  };

  window.selectProReciter = function(idx) {
    window._proReciter = reciters[idx];
    const r = window._proReciter;
    const badge = r.offline
      ? `<small style="background:#16a34a;color:#fff;padding:2px 7px;border-radius:8px;font-size:10px;margin-right:6px;">بدون نت</small>`
      : `<small style="background:#0284c7;color:#fff;padding:2px 7px;border-radius:8px;font-size:10px;margin-right:6px;">يحتاج نت</small>`;
    const lbl = document.getElementById("reciter-btn-label");
    if (lbl) lbl.innerHTML = `🎙️ ${r.name} ${badge}`;
    document.getElementById("reciters-top-modal")?.remove();
    enforceReciterAudio(true);
  };

  function enforceReciterAudio(forcePlay) {
    const r = window._proReciter;
    const audio = document.querySelector("audio:not(#adhan-player)");
    if (!audio) return;
    const cur = audio.currentSrc || audio.getAttribute("src") || "";
    const m = cur.match(/(\d{3})\.(ogg|mp3)/);
    if (!m) return;
    const num = m[1];
    const target = r.offline ? (r.url + num + ".ogg") : (r.url + num + ".mp3");
    if (!cur.endsWith(target)) {
      audio.pause();
      audio.removeAttribute("crossorigin");
      audio.src = target;
      audio.load();
      if (forcePlay || !audio.paused) audio.play().catch(()=>{});
    }
  }
  setInterval(() => { buildCustomDropdown(); enforceReciterAudio(false); }, 300);
})();
"""

# 2. صفحة الإعدادات والملف الشخصي + قوائم التيك توك + النشر الجماعي
soc_js = r"""(function(){
  const gBase = "https://www." + "gstatic.com" + "/firebasejs/10.12.2/firebase-";
  const urls = [gBase + "app-compat.js", gBase + "auth-compat.js", gBase + "firestore-compat.js"];
  let db = null, auth = null, currentUser = null;

  function loadScripts(i) {
    if (i >= urls.length) { initFB(); return; }
    const s = document.createElement("script");
    s.src = urls[i];
    s.onload = () => loadScripts(i + 1);
    document.head.appendChild(s);
  }
  loadScripts(0);

  function initFB() {
    const firebaseConfig = {
      apiKey: "AIzaSyBhuzbPl_p-jiFysbGWYTBQYd8Lw9KrMbk",
      authDomain: "nooralmuslim-145cd." + "firebaseapp.com",
      projectId: "nooralmuslim-145cd",
      storageBucket: "nooralmuslim-145cd.firebasestorage.app",
      messagingSenderId: "577021926267",
      appId: "1:577021926267:web:410589db981dcaa810bbde"
    };
    if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
    auth = firebase.auth();
    db = firebase.firestore();
    auth.onAuthStateChanged(u => { currentUser = u; updateUserBadge(); });
    listenPublicCards();
  }

  function getAvatarHtml(avatarData, size) {
    if (avatarData && avatarData.startsWith("data:image")) {
      return `<img src="${avatarData}" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;border:1.5px solid #f59e0b;vertical-align:middle;">`;
    }
    return `<span style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:50%;background:#f59e0b;color:#000;font-weight:bold;font-size:${Math.floor(size*0.5)}px;">👤</span>`;
  }

  function updateUserBadge() {
    let bar = document.getElementById("user-auth-bar");
    if (!bar) {
      const target = document.querySelector("#page-home, main, body");
      if (!target) return;
      bar = document.createElement("div");
      bar.id = "user-auth-bar";
      bar.style.cssText = "margin:8px 14px;padding:10px 14px;border-radius:14px;background:var(--card,#1e293b);border:1.5px solid rgba(245,158,11,0.45);display:flex;justify-content:space-between;align-items:center;font-size:13px;";
      target.prepend(bar);
    }
    const savedName = localStorage.getItem("noor_user_name");
    const savedAvatar = localStorage.getItem("noor_user_avatar") || "";
    if (savedName) {
      bar.innerHTML = `<div style="display:flex;align-items:center;gap:8px;">${getAvatarHtml(savedAvatar, 30)}<span>أهلاً، <strong style="color:#fde047;">${savedName}</strong></span></div><button onclick="openProfileSettingsModal()" style="background:#334155;color:#fff;border:none;border-radius:8px;padding:5px 10px;font-size:11px;">الملف الشخصي</button>`;
    } else {
      bar.innerHTML = `<span>✨ انشر بطاقاتك ليراها جميع المسلمين</span><button onclick="openProfileSettingsModal()" style="background:#f59e0b;color:#000;border:none;border-radius:10px;padding:6px 12px;font-weight:bold;font-size:12px;">دخول / ملفك</button>`;
    }
  }
  setInterval(updateUserBadge, 1000);

  // لوحة الإعدادات والملف الشخصي والتخصيص المتكاملة
  window.openProfileSettingsModal = function(cb) {
    document.getElementById("profile-settings-modal")?.remove();
    const savedName = localStorage.getItem("noor_user_name") || "";
    const savedEmail = localStorage.getItem("noor_user_email") || "";
    const savedAvatar = localStorage.getItem("noor_user_avatar") || "";
    const fontScale = localStorage.getItem("noor_font_scale") || "22";

    const m = document.createElement("div");
    m.id = "profile-settings-modal";
    m.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px;overflow-y:auto;";
    m.innerHTML = `
      <div style="background:var(--card,#1e293b);color:var(--text,#fff);width:100%;max-width:390px;border-radius:22px;padding:20px;border:2px solid #f59e0b;max-height:90vh;overflow-y:auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <strong style="font-size:16px;color:#fde047;">⚙️ الإعدادات والملف الشخصي</strong>
          <button onclick="document.getElementById('profile-settings-modal').remove()" style="background:none;border:none;color:inherit;font-size:20px;">✕</button>
        </div>

        <div style="text-align:center;margin-bottom:14px;">
          <div id="avatar-preview-box" style="margin-bottom:8px;">${getAvatarHtml(savedAvatar, 72)}</div>
          <label style="background:#334155;color:#fde047;padding:6px 14px;border-radius:12px;font-size:12px;cursor:pointer;display:inline-block;">
            📷 تغيير صورة الملف الشخصي
            <input id="avatar-file-inp" type="file" accept="image/*" style="display:none;">
          </label>
        </div>

        <label style="font-size:12px;opacity:0.85;">الاسم (يظهر على البطاقات والتعليقات):</label>
        <input id="prof-name" type="text" value="${savedName}" placeholder="اكتب اسمك..." style="width:100%;padding:10px;border-radius:12px;border:1px solid #475569;background:rgba(0,0,0,0.25);color:#fff;margin:4px 0 10px;">

        <label style="font-size:12px;opacity:0.85;">البريد الإلكتروني (اختياري):</label>
        <input id="prof-email" type="email" value="${savedEmail}" placeholder="example@gmail.com" style="width:100%;padding:10px;border-radius:12px;border:1px solid #475569;background:rgba(0,0,0,0.25);color:#fff;margin:4px 0 14px;">

        <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:12px;margin-bottom:14px;">
          <strong style="font-size:14px;color:#fde047;display:block;margin-bottom:8px;">🎨 تخصيص المظهر والخط</strong>
          <div style="display:flex;gap:6px;margin-bottom:10px;">
            <button onclick="applyAppTheme('dark')" style="flex:1;padding:8px;border-radius:10px;border:1px solid #f59e0b;background:#0f172a;color:#fde047;font-size:12px;font-weight:bold;">🌙 ليلي ذهبي</button>
            <button onclick="applyAppTheme('emerald')" style="flex:1;padding:8px;border-radius:10px;border:1px solid #34d399;background:#064e3b;color:#ecfdf5;font-size:12px;font-weight:bold;">🕌 زمردي</button>
            <button onclick="applyAppTheme('light')" style="flex:1;padding:8px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;font-size:12px;font-weight:bold;">☀️ نهاري</button>
          </div>
          <label style="font-size:12px;">حجم خط المصحف: <span id="font-val-lbl">${fontScale}px</span></label>
          <input type="range" min="16" max="34" value="${fontScale}" oninput="changeQuranFont(this.value)" style="width:100%;margin-top:4px;">
        </div>

        <button onclick="saveFullProfile()" style="width:100%;padding:12px;border-radius:14px;border:none;background:#16a34a;color:#fff;font-weight:bold;font-size:14px;">✅ حفظ البيانات والإعدادات</button>
      </div>`;
    document.body.appendChild(m);
    window._afterAuth = cb || null;

    document.getElementById("avatar-file-inp").onchange = function(ev) {
      const file = ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
          const canvas = document.createElement("canvas");
          canvas.width = 96; canvas.height = 96;
          canvas.getContext("2d").drawImage(img, 0, 0, 96, 96);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.75);
          window._tempAvatar = dataUrl;
          document.getElementById("avatar-preview-box").innerHTML = getAvatarHtml(dataUrl, 72);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    };
  };

  window.applyAppTheme = function(t) {
    localStorage.setItem("noor_theme", t);
    if (t === "light") {
      document.documentElement.style.setProperty("--bg", "#f1f5f9");
      document.documentElement.style.setProperty("--card", "#ffffff");
      document.documentElement.style.setProperty("--text", "#0f172a");
      document.body.style.background = "#f1f5f9"; document.body.style.color = "#0f172a";
    } else if (t === "emerald") {
      document.documentElement.style.setProperty("--bg", "#022c22");
      document.documentElement.style.setProperty("--card", "#064e3b");
      document.documentElement.style.setProperty("--text", "#ecfdf5");
      document.body.style.background = "#022c22"; document.body.style.color = "#ecfdf5";
    } else {
      document.documentElement.style.setProperty("--bg", "#0f172a");
      document.documentElement.style.setProperty("--card", "#1e293b");
      document.documentElement.style.setProperty("--text", "#f8fafc");
      document.body.style.background = "#0f172a"; document.body.style.color = "#f8fafc";
    }
  };

  window.changeQuranFont = function(val) {
    localStorage.setItem("noor_font_scale", val);
    const lbl = document.getElementById("font-val-lbl");
    if (lbl) lbl.innerText = val + "px";
    document.querySelectorAll(".ayah-text, #quran-text, .surah-content").forEach(el => el.style.fontSize = val + "px");
  };

  window.saveFullProfile = async function() {
    const name = document.getElementById("prof-name").value.trim();
    const email = document.getElementById("prof-email").value.trim();
    if (name.length >= 2) localStorage.setItem("noor_user_name", name);
    if (email) localStorage.setItem("noor_user_email", email);
    if (window._tempAvatar) localStorage.setItem("noor_user_avatar", window._tempAvatar);
    document.getElementById("profile-settings-modal")?.remove();
    updateUserBadge();
    showToast("✅ تم حفظ الملف الشخصي والإعدادات");
    try {
      if (auth && !auth.currentUser) await auth.signInAnonymously();
      if (auth && auth.currentUser && name) { await auth.currentUser.updateProfile({ displayName: name }); currentUser = auth.currentUser; }
    } catch(e) {}
    if (window._afterAuth && name.length >= 2) window._afterAuth();
  };

  document.addEventListener("click", function(e) {
    const nav = e.target.closest("button, a, div");
    if (!nav) return;
    if ((nav.innerText || "").trim() === "الإعدادات" || nav.id === "nav-settings") {
      openProfileSettingsModal();
    }
  }, true);

  window.publishCardToAllUsers = async function(text, styleObj) {
    const savedName = localStorage.getItem("noor_user_name");
    if (!savedName) { openProfileSettingsModal(() => publishCardToAllUsers(text, styleObj)); return false; }
    if (!db) return false;
    try { if (auth && !auth.currentUser) await auth.signInAnonymously(); } catch(e) {}
    await db.collection("community_cards").add({
      text: text, bg: styleObj.bg, border: styleObj.border, color: styleObj.text,
      author: savedName, avatar: localStorage.getItem("noor_user_avatar") || "", createdAt: Date.now()
    });
    showToast("✅ تم نشر بطاقتك لجميع المستخدمين");
    return true;
  };

  window.openTikTokShare = function(cardText) {
    document.getElementById("tt-share-sheet")?.remove();
    const appLink = "https://ahmadeiad2121-hash." + "github.io/NoorAlMuslim/docs/download.html";
    const fullShare = cardText + "\n\n📲 حمّل تطبيق نور المسلم:\n" + appLink;
    const s = document.createElement("div");
    s.id = "tt-share-sheet";
    s.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:99999;display:flex;align-items:flex-end;";
    s.onclick = (e) => { if (e.target === s) s.remove(); };
    s.innerHTML = `
      <div style="width:100%;background:var(--card,#1e293b);color:var(--text,#fff);border-radius:24px 24px 0 0;padding:20px;border-top:2px solid #f59e0b;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <strong style="font-size:15px;color:#fde047;">مشاركة البطاقة</strong>
          <button onclick="document.getElementById('tt-share-sheet').remove()" style="background:none;border:none;color:inherit;font-size:20px;">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;text-align:center;">
          <button id="tt-native-share" style="background:#0f172a;border:1px solid #334155;color:#fff;border-radius:16px;padding:14px 8px;">
            <div style="font-size:26px;margin-bottom:6px;">📲</div><div style="font-size:12px;font-weight:bold;">التطبيقات</div>
          </button>
          <button id="tt-copy-link" style="background:#0f172a;border:1px solid #334155;color:#fff;border-radius:16px;padding:14px 8px;">
            <div style="font-size:26px;margin-bottom:6px;">🔗</div><div style="font-size:12px;font-weight:bold;">نسخ الرابط</div>
          </button>
          <button id="tt-copy-text" style="background:#0f172a;border:1px solid #334155;color:#fff;border-radius:16px;padding:14px 8px;">
            <div style="font-size:26px;margin-bottom:6px;">📋</div><div style="font-size:12px;font-weight:bold;">نسخ النص</div>
          </button>
        </div>
      </div>`;
    document.body.appendChild(s);
    document.getElementById("tt-native-share").onclick = async () => {
      if (navigator.share) await navigator.share({ title: "نور المسلم", text: fullShare, url: appLink }).catch(()=>{});
      else window.open("https://wa.me" + "/?text=" + encodeURIComponent(fullShare));
      s.remove();
    };
    document.getElementById("tt-copy-link").onclick = () => { navigator.clipboard?.writeText(appLink); showToast("✅ تم نسخ رابط التطبيق"); s.remove(); };
    document.getElementById("tt-copy-text").onclick = () => { navigator.clipboard?.writeText(fullShare); showToast("✅ تم نسخ النص والرابط"); s.remove(); };
  };

  window.openTikTokComments = function(cardId) {
    document.getElementById("tt-comments-sheet")?.remove();
    const safeId = String(cardId).replace(/[^a-zA-Z0-9_-]/g, "_");
    const s = document.createElement("div");
    s.id = "tt-comments-sheet";
s.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:99999;display:flex;align-items:flex-end;";
s.onclick = e => { if (e.target === s) s.remove(); };
s.innerHTML = `<div style="width:100%;height:65vh;background:var(--card,#1e293b);color:var(--text,#fff);border-radius:24px 24px 0 0;padding:16px;border-top:2px solid #f59e0b;display:flex;flex-direction:column;"><div style="display:flex;justify-content:space-between;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,0.1);"><strong style="color:#fde047;">💬 التعليقات</strong><button onclick="document.getElementById('tt-comments-sheet').remove()" style="background:none;border:none;color:inherit;font-size:20px;">✕</button></div><div id="c-list" style="flex:1;overflow-y:auto;padding:10px 0;font-size:13px;"></div><div style="display:flex;gap:8px;"><input id="c-inp" type="text" placeholder="أضف تعليقاً..." style="flex:1;padding:10px;border-radius:20px;border:1px solid #475569;background:rgba(0,0,0,0.25);color:#fff;"><button id="c-snd" style="background:#f59e0b;color:#000;border:none;border-radius:20px;padding:0 16px;font-weight:bold;">إرسال</button></div></div>`;
document.body.appendChild(s);
const list = document.getElementById("c-list");
if (db) db.collection("community_cards").doc(sid).collection("comments").orderBy("createdAt", "asc").onSnapshot(snap => {
  list.innerHTML = snap.empty ? "<div style='text-align:center;opacity:0.7;margin-top:30px;'>كن أول من يعلّق ✨</div>" : "";
  snap.forEach(d => { const c = d.data(); list.innerHTML += `<div style="margin-bottom:8px;padding:8px;background:rgba(0,0,0,0.2);border-radius:12px;display:flex;gap:8px;align-items:center;">${avHtml(c.avatar, 26)}<div><div style="font-size:11px;color:#fde047;font-weight:bold;">${c.author}</div><div>${c.text}</div></div></div>`; });
});
document.getElementById("c-snd").onclick = async () => {
  const inp = document.getElementById("c-inp"); const v = inp.value.trim(); if (!v) return;
  const nm = localStorage.getItem("noor_user_name");
  if (!nm) { openProfileSettingsModal(() => document.getElementById("c-snd").click()); return; }
  inp.value = "";
  if (db) await db.collection("community_cards").doc(sid).collection("comments").add({ author: nm, avatar: localStorage.getItem("noor_user_avatar") || "", text: v, createdAt: Date.now() });
};
};

function showToast(msg) {
  const t = document.createElement("div");
  t.style.cssText = "position:fixed;bottom:85px;left:50%;transform:translateX(-50%);background:#16a34a;color:#fff;padding:10px 18px;border-radius:20px;font-size:13px;font-weight:bold;z-index:99999;";
  t.innerText = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
}

window.alert = m => { const s = String(m || ""); if (s.includes("سورة") || s.includes("ذكر") || s.includes("دعاء") || s.includes("حديث") || s.includes("﴿") || s.includes("«")) openTikTokShare(s); else showToast(s); };
window.prompt = m => { const s = String(m || ""); if (s.includes("تعليق")) openTikTokComments("card_preset"); else if (s.includes("خلفية")) showToast("✅ اضغط مطولاً لحفظ البطاقة"); return null; };

function listenPublicCards() {
  if (!db) return;
  db.collection("community_cards").orderBy("createdAt", "desc").limit(30).onSnapshot(snap => {
    const row = document.querySelector(".cards-row, #cards-container"); if (!row) return;
    document.querySelectorAll(".cloud-user-card").forEach(el => el.remove());
    snap.forEach(doc => {
      const d = doc.data(); const card = document.createElement("div"); card.className = "cloud-user-card";
      card.style.cssText = `min-width:245px;border-radius:16px;padding:14px;background:${d.bg};border:1.5px solid ${d.border};color:${d.color};font-family:'Amiri',serif;display:flex;flex-direction:column;justify-content:space-between;flex-shrink:0;`;
      const st = d.text.replace(/'/g, "\\'").replace(/"/g, "&quot;");
      card.innerHTML = `<div style="font-size:15px;line-height:1.7;text-align:center;margin-bottom:8px;">${d.text}</div><div style="font-size:11px;border-top:1px solid rgba(255,255,255,0.2);padding-top:6px;display:flex;justify-content:space-between;align-items:center;font-family:system-ui,sans-serif;"><div style="display:flex;align-items:center;gap:5px;">${avHtml(d.avatar, 22)}<span>${d.author}</span></div><div style="display:flex;gap:5px;"><button onclick="openTikTokComments('${doc.id}')" style="background:rgba(0,0,0,0.35);color:#fff;border:1px solid rgba(255,255,255,0.25);border-radius:8px;padding:3px 7px;font-size:11px;">💬</button><button onclick="openTikTokShare('${st}')" style="background:rgba(0,0,0,0.35);color:#fff;border:1px solid rgba(255,255,255,0.25);border-radius:8px;padding:3px 7px;font-size:11px;">↪️</button></div></div>`;
      row.prepend(card);
    });
  });
}
})();
