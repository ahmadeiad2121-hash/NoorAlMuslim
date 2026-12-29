import json, os

p = "www/js/master_pro.js"
c = open(p, encoding="utf-8").read()

full_social_media_js = r"""
  // === نظام الرسم الاحترافي ومشاركة البطاقة كصورة + حفظ الخلفية + المجتمع السحابي (إصدار 3.2) ===
  window.NOOR_CLOUD_DB = localStorage.getItem("noor_firebase_url") || "";

  window.renderCardToImageDataUrl = async function(cardText, cardImg) {
    const cv = document.createElement("canvas");
    cv.width = 1080; cv.height = 1920;
    const ctx = cv.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, "#090d16");
    grad.addColorStop(0.5, "#1e1b4b");
    grad.addColorStop(1, "#0f172a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 12;
    ctx.strokeRect(48, 48, 984, 1824);

    if (cardImg && cardImg.startsWith("data:image")) {
      await new Promise(res => {
        const im = new Image();
        im.onload = () => {
          ctx.drawImage(im, 54, 54, 972, 1812);
          ctx.fillStyle = "rgba(0,0,0,0.38)";
          ctx.fillRect(54, 54, 972, 1812);
          res();
        };
        im.onerror = res;
        im.src = cardImg;
      });
    }

    ctx.fillStyle = "#fde047";
    ctx.font = "bold 52px Amiri, serif";
    ctx.textAlign = "center";
    ctx.fillText("﷽", 540, 580);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 56px Amiri, serif";
    const words = String(cardText || "").split(" ");
    let line = "", y = 740;
    for (let i = 0; i < words.length; i++) {
      const test = line + words.at(i) + " ";
      if (ctx.measureText(test).width > 860 && i > 0) {
        ctx.fillText(line.trim(), 540, y);
        line = words.at(i) + " ";
        y += 88;
      } else { line = test; }
    }
    if (line.trim()) ctx.fillText(line.trim(), 540, y);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 34px sans-serif";
    ctx.fillText("تطبيق نور المسلم — Noor Al-Muslim", 540, 1800);

    return cv.toDataURL("image/jpeg", 0.92);
  };

  // مشاركة البطاقة كصورة حقيقية (JPEG) وليس نصاً فقط
  window.openModShare = async function(txt, cardImg) {
    toast("🎨 جاري تجهيز البطاقة كصورة للمشاركة...");
    const link = "https://ahmadeiad2121-hash" + ".github.io/NoorAlMuslim/";
    const caption = (txt || "بطاقة من تطبيق نور المسلم") + "\n\n📲 حمّل تطبيق نور المسلم:\n" + link;
    try {
      const dataUrl = await renderCardToImageDataUrl(txt, cardImg || "");
      const base64 = dataUrl.split(",").at(1);
      const fileName = "NoorCard_" + Date.now() + ".jpg";
      const FS = window.Capacitor?.Plugins?.Filesystem;
      const SP = window.Capacitor?.Plugins?.Share;

      if (FS && SP) {
        const saved = await FS.writeFile({ path: fileName, data: base64, directory: "CACHE" });
        await SP.share({
          title: "بطاقة من تطبيق نور المسلم",
          text: caption,
          url: saved.uri,
          dialogTitle: "مشاركة البطاقة كصورة"
        });
        return;
      }
      const a = document.createElement("a");
      a.href = dataUrl; a.download = fileName; a.click();
      navigator.clipboard?.writeText(caption);
      toast("✅ تم حفظ الصورة ونسخ الرابط للمشاركة");
    } catch (e) {
      navigator.clipboard?.writeText(caption);
      toast("✅ تم نسخ البطاقة والرابط للمشاركة");
    }
  };

  // حفظ وتعيين الخلفية في الاستوديو وعلى شاشة الهاتف
  window.setRealMobileWallpaper = async function(cardText, b1, b2, cardImg) {
    toast("🖼️ جاري حفظ الخلفية في المعرض وتجهيز التعيين...");
    try {
      const dataUrl = await renderCardToImageDataUrl(cardText, cardImg || "");
      const base64 = dataUrl.split(",").at(1);
      const fileName = "NoorWallpaper_" + Date.now() + ".jpg";
      const FS = window.Capacitor?.Plugins?.Filesystem;
      const SP = window.Capacitor?.Plugins?.Share;

      if (FS) {
        try { await FS.writeFile({ path: "Pictures/" + fileName, data: base64, directory: "EXTERNAL_STORAGE", recursive: true }); } catch(e) {}
        const cacheFile = await FS.writeFile({ path: fileName, data: base64, directory: "CACHE" });
        if (SP) {
          await SP.share({
            title: "تعيين كخلفية للهاتف",
            text: "اختر (تعيين كخلفية) أو (المعرض)",
            url: cacheFile.uri,
            dialogTitle: "اختر: تعيين كخلفية (Set as wallpaper)"
          });
        }
        toast("✅ تم حفظ الخلفية في الاستوديو — اختر تعيين كخلفية");
        return;
      }
      const a = document.createElement("a");
      a.href = dataUrl; a.download = fileName; a.click();
      toast("✅ تم تنزيل الخلفية في الاستوديو");
    } catch (e) {
      toast("⚠️ تعذر حفظ الخلفية");
    }
  };

  // حفظ واسترجاع المنشورات والصور (محلياً + سحابياً لجميع المستخدمين)
  window.publishPostToAll = async function(postObj) {
    const localPosts = JSON.parse(localStorage.getItem("noor_user_posts") || "[]");
    localPosts.unshift(postObj);
    localStorage.setItem("noor_user_posts", JSON.stringify(localPosts.slice(0, 40)));

    if (window.NOOR_CLOUD_DB) {
      try {
        await fetch(window.NOOR_CLOUD_DB.replace(/\/$/, "") + "/posts.json", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(postObj)
        });
      } catch(e) {}
    }
  };

  window.renderSavedPostsIntoFeed = async function() {
    const row = document.querySelector(".cards-row, #cards-container, .cards-scroll");
    if (!row) return;
    let posts = JSON.parse(localStorage.getItem("noor_user_posts") || "[]");

    if (window.NOOR_CLOUD_DB && !window._cloudPostsFetched) {
      window._cloudPostsFetched = true;
      try {
        const r = await fetch(window.NOOR_CLOUD_DB.replace(/\/$/, "") + "/posts.json");
        if (r.ok) {
          const obj = await r.json();
          if (obj) {
            const cloudArr = Object.keys(obj).map(k => ({ ...obj[k], id: k })).reverse();
            posts = cloudArr.concat(posts.filter(lp => !cloudArr.some(cp => cp.ts === lp.ts)));
            localStorage.setItem("noor_user_posts", JSON.stringify(posts.slice(0, 40)));
          }
        }
      } catch(e) {}
    }

    posts.slice().reverse().forEach(p => {
      const pid = "post_" + (p.ts || p.id);
      if (document.querySelector(`[data-cid="${pid}"]`)) return;
      const card = document.createElement("div");
      card.className = "cloud-user-card";
      card.dataset.cid = pid;
      card.style.cssText = `min-width:245px;max-width:265px;border-radius:18px;padding:14px;background:${p.bg || "linear-gradient(135deg,#0f172a,#1e293b)"};border:1.5px solid ${p.border || "#f59e0b"};color:${p.color || "#fde047"};font-family:${p.font || "'Amiri',serif"};display:flex;flex-direction:column;justify-content:space-between;flex-shrink:0;position:relative;overflow:hidden;`;

      let imgTag = "";
      if (p.img && p.img.startsWith("data:image")) {
        imgTag = `<img src="${p.img}" style="width:100%;height:135px;object-fit:cover;border-radius:12px;margin-bottom:8px;border:1px solid rgba(255,255,255,0.25);">`;
      }

      const safeTxt = (p.txt || "").replace(/'/g, "");
      card.innerHTML = `${imgTag}<div style="font-size:16.5px;line-height:1.7;text-align:center;margin-bottom:8px;text-shadow:0 2px 5px rgba(0,0,0,0.75);">${p.txt || ""}</div>
        <div style="font-size:11px;border-top:1px solid rgba(255,255,255,0.2);padding-top:6px;display:flex;justify-content:space-between;align-items:center;font-family:system-ui,sans-serif;">
          <span>✍️ <strong>${p.author || "مستخدم"}</strong></span>
          <div style="display:flex;gap:4px;">
            <button class="post-cm-btn" style="background:rgba(0,0,0,0.45);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:8px;padding:3px 6px;">💬 0</button>
            <button class="post-wp-btn" style="background:rgba(0,0,0,0.45);color:#fde047;border:1px solid rgba(245,158,11,0.4);border-radius:8px;padding:3px 6px;">🖼️</button>
            <button class="post-sh-btn" style="background:rgba(0,0,0,0.45);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:8px;padding:3px 6px;">↪️</button>
          </div>
        </div>`;
      row.prepend(card);
      card.querySelector(".post-cm-btn").onclick = () => openModComments(pid);
      card.querySelector(".post-wp-btn").onclick = () => setRealMobileWallpaper(p.txt || "نور المسلم", "", "", p.img || "");
      card.querySelector(".post-sh-btn").onclick = () => openModShare(safeTxt, p.img || "");
    });
  };
  setInterval(renderSavedPostsIntoFeed, 1500);
"""

# ربط زر النشر في الاستوديو بدالة publishPostToAll لحفظ الصورة والبطاقة وإظهارها فوراً
old_pub = 'if (row) {'
new_pub = '''publishPostToAll({ ts: Date.now(), author: nm, txt: txt, img: sImg, bg: curStyle.bg, border: curStyle.border, color: curStyle.color, font: curFont.fam });
      renderSavedPostsIntoFeed();
      if (false) {'''
c = c.replace(old_pub, new_pub, 1)

c = c + "\n" + full_social_media_js
c = c.replace('window.CURRENT_NOOR_VER = "3.1";', 'window.CURRENT_NOOR_VER = "3.2";')
c = c.replace('|| "3.1"', '|| "3.2"')

open(p, "w", encoding="utf-8").write(c)
open("js/master_pro.js", "w", encoding="utf-8").write(c)

kb_size = max(1, round(os.path.getsize(p) / 1024))
ver_data = {
    "version": "3.2",
    "title": "إصدار النور 3.2",
    "size": f"{kb_size} KB",
    "notes": "مشاركة البطاقات كصور حقيقية JPEG + حفظ الخلفية في المعرض + إظهار الصور المنشورة فوراً + المزامنة السحابية"
}
open("version.json", "w", encoding="utf-8").write(json.dumps(ver_data, ensure_ascii=False, indent=2))
open("www/version.json", "w", encoding="utf-8").write(json.dumps(ver_data, ensure_ascii=False, indent=2))
print(f"RELEASE_3_2_ALL_FIXED_OK ({kb_size} KB)")
