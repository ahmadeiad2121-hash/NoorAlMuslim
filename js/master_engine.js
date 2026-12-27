window.abState = 0; window.pointA = 0; window.pointB = 0; window.isDrag = false;

function fmtArTime(sec) {
  if (!sec || isNaN(sec) || !isFinite(sec)) return "٠٠:٠٠";
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = Math.floor(sec % 60);
  const t = h > 0 ? `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}` : `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  return String(t).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
}

document.addEventListener("DOMContentLoaded", () => {
  const player = document.getElementById("audio-player");

  // 1. شريط التنقل السفلي بالأيقونات الاحترافية
  const nav = document.querySelector("nav.bottom-nav");
  if (nav) {
    nav.innerHTML = `
      <button class="active" onclick="openPage('page-home', this)"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg><span>الرئيسية</span></button>
      <button onclick="openPage('page-quran', this)"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg><span>القرآن</span></button>
      <button onclick="openPage('page-calendar', this)"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg><span>التقويم</span></button>
      <button onclick="openPage('page-qibla', this); if(typeof startCompass==='function')startCompass();"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg><span>القبلة</span></button>
      <button onclick="openPage('page-settings', this)"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg><span>الإعدادات</span></button>`;
  }

  // 2. المشغل العائم الواحد المستقر (تحريك + ركن جانبي + تقديم/تأخير + تكرار آية A-B + تظليل)
  setTimeout(()=>{document.getElementById("mini-audio-bar")?.remove();
  const bar = document.createElement("div");
  bar.id = "mini-audio-bar";
  bar.className = "mini-player";
  bar.style.cssText = "border-radius:24px; background:rgba(15,23,42,0.96); padding:10px 14px 12px; display:none; flex-direction:column; gap:8px; z-index:1500; touch-action:none;";
  bar.innerHTML = `
    <div id="drag-handle" style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.12); padding-bottom:5px; cursor:move;">
      <button id="dock-btn" style="background:rgba(255,255,255,0.16); color:#fff; border:none; border-radius:50%; width:24px; height:24px; font-size:12px;">◧</button>
      <div style="width:40px; height:4px; background:rgba(255,255,255,0.35); border-radius:6px;"></div>
      <button id="close-bar-btn" style="background:#ef4444; color:#fff; border:none; border-radius:50%; width:24px; height:24px; font-size:12px;">✕</button>
    </div>
    <div style="display:flex; align-items:center; gap:8px;">
      <button id="play-pause-btn" style="background:var(--accent); color:#fff; border:none; border-radius:10px; padding:6px 12px; font-weight:bold;">⏸</button>
      <div style="flex:1;">
        <div style="display:flex; justify-content:space-between; font-size:11px; margin-bottom:3px;">
          <strong id="m-surah-name">السورة</strong>
          <span id="m-time-txt" style="direction:ltr;">٠٠:٠٠ / ٠٠:٠٠</span>
        </div>
        <input type="range" id="m-slider" min="0" max="1000" value="0" style="width:100%; accent-color:var(--accent); height:6px;">
      </div>
    </div>
    <div style="display:flex; gap:5px;">
      <button class="mini-btn" style="flex:1;" onclick="stepSec(-10)">⏪ ١٠ث</button>
      <button class="mini-btn" style="flex:1;" onclick="stepSec(10)">١٠ث ⏩</button>
      <button class="mini-btn" id="ab-btn" style="flex:1.4;" onclick="toggleAB()">تكرار آية [A-B]</button>
      <button class="mini-btn" id="loop-s-btn" style="flex:1;" onclick="toggleSurahLoop()">تكرار سورة</button>
    </div>`;
  document.body.appendChild(bar);

  // لسان الركن الجانبي (Samsung One UI Edge)
  const edge = document.createElement("div");
  edge.style.cssText = "position:fixed; top:45%; left:0; background:rgba(15,23,42,0.94); color:#fff; border-radius:0 14px 14px 0; padding:14px 7px; display:none; flex-direction:column; align-items:center; gap:5px; z-index:1501; box-shadow:0 4px 15px rgba(0,0,0,0.3);";
  edge.innerHTML = `<span style="width:4px; height:24px; background:var(--accent); border-radius:4px;"></span><span style="font-size:11px;">❮</span>`;
  document.body.appendChild(edge);

  document.getElementById("dock-btn").onclick = () => { bar.style.display = "none"; edge.style.display = "flex"; };
  edge.onclick = () => { edge.style.display = "none"; bar.style.display = "flex"; bar.style.left = "10px"; bar.style.right = "10px"; };
  document.getElementById("close-bar-btn").onclick = () => { if(player) player.pause(); bar.style.display = "none"; };
  document.getElementById("play-pause-btn").onclick = () => { if(!player) return; player.paused ? player.play() : player.pause(); };

  // تحريك النافذة باللمس
  const handle = document.getElementById("drag-handle");
  let sx, sy, ox, oy;
  handle.addEventListener("touchstart", e => {
    const t = e.touches[0], r = bar.getBoundingClientRect();
    sx = t.clientX; sy = t.clientY; ox = r.left; oy = r.top;
    bar.style.bottom = "auto"; bar.style.right = "auto"; bar.style.left = ox + "px"; bar.style.top = oy + "px";
  }, {passive:true});
  handle.addEventListener("touchmove", e => {
    const t = e.touches[0];
    bar.style.left = Math.max(5, Math.min(window.innerWidth - bar.offsetWidth - 5, ox + t.clientX - sx)) + "px";
    bar.style.top = Math.max(5, Math.min(window.innerHeight - bar.offsetHeight - 5, oy + t.clientY - sy)) + "px";
  }, {passive:true});

  // السحب والتقديم
  const slider = document.getElementById("m-slider");
  slider.oninput = () => { window.isDrag = true; if(player && player.duration) document.getElementById("m-time-txt").innerText = `${fmtArTime((slider.value/1000)*player.duration)} / ${fmtArTime(player.duration)}`; };
  slider.onchange = () => { if(player && player.duration) player.currentTime = (slider.value/1000)*player.duration; window.isDrag = false; };

  window.stepSec = (s) => { if(player && player.duration) player.currentTime = Math.min(player.duration, Math.max(0, player.currentTime + s)); };
  window.toggleSurahLoop = () => { if(!player) return; player.loop = !player.loop; document.getElementById("loop-s-btn").style.background = player.loop ? "var(--accent)" : "rgba(255,255,255,0.15)"; };
  window.toggleAB = () => {
    const b = document.getElementById("ab-btn");
    if (window.abState === 0) { window.pointA = Math.max(0, player.currentTime - 0.15); window.abState = 1; b.style.background = "#d97706"; b.innerText = "نهاية الآية [B]"; }
    else if (window.abState === 1) { window.pointB = Math.max(window.pointA + 1, player.currentTime); window.abState = 2; player.currentTime = window.pointA; b.style.background = "#16a34a"; b.innerText = "يكرر 🔁 (إلغاء)"; }
    else { window.abState = 0; b.style.background = "rgba(255,255,255,0.15)"; b.innerText = "تكرار آية [A-B]"; }
  };

  if (player) {
    player.addEventListener("play", () => { bar.style.display = "flex"; document.getElementById("play-pause-btn").innerText = "⏸"; document.getElementById("m-surah-name").innerText = document.getElementById("reader-title")?.innerText || "السورة"; });
    player.addEventListener("pause", () => { document.getElementById("play-pause-btn").innerText = "▶"; });

    // حلقة التحديث المستقرة للتوقيت والتكرار وتظليل الآيات
    setInterval(() => {
      if (player.paused || !player.duration) return;
      if (!window.isDrag) {
        slider.value = Math.floor((player.currentTime / player.duration) * 1000);
        document.getElementById("m-time-txt").innerText = `${fmtArTime(player.currentTime)} / ${fmtArTime(player.duration)}`;
      }
      // تكرار A-B
      if (window.abState === 2 && window.pointB > window.pointA && (player.currentTime >= window.pointB || player.currentTime < window.pointA - 0.1)) {
        player.currentTime = window.pointA;
      }
      // تظليل الآيات وتحريك الصفحة
      const spans = Array.from(document.querySelectorAll(".ayah-span"));
      if (spans.length) {
        let tot = 0;
        const w = spans.map(el => { const l = el.innerText.length + 22; const st = tot; tot += l; return {st, en: tot}; });
        const delay = (typeof currentSurahId !== "undefined" && currentSurahId === 1) ? 1.8 : 4.5;
        const prog = Math.min(1, Math.max(0, player.currentTime - delay) / Math.max(1, player.duration - delay - 2));
        const idx = w.findIndex(x => prog >= x.st/tot && prog <= x.en/tot);
        if (idx !== -1) {
          if(false) spans.forEach((el, i) => {
            if (i === idx) { if (!el.classList.contains("active-ayah")) { el.classList.add("active-ayah"); el.scrollIntoView({behavior:"smooth", block:"center"}); } }
            else el.classList.remove("active-ayah");
          });
        }
      }
    }, 150);
  }
});
},350);
