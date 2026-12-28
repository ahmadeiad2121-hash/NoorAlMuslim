(function(){
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = "https://googleapis.com";
  document.head.appendChild(l);

  const h = document.getElementById("page-home");
  if (!h || document.getElementById("noor-cards-sec")) return;

  const sec = document.createElement("div");
  sec.id = "noor-cards-sec";
  sec.style.marginTop = "18px";
  sec.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><h3 style="font-size:16px;font-weight:800;">بطاقات وصور هادئة</h3><button class="btn-accent" style="font-size:12px;padding:6px 12px;" onclick="addMyCard()">+ اصنع بطاقتك</button></div><div id="row-h" style="display:flex;gap:10px;overflow-x:auto;padding-bottom:8px;"></div><div id="grid-v" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px;"></div>`;
  h.appendChild(sec);

  const base = [
    {id:1,t:"h",bg:"linear-gradient(135deg,#0c1e38,#1d4ed8)",q:"فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",s:"سورة الشرح"},
    {id:2,t:"h",bg:"linear-gradient(135deg,#042f2e,#0d9488)",q:"وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا",s:"سورة الطلاق"},
    {id:3,t:"h",bg:"linear-gradient(135deg,#2e1065,#7c3aed)",q:"وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ",s:"سورة الضحى"},
    {id:4,t:"v",bg:"linear-gradient(165deg,#0f172a,#1e3a8a)",q:"رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي",s:"دعاء"},
    {id:5,t:"v",bg:"linear-gradient(165deg,#064e3b,#059669)",q:"إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ",s:"حديث شريف"},
    {id:6,t:"v",bg:"linear-gradient(165deg,#3b0764,#b45309)",q:"حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",s:"ذكر"},
    {id:7,t:"v",bg:"linear-gradient(165deg,#1e1b4b,#4338ca)",q:"وَاصْبِرْ لِحُكْمِ رَبِّكَ فَإِنَّكَ بِأَعْيُنِنَا",s:"سورة الطور"}
  ];

  const artSvg = `<svg style="position:absolute;inset:0;width:100%;height:100%;opacity:0.2;pointer-events:none" viewBox="0 0 200 200"><circle cx="100" cy="100" r="82" fill="none" stroke="#fde047" stroke-width="1.2" stroke-dasharray="4 4"/><path d="M25 195 L25 85 Q100 10 175 85 L175 195" fill="none" stroke="#fde047" stroke-width="1.6"/><path d="M0 165 Q50 130 100 165 T200 165" fill="none" stroke="#fff" stroke-width="1.4"/></svg>`;
  const icLike = (on) => `<svg width="17" height="17" viewBox="0 0 24 24" fill="${on?'#e11d48':'none'}" stroke="${on?'#e11d48':'currentColor'}" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
  const icCmt = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`;
  const icShr = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`;

  window.renderCards = function(){
    const u = JSON.parse(localStorage.getItem("uc")||"[]"), all = [...u, ...base];
    const lk = JSON.parse(localStorage.getItem("lk")||"{}"), cm = JSON.parse(localStorage.getItem("cm")||"{}");
    const mk = (c, v) => {
      const on = !!lk[c.id], list = cm[c.id]||[];
      const nL = String(on?1:0).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
      const nC = String(list.length).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
      return `<div style="min-width:${v?'100%':'275px'};background:var(--card);border:1px solid var(--border);border-radius:18px;overflow:hidden;"><div style="position:relative;height:${v?'215px':'160px'};background:${c.bg};color:#fff;padding:16px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;overflow:hidden;">${artSvg}<div style="position:absolute;inset:8px;border:1px solid rgba(253,224,71,0.3);border-radius:12px;"></div><p style="position:relative;z-index:2;font-family:'Amiri',serif;font-size:18px;font-weight:700;line-height:1.8;">«${c.q}»</p><span style="position:relative;z-index:2;font-size:11px;color:#fde047;margin-top:6px;background:rgba(0,0,0,0.28);padding:2px 10px;border-radius:10px;">${c.s}</span></div><div style="padding:9px 10px;display:flex;justify-content:space-between;align-items:center;"><button onclick="likeCard(${c.id})" style="background:none;border:none;color:var(--text);display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:bold;">${icLike(on)} ${nL}</button><button onclick="cmtCard(${c.id})" style="background:none;border:none;color:var(--text);display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:bold;">${icCmt} ${nC}</button><button onclick="shrCard('${c.q} - ${c.s}')" style="background:none;border:none;color:var(--text);">${icShr}</button><button onclick="wallCard('${c.q}','${c.s}')" style="background:var(--accent-soft);border:none;color:var(--accent);padding:4px 8px;border-radius:8px;font-size:11px;font-weight:bold;">خلفية</button></div>${list.length?`<div style="padding:5px 10px;font-size:11px;color:var(--muted);border-top:1px solid var(--border);">${list[list.length-1]}</div>`:''}</div>`;
    };
    document.getElementById("row-h").innerHTML = all.filter(x=>x.t==="h").map(x=>mk(x,0)).join("");
    document.getElementById("grid-v").innerHTML = all.filter(x=>x.t==="v").map(x=>mk(x,1)).join("");
  };

  window.likeCard = i => { const l = JSON.parse(localStorage.getItem("lk")||"{}"); l[i] = !l[i]; localStorage.setItem("lk", JSON.stringify(l)); renderCards(); };
  window.cmtCard = i => { const t = prompt("اكتب تعليقك:"); if(!t)return; const c = JSON.parse(localStorage.getItem("cm")||"{}"); c[i] = c[i]||[]; c[i].push(t); localStorage.setItem("cm", JSON.stringify(c)); renderCards(); };
  window.shrCard = t => { if(navigator.share) navigator.share({title:"نور المسلم",text:t}).catch(()=>{}); else alert(t); };
  window.addMyCard = () => { const q = prompt("اكتب الحديث أو المقولة أو الشعر:"); if(!q)return; const s = prompt("المصدر:")||"مشاركة"; const u = JSON.parse(localStorage.getItem("uc")||"[]"); u.unshift({id:Date.now(),t:"v",bg:"linear-gradient(165deg,#0c1e38,#1d4ed8)",q,s}); localStorage.setItem("uc", JSON.stringify(u)); renderCards(); };
  window.wallCard = (q, s) => { const w = prompt("اختر رقم الخلفية:\n1- الشاشة الرئيسية\n2- شاشة القفل\n3- كليهما معا"); if(!w)return; const c = document.createElement("canvas"); c.width = 720; c.height = 1280; const x = c.getContext("2d"), g = x.createLinearGradient(0,0,720,1280); g.addColorStop(0,"#0f172a"); g.addColorStop(1,"#1e3a8a"); x.fillStyle = g; x.fillRect(0,0,720,1280); x.strokeStyle = "rgba(253,224,71,0.35)"; x.lineWidth = 4; x.strokeRect(40,40,640,1200); x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "bold 40px sans-serif"; x.fillText(q, 360, 620); x.fillStyle = "#fde047"; x.font = "28px sans-serif"; x.fillText(s, 360, 700); const a = document.createElement("a"); a.download = "NoorWallpaper.png"; a.href = c.toDataURL(); a.click(); alert("تم حفظ الصورة المزخرفة في التنزيلات!"); };
  renderCards();
})();
