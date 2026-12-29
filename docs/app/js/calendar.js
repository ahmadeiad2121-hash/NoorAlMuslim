const events = [
  { title: "ليلة الإسراء والمعراج", date: "٢٧ رجب ١٤٤٨ هـ", daysLeft: "متبقي ٩ أيام" },
  { title: "ليلة النصف من شعبان", date: "١٥ شعبان ١٤٤٨ هـ", daysLeft: "متبقي ٢٦ أيام" },
  { title: "بداية شهر رمضان المبارك", date: "١ رمضان ١٤٤٨ هـ", daysLeft: "متبقي ٤٢ أيام" },
  { title: "عيد الفطر المبارك", date: "١ شوال ١٤٤٨ هـ", daysLeft: "متبقي ٧٢ أيام" }
];

function renderCalendar() {
  const grid = document.getElementById('calendar-days');
  let html = '';
  for (let i = 1; i <= 29; i++) {
    html += `<div class="day-box ${i === 18 ? 'today' : ''}">${i}</div>`;
  }
  grid.innerHTML = html;

  const eventsBox = document.getElementById('islamic-events');
  eventsBox.innerHTML = events.map(e => `
    <div class="card" style="display:flex; justify-content:space-between; align-items:center;">
      <div>
        <strong>${e.title}</strong>
        <div style="color:var(--muted); font-size:13px;">${e.date}</div>
      </div>
      <span class="btn-accent" style="font-size:12px;">${e.daysLeft}</span>
    </div>
  `).join('');
}

document.addEventListener('DOMContentLoaded', renderCalendar);
