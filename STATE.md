# Proje Durumu (STATE) — Gölge Meclis (Gizli Hitler)

## Özet
- Klasör: `C:\Users\90536\Desktop\Projeler\Gölge Meclis`
- Oyun: **Gölge Meclis** (`com.golgemeclis.app` · slug: `gizli-hitler`)
- Teknoloji: Node.js (`game.js`) + Capacitor (Android + iOS) + Render Web
- Güncel Sürüm: **v1.0.2 (kod 3)**
- Web: 🟢 `https://golge-meclis.onrender.com`
- Mağazalar: Google Play (—) · Apple App Store (—) · Huawei AppGallery (—) · Portföy APK: `gizli-hitler.apk` (3.7 MB)
- Otomasyon: `npm run android:release`, `npm run android:bump`, `npm run cap:sync`, `.github/workflows/build-apps.yml`, `.github/workflows/deploy-ios.yml` mevcut

## Aktif Görev
AKTIF_GOREV: yok
SOHBET_ROLU: yok

## Sohbetler Arası Devir (Kaldığımız Yerler)
- **Geliştirici:** Tek paket içinde çift dil (EN varsayılan + TR, yapısal sunucu log/hata i18n), mobil SSE yeniden bağlanma/watchdog + cold-start bildirimi, davet linki paylaşımı (`?code=` / `?kod=` / Web Share API) ve zenginleştirilmiş Web Audio ses efektleri tamamlandı (`npm test` 44/44 yeşil); açık `[Geliştirme]` maddesi kalmadı. Yayınlayıcı yeni sürümü çıkarabilir.
- **Pazarlama:** Mağaza politikalarına (Secret Hitler telif/isim hassasiyeti → "Gölge Meclis" / "Shadow Parliament") uygun EN (varsayılan) + TR vitrin metinleri, `store-metadata.json` ve Imoley Studio ilk tanıtım videoları hazırlanacak.
- **Yayınlayıcı:** v1.0.2 (kod 3) çift dilli imzalı `.aab` + `.apk` derlendi ve Genel Müdürlük'e gönderildi; 5/5 Apple CI secret'ı kuruldu, `.github/workflows/deploy-ios.yml` tetiklendi; Apple (`1290×2796`) ve Google Play (`1080×1920`, `1024×500` Feature Graphic, `512×512` ikon) EN+TR mağaza görselleri `dist/store-assets/` içinde hazır. Google Play ilk kayıt yüklemesi ve App Store Connect incelemeye gönderme sırada.

## Bilinen Sorunlar
- Bilinen açık P0 sorun yok. (Render ücretsiz planda uyku gecikmesi olup olmadığı yayın öncesi kontrol edilebilir.)

## Son Değişiklikler
- 2026-12-16: v1.0.2 (kod 3) çift dilli imzalı Android `.aab` + `.apk` derlendi (`android.overridePathCheck=true`), Genel Müdürlük'e (`hq.mjs gonder`) gönderildi, 5/5 Apple CI secret'ı tamamlanıp iOS CI tetiklendi, EN+TR mağaza görselleri (`dist/store-assets/`) üretildi.
- 2026-12-16: iOS App Store CI (`.github/workflows/deploy-ios.yml`) kuruldu, `Info.plist` şifreleme beyanı ve 24-bit RGB AppIcon hazırlandı, 3 Apple CI secret'ı GitHub'a yüklendi.
- 2026-12-16: Tek paket içinde çift dil (EN varsayılan + TR, `public/i18n.js` + yapısal sunucu log/hata anahtarları), mobil SSE yeniden bağlanma/watchdog, Web Share davet linki (`?code=`/`?table=` + eski `?kod=`/`?masa=`) ve zenginleştirilmiş Web Audio ses efektleri eklendi (`npm test` 44/44 geçti).
- 2026-12-05: Proje klasörü `Gölge Meclis` olarak yeniden adlandırıldı ve Genel Müdürlük `proje.json` yolu güncellendi.
- 2026-12-05: Üç sohbet kural kitapçığı (`AGENTS.md`), `STATE.md` ve `BACKLOG.md` standardı kuruldu.
- 2026-11-29: Mobil uygulamalar için varsayılan Render sunucu adresi tanımlandı ve sürüm v1.0.1 (kod 2) yapıldı.
- 2026-11-28: Gölge Meclis v1.0.0 Web, Android ve iOS paketleri hazırlandı.
