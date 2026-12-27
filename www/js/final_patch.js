document.addEventListener('DOMContentLoaded', () => {
  // 1. تثبيت شريط التنقل السفلي بالأيقونات الاحترافية دائماً
  const nav = document.querySelector('nav.bottom-nav');
  if (nav && nav.innerHTML.trim() === '') {
    nav.innerHTML = `
      <button class="active" onclick="openPage('page-home', this)">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        <span>الرئيسية</span>
      </button>
      <button onclick="openPage('page-quran', this)">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
        <span>القرآن</span>
      </button>
      <button onclick="openPage('page-calendar', this)">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        <span>التقويم</span>
      </button>
      <button onclick="openPage('page-qibla', this); startCompass();">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>
        <span>القبلة</span>
      </button>
      <button onclick="openPage('page-settings', this)">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        <span>الإعدادات</span>
      </button>`;
  }

  // 2. إضافة أزرار التخصيص (تأخير/تقديم 10ث + السرعة + التكرار) للمشغل السفلي
  setTimeout(() => {
    const bar = document.getElementById('mini-audio-bar');
    if (bar && !document.getElementById('custom-audio-tools')) {
      const tools = document.createElement('div');
      tools.id = 'custom-audio-tools';
      tools.style.cssText = 'display:flex; justify-content:space-between; align-items:center; gap:6px; margin-top:4px;';
      tools.innerHTML = `
        <button class="mini-btn" style="flex:1;" onclick="document.getElementById('audio-player').currentTime-=10">⏪ ١٠ث</button>
        <button class="mini-btn" style="flex:1;" onclick="document.getElementById('audio-player').currentTime+=10">١٠ث ⏩</button>
        <button class="mini-btn" style="flex:1;" onclick="const p=document.getElementById('audio-player'); const s=[1,1.25,1.5,0.75]; const n=s[(s.indexOf(p.playbackRate)+1)%s.length]; p.playbackRate=n; this.innerText=toArDigits(n)+'x';">١x</button>
        <button class="mini-btn" style="flex:1;" onclick="const p=document.getElementById('audio-player'); p.loop=!p.loop; this.style.background=p.loop?'var(--accent)':'rgba(255,255,255,0.15)';">تكرار 🔁</button>
      `;
      bar.appendChild(tools);
    }
  }, 300);
});
