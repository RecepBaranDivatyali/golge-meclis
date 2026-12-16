# Proje Durumu (STATE) — Gölge Meclis (Gizli Hitler)

## Özet
- Klasör: `C:\Users\90536\Desktop\Projeler\Gölge Meclis`
- Oyun: **Gölge Meclis** (`com.golgemeclis.app` · slug: `gizli-hitler`)
- Teknoloji: Node.js (`game.js`) + Capacitor (Android + iOS) + Render Web
- Güncel Sürüm: **v1.0.2 (kod 4)**
- Web: 🟢 `https://golge-meclis.onrender.com`
- Mağazalar: Google Play (🟡 v1.0.2 kod 4 Kapalı Test İncelemede) · Apple App Store (🟡 v1.0.2 İncelemede) · Huawei AppGallery (—) · Portföy APK: `gizli-hitler.apk` (3.6 MB)
- Otomasyon: `npm run android:release`, `npm run android:bump`, `npm run cap:sync`, `.github/workflows/build-apps.yml`, `.github/workflows/deploy-ios.yml` mevcut

## Aktif Görev
AKTIF_GOREV: yok
SOHBET_ROLU: yok

## Sohbetler Arası Devir (Kaldığımız Yerler)
- **Geliştirici:** Tek paket içinde çift dil (EN varsayılan + TR, yapısal sunucu log/hata i18n), mobil SSE yeniden bağlanma/watchdog + cold-start bildirimi, davet linki paylaşımı (`?code=` / `?kod=` / Web Share API) ve zenginleştirilmiş Web Audio ses efektleri tamamlandı (`npm test` 44/44 yeşil); açık `[Geliştirme]` maddesi kalmadı. Yayınlayıcı yeni sürümü çıkarabilir.
- **Pazarlama:** Mağaza politikalarına (Secret Hitler telif/isim hassasiyeti → "Gölge Meclis" / "Shadow Parliament") uygun EN (varsayılan) + TR vitrin metinleri, `store-metadata.json` ve Imoley Studio ilk tanıtım videoları hazırlanacak.
- **Yayınlayıcı:** **Apple App Store v1.0.2** ve **Google Play Kapalı Test v1.0.2 (kod 4 · API 36)** incelemeye gönderildi 🟡! Mac'siz iOS CI (`deploy-ios.yml`), çift dilli gizlilik sayfası (`/privacy.html`), EN+TR mağaza görselleri (`dist/store-assets/`) ve Genel Müdürlük portföyü (`hq.mjs gonder`) eksiksiz güncel. Sırada: Google Play 12 testçi / 14 gün kapalı test süreci, Apple onay takibi ve Huawei AppGallery ilk kaydı var.

## Bilinen Sorunlar
- Bilinen açık P0 sorun yok. (Render ücretsiz planda uyku gecikmesi olup olmadığı yayın öncesi kontrol edilebilir.)

## Son Değişiklikler
- 2026-12-16: **Apple App Store v1.0.2** ve **Google Play Kapalı Test v1.0.2 (kod 4 · minSdk 24 / targetSdk 36)** incelemeye gönderildi; çift dilli `public/privacy.html` yayına alındı, iPhone (`1206×2622`), iPad 13" (`2064×2752`) ve Google Play (`1080×1920` + `1024×500`) EN+TR mağaza görselleri üretildi ve Genel Müdürlük portföyü güncellendi.
- 2026-12-16: v1.0.2 (kod 3) çift dilli imzalı Android `.aab` + `.apk` derlendi (`android.overridePathCheck=true`), Genel Müdürlük'e (`hq.mjs gonder`) gönderildi, 5/5 Apple CI secret'ı tamamlanıp iOS CI tetiklendi, EN+TR mağaza görselleri (`dist/store-assets/`) üretildi.
- 2026-12-16: iOS App Store CI (`.github/workflows/deploy-ios.yml`) kuruldu, `Info.plist` şifreleme beyanı ve 24-bit RGB AppIcon hazırlandı, 3 Apple CI secret'ı GitHub'a yüklendi.
- 2026-12-16: Tek paket içinde çift dil (EN varsayılan + TR, `public/i18n.js` + yapısal sunucu log/hata anahtarları), mobil SSE yeniden bağlanma/watchdog, Web Share davet linki (`?code=`/`?table=` + eski `?kod=`/`?masa=`) ve zenginleştirilmiş Web Audio ses efektleri eklendi (`npm test` 44/44 geçti).
- 2026-12-05: Proje klasörü `Gölge Meclis` olarak yeniden adlandırıldı ve Genel Müdürlük `proje.json` yolu güncellendi.
- 2026-12-05: Üç sohbet kural kitapçığı (`AGENTS.md`), `STATE.md` ve `BACKLOG.md` standardı kuruldu.
- 2026-11-29: Mobil uygulamalar için varsayılan Render sunucu adresi tanımlandı ve sürüm v1.0.1 (kod 2) yapıldı.
- 2026-11-28: Gölge Meclis v1.0.0 Web, Android ve iOS paketleri hazırlandı.
