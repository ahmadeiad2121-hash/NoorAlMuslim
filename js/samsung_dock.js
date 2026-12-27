window.ayahEndPad = 0.0; // ضبط دقيق لنهاية الآية بالثانية

// 1. جلب التوقيتات الفعلية الدقيقة للآيات وحفظها أوفلاين
window.loadExactTimings = async function(surahId) {
  window.noorExactTimings = null;
  const cacheKey = `noor_exact_v2_${surahId}`;
  const cached = localStorage.getItem(cacheKey);
  if (cached) {
    window.noorExactTimings = JSON.parse(cached);
    return;
  }
  try {
    const res = await fetch(`https://qurancdn.com{surahId}&segments=true`);
    const data = await res.json();
    const file = data?.audio_files?.[0];
    if (file && file.verse_timings && file.duration) {
      const totalMs = file.duration;
      const ratios = file.verse_timings.map(v => ({
        startRatio: v.timestamp_from / totalMs,
        endRatio: v.timestamp_to / totalMs
      }));
      window.noorExactTimings = ratios;
      localStorage.setItem(cacheKey, JSON.stringify(ratios));
    }
  } catch (e) {}
};

document.addEventListener('DOMContentLoaded', () => {
  const player = document.getElementById('audio-player');
  if (!player) return;

  // 2. محرك تكرار وتظليل فائق السرعة (60 إطار/ثانية) بدون تأخير أو تداخل
  function highPrecisionLoop() {
    if (!player.paused && player.duration) {
      const spans = Array.from(document.querySelectorAll('.ayah-span'));
      if (spans.length) {
        let weights = window.noorExactTimings;
        let startDelay = 0;

        if (!weights || weights.length !== spans.length) {
          if (window.noorWeights.length !== spans.length && typeof computeAyahWeights === 'function') {
            computeAyahWeights();
          }
          weights = window.noorWeights.map(w => ({ startRatio: w.start, endRatio: w.end }));
          startDelay = (typeof currentSurahId !== 'undefined' && currentSurahId === 1) ? 2.0 : 5.0;
        }

        const effectiveDur = Math.max(1, player.duration - startDelay);

        if (window.noorRepeatAyah && window.noorLockedIdx >= 0 && weights[window.noorLockedIdx]) {
          const w = weights[window.noorLockedIdx];
          const sSec = Math.max(0, startDelay + (w.startRatio * effectiveDur) - 0.05);
          const eSec = Math.min(player.duration, startDelay + (w.endRatio * effectiveDur) + window.ayahEndPad);

          if (player.currentTime >= eSec || player.currentTime < sSec - 0.15) {
            player.currentTime = sSec;
          }
          spans.forEach((el, i) => el.classList.toggle('active-ayah', i === window.noorLockedIdx));
        } else {
          const curRatio = Math.max(0, player.currentTime - startDelay) / effectiveDur;
          const activeIdx = weights.findIndex(w => curRatio >= w.startRatio && curRatio <= w.endRatio);
          if (activeIdx !== -1) {
            window.noorCurrentIdx = activeIdx;
            spans.forEach((el, i) => {
              if (i === activeIdx) {
                if (!el.classList.contains('active-ayah')) {
                  el.classList.add('active-ayah');
                  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              } else {
                el.classList.remove('active-ayah');
              }
            });
          }
        }
      }
    }
    requestAnimationFrame(highPrecisionLoop);
  }
  requestAnimationFrame(highPrecisionLoop);

  // 3. إضافة ميزة "الركن على الجنب" (Samsung Galaxy One UI Edge Dock) + أزرار الضبط الدقيق
  setTimeout(() => {
    const bar = document.getElementById('mini-audio-bar');
    const tools = document.getElementById('custom-audio-tools');
    if (!bar) return;

    // إنشاء اللسان الجانبي (Samsung Edge Tab)
    const edgeTab = document.createElement('div');
    edgeTab.id = 'samsung-edge-tab';
    edgeTab.style.cssText = 'position:fixed; top:45%; left:0; background:rgba(15,23,42,0.92); color:#fff; border:1px solid rgba(255,255,255,0.2); border-left:none; border-radius:0 16px 16px 0; padding:14px 8px; display:none; flex-direction:column; align-items:center; gap:6px; box-shadow:0 6px 20px rgba(0,0,0,0.35); z-index:1002; cursor:pointer; backdrop-filter:blur(8px);';
    edgeTab.innerHTML = `<span style="width:4px; height:26px; background:var(--accent); border-radius:4px;"></span><span style="font-size:11px; font-weight:bold;">❮</span>`;
    document.body.appendChild(edgeTab);

    function dockToSide(side) {
      bar.style.display = 'none';
      edgeTab.style.display = 'flex';
      if (side === 'right') {
        edgeTab.style.left = 'auto';
        edgeTab.style.right = '0';
        edgeTab.style.borderRadius = '16px 0 0 16px';
        edgeTab.style.borderRight = 'none';
        edgeTab.style.borderLeft = '1px solid rgba(255,255,255,0.2)';
        edgeTab.lastElementChild.innerText = '❯';
      } else {
        edgeTab.style.right = 'auto';
        edgeTab.style.left = '0';
        edgeTab.style.borderRadius = '0 16px 16px 0';
        edgeTab.style.borderLeft = 'none';
        edgeTab.style.borderRight = '1px solid rgba(255,255,255,0.2)';
        edgeTab.lastElementChild.innerText = '❮';
      }
    }

    edgeTab.onclick = () => {
      edgeTab.style.display = 'none';
      bar.style.display = 'flex';
      bar.style.left = '10px';
      bar.style.right = '10px';
    };

    // إضافة زر الركن على الجنب في الشريط العلوي للنافذة العائمة
    const btnGroup = bar.querySelector('div div');
    if (btnGroup) {
      const dockBtn = document.createElement('button');
      dockBtn.innerText = '◧';
      dockBtn.title = 'ركن على الجنب';
      dockBtn.style.cssText = 'background:rgba(255,255,255,0.18); color:#fff; border:none; border-radius:6px; width:24px; height:24px; font-weight:bold; cursor:pointer;';
      dockBtn.onclick = () => dockToSide('left');
      btnGroup.insertBefore(dockBtn, btnGroup.firstChild);
    }

    // الركن التلقائي عند سحب اللوحة لحافة الشاشة اليمنى أو اليسرى
    const topHandle = bar.firstElementChild;
    if (topHandle) {
      topHandle.addEventListener('touchend', () => {
        const rect = bar.getBoundingClientRect();
        if (rect.left <= 12) dockToSide('left');
        else if (rect.right >= window.innerWidth - 12) dockToSide('right');
      });
    }

    // إضافة أزرار معايرة نهاية الآية (-0.2ث / +0.2ث) عند تفعيل تكرار الآية
    if (tools) {
      const fineBox = document.createElement('div');
      fineBox.id = 'fine-tune-box';
      fineBox.style.cssText = 'display:none; gap:4px;';
      fineBox.innerHTML = `
        <button class="mini-btn" onclick="window.ayahEndPad-=0.25" title="تقصير نهاية الآية">-٠.٢ث</button>
        <button class="mini-btn" onclick="window.ayahEndPad+=0.25" title="تطويل نهاية الآية">+٠.٢ث</button>
      `;
      tools.appendChild(fineBox);

      const btnAyah = document.getElementById('btn-repeat-ayah');
      if (btnAyah) {
        const origClick = btnAyah.onclick;
        btnAyah.onclick = () => {
          window.ayahEndPad = 0;
          if (origClick) origClick();
          fineBox.style.display = window.noorRepeatAyah ? 'flex' : 'none';
        };
      }
    }
  }, 900);
});
