function toCleanSimpleArabic(str) {
  return String(str || "")
    .replace(/ٱ/g, 'ا')
    .replace(/\u0670/g, 'ا')
    .replace(/[\u06D6-\u06ED\u06E5\u06E6]/g, '')
    .replace(/ا۟/g, '')
    .replace(/و۟/g, '')
    .replace(/الصلواة/g, 'الصلاة')
    .replace(/الزكواة/g, 'الزكاة')
    .replace(/الحيواة/g, 'الحياة')
    .replace(/غشوة/g, 'غشاوة')
    .replace(/ءامنوا/g, 'آمنوا')
    .replace(/ءامنا/g, 'آمنا')
    .replace(/ءايات/g, 'آيات')
    .replace(/الءاخرة/g, 'الآخرة')
    .replace(/بالءاخرة/g, 'بالآخرة')
    .replace(/باليوم الءاخر/g, 'باليوم الآخر')
    .replace(/\.\s*﴿/g, ' ﴿')
    .replace(/﴾\s*\./g, '﴾ ')
    .replace(/\s+/g, ' ')
    .trim();
}

const origOpenSurahSimple = window.openSurah;
window.openSurah = function(id) {
  if (typeof origOpenSurahSimple === 'function') origOpenSurahSimple(id);
  setTimeout(() => {
    document.querySelectorAll('#reader-text .ayah-span').forEach(el => {
      el.innerHTML = toCleanSimpleArabic(el.innerHTML);
    });
  }, 50);
};
