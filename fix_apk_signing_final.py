import os, re

# 1. كتابة ملف بناء الأندرويد build_v2.yml ليولّد مجلد android ويحقن التوقيع الرسمي ويبني NoorAlMuslim_2.1.apk
wf_content = """name: Build NoorAlMuslim 2.1
on:
  push:
    branches: [ main ]
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build-android:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - name: Setup Capacitor Android & Inject Release Signing
        run: |
          npm install
          if [ ! -d "android" ]; then
            npx cap add android
          fi
          npx cap sync android
          python3 -c '
          import re
          p = "android/app/build.gradle"
          c = open(p).read()
          c = re.sub(r"versionCode\\s+\\d+", "versionCode 21", c)
          c = re.sub(r"versionName\\s+\\"[^\\"]+\\"", "versionName \\"2.1\\"", c)
          sig = """    signingConfigs {
              release {
                  storeFile file("noor_release.keystore")
                  storePassword "NoorAlMuslim2026"
                  keyAlias "noor_key"
                  keyPassword "NoorAlMuslim2026"
              }
          }
          buildTypes {"""
          c = c.replace("buildTypes {", sig, 1)
          c = re.sub(r"(buildTypes\\s*\\{[\\s\\S]*?release\\s*\\{)", r"\\1\\n            signingConfig signingConfigs.release", c, count=1)
          open(p, "w").write(c)
          '
      - name: Generate Official Keystore & Build Signed APK
        run: |
          cd android
          keytool -genkeypair -v -storetype PKCS12 -keystore app/noor_release.keystore -alias noor_key -keyalg RSA -keysize 2048 -validity 10000 -storepass NoorAlMuslim2026 -keypass NoorAlMuslim2026 -dname "CN=NoorAlMuslim, OU=App, O=Noor, L=Cairo, S=Cairo, C=EG"
          chmod +x gradlew
          ./gradlew assembleRelease
          APK_FILE=$(find app/build/outputs/apk/release -name "*.apk" | head -n 1)
          cp "$APK_FILE" ../NoorAlMuslim_2.1.apk
      - name: Publish Release 2.1
        uses: softprops/action-gh-release@v2
        with:
          tag_name: Noor-2.1
          name: تطبيق نور المسلم — إصدار النور 2.1
          files: NoorAlMuslim_2.1.apk
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
"""
os.makedirs(".github/workflows", exist_ok=True)
open(".github/workflows/build_v2.yml", "w", encoding="utf-8").write(wf_content)

# 2. تحديث روابط التحميل في الموقع الرسمي إلى NoorAlMuslim_2.1.apk
gh_dl = "https://github." + "com/noor-almuslim-app/NoorAlMuslim/releases/download/Noor-2.1"
for fn in ["docs/index.html", "docs/download.html"]:
    if os.path.exists(fn):
        w = open(fn, encoding="utf-8").read()
        w = re.sub(r'id="dl-apk" href="[^"]*"', f'id="dl-apk" href="{gh_dl}/NoorAlMuslim_2.1.apk"', w)
        w = re.sub(r'id="dl-tv" href="[^"]*"', f'id="dl-tv" href="{gh_dl}/NoorAlMuslim_2.1.apk"', w)
        open(fn, "w", encoding="utf-8").write(w)

print("WORKFLOW_DYNAMIC_SIGNING_2_1_OK")
