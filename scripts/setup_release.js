const fs = require("fs");

const gradlePath = "android/app/build.gradle";
let gradle = fs.readFileSync(gradlePath, "utf8");
gradle = gradle.replace(/versionCode\s+\d+/, "versionCode 240");
gradle = gradle.replace(/versionName\s+"[^"]+"/, 'versionName "2.1"');

const signingBlock = `    signingConfigs {
        release {
            storeFile file("noor_official.jks")
            storePassword "Noor2026"
            keyAlias "noor"
            keyPassword "Noor2026"
        }
    }
    buildTypes {`;

if (!gradle.includes("signingConfigs")) {
  gradle = gradle.replace("buildTypes {", signingBlock);
}
if (!gradle.includes("signingConfig signingConfigs.release")) {
  gradle = gradle.replace(/(buildTypes\s*\{[\s\S]*?release\s*\{)/, "$1\n            signingConfig signingConfigs.release");
}
fs.writeFileSync(gradlePath, gradle, "utf8");

const manifestPath = "android/app/src/main/AndroidManifest.xml";
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, "utf8");
  manifest = manifest.replace(/<(activity|service|receiver)([^>]*?)>/g, (match, tag, attrs) => {
    if (attrs.includes("android:exported")) return match;
    if (attrs.endsWith("/")) {
      return `<${tag}${attrs.slice(0, -1)} android:exported="true"/>`;
    }
    return `<${tag}${attrs} android:exported="true">`;
  });
  fs.writeFileSync(manifestPath, manifest, "utf8");
}

console.log("FINAL_GRADLE_AND_MANIFEST_100_OK");
