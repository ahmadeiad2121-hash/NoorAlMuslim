(function(){
  const s = document.createElement("div");
  s.style.cssText = "position:fixed;inset:0;z-index:9999;background:radial-gradient(circle at 50% 35%,#1e293b 0%,#090d16 75%);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;color:#fff;transition:opacity 0.6s ease;";
  s.innerHTML = `<svg width="130" height="130" viewBox="0 0 150 150" style="margin-bottom:18px;"><circle cx="75" cy="75" r="68" fill="none" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.5"/><path d="M88 42 A34 34 0 1 0 112 96 A28 28 0 1 1 88 42 Z" fill="#f59e0b"/><polygon points="102,48 105,55 112,55 106,59 108,66 102,62 96,66 98,59 92,55 99,55" fill="#fde047"/></svg><h1 style="font-size:28px;font-weight:800;color:#fde047;margin-bottom:6px;">تطبيق نور المسلم</h1><p style="font-size:13px;color:#cbd5e1;">القرآن الكريم • الأذكار • مواقيت الصلاة</p>`;
  document.body.appendChild(s);
  setTimeout(() => { s.style.opacity = "0"; setTimeout(() => s.remove(), 600); }, 2200);
})();
