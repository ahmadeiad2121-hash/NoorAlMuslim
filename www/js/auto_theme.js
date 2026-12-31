window.applyTheme = function(mode) {
  localStorage.setItem("noor_theme_mode", mode);
  const now = new Date();
  const min = now.getHours() * 60 + now.getMinutes();

  // تحديد الفترة الزمنية بدقة: الفجر (5-7)، النهار (7-16:30)، الغروب/المغرب (16:30-18:15)، الليل (18:15-5)
  const isFajr = (min >= 300 && min < 420);
  const isSunset = (min >= 990 && min < 1095);
  const isNight = (min >= 1095 || min < 300);

  document.body.classList.remove("dark-mode", "sunset-mode", "fajr-mode");
  const hero = document.getElementById("hero-banner");
  if (hero) hero.classList.remove("theme-fajr", "theme-day", "theme-sunset", "theme-night");

  if (mode === "dark" || (mode === "auto" && isNight)) {
    if(localStorage.getItem("noor_theme")==="dark" || new Date().getHours()>=18 || new Date().getHours()<6) if(localStorage.getItem("noor_theme")==="dark") document.body.classList.add("dark-mode");
    document.body.style.background = "linear-gradient(180deg, #060911 0%, #0f172a 100%)";
    if (hero) hero.classList.add("theme-night");
  } else if (mode === "auto" && isSunset) {
    document.body.style.background = "linear-gradient(180deg, #fff7ed 0%, #ffedd5 45%, #fed7aa 100%)";
    if (hero) hero.classList.add("theme-sunset");
  } else if (mode === "auto" && isFajr) {
    document.body.style.background = "linear-gradient(180deg, #eef2ff 0%, #e0e7ff 100%)";
    if (hero) hero.classList.add("theme-fajr");
  } else {
    document.body.style.background = "#f8fafc";
    if (hero) hero.classList.add("theme-day");
  }

  document.querySelectorAll(".theme-option").forEach(el => {
    el.classList.toggle("selected", el.dataset.mode === mode);
  });
};

(function(){
  applyTheme(localStorage.getItem("noor_theme_mode") || "auto");
  setInterval(() => applyTheme(localStorage.getItem("noor_theme_mode") || "auto"), 30000);
})();
