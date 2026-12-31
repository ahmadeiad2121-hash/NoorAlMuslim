m_path = "android/app/src/main/AndroidManifest.xml"
m = open(m_path, encoding="utf-8").read()
perms = (
    '<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM"/>'
    '<uses-permission android:name="android.permission.USE_EXACT_ALARM"/>'
    '<uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>'
    '<uses-permission android:name="android.permission.WAKE_LOCK"/>'
    '<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION"/>'
    '<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION"/>'
)
m = m.replace("<application", perms + '<application android:usesCleartextTraffic="true"')
open(m_path, "w", encoding="utf-8").write(m)

g_path = "android/app/build.gradle"
g = open(g_path, encoding="utf-8").read()
g = g.replace("versionCode 70", "versionCode 70").replace('versionName "1.5 - إصدار النور"', 'versionName "1.5 - إصدار النور"')
open(g_path, "w", encoding="utf-8").write(g)
print("ANDROID_PATCHED_SAFELY")
