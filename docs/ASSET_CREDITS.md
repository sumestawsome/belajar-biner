# Inventaris Aset, Sumber Referensi, dan Lisensi

Dokumen ini mencatat seluruh aset audio, visual, tipografi, ikon, dan rujukan materi pada proyek **Tantangan Kartu Biner 4-Bit: Misi Kemas Jambu**. Seluruh data dicatat berdasarkan berkas aktual, hash kriptografis SHA-256, metadata teknis, serta penelusuran sumber yang dapat diverifikasi.

---

## 1. Inventaris & Pemetaan Aset Audio (Pixabay)

Seluruh berkas audio aktif berada di `public/sounds/`, sedangkan arsip nama unduhan asli dari Pixabay telah dipindahkan dari `public/sounds_download_name_asli/` ke `reference-assets/audio-original/` (dikecualikan dari build `dist/`, precache PWA, dan Git melalui `.gitignore` agar berkas mentah tidak terpublikasi ulang secara terpisah).

### A. Ringkasan Teknis & Ketentuan Lisensi
- **Total Audio Aktif:** 11 berkas `.mp3`
- **Total Ukuran Audio Aktif:** `2.131.390 bytes` (`~2,03 MB` / `2.081,4 KiB`), sample rate seragam `44.100 Hz`, bitrate `160–256 kbps`
- **Ketentuan Lisensi Umum ([Pixabay Content License](https://pixabay.com/service/license-summary/)):**
  - Diizinkan untuk penggunaan komersial maupun non-komersial secara gratis, termasuk menyunting, memotong, dan melakukan *looping* pada aplikasi/gim edukasi.
  - Tidak wajib mencantumkan atribusi secara hukum, namun pencantuman kreator disarankan sebagai praktik etis akademik.
  - Dilarang mendistribusikan ulang atau menjual berkas audio mentah secara berdiri sendiri (*standalone*).
- **Catatan Penelusuran Halaman Sumber Pixabay:** Akses langsung oleh headless browser ke halaman individual `pixabay.com` terhalang proteksi Cloudflare (`HTTP 403 Just a moment...`), sehingga pada sebagian aset hanya URL pencarian berbasis ID Pixabay (`pixabay.com/sound-effects/search/<ID>/` atau `music/search/<ID>/`) dan hasil indeks web yang terverifikasi langsung tanpa *bypass*. Seluruh pencocokan antara berkas aktif (`public/sounds/`) dan berkas unduhan asli (`reference-assets/audio-original/`) terbukti **identik 100% bit-for-bit via SHA-256**.

### B. Tabel Pemetaan Lengkap (11 Audio Aktif + 1 Arsip Tidak Terpakai)

| No | File Digunakan Website | File Unduhan Asli | Fungsi di Website | Judul di Pixabay | Kreator | ID Aset | Ukuran / Durasi / Bitrate | URL Sumber | Lisensi | Metode Pencocokan | Status Verifikasi |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- | :--- |
| 1 | `public/sounds/music-game-loop.mp3` | `xtremefreddy-game-music-loop-7-145285.mp3` | Musik latar layar belajar (`/aturan`, `/simulasi`, `/sandbox`, `/kuis`) volume `0.25×X` | Game Music Loop 7 | XtremeFreddy | `145285` | `1.323,8 KiB` / `42,36s` / `256 kbps` | https://pixabay.com/music/search/145285/ | Pixabay Content License | SHA-256 identik (`FBFFFF73...`) + indeks web | Terverifikasi (SHA-256 + ID Pixabay; URL permalink tertahan Cloudflare 403) |
| 2 | `public/sounds/bubble-ambient-looping.mp3` | `soundshmyak-loop-air-bubbles-159283.mp3` | Ambient gelembung terus-menerus khusus Beranda (`/`) | Loop Air Bubbles | soundshmyak | `159283` | `215,3 KiB` / `6,888s` / `256 kbps` | https://pixabay.com/sound-effects/search/159283/ | Pixabay Content License | SHA-256 identik (`19AC6226...`) + indeks web | Terverifikasi (SHA-256 + ID Pixabay; URL permalink tertahan Cloudflare 403) |
| 3 | `public/sounds/bubble-jarang-50persen.mp3` | `soundreality-bubble-fx-343684.mp3` | Efek gelembung selang-seling Beranda volume `0.5×X` | Bubble FX | SoundReality | `343684` | `171,8 KiB` / `5,496s` / `256 kbps` | https://pixabay.com/sound-effects/search/343684/ | Pixabay Content License | SHA-256 identik (`10361DB2...`) + indeks web | Terverifikasi (SHA-256 + ID Pixabay; URL permalink tertahan Cloudflare 403) |
| 4 | `public/sounds/bubble-jarang-60persen.mp3` | `dragon-studio-popping-406641.mp3` | Efek gelembung selang-seling Beranda volume `0.6×X` | Popping | DRAGON-STUDIO | `406641` | `32,3 KiB` / `1,032s` / `256 kbps` | https://pixabay.com/sound-effects/search/406641/ | Pixabay Content License | SHA-256 identik (`5CA9514C...`) + indeks web | Terverifikasi (SHA-256 + ID Pixabay; URL permalink tertahan Cloudflare 403) |
| 5 | `public/sounds/click-start.mp3` | `freesound_community-game-start-6104.mp3` | SFX klik tombol mulai, navigasi utama, angka `1–8`, dan kontrol | Game Start | freesound_community | `6104` | `56,3 KiB` / `2,88s` / `160 kbps` | https://pixabay.com/sound-effects/game-start-6104/ | Pixabay Content License | SHA-256 identik (`1E95917A...`) + indeks web | **Terverifikasi Penuh** (SHA-256 + URL langsung) |
| 6 | `public/sounds/swish-kemas.mp3` | `freesound_community-long-medium-swish-44324.mp3` | SFX animasi pengemasan wadah (Layar 2 & Layar 3) | Long Medium Swish | freesound_community | `44324` | `31,9 KiB` / `1,632s` / `160 kbps` | https://pixabay.com/sound-effects/long-medium-swish-44324/ | Pixabay Content License | SHA-256 identik (`9AA17FAB...`) + indeks web | **Terverifikasi Penuh** (SHA-256 + URL langsung) |
| 7 | `public/sounds/switch-toggle.mp3` | `chisper-ui-toggle-switch-on-634794.mp3` | SFX saklar kartu `ON/OFF`, `BinaryDigit`, & opsi kuis | UI Toggle Switch On | chisper | `634794` | `7,5 KiB` / `0,24s` / `256 kbps` | https://pixabay.com/sound-effects/search/634794/ | Pixabay Content License | SHA-256 identik (`1DF113E1...`) | Terverifikasi (SHA-256 + nama file asli; URL permalink tertahan Cloudflare 403) |
| 8 | `public/sounds/answer-correct.mp3` | `dragon-studio-correct-472358.mp3` | SFX jawaban benar saat menekan Cek Jawaban di Layar 5 | Correct | DRAGON-STUDIO | `472358` | `41,3 KiB` / `1,32s` / `256 kbps` | https://pixabay.com/sound-effects/search/472358/ | Pixabay Content License | SHA-256 identik (`A106868F...`) + indeks web | Terverifikasi (SHA-256 + ID Pixabay; URL permalink tertahan Cloudflare 403) |
| 9 | `public/sounds/answer-wrong.mp3` | `lesiakower-error-mistake-sound-effect-incorrect-answer-437420.mp3` | SFX jawaban keliru saat menekan Cek Jawaban di Layar 5 | Error / Mistake Sound Effect \| Incorrect Answer | Lesiakower | `437420` | `54,8 KiB` / `1,752s` / `256 kbps` | https://pixabay.com/sound-effects/search/437420/ | Pixabay Content License | SHA-256 identik (`97832B39...`) + indeks web | Terverifikasi (SHA-256 + ID Pixabay; URL permalink tertahan Cloudflare 403) |
| 10 | `public/sounds/mission-win.mp3` | `chisper-win-jingle-638340.mp3` | Jingle papan skor akhir saat skor ≥ 4/5 (`LULUS MISI!`) | Win Jingle | chisper | `638340` | `93,8 KiB` / `3,00s` / `256 kbps` | https://pixabay.com/sound-effects/search/638340/ | Pixabay Content License | SHA-256 identik (`C3783810...`) | Terverifikasi (SHA-256 + nama file asli; URL permalink tertahan Cloudflare 403) |
| 11 | `public/sounds/mission-retry.mp3` | `soundshelfstudio-ui-mission-complete-chime-527522.mp3` | Jingle papan skor akhir saat skor < 4/5 (`AYO COBA LAGI!`) | UI Mission Complete Chime | SoundShelfStudio | `527522` | `53,1 KiB` / `1,698s` / `256 kbps` | https://pixabay.com/sound-effects/search/527522/ | Pixabay Content License | SHA-256 identik (`3334A9DF...`) | Terverifikasi (SHA-256 + nama file asli; URL permalink tertahan Cloudflare 403) |
| 12 | *(Tidak digunakan website)* | `dragon-studio-clean-minimal-pop-467466.mp3` | **Tidak digunakan** oleh `soundManager.js` (kandidat efek pop saat eksplorasi awal) | Clean Minimal Pop | DRAGON-STUDIO | `467466` | `51,0 KiB` | https://pixabay.com/sound-effects/search/467466/ | Pixabay Content License | SHA-256 unik (`958DB438...`) — tidak cocok dengan ke-11 file di `public/sounds/` | Arsip tidak terpakai (disimpan di `reference-assets/audio-original/`) |

---

## 2. Inventaris Aset Visual

| Nama File / Komponen | Kategori | Fungsi Aset | Lokasi File | Sumber Asli / Pembuat | Lisensi | Status Verifikasi & Informasi yang Perlu Dikonfirmasi |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ContainerIllustration` (`bitValue: 8, 4, 2, 1`) | Ilustrasi SVG (React) | Ilustrasi Boks (8), Kantong (4), Plastik (2), dan Biji Jambu (1) di semua layar | [src/components/ui/ContainerCard.jsx](file:///d:/Download/tantangan-biner/src/components/ui/ContainerCard.jsx) | **Ilustrasi SVG dikembangkan oleh Putu Agus Sumerta Yasa dengan bantuan kecerdasan buatan generatif dan diimplementasikan melalui komponen React.** | Kode komponen proyek | **Terverifikasi** (keterangan pengembang). |
| `public/favicon.svg` | Ikon Aplikasi SVG | Favicon browser & ikon PWA bertema jambu + biner `1011` | [public/favicon.svg](file:///d:/Download/tantangan-biner/public/favicon.svg) | Dikembangkan di dalam repositori proyek menyesuaikan ilustrasi wadah SVG | Kode aset proyek | **Terverifikasi** |
| `public/og-image.png` | Gambar Pratinjau Media Sosial | Kartu Open Graph (`1200×630`) | [public/og-image.png](file:///d:/Download/tantangan-biner/public/og-image.png) | Dihasilkan dari komposisi latar proyek + komponen kartu + font Dela Gothic | Turunan aset proyek | **Terverifikasi secara teknis** (mengikuti status gambar latar proyek) |
| `Underwater Flower Light Rays.png` | Gambar Latar PNG | Lapisan 1 Beranda: langit laut bunga & sinar cahaya (`1672×941`, `1.356,2 KiB`) | [src/assets/Underwater Flower Light Rays.png](file:///d:/Download/tantangan-biner/src/assets/Underwater%20Flower%20Light%20Rays.png) | Dibuat oleh pengembang dengan bantuan AI generatif untuk kebutuhan visual media pembelajaran *(platform AI tidak disebutkan)* | Aset proyek (lisensi pihak ketiga tidak diklaim karena tidak diinformasikan) | **Terkonfirmasi oleh pengembang** (tidak ada metadata EXIF/tEXt di berkas PNG) |
| `Pineapple House on a Grassy Hill.png` | Gambar Latar PNG | Lapisan 2 Beranda: bukit rumput hijau & rumah nanas (`1672×941`, `1.090,5 KiB`) | [src/assets/Pineapple House on a Grassy Hill.png](file:///d:/Download/tantangan-biner/src/assets/Pineapple%20House%20on%20a%20Grassy%20Hill.png) | Dibuat oleh pengembang dengan bantuan AI generatif untuk kebutuhan visual media pembelajaran *(platform AI tidak disebutkan)* | Aset proyek (lisensi pihak ketiga tidak diklaim karena tidak diinformasikan) | **Terkonfirmasi oleh pengembang** (tanpa klaim platform/lisensi yang tidak diinformasikan) |
| `Vibrant Underwater Coral Border.png` | Gambar Latar PNG | Lapisan 4 Beranda: bingkai terumbu karang (`2172×724`, `727,7 KiB`) | [src/assets/Vibrant Underwater Coral Border.png](file:///d:/Download/tantangan-biner/src/assets/Vibrant%20Underwater%20Coral%20Border.png) | Dibuat oleh pengembang dengan bantuan AI generatif untuk kebutuhan visual media pembelajaran *(platform AI tidak disebutkan)* | Aset proyek (lisensi pihak ketiga tidak diklaim karena tidak diinformasikan) | **Terkonfirmasi oleh pengembang** (tidak ada metadata EXIF/tEXt di berkas PNG) |
| `satu box.png`, `satu kantong.png`, `satu plastik.png`, `satu jambu.png` | Arsip Aset Lama (Tidak Diimpor) | Empat kartu PNG versi statis lama (digantikan komponen `ContainerCard` SVG) | `reference-assets/legacy-cards/` | Diarsipkan di luar folder aset produksi (`src/assets/` dan `public/`) dan dikecualikan dari Git via `.gitignore` | Arsip historis internal proyek | **Diarsipkan** sesuai konfirmasi pengembang (tidak masuk bundle `dist/`) |
| `lucide-react` v1.87.0 | Ikon Antarmuka | Seluruh ikon UI (`Play`, `Pause`, `Volume2`, `VolumeX`, `Info`, dll.) | `node_modules/lucide-react` | Lucide Contributors | ISC License | **Terverifikasi** (`package.json` & `node_modules/lucide-react/LICENSE`). |

---

## 3. Inventaris Tipografi / Font

| Nama Font | Fungsi | Lokasi File / Paket | Pembuat / Proyek | Lisensi | Status Verifikasi |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dela Gothic One** | Judul utama (`Heading`) & teks tombol (`Button`) | `public/fonts/DelaGothicOne-Regular.ttf`, lisensi di `public/fonts/OFL.txt` | Art & Science / Dela Gothic One Project | **SIL Open Font License 1.1 (OFL)** | **Terverifikasi Penuh** (`public/fonts/OFL.txt`) |
| **Nunito** | Teks isi (`Text`), lencana (`Badge`), dan keterangan kartu (`600, 700, 800, 900` latin bundel luring) | `@fontsource/nunito` v5.3.1 | Vernon Adams, Jacques Le Bailly, Manvel Shmavonyan, Alexei Vanyashin | **SIL Open Font License 1.1 (OFL)** | **Terverifikasi Penuh** (`node_modules/@fontsource/nunito`) |
| **JetBrains Mono** | Angka biner `0`/`1`, nilai tempat, dan papan rumus (`600, 700, 800` latin bundel luring) | `@fontsource/jetbrains-mono` v5.3.1 | JetBrains s.r.o. | **SIL Open Font License 1.1 (OFL)** | **Terverifikasi Penuh** (`node_modules/@fontsource/jetbrains-mono`) |

---

## 4. Rujukan Materi Pembelajaran (Bibliografi Terverifikasi)

1. **Buku Teks Resmi Kurikulum Merdeka:**
   Wijanto, Maresha Caroline, Irya Wisnubhadra, Vania Natali, Wahyono, Sri Mulyati, Ari Wardhani, Sutardi, Heni Pratiwi, Budiman Saputra, Kurnia Astiani, & Sumiati. (2021). *Informatika untuk SMP Kelas VII*. Jakarta: Pusat Kurikulum dan Perbukuan, Badan Penelitian dan Pengembangan dan Perbukuan, Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi. ISBN `978-602-244-428-2` (Jilid 1) / `978-602-244-427-5` (Nomor Jilid Lengkap).
2. **Referensi Pendekatan Aktivitas Biner Tanpa Komputer (*Unplugged*):**
   Bell, Tim, Ian H. Witten, & Mike Fellows. *CS Unplugged: Binary Numbers ("Count the Dots")*. Universitas Canterbury / CS Education Research Group. Situs resmi: https://csunplugged.org/en/topics/binary-numbers/ (Lisensi: Creative Commons Attribution-NonCommercial-ShareAlike / CC BY-NC-SA).

---

## 5. Status Konfirmasi Akhir Pengembang & Keterbatasan Verifikasi URL

1. **Gambar Latar PNG (`Underwater Flower Light Rays.png`, `Pineapple House on a Grassy Hill.png`, `Vibrant Underwater Coral Border.png`):** Telah dikonfirmasi oleh pengembang bahwa ketiganya dibuat dengan bantuan AI generatif untuk kebutuhan visual media pembelajaran (platform AI spesifik dan ketentuan lisensi eksternal tidak diinformasikan sehingga tidak ditambahkan).
2. **Empat Berkas PNG Versi Lama:** Tetap dipertahankan sebagai arsip historis di luar folder aset produksi pada `reference-assets/legacy-cards/` (tidak disalin ke `dist/` dan dikecualikan dari Git melalui `.gitignore`).
3. **Keterbatasan Verifikasi URL Pixabay (`HTTP 403`):** Dari 11 berkas audio aktif, seluruh kreator, judul, ID aset, dan kesesuaian 100% SHA-256 terhadap berkas unduhan asli di `reference-assets/audio-original/` telah terverifikasi. Halaman permalink langsung terverifikasi penuh untuk ID `6104` dan `44324`, sedangkan 9 berkas lainnya menggunakan URL pencarian berbasis ID (`pixabay.com/sound-effects/search/<ID>/` atau `music/search/145285/`) karena proteksi anti-bot Cloudflare (`HTTP 403`) memblokir inspeksi halaman langsung melalui headless browser. *(Catatan: pengembang dapat membuka kesembilan tautan pencarian tersebut di browser reguler secara manual jika membutuhkan permalink slug lengkap.)*
