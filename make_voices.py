import os, subprocess

alerts = {
    "pre_fajr": "اقْتَرَبَ مَوْعِدُ صَلَاةِ الْفَجْرِ ... مُتَبَقٍّ خَمْسَ عَشْرَةَ دَقِيقَةً",
    "pre_dhuhr": "اقْتَرَبَ مَوْعِدُ صَلَاةِ الظُّهْرِ ... مُتَبَقٍّ خَمْسَ عَشْرَةَ دَقِيقَةً",
    "pre_jumuah": "اقْتَرَبَ مَوْعِدُ صَلَاةِ الْجُمُعَةِ ... مُتَبَقٍّ خَمْسَ عَشْرَةَ دَقِيقَةً",
    "pre_asr": "اقْتَرَبَ مَوْعِدُ صَلَاةِ الْعَصْرِ ... مُتَبَقٍّ خَمْسَ عَشْرَةَ دَقِيقَةً",
    "pre_maghrib": "اقْتَرَبَ مَوْعِدُ صَلَاةِ الْمَغْرِبِ ... مُتَبَقٍّ خَمْسَ عَشْرَةَ دَقِيقَةً",
    "pre_isha": "اقْتَرَبَ مَوْعِدُ صَلَاةِ الْعِشَاءِ ... مُتَبَقٍّ خَمْسَ عَشْرَةَ دَقِيقَةً",
    "pre_eid": "اقْتَرَبَ مَوْعِدُ صَلَاةِ الْعِيدِ ... كُلُّ عَامٍ وَأَنْتُمْ بِخَيْرٍ",
    "salat_nabi": "اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ ... عَلَى نَبِيِّنَا مُحَمَّدٍ"
}

for k, v in alerts.items():
    tmp_mp3 = f"/tmp/{k}.mp3"
    out_mp3 = f"android/app/src/main/res/raw/{k}.mp3"
    res = subprocess.run(["edge-tts", "--voice", "ar-EG-ShakirNeural", "--rate=-18%", "--pitch=-4Hz", "--text", v, "--write-media", tmp_mp3])
    if res.returncode != 0:
        from gtts import gTTS
        gTTS(text=v.replace("...", "،"), lang="ar", slow=True).save(tmp_mp3)
    os.system(f"ffmpeg -y -i {tmp_mp3} -ar 44100 -ac 1 -b:a 128k {out_mp3}")
print("VOICES_OK")
