function fmtFullTime(sec) {
  if (!sec || isNaN(sec) || !isFinite(sec)) return "٠٠:٠٠";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const res = h > 0 
    ? `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
    : `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  return typeof toArDigits === 'function' ? toArDigits(res) : res;
}

window.fmtTime = fmtFullTime;

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    const bar = document.getElementById('mini-audio-bar');
    const player = document.getElementById('audio-player');
    if (!bar || !player) return;

    // 1. إضافة شريط علوي للتحريك والتصغير والإغلاق
    const topHandle = document.createElement('div');
    topHandle.style.cssText = 'display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.12); padding-bottom:5px; margin-bottom:5px; cursor:move; touch-action:none;';
    topHandle.innerHTML = `
      <span style="font-size:11px; color:#cbd5e1;">⠿ اسحب للتحريك</span>
      <div style="display:flex; gap:6px;">
        <button id="btn-min-player" style="background:rgba(255,255,255,0.18); color:#fff; border:none; border-radius:6px; width:24px; height:24px; font-weight:bold; cursor:pointer;">−</button>
        <button id="btn-close-player" style="background:#dc2626; color:#fff; border:none; border-radius:6px; width:24px; height:24px; font-weight:bold; cursor:pointer;">✕</button>
      </div>
    `;
    bar.insertBefore(topHandle, bar.firstChild);

    // إنشاء الفقاعة المصغرة العائمة
    const bubble = document.createElement('div');
    bubble.id = 'floating-mini-bubble';
    bubble.style.cssText = 'position:fixed; bottom:75px; left:15px; background:var(--accent); color:#fff; padding:10px 14px; border-radius:50px; font-weight:bold; font-size:13px; box-shadow:0 6px 18px rgba(0,0,0,0.3); z-index:1001; display:none; align-items:center; gap:6px; cursor:pointer; touch-action:none;';
    bubble.innerHTML = `<span>🎵 المشغل</span>`;
    document.body.appendChild(bubble);

    // زر التصغير والعودة
    document.getElementById('btn-min-player').onclick = () => {
      bar.style.display = 'none';
      bubble.style.display = 'flex';
    };
    bubble.onclick = () => {
      bubble.style.display = 'none';
      bar.style.display = 'flex';
    };

    // زر الإغلاق
    document.getElementById('btn-close-player').onclick = () => {
      player.pause();
      bar.classList.remove('visible');
      bar.style.display = 'none';
      bubble.style.display = 'none';
    };

    // إظهار اللوحة عند التشغيل
    player.addEventListener('play', () => {
      if (bubble.style.display !== 'flex') bar.style.display = 'flex';
    });

    // 2. تحديث عداد الوقت والوقت المتبقي بدقة فور تحميل السورة وأثناء التشغيل
    const refreshTime = () => {
      const timeEl = document.getElementById('mini-time-display');
      if (!timeEl) return;
      const cur = fmtFullTime(player.currentTime);
      const dur = fmtFullTime(player.duration);
      const rem = player.duration ? fmtFullTime(Math.max(0, player.duration - player.currentTime)) : "٠٠:٠٠";
      timeEl.innerText = `${cur} / ${dur} (متبقي ${rem})`;
    };
    player.addEventListener('loadedmetadata', refreshTime);
    player.addEventListener('timeupdate', refreshTime);

    // 3. تفعيل السحب باللمس في أي مكان على الشاشة (لللوحة وللفقاعة)
    function makeDraggable(el, handle) {
      let startX, startY, origX, origY;
      handle.addEventListener('touchstart', (e) => {
        const t = e.touches[0];
        startX = t.clientX;
        startY = t.clientY;
        const rect = el.getBoundingClientRect();
        origX = rect.left;
        origY = rect.top;
        el.style.bottom = 'auto';
        el.style.right = 'auto';
        el.style.left = origX + 'px';
        el.style.top = origY + 'px';
      }, { passive: true });

      handle.addEventListener('touchmove', (e) => {
        const t = e.touches[0];
        const dx = t.clientX - startX;
        const dy = t.clientY - startY;
        el.style.left = Math.max(5, Math.min(window.innerWidth - el.offsetWidth - 5, origX + dx)) + 'px';
        el.style.top = Math.max(5, Math.min(window.innerHeight - el.offsetHeight - 5, origY + dy)) + 'px';
      }, { passive: true });
    }

    makeDraggable(bar, topHandle);
    makeDraggable(bubble, bubble);
  }, 400);
});
