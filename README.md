# Gölge Meclis – Web (PC & Mobil), Android ve Apple (iOS)

5–10 oyunculu gizli kimlik, oylama ve meclis entrikası kutu oyunu. Oda kodlu telefon arayüzü ve ortak Masa Ekranı modu ile Web, Android ve iOS için tek kod tabanından hazırlandı.

---

## Roller ve Kurallar
- **Temsilciler (Özgürlük):** 5 **Özgürlük Yasası** kabul ettirir ya da **Gölge Lider**'i meclisten ihraç ederse kazanır.
- **Kumpasçılar & Gölge Lider (Kumpas):** 6 **Kumpas Kararnamesi** geçirir ya da 3. Kumpas Kararnamesinden sonra **Gölge Lider** Başbakan seçilirse kazanır.
- **Meclis Yetkileri:** *Gizli Arşiv* (3 yasa taslağını gör), *İstihbarat* (bir üyenin tarafını incele), *Olağanüstü Atama* (sıradaki Meclis Başkanını seç), *Meclisten İhraç* ve *Veto*.

---

## 1. Web (PC, Tablet & Mobil + PWA)
```bash
npm start
```
Konsolda çıkan `http://192.168.x.x:3000` adresini aynı Wi-Fi'deki cihazlardan aç.
- **PWA Kurulumu:** Chrome/Edge'de **📲 Uygulama Olarak Yükle**, iPhone/iPad Safari'de **Paylaş → Ana Ekrana Ekle**.
- **Kalıcı Web Yayını:** `render.yaml` ile **Render.com** veya **Railway.app** üzerinde `npm start` ile doğrudan yayına alınır.

---

## 2. Android (APK İndir · Google Play · Huawei AppGallery)
Paket kimliği: `com.golgemeclis.app` (Google Play Services bağımlılığı yok; Play Store, AppGallery ve doğrudan APK ile tam uyumlu).
- Web sunucunu yayınladıktan sonra [public/config.js](public/config.js) içindeki `window.SH_DEFAULT_SERVER` adresini güncelle ve `npm run cap:sync` çalıştır.
- **Hazır Derlemeler:**
  - `dist/golge-meclis-android.apk` (doğrudan telefona kurulabilir APK)
  - `dist/golge-meclis-store.aab` (Google Play & Huawei AppGallery paketi — `npm run android:open` ile Android Studio'dan keystore ile imzalayıp yükle).

---

## 3. Apple (iOS / iPadOS – App Store)
`ios/App/` Xcode projesi, `1024×1024` Gölge Meclis ikonu, koyu açılış ekranları ve `Info.plist` ağ izinleriyle hazırdır.
- Mac'te `npm install && npm run cap:sync`, `cd ios/App && pod install`, ardından `npm run ios:open` ile Xcode'da açıp **Product → Archive** ile TestFlight / App Store'a gönder.
- `.github/workflows/build-apps.yml` ile GitHub Actions üzerinde Android + macOS iOS otomatik derlenebilir.

---

## Testler
```bash
npm test
```
2.400 tam oyun kural simülasyonu (`test/sim.js`) + 41 maddelik HTTP/SSE/CORS/PWA güvenlik testi (`test/api.js`).
