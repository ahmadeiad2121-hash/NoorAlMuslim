(function(){
  const base = "https://gstatic.com";
  const urls = [base + "app-compat.js", base + "auth-compat.js", base + "firestore-compat.js"];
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
      authDomain: "https://firebaseapp.com",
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
    m.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:4500;display:flex;align-items:center;justify-content:center;padding:16px;";
    m.innerHTML = `
      <div style="background:var(--card,#1e293b);color:var(--text,#fff);width:100%;max-width:350px;border-radius:20px;padding:20px;border:1.5px solid #f59e0b;text-align:center;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <strong style="font-size:16px;color:#fde047;">👤 دخول سريع بالاسم فقط</strong>
          <button onclick="document.getElementById('simple-auth-modal').remove()" style="background:none;border:none;color:inherit;font-size:20px;">✕</button>
        </div>
        <p style="font-size:12px;opacity:0.85;margin-bottom:12px;">اكتب اسمك ليظهر للناس على البطاقات التي تنشرها</p>
        <input id="auth-name" type="text" value="${localStorage.getItem('noor_user_name') || ''}" placeholder="اكتب اسمك هنا..." style="width:100%;padding:11px;border-radius:12px;border:1px solid #f59e0b;background:rgba(0,0,0,0.25);color:#fff;margin-bottom:12px;text-align:center;font-size:15px;">
        <div id="auth-err" style="color:#f87171;font-size:12px;margin-bottom:8px;"></div>
        <button onclick="submitInstantName()" style="width:100%;padding:11px;border-radius:12px;border:none;background:#16a34a;color:#fff;font-weight:bold;font-size:14px;">✅ دخول ومتابعة النشر</button>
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
        card.style.cssText = `min-width:220px;border-radius:16px;padding:14px;background:${d.bg};border:1.5px solid ${d.border};color:${d.color};font-family:'Amiri',serif;display:flex;flex-direction:column;justify-content:space-between;flex-shrink:0;`;
        card.innerHTML = `<div style="font-size:15px;line-height:1.7;text-align:center;margin-bottom:8px;">${d.text}</div><div style="font-size:11px;opacity:0.85;border-top:1px solid rgba(255,255,255,0.2);padding-top:6px;display:flex;justify-content:space-between;"><span>✍️ ${d.author}</span><span>نور المسلم</span></div>`;
        row.prepend(card);
      });
    });
  }
})();
