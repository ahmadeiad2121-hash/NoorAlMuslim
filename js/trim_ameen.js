document.addEventListener('DOMContentLoaded', () => {
  const player = document.getElementById('audio-player');
  if (!player) return;

  player.addEventListener('timeupdate', () => {
    if (!player.duration || typeof currentSurahId === 'undefined' || window.abState === 2) return;

    // قص 2.8 ثانية في الفاتحة، و 2.0 ثانية في باقي السور لإزالة أي صوت إضافي بعد انتهاء التلاوة
    const trimSec = currentSurahId === 1 ? 2.8 : 2.0;
    const cutoff = Math.max(1, player.duration - trimSec);

    if (player.currentTime >= cutoff - 0.3 && player.currentTime < cutoff) {
      player.volume = Math.max(0.05, (cutoff - player.currentTime) / 0.3);
    } else if (player.currentTime >= cutoff) {
      if (player.loop) {
        player.currentTime = 0;
        if (typeof smoothFadeIn === 'function') smoothFadeIn(player, 350);
      } else {
        player.pause();
        player.currentTime = 0;
        player.volume = 1;
      }
    }
  });
});
