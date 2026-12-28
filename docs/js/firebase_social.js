(function(){
  const p = "https://gstatic.com";
  const urls = [p + "app-compat.js", p + "auth-compat.js", p + "firestore-compat.js"];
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

    auth.onAuthStateChanged(u => {
      currentUser = u;
      updateUserBadge();
    });
    listenPublicCards();
  }

  function updateUserBadge() {
    let bar = document.getElementById("user-auth-bar");
    if (!bar) {
      const target = document.querySelector("#page-home, main, body");
      if (!target) return;
      bar = document.createElement("div");
      bar.id = "user-auth-bar";
      bar.style.cssText = "margin:8px 14px;padding:10px 14px;border-radius:14px;background:var(--card,#1e293b);border:1px solid rgba(245,158,11,0.35);display:flex;justify-content:space-between;align-items:center;font-size:13px;";
      target.prepend(bar);
    }
    const savedName = localStorage.getItem("noor_user_name") || (currentUser && currentUser.displayName);
    if (currentUser && savedName) {
      bar.innerHTML = `<span>👤 أهلاً، <strong style="color:#fde047;">${savedName}</strong></span><button onclick="openSimpleAuthModal()" style="background:#334155;color:#fff;border:none;border-radius:8px;padding:4px 10px;font-size:11px;">تغيير الاسم</button>`;
    } else {
      bar.innerHTML = `<span>✨ انشر بطاقاتك ليراها جميع المسلمين</span><button onclick="openSimpleAuthModal()" style="background:#f59e0b;color:#000;border:none;border-radius:10px;padding:6px 12px;font-weight:bold;font-size:12px;">اكتب اسمك للنشر</button>`;
    }
  }

  window.openSimpleAuthModal = function(afterLoginCallback) {
    document.getElementById("simple-auth-modal")?.remove();
    const m = document.createElement("div");
    m.id = "simple-auth-modal";
    m.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:4800;display:flex;align-items:center;justify-content:center;padding:16px;";
    m.innerHTML = `
      <div style="background:var(--card,#1e293b);color:var(--text,#fff);width:100%;max-width:350px;border-radius:20px;padding:20px;border:1.5px solid #f59e0b;text-align:center;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <strong style="font-size:16px;color:#fde047;">👤 دخول سريع بالاسم فقط</strong>
          <button onclick="document.getElementById('simple-auth-modal').remove()" style="background:none;border:none;color:inherit;font-size:20px;">✕</button>
        </div>
        <p style="font-size:12px;opacity:0.85;margin-bottom:12px;">اكتب اسمك ليظهر للناس على البطاقات والتعليقات</p>
        <input id="auth-name" type="text" value="${localStorage.getItem('noor_user_name') || ''}" placeholder="اكتب اسمك هنا..." style="width:100%;padding:11px;border-radius:12px;border:1px solid #f59e0b;background:rgba(0,0,0,0.25);color:#fff;margin-bottom:12px;text-align:center;font-size:15px;">
        <div id="auth-err" style="color:#f87171;font-size:12px;margin-bottom:8px;"></div>
        <button onclick="submitInstantName()" style="width:100%;padding:11px;border-radius:12px;border:none;background:#16a34a;color:#fff;font-weight:bold;font-size:14px;">✅ دخول ومتابعة</button>
      </div>
    `;
    document.body.appendChild(m);
    window._afterAuth = afterLoginCallback || null;
  };

  window.submitInstantName = async function() {
    const name = document.getElementById("auth-name").value.trim();
    const err = document.getElementById("auth-err");
    if (name.length < 2) { err.innerText = "اكتب اسمك أولاً"; return; }
    try {
      localStorage.setItem("noor_user_name", name);
      if (!auth.currentUser) await auth.signInAnonymously();
      if (auth.currentUser) {
        await auth.currentUser.updateProfile({ displayName: name });
        currentUser = auth.currentUser;
      }
      document.getElementById("simple-auth-modal")?.remove();
      updateUserBadge();
      if (window._afterAuth) window._afterAuth();
    } catch(e) {
      err.innerText = "تأكد من تفعيل Anonymous واتصال الإنترنت";
    }
  };

  window.publishCardToAllUsers = async function(text, styleObj) {
    const savedName = localStorage.getItem("noor_user_name");
    if (!currentUser || !savedName) {
      openSimpleAuthModal(() => publishCardToAllUsers(text, styleObj));
      return false;
    }
    if (!db) return false;
    await db.collection("community_cards").add({
      text: text, bg: styleObj.bg, border: styleObj.border, color: styleObj.text,
      author: savedName, uid: currentUser.uid, createdAt: Date.now()
    });
    return true;
  };

  window.openTikTokShare = function(cardText) {
    document.getElementById("tt-share-sheet")?.remove();
    const appLink = "https://ahmadeiad2121-hash." + "github.io/NoorAlMuslim/docs/download.html";
    const fullShare = cardText + "\n\n📲 حمّل تطبيق نور المسلم:\n" + appLink;
    const s = document.createElement("div");
    s.id = "tt-share-sheet";
    s.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:4600;display:flex;align-items:flex-end;";
    s.onclick = (e) => { if (e.target === s) s.remove(); };
    s.innerHTML = `
      <div style="width:100%;background:var(--card,#1e293b);color:var(--text,#fff);border-radius:24px 24px 0 0;padding:20px;border-top:2px solid #f59e0b;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <strong style="font-size:15px;color:#fde047;">مشاركة البطاقة</strong>
          <button onclick="document.getElementById('tt-share-sheet').remove()" style="background:none;border:none;color:inherit;font-size:20px;">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;text-align:center;">
          <button id="tt-native-share" style="background:#0f172a;border:1px solid #334155;color:#fff;border-radius:16px;padding:14px 8px;cursor:pointer;">
            <div style="font-size:26px;margin-bottom:6px;">📲</div>
            <div style="font-size:12px;font-weight:bold;">التطبيقات</div>
          </button>
          <button id="tt-copy-link" style="background:#0f172a;border:1px solid #334155;color:#fff;border-radius:16px;padding:14px 8px;cursor:pointer;">
            <div style="font-size:26px;margin-bottom:6px;">🔗</div>
            <div style="font-size:12px;font-weight:bold;">نسخ الرابط</div>
          </button>
          <button id="tt-copy-text" style="background:#0f172a;border:1px solid #334155;color:#fff;border-radius:16px;padding:14px 8px;cursor:pointer;">
            <div style="font-size:26px;margin-bottom:6px;">📋</div>
            <div style="font-size:12px;font-weight:bold;">نسخ النص</div>
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(s);

    document.getElementById("tt-native-share").onclick = async () => {
      if (navigator.share) {
        await navigator.share({ title: "نور المسلم", text: fullShare, url: appLink }).catch(()=>{});
      } else {
        window.open("https://wa.me" + "/?text=" + encodeURIComponent(fullShare));
      }
      s.remove();
    };
    document.getElementById("tt-copy-link").onclick = () => {
      navigator.clipboard?.writeText(appLink);
      s.remove();
    };
    document.getElementById("tt-copy-text").onclick = () => {
      navigator.clipboard?.writeText(fullShare);
      s.remove();
    };
  };

  window.openTikTokComments = function(cardId) {
    document.getElementById("tt-comments-sheet")?.remove();
    const safeId = String(cardId).replace(/[^a-zA-Z0-9_-]/g, "_");
    const s = document.createElement("div");
    s.id = "tt-comments-sheet";
    s.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:4600;display:flex;align-items:flex-end;";
    s.onclick = (e) => { if (e.target === s) s.remove(); };
    s.innerHTML = `
      <div style="width:100%;height:68vh;background:var(--card,#1e293b);color:var(--text,#fff);border-radius:24px 24px 0 0;padding:16px;border-top:2px solid #f59e0b;display:flex;flex-direction:column;">
        <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,0.1);">
          <strong style="font-size:15px;color:#fde047;">💬 التعليقات</strong>
          <button onclick="document.getElementById('tt-comments-sheet').remove()" style="background:none;border:none;color:inherit;font-size:20px;">✕</button>
        </div>
        <div id="tt-comments-list" style="flex:1;overflow-y:auto;padding:10px 0;font-size:13px;">جاري تحميل التعليقات...</div>
        <div style="display:flex;gap:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);">
          <input id="tt-comment-input" type="text" placeholder="أضف تعليقاً طيباً..." style="flex:1;padding:10px 14px;border-radius:20px;border:1px solid #475569;background:rgba(0,0,0,0.25);color:#fff;">
          <button id="tt-comment-send" style="background:#f59e0b;color:#000;border:none;border-radius:20px;padding:0 16px;font-weight:bold;">إرسال</button>
        </div>
      </div>
    `;
    document.body.appendChild(s);

    const listEl = document.getElementById("tt-comments-list");
    if (db) {
      db.collection("community_cards").doc(safeId).collection("comments").orderBy("createdAt", "asc").onSnapshot(snap => {
        if (snap.empty) { listEl.innerHTML = "<div style='text-align:center;opacity:0.7;margin-top:30px;'>كن أول من يعلّق على هذه البطاقة ✨</div>"; return; }
        listEl.innerHTML = "";
        snap.forEach(doc => {
          const c = doc.data();
          listEl.innerHTML += `<div style="margin-bottom:10px;padding:8px 12px;background:rgba(0,0,0,0.2);border-radius:12px;"><div style="font-size:11px;color:#fde047;font-weight:bold;">${c.author}</div><div style="margin-top:2px;">${c.text}</div></div>`;
        });
        listEl.scrollTop = listEl.scrollHeight;
      });
    }

    document.getElementById("tt-comment-send").onclick = async () => {
      const inp = document.getElementById("tt-comment-input");
      const val = inp.value.trim();
      if (!val) return;
      const savedName = localStorage.getItem("noor_user_name");
      if (!currentUser || !savedName) {
        openSimpleAuthModal(() => document.getElementById("tt-comment-send").click());
        return;
      }
      inp.value = "";
      await db.collection("community_cards").doc(safeId).collection("comments").add({
        author: savedName, text: val, createdAt: Date.now()
      });
    };
  };

  document.addEventListener("click", function(e) {
    const btn = e.target.closest("button, [onclick]");
    if (!btn) return;
    const oc = (btn.getAttribute("onclick") || "") + " " + (btn.className || "");
    const card = btn.closest(".card, .quran-card, [class*='card']");
    if (!card || card.classList.contains("cloud-user-card")) return;
    const cardTxt = (card.innerText || "").split("
").slice(0, 2).join(" - ").trim();
    if (/share/i.test(oc)) {
      e.preventDefault(); e.stopImmediatePropagation();
      openTikTokShare(cardTxt || "تطبيق نور المسلم");
    } else if (/comment/i.test(oc)) {
      e.preventDefault(); e.stopImmediatePropagation();
      openTikTokComments("preset_" + cardTxt.slice(0, 25));
    }
  }, true);

  function listenPublicCards() {
    if (!db) return;
    db.collection("community_cards").orderBy("createdAt", "desc").limit(30).onSnapshot(snap => {
      const row = document.querySelector(".cards-row, #cards-container");
      if (!row) return;
      document.querySelectorAll(".cloud-user-card").forEach(el => el.remove());
      snap.forEach(doc => {
        const d = doc.data();
        const card = document.createElement("div");
        card.className = "cloud-user-card";
        card.style.cssText = `min-width:235px;border-radius:16px;padding:14px;background:${d.bg};border:1.5px solid ${d.border};color:${d.color};font-family:'Amiri',serif;display:flex;flex-direction:column;justify-content:space-between;flex-shrink:0;`;
        const safeText = d.text.replace(/'/g, "\'").replace(/"/g, "&quot;");
        card.innerHTML = `<div style="font-size:15px;line-height:1.7;text-align:center;margin-bottom:8px;">${d.text}</div><div style="font-size:11px;opacity:0.9;border-top:1px solid rgba(255,255,255,0.2);padding-top:6px;display:flex;justify-content:space-between;align-items:center;font-family:system-ui,sans-serif;"><span>✍️ ${d.author}</span><div style="display:flex;gap:6px;"><button onclick="openTikTokComments('${doc.id}')" style="background:rgba(0,0,0,0.35);color:#fff;border:1px solid rgba(255,255,255,0.25);border-radius:8px;padding:3px 7px;font-size:11px;cursor:pointer;">💬 تعليق</button><button onclick="openTikTokShare('${safeText}')" style="background:rgba(0,0,0,0.35);color:#fff;border:1px solid rgba(255,255,255,0.25);border-radius:8px;padding:3px 7px;font-size:11px;cursor:pointer;">↪️ مشاركة</button></div></div>`;
        row.prepend(card);
      });
    });
  }
})();
