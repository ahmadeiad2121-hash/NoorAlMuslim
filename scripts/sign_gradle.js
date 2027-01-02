const fs = require("fs");
const p = "android/app/build.gradle";
let c = fs.readFileSync(p, "utf8");
c = c.replace(/versionCode\s+\d+/, "versionCode 21");
c = c.replace(/versionName\s+"[^"]+"/, 'versionName "2.1"');
const sig = `    signingConfigs {
        release {
            storeFile file("noor_release.keystore")
            storePassword "NoorAlMuslim2026"
            keyAlias "noor_key"
            keyPassword "NoorAlMuslim2026"
        }
    }
    buildTypes {`;
if (!c.includes("signingConfigs")) {
  c = c.replace("buildTypes {", sig);
}
if (!c.includes("signingConfig signingConfigs.release")) {
  c = c.replace(/(buildTypes\s*\{[\s\S]*?release\s*\{)/, "$1\n            signingConfig signingConfigs.release");
}
fs.writeFileSync(p, c, "utf8");
console.log("GRADLE_SIGNED_OK");
