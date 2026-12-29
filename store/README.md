# Google Play store listing (Stage G3)

Turkish (tr-TR) store listing for **Dil Köprüsü: İngilizce Öğren** (`tr.com.dilkoprusu.app`), approved by the teacher.
Paste the texts and upload the images in Play Console → Grow users → Store presence → Main store listing.

| File | Play Console field | Limit |
|---|---|---|
| `tr-TR/uygulama-adi.txt` | App name | 30 characters |
| `tr-TR/kisa-aciklama.txt` | Short description | 80 characters |
| `tr-TR/uzun-aciklama.txt` | Full description | 4,000 characters |
| `tr-TR/simge-512.png` | App icon | 512 × 512 PNG |
| `tr-TR/one-cikan-gorsel.png` | Feature graphic | 1024 × 500 |
| `tr-TR/ekran-1.png` … `ekran-6.png` | Phone screenshots | 1080 × 1920 (9:16) |

Screenshots are real screens of the site (phone 360 × 640 at 3×, level A2, Turkish) in a frame with a title, made with
Playwright. Remake them when the screens change a lot. The numbers in the full description (50 topics, 20 stories,
50 listening texts, 300 questions, 30 speaking tasks, 20 chats, 30-question level test) are checked by `tests/model/g3-store.test.ts`.
No "reklamsız" in the texts: the teacher may add ads later (separate stage).
