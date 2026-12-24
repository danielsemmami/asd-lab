#!/bin/sh
# Costruisce public/mathsterclass.apk senza Android Studio. Servono solo Java 17 o più recente e curl.
# Gli strumenti si scaricano una volta sola da Google Maven e Maven Central, e se l'impronta non torna ci si ferma.
# La chiave della firma resta fuori dal repository. Chi la perde non può più aggiornare l'app già installata.
set -eu
cd "$(dirname "$0")"
CACHE=${MATHSTERCLASS_CACHE:-$HOME/.cache/mathsterclass-android}
CHIAVI=${MATHSTERCLASS_FIRMA:-$HOME/.mathsterclass-firma}
G=https://dl.google.com/android/maven2/com/android/tools
M=https://repo1.maven.org/maven2/org/robolectric/android-all
mkdir -p "$CACHE"

prendi() { # nome, indirizzo, impronta
  [ -f "$CACHE/$1" ] || curl -fL --progress-bar -o "$CACHE/$1" "$2"
  echo "$3  $CACHE/$1" | sha256sum -c --quiet - || { echo "$1 non è quello atteso"; exit 1; }
}
prendi aapt2.jar "$G/build/aapt2/9.5.3-16666295/aapt2-9.5.3-16666295-linux.jar" fa1014cb1431622d292ef55ba870e75882ea19987bec541698b912f446a2d08f
prendi r8.jar "$G/r8/9.6.3/r8-9.6.3.jar" 1b6a1ae2e088c7821256c71e1e5df7b0d0b1e4ed397bede779bfe116754895ac
prendi apksig.jar "$G/build/apksig/9.5.3/apksig-9.5.3.jar" 7ae2e5980c77d853e3513074ee7c822bbdcdcde1668889d17faa7fe8bc8aa821
prendi android.jar "$M/16-robolectric-13921718-2/android-all-16-robolectric-13921718-2.jar" ead18e465e8a4c2b93a59d7d7a68c1830f3cd8f1b6bcdfd96f45d658ba979ce3

T=$(mktemp -d)
trap 'rm -r "$T"' EXIT
(cd "$T" && jar xf "$CACHE/aapt2.jar" aapt2 && chmod +x aapt2)

if [ ! -f "$CHIAVI/chiave.p12" ]; then
  mkdir -p "$CHIAVI"
  chmod 700 "$CHIAVI"
  (umask 077 && head -c 24 /dev/urandom | base64 | tr -d '/+=\n' > "$CHIAVI/parola.txt")
  keytool -genkeypair -alias mathsterclass -keyalg RSA -keysize 4096 -sigalg SHA256withRSA -validity 18250 \
    -dname 'CN=Mathsterclass' -storetype PKCS12 -keystore "$CHIAVI/chiave.p12" -storepass:file "$CHIAVI/parola.txt" 2> /dev/null
  chmod 600 "$CHIAVI/chiave.p12"
  echo "chiave nuova in $CHIAVI, conservane una copia"
fi

# l'icona per i telefoni più vecchi è quella del sito
cp -r res "$T/res"
mkdir -p "$T/res/mipmap-xxxhdpi" "$T/classi" "$T/prova"
cp ../public/icone/marchio-192.png "$T/res/mipmap-xxxhdpi/ic_launcher.png"
JDK=$(java -XshowSettings:properties -version 2>&1 | sed -n "s/.*java.home = //p")
V=$(sed -n 's/.*name="versione">\([0-9]*\)<.*/\1/p' res/values/testi.xml)

"$T/aapt2" compile --dir "$T/res" -o "$T/res.zip"
"$T/aapt2" link -I "$CACHE/android.jar" --manifest AndroidManifest.xml --java "$T/gen" -o "$T/base.apk" \
  --min-sdk-version 24 --target-sdk-version 35 --version-code "$V" --version-name "$V.0" "$T/res.zip"
javac --release 11 -Xlint:all,-options,-deprecation,-classfile -proc:none -encoding UTF-8 -cp "$CACHE/android.jar" -d "$T/classi" $(find src "$T/gen" -name '*.java')
javac --release 11 -encoding UTF-8 -cp "$T/classi" -d "$T/prova" prova/*.java
java -cp "$T/classi:$T/prova" io.github.danielsemmami.mathsterclass.ProvaIndirizzi
java -cp "$CACHE/r8.jar" com.android.tools.r8.D8 --release --min-api 24 --lib "$CACHE/android.jar" --lib "$JDK" --output "$T" $(find "$T/classi" -name '*.class')
java -cp "$CACHE/apksig.jar" firma/Confeziona.java "$T/base.apk" "$T/classes.dex" "$CHIAVI/chiave.p12" "$CHIAVI/parola.txt" "$T/fatto.apk"
cp "$T/fatto.apk" ../public/mathsterclass.apk
"$T/aapt2" dump badging ../public/mathsterclass.apk | sed -n 's/^\(package\|sdkVersion\|targetSdkVersion\|uses-permission\|launchable-activity\).*/&/p'
ls -l ../public/mathsterclass.apk
