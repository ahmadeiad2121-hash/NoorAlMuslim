window.autoSilenceLoop = false; // إيقاف كاشف الصمت القديم
window.noorRepeatAyah = false;
window.abState = 0; // 0 = مطفأ، 1 = تم تحديد البداية A، 2 = التكرار يعمل بين A و B
window.pointA = 0;
window.pointB = 0;

document.addEventListener('DOMContentLoaded', () => {
  const player = document.getElementById('audio-player');
  if (!player) return;

  // حلقة فحص دقيقة جداً للتكرار بين A و B
  function exactABLoop() {
    if (!player.paused && window.abState === 2 && window.pointB > window.pointA) {
      if (player.currentTime >= window.pointB || player.currentTime < window.pointA - 0.1) {
        player.currentTime = window.pointA;
      }
    }
    requestAnimationFrame(exactABLoop);
  }
  requestAnimationFrame(exactABLoop);

  setTimeout(() => {
    const btnAyah = document.getElementById('btn-repeat-ayah');
    if (btnAyah) {
      btnAyah.style.minWidth = '105px';
      btnAyah.innerText = 'تكرار آية [A-B]';
      btnAyah.onclick = () => {
        if (window.abState === 0) {
          // الخطوة 1: تسجيل بداية الآية
          window.pointA = Math.max(0, player.currentTime - 0.2);
          window.abState = 1;
          btnAyah.style.background = '#d97706';
          btnAyah.innerText = 'اضغط للنهاية [B]';
        } else if (window.abState === 1) {
          // الخطوة 2: تسجيل نهاية الآية وبدء التكرار فوراً
          window.pointB = player.currentTime;
          if (window.pointB <= window.pointA + 0.5) {
            window.pointB = window.pointA + 2.0;
          }
          window.abState = 2;
          player.currentTime = window.pointA;
          btnAyah.style.background = '#16a34a';
          btnAyah.innerText = 'يكرر الآن 🔁 (إلغاء)';
        } else {
          // الخطوة 3: إلغاء التكرار وإكمال السورة
          window.abState = 0;
          window.pointA = 0;
          window.pointB = 0;
          btnAyah.style.background = 'rgba(255,255,255,0.15)';
          btnAyah.innerText = 'تكرار آية [A-B]';
        }
      };
    }
  }, 1400);
});
