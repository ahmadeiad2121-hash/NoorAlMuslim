window.noorSyncOffset = 2.8; // تأخير افتراضي لمطابقة الاستعاذة والبسملة وترتيل إسلام صبحي

document.addEventListener("DOMContentLoaded", () => {
  const player = document.getElementById("audio-player");
  if (!player) return;

  setInterval(() => {
    if (player.paused || !player.duration || window.abState === 2) return;
    const spans = Array.from(document.querySelectorAll(".ayah-span"));
    if (!spans.length) return;

    // حساب وزن واقعي للترتيل البطيء والمدود والوقفات
    let tot = 0;
    const w = spans.map(el => {
      const len = el.innerText.replace(/[\u064B-\u065F]/g, '').length;
      const weight = (len * 1.45) + 38;
      const st = tot; tot += weight;
      return { st, en: tot };
    });

    const id = typeof currentSurahId !== "undefined" ? currentSurahId : 1;
    const delay = id === 1 ? 2.2 : 5.5;
    const effectiveDur = Math.max(1, player.duration - delay - 2.0);
    const cur = Math.max(0, player.currentTime - delay);
    const prog = Math.min(1, cur / effectiveDur);

    const idx = w.findIndex(x => prog >= (x.st / tot) && prog <= (x.en / tot));
    if (idx !== -1) {
      spans.forEach((el, i) => {
        if (i === idx) {
          if (!el.classList.contains("active-ayah")) {
            el.classList.add("active-ayah");
            el.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        } else {
          el.classList.remove("active-ayah");
        }
      });
    }
  }, 150);
});
