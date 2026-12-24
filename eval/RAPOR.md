# Mini eval: 9 gerçek sözleşme, 8 madde türü

Motor: yalnız kurallar. "Emin değilim" bulguları yakalama sayılmaz.

| Set | Kesinlik | Yakalama oranı | Emin değilim |
|---|---|---|---|
| geliştirme | %100 (31/31) | %100 (31/31) | 5 |
| görülmemiş | %100 (17/17) | %85 (17/20) | 2 |

| Belge | Skor | Yakalanan | Kaçırılan | Yanlış alarm | Emin değilim |
|---|---|---|---|---|---|
| github (geliştirme) | 75 | Koşulları tek taraflı değiştirme, Hesabı istediği an kapatma, Sorumluluğu sınırlama, İçeriğin üzerinde geniş hak, Şirketin zararını sana yükleme, İade yok | - | - | Otomatik yenileme |
| netflix (geliştirme) | 66 | Otomatik yenileme, Koşulları tek taraflı değiştirme, Dava hakkını sınırlama, Sorumluluğu sınırlama, İade yok | - | - | Hesabı istediği an kapatma (aslında yok) |
| spotify (geliştirme) | 93 | Otomatik yenileme, Koşulları tek taraflı değiştirme, Dava hakkını sınırlama, Sorumluluğu sınırlama, İçeriğin üzerinde geniş hak, Şirketin zararını sana yükleme, İade yok | - | - | Hesabı istediği an kapatma |
| reddit (geliştirme) | 59 | Koşulları tek taraflı değiştirme, Hesabı istediği an kapatma, Sorumluluğu sınırlama, İçeriğin üzerinde geniş hak, Şirketin zararını sana yükleme | - | - | - |
| dropbox (geliştirme) | 66 | Otomatik yenileme, Koşulları tek taraflı değiştirme, Dava hakkını sınırlama, Sorumluluğu sınırlama, İade yok | - | - | Hesabı istediği an kapatma |
| wikimedia (geliştirme) | 41 | Koşulları tek taraflı değiştirme, Hesabı istediği an kapatma, Sorumluluğu sınırlama | - | - | Dava hakkını sınırlama |
| stackoverflow (görülmemiş) | 70 | Koşulları tek taraflı değiştirme, Dava hakkını sınırlama, Sorumluluğu sınırlama, İçeriğin üzerinde geniş hak, Şirketin zararını sana yükleme | - | - | Hesabı istediği an kapatma |
| strava (görülmemiş) | 86 | Otomatik yenileme, Koşulları tek taraflı değiştirme, Dava hakkını sınırlama, Sorumluluğu sınırlama, İçeriğin üzerinde geniş hak, Şirketin zararını sana yükleme, İade yok | Hesabı istediği an kapatma | - | - |
| zoom (görülmemiş) | 84 | Dava hakkını sınırlama, Sorumluluğu sınırlama, İçeriğin üzerinde geniş hak, Şirketin zararını sana yükleme, İade yok | Otomatik yenileme, Koşulları tek taraflı değiştirme | - | Otomatik yenileme (aslında var) |

## Kaynaklar

- github: https://docs.github.com/en/site-policy/github-terms/github-terms-of-service, 48937 karakter, SHA-256 (metin) `4b5f57b3de7be02e`
- netflix: https://help.netflix.com/legal/termsofuse, 22139 karakter, SHA-256 (metin) `de026c22fd32b238`
- spotify: https://www.spotify.com/us/legal/end-user-agreement/, 55895 karakter, SHA-256 (metin) `f1bcb35f4455f6c8`
- reddit: https://www.redditinc.com/policies/user-agreement, 96874 karakter, SHA-256 (metin) `6749560c4c36e85c`
- dropbox: https://www.dropbox.com/terms, 27536 karakter, SHA-256 (metin) `b352d82ef2e849b9`
- wikimedia: https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use, 52536 karakter, SHA-256 (metin) `328e3e96fb9b4dd0`
- stackoverflow: https://stackoverflow.com/legal/terms-of-service/public, 34084 karakter, SHA-256 (metin) `0bdd1eef75a99a0e`
- strava: https://www.strava.com/legal/terms, 47429 karakter, SHA-256 (metin) `db53f724175d767b`
- zoom: https://www.zoom.com/en/trust/terms/, 94680 karakter, SHA-256 (metin) `78993a90518f06ec`

Metinler telif nedeniyle repoda yok; `npm run eval` onları yeniden indirir.
