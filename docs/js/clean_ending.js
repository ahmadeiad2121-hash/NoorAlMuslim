(function(){
  setInterval(() => {
    const a = document.querySelector("audio:not(#adhan-player)");
    if (!a || a.paused || !a.duration) return;

    // إذا كانت السورة الحالية هي سورة الفاتحة (001)، أوقف الصوت بنعومة قبل كلمة "آمين" (آخر 3.4 ثانية)
    if (a.src.includes("001.ogg") || a.src.includes("001.mp3")) {
      const rem = a.duration - a.currentTime;
      if (rem <= 3.4 && rem > 0.2) {
        a.pause();
        a.currentTime = 0;
        a.dispatchEvent(new Event("ended"));
      }
    }
  }, 150);
})();
