let currentAdhkarCat = 0;

function renderAdhkarTabs() {
  const tabs = document.getElementById('adhkar-tabs');
  if (!tabs || !window.ADHKAR_DATA) return;
  tabs.innerHTML = window.ADHKAR_DATA.map((cat, idx) => `
    <button class="${idx === currentAdhkarCat ? 'btn-accent' : 'btn-dark'}" 
            style="margin-left:6px; margin-bottom:6px;" 
            onclick="selectAdhkarCat(${idx})">${cat.title}</button>
  `).join('');
  renderAdhkarList();
}

function selectAdhkarCat(idx) {
  currentAdhkarCat = idx;
  renderAdhkarTabs();
}

function renderAdhkarList() {
  const list = document.getElementById('adhkar-list');
  if (!list || !window.ADHKAR_DATA) return;
  const items = window.ADHKAR_DATA[currentAdhkarCat].items || [];
  list.innerHTML = items.map((item, i) => `
    <div class="card">
      <p style="font-size:18px; line-height:1.9; margin-bottom:10px;">${item.text}</p>
      ${item.note ? `<div style="font-size:13px; color:var(--muted); margin-bottom:10px;">💡 ${item.note}</div>` : ''}
      <button class="btn-accent" style="width:100%;" onclick="countDhikr(this, ${item.target || 1})">
        التكرار: 0 / ${item.target || 1}
      </button>
    </div>
  `).join('');
}

function countDhikr(btn, target) {
  let count = parseInt(btn.dataset.count || "0") + 1;
  if (count <= target) {
    btn.dataset.count = count;
    btn.innerText = count === target ? `✓ اكتمل (${count} / ${target})` : `التكرار: ${count} / ${target}`;
    if (count === target) btn.style.background = "#16a34a";
  }
}

document.addEventListener('DOMContentLoaded', renderAdhkarTabs);
