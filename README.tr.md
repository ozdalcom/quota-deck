# Quota Deck — Türkçe

Stream Deck için bağımsız, yerel çalışan ChatGPT/Codex kota göstergesi. Yalnız Codex App Server tarafından döndürülen limitleri gösterir. ChatGPT ile ortak kota yalnız uygun hesaplarda geçerlidir; ayrı ChatGPT limitleri tahmin edilmez.

İlk alfa: 5 saatlik, haftalık ve birleşik tuşlar; kalan yüzde, renkli gösterge, sıfırlanma geri sayımı; 60 saniyede güncelleme ve tuşa basarak yenileme. Eksik kota gösterilmez, başarısız yenilemede eski değer STALE olarak işaretlenir. Telemetri, çerez okuma, API anahtarı veya ek sunucu yoktur. Codex kendi normal oturumu üzerinden hizmete bağlanır.

## Kurulum / test

Windows 10+, Stream Deck 7.1+, Node.js 24+ (geliştirme için), güncel Codex CLI ve ChatGPT hesabıyla giriş gerekir. PowerShell'de:

```powershell
npm install -g @openai/codex
codex login
codex login status
npm install -g @elgato/cli
npm test
streamdeck dev
streamdeck link .\com.quotadeck.monitor.sdPlugin
streamdeck restart com.quotadeck.monitor
```

Codex kurulduktan sonra Stream Deck uygulamasını tamamen kapatıp açın. Sonrasında Quota Deck kategorisindeki eylemlerden birini tuşa sürükleyin. Standart npm kurulumunun dışında `CODEX_BIN` ortam değişkeniyle tam exe veya JS yolu verilebilir.

Kurulum paketi üretimi: `npm run pack`. Paketleme ve canlı cihaz doğrulaması henüz yapılmadı. Önce aynı hesap/çalışma alanındaki kullanım ekranı ile değerleri karşılaştırın. MIT lisansı önerilen ilk lisans seçimidir. İngilizce README teknik ayrıntıları içerir.
