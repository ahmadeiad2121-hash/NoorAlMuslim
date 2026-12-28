import os
from gtts import gTTS

alerts = {
    "pre_fajr": "اقترب موعد صلاة الفجر، متبقي خمس عشرة دقيقة",
    "pre_dhuhr": "اقترب موعد صلاة الظهر، متبقي خمس عشرة دقيقة",
    "pre_jumuah": "اقترب موعد صلاة الجمعة، متبقي خمس عشرة دقيقة",
    "pre_asr": "اقترب موعد صلاة العصر، متبقي خمس عشرة دقيقة",
    "pre_maghrib": "اقترب موعد صلاة المغرب، متبقي خمس عشرة دقيقة",
    "pre_isha": "اقترب موعد صلاة العشاء، متبقي خمس عشرة دقيقة",
    "pre_eid": "اقترب موعد صلاة العيد، كل عام وأنتم بخير",
    "salat_nabi": "اللهم صل وسلم وبارك على نبينا محمد"
}

for k, v in alerts.items():
    mp3_tmp = f"/tmp/{k}.mp3"
    out_mp3 = f"android/app/src/main/res/raw/{k}.mp3"
    gTTS(text=v, lang="ar", slow=False).save(mp3_tmp)
    os.system(f"ffmpeg -y -i {mp3_tmp} -ar 44100 -ac 1 -b:a 128k {out_mp3}")
print("VOICES_GENERATED_SUCCESSFULLY")
