function normalizeAr(str) {
  return String(str || "")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[ٱأإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

// 1. إصلاح البحث عن السورة ليتجاهل التشكيل والهمزات ويدعم البحث بالرقم
window.renderSurahs = function(filter = "") {
  const list = document.getElementById('surah-list');
  if (!list || !quranData) return;

  const normFilter = normalizeAr(filter);
  const surahsArray = Object.values(quranData);
  const filtered = surahsArray.filter(s => 
    normalizeAr(s.name).includes(normFilter) || String(s.number) === filter.trim()
  );

  if (!filtered.length) {
    list.innerHTML = '<div class="card" style="text-align:center; color:var(--muted);">لا توجد سورة بهذا الاسم</div>';
    return;
  }

  list.innerHTML = filtered.map(s => `
    <div class="card surah-item" onclick="openSurah(${s.number})">
      <div>
        <strong>${toArDigits(s.number)}. ${s.name}</strong>
        <div style="font-size:12px; color:var(--muted); margin-top:3px;">عدد الآيات: ${toArDigits(s.numberOfAyahs)}</div>
      </div>
      <button class="btn-accent">فتح / استماع</button>
    </div>
  `).join('');
};

// 2. إصلاح بوصلة القبلة لتعمل بدقة على هواتف الأندرويد
let sensorWorking = false;

window.startCompass = function() {
  const statusEl = document.getElementById('compass-status');
  sensorWorking = false;

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      qiblaAngle = calcQiblaAngle(pos.coords.latitude, pos.coords.longitude);
      const degEl = document.getElementById('qibla-deg-text');
      if (degEl) degEl.innerText = toArDigits(qiblaAngle.toFixed(1)) + '°';
    }, () => {});
  }

  const updateDial = (heading) => {
    sensorWorking = true;
    const dial = document.getElementById('compass-dial');
    const pointer = document.getElementById('qibla-pointer');
    if (dial) dial.style.transform = `rotate(${-heading}deg)`;
    if (pointer) pointer.style.transform = `rotate(${qiblaAngle - heading}deg)`;

    const diff = Math.abs(((qiblaAngle - heading + 540) % 360) - 180);
    if (diff < 6) {
      statusEl.innerHTML = `✅ أنت الآن في اتجاه القبلة تماماً (${toArDigits(Math.round(heading))}°)`;
      statusEl.style.color = "#16a34a";
    } else {
      statusEl.innerHTML = `اتجاه الهاتف: ${toArDigits(Math.round(heading))}° • القبلة: ${toArDigits(Math.round(qiblaAngle))}°`;
      statusEl.style.color = "var(--text)";
    }
  };

  const onOrientation = (e) => {
    let heading = null;
    if (typeof e.webkitCompassHeading === 'number') {
      heading = e.webkitCompassHeading;
    } else if (e.alpha !== null) {
      heading = (360 - e.alpha) % 360;
    }
    if (heading !== null) updateDial(heading);
  };

  window.removeEventListener('deviceorientationabsolute', onOrientation, true);
  window.removeEventListener('deviceorientation', onOrientation, true);

  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
    DeviceOrientationEvent.requestPermission().then(res => {
      if (res === 'granted') window.addEventListener('deviceorientation', onOrientation, true);
    }).catch(() => {});
  } else {
    window.addEventListener('deviceorientationabsolute', onOrientation, true);
    window.addEventListener('deviceorientation', onOrientation, true);
  }

  // إذا كان الرابط 127.0.0.1 ولم يستجب الحساس، اعرض زر الفتح عبر localhost لتفعيل الحساس فوراً
  setTimeout(() => {
    if (!sensorWorking && statusEl) {
      if (location.hostname === '127.0.0.1') {
        statusEl.innerHTML = `لتشغيل حساس البوصلة في المتصفح افتح الرابط:<br><a href="http://localhost:8080" style="color:var(--accent); font-weight:bold; text-decoration:underline;">http://localhost:8080</a>`;
      } else {
        statusEl.innerText = "حرّك الهاتف على شكل رقم 8 في الهواء لتنشيط الحساس";
      }
    }
  }, 1500);
};
