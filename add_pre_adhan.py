p = "www/js/master_pro.js"
c = open(p, encoding="utf-8").read()

old_block = """          notifs.push({
            id: 500 + idx,
            title: "🕌 حان الآن موعد أذان " + pName,
            body: "حي على الصلاة، حي على الفلاح — تطبيق نور المسلم",
            channelId: "adhan_v5",
            sound: "adhan.ogg",
            schedule: { at: dt, allowWhileIdle: true, repeats: true, every: "day" }
          });"""

new_block = """          notifs.push({
            id: 500 + idx,
            title: "🕌 حان الآن موعد أذان " + pName,
            body: "حي على الصلاة، حي على الفلاح — تطبيق نور المسلم",
            channelId: "adhan_v5",
            sound: "adhan.ogg",
            schedule: { at: dt, allowWhileIdle: true, repeats: true, every: "day" }
          });
          const preDt = new Date(dt.getTime() - 15 * 60000);
          if (preDt <= now) preDt.setDate(preDt.getDate() + 1);
          notifs.push({
            id: 600 + idx,
            title: "⏰ اقترب موعد صلاة " + pName,
            body: "متبقي 15 دقيقة على أذان " + pName + " — استعد للصلاة",
            schedule: { at: preDt, allowWhileIdle: true, repeats: true, every: "day" }
          });"""

assert old_block in c, "BLOCK_NOT_FOUND"
c = c.replace(old_block, new_block)
open(p, "w", encoding="utf-8").write(c)
print("PRE_ADHAN_15MIN_ADDED_OK")
