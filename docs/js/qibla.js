let qiblaAngle = 133.5; // الزاوية الفلكية الدقيقة لسنورس، الفيوم

function calcQiblaAngle(lat, lng) {
  const kaabaLat = 21.422487 * Math.PI / 180;
  const kaabaLng = 39.826206 * Math.PI / 180;
  const userLat = lat * Math.PI / 180;
  const userLng = lng * Math.PI / 180;

  const y = Math.sin(kaabaLng - userLng);
  const x = Math.cos(userLat) * Math.tan(kaabaLat) - Math.sin(userLat) * Math.cos(kaabaLng - userLng);
  let bearing = Math.atan2(y, x) * 180 / Math.PI;
  return (bearing + 360) % 360;
}

function startCompass() {
  const statusEl = document.getElementById('compass-status');
  
  // محاولة تحديث الموقع عبر GPS إن توفر
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      qiblaAngle = calcQiblaAngle(pos.coords.latitude, pos.coords.longitude);
      document.getElementById('qibla-deg-text').innerText = `${qiblaAngle.toFixed(1)}°`;
    }, () => {});
  }

  const handler = (e) => {
    let heading = e.webkitCompassHeading || (e.alpha ? 360 - e.alpha : null);
    if (heading === null) return;

    const dial = document.getElementById('compass-dial');
    const pointer = document.getElementById('qibla-pointer');
    if (dial) dial.style.transform = `rotate(${-heading}deg)`;
    if (pointer) pointer.style.transform = `rotate(${qiblaAngle - heading}deg)`;

    const diff = Math.abs(((qiblaAngle - heading + 540) % 360) - 180);
    if (diff < 5) {
      statusEl.innerText = "✅ أنت الآن في اتجاه القبلة تماماً!";
      statusEl.style.color = "#16a34a";
    } else {
      statusEl.innerText = "قم بتدوير الهاتف حتى يتطابق السهم مع الكعبة";
      statusEl.style.color = "var(--muted)";
    }
  };

  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
    DeviceOrientationEvent.requestPermission().then(state => {
      if (state === 'granted') {
        window.addEventListener('deviceorientation', handler, true);
        statusEl.innerText = "البوصلة تعمل الآن...";
      }
    }).catch(() => {
      statusEl.innerText = "يرجى السماح بالوصول لحساسات الحركة.";
    });
  } else {
    window.addEventListener('deviceorientationabsolute', handler, true);
    window.addEventListener('deviceorientation', handler, true);
    statusEl.innerText = "حرّك الهاتف على شكل 8 لمعايرة البوصلة";
  }
}
