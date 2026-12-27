(function(){
  const qPage = document.getElementById("page-qibla");
  if (!qPage) return;

  let targetQibla = 134.8; // زاوية القبلة لسنورس والفيوم افتراضياً

  // رسم واجهة البوصلة الاحترافية مع صورة الكعبة المشرفة وبيانات GPS
  const card = qPage.querySelector(".card");
  if (card) {
    card.innerHTML = `
      <div id="qibla-ring" style="position:relative;width:240px;height:240px;margin:0 auto 18px;border:5px solid var(--border);border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,var(--card) 55%,var(--bg) 100%);box-shadow:0 8px 25px rgba(0,0,0,0.08);transition:border-color 0.3s ease;">
        <!-- قرص الاتجاهات الأربعة -->
        <div id="compass-dial" style="position:absolute;inset:0;transition:transform 0.12s ease-out;">
          <span style="position:absolute;top:8px;left:50%;transform:translateX(-50%);font-weight:900;color:#ef4444;font-size:14px;">N</span>
          <span style="position:absolute;bottom:8px;left:50%;transform:translateX(-50%);font-weight:bold;font-size:13px;">S</span>
          <span style="position:absolute;right:10px;top:50%;transform:translateY(-50%);font-weight:bold;font-size:13px;">E</span>
          <span style="position:absolute;left:10px;top:50%;transform:translateY(-50%);font-weight:bold;font-size:13px;">W</span>
        </div>
        <!-- مؤشر الكعبة المشرفة -->
        <div id="qibla-pointer" style="position:absolute;inset:0;transition:transform 0.12s ease-out;">
          <div style="position:absolute;top:14px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;">
            <svg width="36" height="36" viewBox="0 0 48 48">
              <rect x="10" y="12" width="28" height="28" rx="3" fill="#111827" stroke="#f59e0b" stroke-width="2"/>
              <rect x="10" y="18" width="28" height="4" fill="#f59e0b"/>
              <rect x="21" y="26" width="6" height="14" fill="#d97706"/>
            </svg>
            <div style="width:3px;height:55px;background:linear-gradient(to bottom,#f59e0b,transparent);"></div>
          </div>
        </div>
        <!-- مركز البوصلة -->
        <div style="width:16px;height:16px;background:var(--accent);border:3px solid var(--card);border-radius:50%;z-index:3;"></div>
      </div>

      <div id="gps-info-box" style="background:var(--bg);border:1px solid var(--border);border-radius:14px;padding:10px;margin-bottom:12px;font-size:12px;">
        <div><strong>زاوية القبلة:</strong> <span id="q-angle-val" style="color:var(--accent);font-weight:bold;">١٣٤.٨° جنوب شرق</span></div>
        <div id="q-coords-val" style="color:var(--muted);margin-top:4px;">الإحداثيات: ٢٩.٤١° شمالاً ، ٣٠.٨٦° شرقاً (سنورس)</div>
      </div>

      <p id="compass-status" style="font-weight:bold;margin-bottom:14px;font-size:13px;">اضغط لتفعيل البوصلة وتحديث GPS</p>
      <div style="display:flex;gap:8px;">
        <button class="btn-accent" style="flex:1;" onclick="startCompass()">🧭 تفعيل البوصلة</button>
        <button class="btn-dark" style="flex:1;background:#334155;" onclick="refreshQiblaGPS()">🛰️ تحديث GPS</button>
      </div>
    `;
  }

  const toAr = s => String(s).replace(/[0-9]/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);

  function computeBearing(lat, lon) {
    const phi1 = lat * Math.PI / 180, phi2 = 21.4225 * Math.PI / 180;
    const dLon = (39.8262 - lon) * Math.PI / 180;
    const y = Math.sin(dLon) * Math.cos(phi2);
    const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }

  window.refreshQiblaGPS = function() {
    const coordsEl = document.getElementById("q-coords-val");
    const angleEl = document.getElementById("q-angle-val");
    const degHeader = document.getElementById("qibla-deg-text");
    if (!navigator.geolocation) {
      if (coordsEl) coordsEl.innerText = "المتصفح لا يدعم GPS";
      return;
    }
    if (coordsEl) coordsEl.innerText = "جاري التقاط إحداثيات GPS بدقة...";
    navigator.geolocation.getCurrentPosition(pos => {
      const lat = pos.coords.latitude, lon = pos.coords.longitude;
      targetQibla = computeBearing(lat, lon);
      const degStr = toAr(targetQibla.toFixed(1)) + "°";
      if (angleEl) angleEl.innerText = degStr + " من الشمال";
      if (degHeader) degHeader.innerText = degStr;
      if (coordsEl) coordsEl.innerText = `GPS: ${toAr(lat.toFixed(4))}° N , ${toAr(lon.toFixed(4))}° E (محدّث)`;
    }, () => {
      if (coordsEl) coordsEl.innerText = "تعذر الوصول لـ GPS — تأكد من تفعيل الموقع في الهاتف";
    }, { enableHighAccuracy: true, timeout: 8000 });
  };

  let activeSensor = false;
  window.startCompass = function() {
    refreshQiblaGPS();
    const statusEl = document.getElementById("compass-status");
    const ring = document.getElementById("qibla-ring");
    activeSensor = false;

    const handleMove = (e) => {
      let heading = null;
      if (typeof e.webkitCompassHeading === "number") heading = e.webkitCompassHeading;
      else if (e.alpha !== null) heading = (360 - e.alpha) % 360;
      if (heading === null) return;

      activeSensor = true;
      const dial = document.getElementById("compass-dial");
      const ptr = document.getElementById("qibla-pointer");
      if (dial) dial.style.transform = `rotate(${-heading}deg)`;
      if (ptr) ptr.style.transform = `rotate(${targetQibla - heading}deg)`;

      const diff = Math.abs(((targetQibla - heading + 540) % 360) - 180);
      if (diff <= 5) {
        if (ring) ring.style.borderColor = "#16a34a";
        if (statusEl) { statusEl.innerHTML = "✅ أنت متجه نحو الكعبة المشرفة تماماً"; statusEl.style.color = "#16a34a"; }
      } else {
        if (ring) ring.style.borderColor = "var(--border)";
        if (statusEl) { statusEl.innerHTML = `اتجاه الهاتف: ${toAr(Math.round(heading))}° • القبلة: ${toAr(Math.round(targetQibla))}°`; statusEl.style.color = "var(--text)"; }
      }
    };

    window.removeEventListener("deviceorientationabsolute", handleMove, true);
    window.removeEventListener("deviceorientation", handleMove, true);
    window.addEventListener("deviceorientationabsolute", handleMove, true);
    window.addEventListener("deviceorientation", handleMove, true);

    setTimeout(() => {
      if (!activeSensor && statusEl) {
        if (location.hostname === "127.0.0.1") {
          statusEl.innerHTML = `افتح الرابط <a href="http://localhost:8080" style="color:var(--accent);text-decoration:underline;">localhost:8080</a> لتفعيل حساس البوصلة`;
        } else {
          statusEl.innerText = "حرّك الهاتف على شكل رقم 8 لتنشيط الحساس المغناطيسي";
        }
      }
    }, 1500);
  };
})();

// إضافة قوس التصويب العلوي الثابت + التوجيه الواضح (لف يميناً / لف يساراً)
(function(){
  const ring = document.getElementById("qibla-ring");
  if (ring && !document.getElementById("top-aim-arc")) {
    const aim = document.createElement("div");
    aim.id = "top-aim-arc";
    aim.style.cssText = "position:absolute;top:-16px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;z-index:5;";
    aim.innerHTML = `<div style="width:48px;height:14px;border:4px solid var(--accent);border-bottom:none;border-radius:24px 24px 0 0;"></div><div style="width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:9px solid var(--accent);"></div>`;
    ring.appendChild(aim);
  }

  const origStart = window.startCompass;
  window.startCompass = function() {
    if (typeof origStart === "function") origStart();
    const guide = (e) => {
      let h = typeof e.webkitCompassHeading === "number" ? e.webkitCompassHeading : (e.alpha !== null ? (360 - e.alpha) % 360 : null);
      if (h === null) return;
      const st = document.getElementById("compass-status");
      const aim = document.getElementById("top-aim-arc");
      if (!st) return;

      // حساب الفرق بالاتجاه (-180 إلى +180) لمعرفة هل الكعبة يمين أم يسار الهاتف
      let delta = ((134.8 - h + 540) % 360) - 180;
      if (Math.abs(delta) <= 5) {
        st.innerHTML = "✅ ممتاز! الكعبة أمامك مباشرة الآن";
        st.style.color = "#16a34a";
        if (aim) aim.firstElementChild.style.borderColor = "#16a34a";
      } else if (delta > 0) {
        st.innerHTML = "↻ لف الهاتف لليمين حتى تصل الكعبة للقوس العلوي";
        st.style.color = "var(--accent)";
        if (aim) aim.firstElementChild.style.borderColor = "var(--accent)";
      } else {
        st.innerHTML = "↺ لف الهاتف لليسار حتى تصل الكعبة للقوس العلوي";
        st.style.color = "var(--accent)";
        if (aim) aim.firstElementChild.style.borderColor = "var(--accent)";
      }
    };
    window.addEventListener("deviceorientationabsolute", guide, true);
    window.addEventListener("deviceorientation", guide, true);
  };
})();
