function toArDigits(str) {
  return String(str).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
}

function openPage(pageId, btn) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(pageId).classList.add('active');
  if (btn) {
    document.querySelectorAll('.bottom-nav button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
}

// تحويل تلقائي شامل لكل الأرقام في الصفحة إلى أرقام عربية
document.addEventListener('DOMContentLoaded', () => {
  const convertNode = (node) => {
    if (node.nodeType === 3 && /[0-9]/.test(node.nodeValue)) {
      node.nodeValue = toArDigits(node.nodeValue);
    } else if (node.nodeType === 1 && node.tagName !== 'SCRIPT' && node.tagName !== 'STYLE') {
      node.childNodes.forEach(convertNode);
    }
  };
  convertNode(document.body);
  new MutationObserver(muts => {
    muts.forEach(m => {
      if (m.type === 'characterData') convertNode(m.target);
      m.addedNodes.forEach(convertNode);
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
});
