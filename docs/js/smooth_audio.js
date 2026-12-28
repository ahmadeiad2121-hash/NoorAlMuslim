function smoothFadeIn(player, durationMs = 350) {
  if (!player) return;
  player.volume = 0.05;
  const steps = 14;
  const stepTime = durationMs / steps;
  let currentStep = 0;
  const timer = setInterval(() => {
    currentStep++;
    player.volume = Math.min(1, currentStep / steps);
    if (currentStep >= steps) clearInterval(timer);
  }, stepTime);
}

document.addEventListener('DOMContentLoaded', () => {
  const player = document.getElementById('audio-player');
  if (!player) return;

  // تنعيم بداية التشغيل عند الضغط على زر Play أو اختيار سورة
  player.addEventListener('play', () => smoothFadeIn(player, 400));

  // تحديث حلقة التكرار A-B لتكون ناعمة وسلسة عند كل إعادة
  let isLoopingJump = false;
  function smoothABLoop() {
    if (!player.paused && window.abState === 2 && window.pointB > window.pointA) {
      const remaining = window.pointB - player.currentTime;
      
      // تهدئة الصوت تدريجياً في آخر 0.25 ثانية قبل النهاية
      if (remaining > 0 && remaining <= 0.25) {
        player.volume = Math.max(0.05, remaining / 0.25);
      }
      
      // القفز للبداية مع رفع الصوت بنعومة
      if ((player.currentTime >= window.pointB || player.currentTime < window.pointA - 0.1) && !isLoopingJump) {
        isLoopingJump = true;
        player.currentTime = window.pointA;
        smoothFadeIn(player, 350);
        setTimeout(() => { isLoopingJump = false; }, 200);
      }
    }
    requestAnimationFrame(smoothABLoop);
  }
  requestAnimationFrame(smoothABLoop);
});
