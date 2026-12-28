(function(){
  const styles = [
    { name: "ليلي ذهبي", bg: "linear-gradient(135deg,#0f172a,#1e293b)", border: "#f59e0b", text: "#fde047" },
    { name: "أخضر زمردي", bg: "linear-gradient(135deg,#064e3b,#065f46)", border: "#34d399", text: "#ecfdf5" },
    { name: "سماوي هادئ", bg: "linear-gradient(135deg,#0c4a6e,#0284c7)", border: "#bae6fd", text: "#ffffff" },
    { name: "غروب دافئ", bg: "linear-gradient(135deg,#7c2d12,#b45309)", border: "#fed7aa", text: "#fff7ed" }
  ];
  let sel = 0;

  window.openCardMaker = function() {
    document.getElementById("card-maker-modal")?.remove();
    const m = document.createElement("div");
    m.id = "card-maker-modal";
    m.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.8);z-index:4000;display:flex;align-items:center;justify-content:center;padding:16px;";
    m.innerHTML = `
      <div style="background:var(--card,#1e293b);color:var(--text,#fff);width:100%;max-width:380px;border-radius:20px;padding:18px;border:1px solid var(--border,#334155);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <strong style="font-size:16px;color:#f59e0b;">🎨 مصمم البطاقات الزخرفي</strong>
          <button onclick="document.getElementById('card-maker-modal').remove()" style="background:transparent;border:none;color:inherit;font-size:20px;">✕</button>
        </div>
        <div id="cm-preview" style="border-radius:16px;padding:24px 18px;text-align:center;min-height:150px;display:flex;flex-direction:column;justify-content:center;align-items:center;margin-bottom:12px;transition:0.3s;">
          <div style="font-size:13px;opacity:0.8;margin-bottom:8px;">﷽</div>
          <div id="cm-text" style="font-family:'Amiri',serif;font-size:21px;line-height:1.8;font-weight:bold;">﴿ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ ﴾</div>
          <div style="font-size:11px;opacity:0.7;margin-top:10px;">تطبيق نور المسلم</div>
        </div>
        <div style="display:flex;gap:8px;justify-content:center;margin-bottom:12px;" id="cm-colors"></div>
        <textarea id="cm-input" rows="2" placeholder="اكتب الآية أو الحديث أو الدعاء هنا..." style="width:100%;border-radius:12px;padding:10px;border:1px solid #475569;background:rgba(0,0,0,0.2);color:inherit;font-size:14px;margin-bottom:12px;"></textarea>
        <button onclick="saveOrAddCard()" style="width:100%;background:#f59e0b;color:#000;border:none;border-radius:12px;padding:11px;font-weight:bold;font-size:14px;">✨ اعتماد البطاقة في التطبيق</button>
      </div>
    `;
    document.body.appendChild(m);

    const cBox = document.getElementById("cm-colors");
    styles.forEach((st, i) => {
      const b = document.createElement("button");
      b.style.cssText = `width:34px;height:34px;border-radius:50%;background:${st.bg};border:2px solid ${st.border};cursor:pointer;`;
      b.onclick = () => { sel = i; updatePreview(); };
      cBox.appendChild(b);
    });

    const inp = document.getElementById("cm-input");
    inp.oninput = () => {
      document.getElementById("cm-text").innerText = inp.value.trim() || "﴿ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ ﴾";
    };
    updatePreview();
  };

  function updatePreview() {
    const p = document.getElementById("cm-preview");
    if (!p) return;
    const st = styles[sel];
    p.style.background = st.bg;
    p.style.border = "2px solid " + st.border;
    p.style.color = st.text;
  }

  window.saveOrAddCard = function() {
    const txt = document.getElementById("cm-text").innerText;
    const st = styles[sel];
    const row = document.querySelector(".cards-row, #cards-container");
    if (row) {
      const card = document.createElement("div");
      card.style.cssText = `min-width:210px;border-radius:16px;padding:16px;background:${st.bg};border:1.5px solid ${st.border};color:${st.text};font-family:'Amiri',serif;font-size:16px;line-height:1.7;text-align:center;flex-shrink:0;`;
      card.innerText = txt;
      row.prepend(card);
    }
    document.getElementById("card-maker-modal")?.remove();
  };

  // ربط زر (+ اصنع بطاقتك) تلقائياً بمصمم البطاقات الجديد وإلغاء prompt القديم
  setInterval(() => {
    document.querySelectorAll("button").forEach(b => {
      if (b.innerText.includes("اصنع بطاقتك") && !b.dataset.cmBound) {
        b.dataset.cmBound = "1";
        b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); openCardMaker(); };
      }
    });
  }, 500);
})();
