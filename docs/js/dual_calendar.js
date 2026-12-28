(function(){
  const calPage = document.getElementById("page-calendar");
  if (!calPage) return;

  let calMode = "hijri"; // "hijri" أو "gregorian"
  let monthOffset = 0;

  // إضافة شريط التحكم القوسي العلوي للتبديل وتحريك الشهور
  const header = calPage.querySelector("header");
  if (header) {
    header.innerHTML = `
      <button onclick="openPage('page-home')">→ الرئيسية</button>
      <div style="display:flex;background:rgba(255,255,255,0.15);border-radius:20px;padding:3px;">
        <button id="tab-hijri" onclick="setCalMode('hijri')" style="background:var(--accent);border-radius:16px;padding:4px 12px;font-size:12px;">هجري</button>
        <button id="tab-greg" onclick="setCalMode('gregorian')" style="background:transparent;border-radius:16px;padding:4px 12px;font-size:12px;">ميلادي</button>
      </div>
      <button onclick="monthOffset=0;renderDualCal();">اليوم</button>
    `;
  }

  const card = calPage.querySelector(".card");
  if (card) {
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;background:var(--bg);border:1px solid var(--border);border-radius:30px;padding:8px 16px;margin-bottom:14px;">
        <button onclick="monthOffset--;renderDualCal();" style="background:var(--accent-soft);color:var(--accent);border:none;width:32px;height:32px;border-radius:50%;font-weight:bold;cursor:pointer;">❯</button>
        <div style="text-align:center;">
          <strong id="cal-month-title" style="font-size:15px;display:block;">الشهر</strong>
          <small id="cal-sub-title" style="font-size:11px;color:var(--muted);"></small>
        </div>
        <button onclick="monthOffset++;renderDualCal();" style="background:var(--accent-soft);color:var(--accent);border:none;width:32px;height:32px;border-radius:50%;font-weight:bold;cursor:pointer;">❮</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:11px;color:var(--muted);font-weight:bold;margin-bottom:8px;">
        <span>أحد</span><span>إثنين</span><span>ثلاثاء</span><span>أربعاء</span><span>خميس</span><span>جمعة</span><span>سبت</span>
      </div>
      <div id="calendar-days" class="calendar-grid"></div>
    `;
  }

  window.setCalMode = (m) => {
    calMode = m; monthOffset = 0;
    document.getElementById("tab-hijri").style.background = m === "hijri" ? "var(--accent)" : "transparent";
    document.getElementById("tab-greg").style.background = m === "gregorian" ? "var(--accent)" : "transparent";
    renderDualCal();
  };

  window.renderDualCal = () => {
    const grid = document.getElementById("calendar-days");
    const titleEl = document.getElementById("cal-month-title");
    const subEl = document.getElementById("cal-sub-title");
    if (!grid) return;

    const now = new Date();
    const target = new Date(now.getFullYear(), now.getMonth() + monthOffset, 15);
    const locale = calMode === "hijri" ? "ar-SA-u-ca-islamic-umalqura" : "ar-EG";
    const subLocale = calMode === "hijri" ? "ar-EG" : "ar-SA-u-ca-islamic-umalqura";

    titleEl.innerText = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(target);
    subEl.innerText = "الموافق: " + new Intl.DateTimeFormat(subLocale, { month: "long", year: "numeric" }).format(target);

    const year = target.getFullYear(), month = target.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let html = "";
    for (let i = 0; i < firstDay; i++) html += `<div></div>`;
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(year, month, d);
      const isToday = dt.toDateString() === now.toDateString();
      const dayNum = new Intl.DateTimeFormat(locale, { day: "numeric" }).format(dt);
      const subNum = new Intl.DateTimeFormat(subLocale, { day: "numeric" }).format(dt);
      html += `<div class="day-box ${isToday ? 'today' : ''}" style="padding:7px 2px;">
        <div style="font-size:14px;">${dayNum}</div>
        <div style="font-size:9px;opacity:0.75;">${subNum}</div>
      </div>`;
    }
    grid.innerHTML = html;
  };

  renderDualCal();
})();
