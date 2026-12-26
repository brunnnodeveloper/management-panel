#!/bin/bash
set -eu
: "${BT:?Android build-tools}" "${ANDROID_JAR:?platform android.jar}" "${KEYSTORE:?keystore}" "${STOREPASS:?password}"
node compile.js
mkdir -p out/classes
java -jar "$ECJ" -8 -nowarn -proc:none -classpath "$ANDROID_JAR" -d out/classes Main.java
"$BT/d8" --min-api 26 --lib "$ANDROID_JAR" --output out $(find out/classes -name '*.class')
"$BT/aapt" package -f -M AndroidManifest.xml -I "$ANDROID_JAR" -S res -A out/assets -F out/raw.apk
(cd out && zip -q raw.apk classes.dex)
"$BT/zipalign" -f 4 out/raw.apk out/aligned.apk
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass env:STOREPASS --out out/management-panel.apk out/aligned.apk
"$BT/apksigner" verify --verbose out/management-panel.apk
