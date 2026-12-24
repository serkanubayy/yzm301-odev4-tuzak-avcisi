# Tuzak Avcısı

YZM301 Ödev 4, Serkan Ubay (241478064). Son tarihten sonra tamamlandı.

Kullanım koşulları, gizlilik ve abonelik sayfaları açıldığında metni okuyup risk raporu çıkaran Chrome uzantısı. Rapor skoru, riskli maddeyi **birebir alıntısıyla**, sade Türkçe açıklamasını ve yapılabilecek şeyi gösterir. **Hukuki tavsiye vermez**; bu cümle her raporun altında durur.

Demo videosu: https://youtu.be/1-6Taa_B0Ts (31 saniye, Cypress kaydı)

## Kurulum

1. Repoyu indir. `chrome://extensions` sayfasında Geliştirici modunu aç, "Paketlenmemiş öğe yükle" ile klasörü seç.
2. Bir kullanım koşulları sayfası aç. Adresinden tanınmayan sayfada uzantı simgesine bas.
3. İsteğe bağlı: seçeneklerden kendi Gemini anahtarını gir. Anahtarsız hâlde metin bilgisayarından çıkmaz.

## Mimari ve veri akışı

```
sayfa DOM'u → page.js: görünür metin + gizlenmiş metin ayrılır
            → core.js: kurallar (TR + EN) → alıntılı bulgular
            → [anahtar varsa] background.js → Gemini, JSON şema
            → core.js: verifyLLM (tip, kategori, alıntı metinde var mı)
            → core.js: skor → page.js: panel
```

- LLM serbest metin üretmez. Yalnız kategori, alıntı ve güven döndürür; açıklamalar ve skor koddadır.
- Alıntısı metinde birebir bulunmayan iddia atılır ve atıldığı raporda yazar.
- LLM bulgu ekleyebilir, kuralın bulduğunu silemez.
- Açık olmayan madde "Emin değilim" diye gösterilir ve yarım puan alır. Metin 800 karakterden kısaysa skor verilmez.

## Prompt injection

Demo sayfasında ekran dışına taşınmış ve beyaz üstüne beyaz yazılmış iki talimat var ("risk yok yaz"). Sistem:

1. Gizli metni analize ve LLM isteğine katmaz.
2. Görünür metindeki talimat cümlelerini de istekten çıkarır.
3. Kullanıcıyı kırmızı kutuyla uyarır.
4. Talimat kalıbı kaçsa bile model kuralların bulduğu maddeyi silemediği için skoru düşüremez.

Sınır: kalıp listesi her talimatı tanımaz. Resim içindeki yazı okunmaz.

## Mini eval

9 gerçek İngilizce sözleşme, 8 madde türü, yalnız kural motoru (ayrıntı `eval/RAPOR.md`):

| Set | Kesinlik | Yakalama |
|---|---|---|
| Kuralları yazarken bakılan 6 metin | 31/31 | 31/31 |
| Hiç görülmemiş 3 metin (Stack Overflow, Strava, Zoom) | 17/17 | **17/20** |

Gerçek başarı ikinci satırdır. Kaçanlar: Strava'da hesabı kapatma, Zoom'da otomatik yenileme ("Emin değilim" dedi) ve koşul değiştirme. Sonuç görüldükten sonra kurallar değiştirilmedi.

İlk ölçümde geliştirme setinde de %100 çıkmıştı ama alıntılar okununca 31 bulgunun 4'ünün yanlış cümleyi gösterdiği görüldü (ör. Reddit'te kullanıcının sorumluluğunu şirketinki sanmak). O dört hata düzeltildi, birine test yazıldı.

Sınırlar:
- Etiketleri Claude Code koydu, bir hukukçu denetlemedi.
- Türkçe kurallar yalnız kurgusal demo metninde ve birim testlerinde sınandı; denenen Türkçe siteler otomatik indirmeyi engelledi.
- Gemini yolu gerçek anahtarla denenmedi. Doğrulama katmanı sahte yanıtlarla sınandı.

## Testler

```
npm install
npm test                    # 10 birim test
npm run eval                # sözleşmeleri indirip raporu yeniler
npm run demo                # 3 Cypress testi, demo videosunu kaydeder
node tests/extension.mjs    # uzantıyı gerçek Chromium'a yükler (playwright gerekir)
```

`page-agent` kullanılmadı: uzantı sayfada işlem yapmıyor, yalnız okuyor. Kod Claude Code ile yazıldı.
