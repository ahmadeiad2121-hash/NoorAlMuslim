function injectModernHeroArt() {
  const hero = document.getElementById('hero-banner');
  if (!hero) return;

  hero.innerHTML = `
    <!-- الخلفية الفنية العصرية (SVG) لمشهد المسجد ومسار الشمس/القمر -->
    <svg class="hero-art-bg" viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice">
      <defs>
        <radialGradient id="celestialGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fde047" stop-opacity="0.85"/>
          <stop offset="50%" stop-color="#f59e0b" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="mosqueGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#090d16" stop-opacity="0.65"/>
          <stop offset="100%" stop-color="#020617" stop-opacity="0.92"/>
        </linearGradient>
      </defs>

      <!-- نجوم خفيفة متلألئة -->
      <circle cx="60" cy="45" r="1.5" fill="#fff" opacity="0.6"/>
      <circle cx="140" cy="30" r="2" fill="#fff" opacity="0.5"/>
      <circle cx="290" cy="40" r="1.5" fill="#fff" opacity="0.7"/>
      <circle cx="350" cy="70" r="2" fill="#fff" opacity="0.4"/>

      <!-- قوس مسار الشمس / القمر المنقط -->
      <path d="M 35 215 Q 200 75 365 215" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2" stroke-dasharray="5,6"/>

      <!-- هالة الشمس / القمر المضيئة على القوس -->
      <circle cx="115" cy="155" r="36" fill="url(#celestialGlow)"/>
      <circle cx="115" cy="155" r="9" fill="#fef08a"/>

      <!-- تلال خلفية ناعمة -->
      <path d="M0 235 Q120 205 250 230 T400 220 L400 280 L0 280 Z" fill="rgba(15, 23, 42, 0.35)"/>

      <!-- رسم هندسي عصري لمسجد وقبة ومئذنتين -->
      <g fill="url(#mosqueGrad)">
        <!-- القبة الرئيسية -->
        <path d="M235 235 C235 185, 315 185, 315 235 Z"/>
        <rect x="273" y="172" width="4" height="16" rx="2"/>
        <circle cx="275" cy="170" r="3.5"/>
        <!-- المئذنة اليمنى -->
        <rect x="326" y="135" width="12" height="105" rx="2"/>
        <path d="M324 135 L332 115 L340 135 Z"/>
        <rect x="322" y="155" width="16" height="4" rx="2"/>
        <!-- المئذنة اليسرى -->
        <rect x="212" y="150" width="10" height="90" rx="2"/>
        <path d="M210 150 L217 132 L224 150 Z"/>
        <!-- قاعدة المسجد والأرضية -->
        <path d="M0 235 L400 235 L400 280 L0 280 Z"/>
      </g>
    </svg>

    <!-- المحتوى النصي فوق المشهد الفني -->
    <div class="hero-content" style="display:flex; justify-content:space-between; align-items:flex-start;">
      <div>
        <span class="hero-badge">الصلاة القادمة</span>
        <h2 id="next-prayer-name" style="margin-top:10px; font-size:28px; font-weight:700;">العصر</h2>
        <div id="next-prayer-time" class="hero-time">٠٢:٤٦</div>
        <div id="next-prayer-countdown" style="font-size:15px; color:#fef08a; font-weight:600;">متبقي --:--:--</div>
      </div>
    </div>

    <div class="hero-content" style="display:flex; justify-content:space-between; align-items:center; margin-top:20px;">
      <div class="hero-location">📍 السنورس، الفيوم</div>
      <div id="hijri-date-badge" style="font-size:12px; opacity:0.9; background:rgba(255,255,255,0.15); padding:5px 12px; border-radius:12px;">
        التقويم الهجري
      </div>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', injectModernHeroArt);
