# Laporan Quality Control & Finalisasi Produk Media Pembelajaran

- **Nama Produk:** Tantangan Kartu Biner 4-Bit (*Misi Kemas Jambu*)
- **Domain Production:** `https://belajarbiner.sumestawsome.xyz`
- **Sasaran Pengguna:** Peserta didik kelas VII SMP Negeri 4 Singaraja (usia 12–13 tahun)
- **Tujuan Pembelajaran:**
  1. Menjelaskan arti angka `0` dan `1` serta nilai tempat `8`, `4`, `2`, dan `1` melalui analogi pengemasan jambu ke dalam wadah.
  2. Mengonversi bilangan biner 4-bit ke bilangan desimal dengan indikator ketuntasan minimal **4 dari 5 soal benar**.
  3. Menyusun kombinasi empat kartu saklar biner untuk membentuk angka desimal dalam rentang `0–15`.
- **Basis Kode:** Commit dasar `a529bf7` + finalisasi lokal (`QUALITY_CONTROL_REPORT.md`, `docs/ASSET_CREDITS.md`, `QuizPage.jsx` stratifikasi soal, `LandingPage.jsx` modal kredit terperinci dengan konfirmasi aset AI, `vite.config.js` `cleanupOutdatedCaches`, arsip `reference-assets/`, dan `.gitignore` untuk `tantangan-biner.zip`)
- **Lingkungan Pengujian:**
  - **Build Lokal Final:** Vite `v8.4.1` + React + Tailwind CSS + `vite-plugin-pwa`, dijalankan lewat `vite preview` (`http://localhost:4181`) dengan Chromium (`playwright` v1.65.2) via `npm test` (`node test-qc.mjs`).
  - **Production Live:** `https://belajarbiner.sumestawsome.xyz/` diakses langsung melalui Chromium (`HTTP 200`, namun masih melayani build lama sebelum finalisasi di-deploy).
  - **Catatan Alat Uji:** *Playwright MCP Server* tidak terpasang pada konfigurasi MCP sesi ini, sehingga seluruh pengujian browser nyata dijalankan melalui runner lokal `playwright`. Eksekusi tambahan pada `firefox` dan `webkit` gagal diluncurkan karena binary browser tersebut tidak terpasang di lingkungan Windows saat ini (`Executable doesn't exist`).

---

## 1. Ringkasan Kondisi Awal vs Kondisi Build Lokal Terkini

1. **Status Production Live (`https://belajarbiner.sumestawsome.xyz/`):**
   - Dapat diakses (`HTTP 200`) dengan `0` console error pada beranda awal, namun **belum diperbarui** sejak sebelum perbaikan audit akhir (masih tanpa `#credits-btn`, tanpa atribut `data-audio-active`, dan tanpa perbaikan bug musik/stratifikasi kuis terbaru).
2. **Perbaikan yang Telah Terverifikasi Utuh pada Build Lokal Final (`dist/`):**
   - Bug musik latar & sinkronisasi tombol speaker pada sesi browser baru.
   - Path impor aset gambar latar `src/assets/*.png` (`npm run build` sukses dalam `836ms`).
   - Kontras WCAG AA tombol primer (`#2B1400` di atas `#FF8F00`), tombol hijau, bar `ON`, serta angka `0` papan rumus.
   - Keterbacaan teks minimal `12px`, penghapusan `<text>` kecil di dalam SVG `Boks` dan `Kantong`, arah urutan mobile `8 -> 1` pada `/aturan`, dan label penuh `Boks • Kantong • Plastik` pada Zona 2 `/simulasi`.
   - Font bundel lokal (`Dela Gothic One`, `@fontsource/nunito`, `@fontsource/jetbrains-mono`), tanpa tautan Google Fonts eksternal.
   - `MotionConfig reducedMotion="user"` di `src/App.jsx`, tombol **Jeda / Lanjut** di `/simulasi`, kontrol audio `inline` di header agar bebas overlap di layar HP.
   - Modal **Kredit & Rujukan Materi** dengan inventaris lengkap 11 audio Pixabay, atribusi SVG dan 3 gambar latar PNG berbantuan AI generatif sesuai konfirmasi pengembang, lisensi tipografi OFL, dan bibliografi buku Kemendikbudristek 2021 + *CS Unplugged*.
   - Bank 10 soal kuis dengan **pengacakan terstratifikasi** menjadi 5 soal setiap sesi (`2` susun kartu `>= 9`, `2` konversi biner -> desimal, `1` konsep saklar `ON/OFF`).
   - Pemindahan arsip audio asli (`reference-assets/audio-original/`) serta 4 berkas PNG versi lama (`reference-assets/legacy-cards/`) ke luar folder aset produksi, dan pengabaiannya bersama `tantangan-biner.zip` di `.gitignore`.
   - Dukungan offline PWA dengan `cleanupOutdatedCaches: true` & `navigateFallback: '/index.html'`.

---

## 2. Akar Permasalahan Bug Musik & Daftar Perbaikan Kode

### A. Akar Permasalahan Bug Musik Awal
1. `AudioControlButton.jsx` sebelumnya hanya membaca status `muted` dari `localStorage`, sehingga pada sesi baru saat `AudioContext.state === 'suspended'` akibat kebijakan *autoplay* browser, ikon speaker tetap tampak aktif (`Volume2`) meski `ambientLoopNode` dan `gameBgmNode` belum berbunyi.
2. `attachUnlockListeners()` sebelumnya belum memantau `click` dan `touchend` bersamaan dengan `pointerdown`/`keydown`, serta `toggleMute()` langsung membalik `muted` menjadi `true` pada klik pertama padahal konteks audio hanya sedang `suspended`.
3. Promise pembuatan `AudioBufferSourceNode` pada stream ambient dan BGM game belum memakai lock (`ambientStarting` / `gameBgmStarting`) dan `this.notify()` setelah node berjalan.

### B. Ringkasan Berkas Kode & Dokumentasi yang Diperbarui
| File | Ringkasan Perubahan |
| :--- | :--- |
| [src/utils/soundManager.js](file:///d:/Download/tantangan-biner/src/utils/soundManager.js) | Aktivasi gestur (`click`, `touchend`, `pointerdown`, `keydown`), `ctx.onstatechange`, lock anti-duplikasi BGM, `toggleMute()` aman saat `suspended`, penanganan `.catch()` tanpa *unhandled rejection*, dan kepatuhan preferensi bisu `localStorage`. |
| [src/components/AudioControlButton.jsx](file:///d:/Download/tantangan-biner/src/components/AudioControlButton.jsx) | Sinkronisasi status ikon & atribut `data-audio-active`/`data-context-state` dengan kondisi nyata `AudioContext`; varian `inline` pada header halaman belajar. |
| [src/pages/LandingPage.jsx](file:///d:/Download/tantangan-biner/src/pages/LandingPage.jsx) | Perbaikan impor `../assets/*.png` dan Modal **Kredit & Rujukan Materi** yang memuat 11 rincian kredit audio Pixabay (`<details>`), keterangan SVG & 3 gambar latar PNG berbantuan AI generatif, lisensi SIL OFL 1.1, serta bibliografi lengkap. |
| [src/pages/QuizPage.jsx](file:///d:/Download/tantangan-biner/src/pages/QuizPage.jsx) | Penambahan `category` pada bank 10 soal dan pembaruan `pickSessionQuestions()` dengan **pengacakan terstratifikasi** (`2` kartu + `2` biner->desimal + `1` konsep saklar). |
| [vite.config.js](file:///d:/Download/tantangan-biner/vite.config.js), [.gitignore](file:///d:/Download/tantangan-biner/.gitignore) | Penambahan `cleanupOutdatedCaches: true` pada Workbox PWA serta pengabaian `reference-assets/` (arsip audio asli & 4 PNG lama) dan `tantangan-biner.zip` di Git. |
| [docs/ASSET_CREDITS.md](file:///d:/Download/tantangan-biner/docs/ASSET_CREDITS.md) | Inventaris menyeluruh 12 berkas audio Pixabay (SHA-256), aset visual, tipografi, bibliografi, dan daftar konfirmasi terbuka pengembang. |
| [test-qc.mjs](file:///d:/Download/tantangan-biner/test-qc.mjs) | Regresi penuh: stratifikasi 3 sesi kuis, offline PWA seluruh 5 rute + cache aset, cek `firefox`/`webkit`, perbandingan production live, dan tangkapan layar `docs/final-product/`. |

---

## 3. Ringkasan Verifikasi Aset, Referensi, & Lisensi (Indikator A.4)

Inventaris lengkap tersedia di [docs/ASSET_CREDITS.md](file:///d:/Download/tantangan-biner/docs/ASSET_CREDITS.md). Ringkasan hasil pencocokan:
1. **11 Audio Aktif (`public/sounds/*.mp3`) vs Arsip Asli Pixabay (`reference-assets/audio-original/*.mp3`):**
   - Seluruh 11 berkas audio aktif terbukti **identik 100% bit-for-bit melalui hash SHA-256** dengan berkas unduhan asli Pixabay (mencakup XtremeFreddy `145285`, soundshmyak `159283`, SoundReality `343684`, DRAGON-STUDIO `406641` & `472358`, freesound_community `6104` & `44324`, chisper `634794` & `638340`, Lesiakower `437420`, serta SoundShelfStudio `527522`).
   - **Identifikasi File ke-12 (`dragon-studio-clean-minimal-pop-467466.mp3`, `52.224 bytes`, SHA-256 `958DB438...`):** Merupakan berkas unduhan tambahan yang **tidak dipanggil** oleh `soundManager.js`, sehingga diarsipkan di `reference-assets/audio-original/` dan tidak ikut masuk ke `dist/` ataupun precache PWA.
   - **Lisensi:** Seluruh audio tunduk pada [Pixabay Content License](https://pixabay.com/service/license-summary/) (bebas royalti, boleh disunting/*loop*, dan dilarang mendistribusikan ulang berkas mentah secara terpisah—itulah sebabnya `reference-assets/` dikecualikan dari build dan Git).
   - **Keterbatasan Penelusuran Pixabay:** Akses headless browser ke halaman individual Pixabay terkena proteksi Cloudflare (`HTTP 403 Just a moment...`), sehingga pada 9 aset digunakan URL pencarian resmi berbasis ID (`pixabay.com/sound-effects/search/<ID>/` dan `music/search/145285/`), sedangkan `6104` dan `44324` terverifikasi sampai URL permalink langsung.
2. **Ilustrasi Visual & Ikon:**
   - **Ilustrasi SVG (`Boks`, `Kantong`, `Plastik`, `Biji`)** pada `src/components/ui/ContainerCard.jsx`: *Ilustrasi SVG dikembangkan oleh Putu Agus Sumerta Yasa dengan bantuan kecerdasan buatan generatif dan diimplementasikan melalui komponen React.*
   - **Ikon UI:** `lucide-react` v1.87.0 (lisensi `ISC`).
   - **3 Gambar Latar PNG Beranda (`src/assets/`):** *Underwater Flower Light Rays.png*, *Pineapple House on a Grassy Hill.png*, dan *Vibrant Underwater Coral Border.png* telah **dikonfirmasi oleh pengembang dibuat dengan bantuan AI generatif** untuk kebutuhan visual media pembelajaran (platform AI spesifik dan ketentuan lisensi eksternal tidak diinformasikan sehingga tidak diklaim).
   - **4 Berkas PNG Versi Lama (`satu box.png`, `satu kantong.png`, `satu plastik.png`, `satu jambu.png`):** Tidak digunakan di website dan telah dipindahkan dari `assets/` ke folder arsip [reference-assets/legacy-cards/](file:///d:/Download/tantangan-biner/reference-assets/legacy-cards) di luar folder aset produksi.
3. **Tipografi & Bibliografi Materi:**
   - **Font:** *Dela Gothic One*, *Nunito*, dan *JetBrains Mono* seluruhnya menggunakan **SIL Open Font License 1.1** (`public/fonts/OFL.txt` dan `@fontsource`).
   - **Rujukan Materi:** Wijanto dkk. (2021), *Informatika untuk SMP Kelas VII* (Pusat Kurikulum dan Perbukuan Kemendikbudristek, ISBN `978-602-244-428-2` / `978-602-244-427-5`), serta Bell, Witten, & Fellows, *CS Unplugged: Binary Numbers* (`CC BY-NC-SA`, https://csunplugged.org/en/topics/binary-numbers/).

---

## 4. Hasil Analisis & Validasi Kualitas Audio (Indikator B.8)

### A. Metrik Teknis 11 Berkas Audio Aktif (`public/sounds/`)
- **Total Ukuran Aktif:** `2.131.390 bytes` (`~2,03 MB` / `2.081,4 KiB`), format seragam `44.100 Hz`, bitrate `160–256 kbps`.
- **Kontribusi terhadap Precache PWA:** Seluruh `dist/` berjumlah `42 file` (`9.537.401 bytes` / `9,10 MB`), dan precache Workbox berjumlah `52 entries` (`9.289,19 KiB` termasuk rute/aset publik); ke-11 audio menyumbang sekitar `22,3%` dari total `dist/`.
- **Keputusan Optimasi:** **Tidak dilakukan kompresi ulang**, karena ukuran `2,03 MB` sudah sangat ringan untuk aplikasi berbasis Web Audio API (dengan berkas musik loop `music-game-loop.mp3` berdurasi `42,36 detik` hanya `1,32 MiB`), serta kompresi ulang MP3-ke-MP3 berisiko menambah artefak *gap* pada titik *looping*.

| Berkas Audio (`public/sounds/`) | Ukuran (Bytes) | Durasi Total | `trimStart` (`soundManager`) | Durasi Aktif | Peak Level |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `music-game-loop.mp3` | `1.355.520` | `42,36s` | `0,021s` | `41,193s` | `0.694` |
| `bubble-ambient-looping.mp3` | `220.416` | `6,888s` | `0,023s` | `6,865s` | `1.000` |
| `bubble-jarang-50persen.mp3` | `175.872` | `5,496s` | `0,041s` | `2,582s` | `1.000` |
| `mission-win.mp3` | `96.000` | `3,000s` | `0,022s` | `2,318s` | `0.457` |
| `click-start.mp3` | `57.600` | `2,880s` | `0,044s` | `1,395s` | `0.346` |
| `answer-wrong.mp3` | `56.064` | `1,752s` | `0,027s` | `0,756s` | `0.955` |
| `mission-retry.mp3` | `54.334` | `1,698s` | `0,025s` | `0,796s` | `0.224` |
| `answer-correct.mp3` | `42.240` | `1,320s` | `0,021s` | `0,840s` | `1.000` |
| `bubble-jarang-60persen.mp3` | `33.024` | `1,032s` | `0,042s` | `0,861s` | `1.000` |
| `swish-kemas.mp3` | `32.640` | `1,632s` | `0,469s` | `0,648s` | `0.565` |
| `switch-toggle.mp3` | `7.680` | `0,240s` | `0,022s` | `0,094s` | `0.889` |

### B. Hasil Pengujian Teknis Audio (Build Lokal Chromium tanpa Flag Autoplay)
1. **Sebelum Interaksi Pertama:** `AudioContext.state === "suspended"`, ke-11 audio selesai dimuat (`loaded11: true`), tombol audio jujur berstatus nonaktif (`data-audio-active="false"`).
2. **Saat Klik Pertama ("Mulai Sekarang"):** `ctxState` berubah menjadi `"running"`, `click-start` terpicu, ambient Beranda langsung berhenti (`ambientStopped: true`), dan `music-game-loop` aktif tanpa duplikasi (`gameBgmActive: true`, `0` *unhandled rejection*).
3. **Preferensi Mute Tersimpan:** Setelah dimatikan & reload halaman, klik "Mulai Sekarang" tetap menghormati status bisu (`muted: true`, `gameBgmActive: false`, `audioPlaying: false`).
4. **Offline Audio Cache:** Ketika `context.setOffline(true)`, `fetch('/sounds/click-start.mp3')`, `fetch('/sounds/music-game-loop.mp3')`, dan `fetch('/sounds/answer-correct.mp3')` seluruhnya terpenuhi dari cache Service Worker.

### C. Panduan Uji Dengar Manusia (Oleh Pengembang / Guru di Sekolah)
Pengujian otomatis di atas membuktikan keandalan teknis Web Audio API, **bukan** penilaian kenyamanan telinga manusia. Lakukan cek dengar singkat (~2 menit) pada laptop, speaker proyektor kelas, dan headset:
1. Buka Beranda di jendela incognito baru -> pastikan belum ada suara liar sebelum diklik dan ikon speaker bertanda silang.
2. Klik **Mulai Sekarang** -> dengarkan transisi bunyi klik dan mulai mengalirnya musik game (`0.25×X`); pastikan musik terasa lembut di latar dan tidak memekakkan speaker proyektor.
3. Di Layar 3 (`/simulasi`), amati bunyi `swish-kemas` apakah tidak berulang tumpang-tindih maupun terpotong kasar.
4. Di Layar 4 (`/sandbox`) & Layar 5 (`/kuis`), klik cepat saklar kartu beberapa kali dan uji jawaban benar vs salah -> pastikan `switch-toggle`, `answer-correct`, dan `answer-wrong` terdengar jelas di atas musik latar tanpa distorsi (*clipping*).
5. Tekan tombol speaker (Mute) -> pastikan seluruh musik dan SFX seketika senyap, lalu muat ulang halaman dan pastikan pilihan bisu tetap bertahan untuk kenyamanan ruang lab komputer.

---

## 5. Validasi Pedagogis & Bukti Uji Coba Awal (Indikator D.14)

### A. Matriks Keselarasan Pedagogis (Desain Pembelajaran Kelas VII SMP)
| Tujuan Pembelajaran | Materi Pendukung | Halaman / Fitur | Aktivitas Peserta Didik | Umpan Balik | Evaluasi | Bukti Kesesuaian & Simpulan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Menjelaskan arti `0` dan `1` serta nilai tempat `8, 4, 2, 1` lewat analogi kemas jambu** | Aturan pengemasan kelipatan `×2` (`2 Biji = 1 Plastik`, `2 Plastik = 1 Kantong`, `2 Kantong = 1 Boks`) & arti saklar `ON (1)` / `OFF (0)` | `/aturan` (Sub-Langkah 1–3) | Mengamati animasi persamaan pengemasan bertahap, membandingkan 4 wadah `8-4-2-1`, dan menguji saklar interaktif `ON (1)` / `OFF (0)` | Perubahan visual kartu wadah menyala/redup, kotak `BinaryDigit`, penjelasan teks langsung, dan SFX `switch-toggle` | Soal kategori `switch-concept` (2 soal pada bank, selalu terpilih `1` soal per sesi kuis) | **Selaras** — Konsep abstrak nilai tempat basis-2 dijembatani ke benda konkret buah jambu dan saklar biner yang cocok bagi siswa SMP usia 12–13 tahun. |
| **2. Mengonversi bilangan biner 4-bit ke desimal (indikator ≥ 4/5)** | Demonstrasi langkah demi langkah pengemasan `1–8` & hubungan 4 digit bit terhadap jumlah jambu total | `/simulasi` & `/kuis` | Mengamati proses pengemasan otomatis/manual untuk angka `1–8` (didukung tombol **Jeda / Lanjut**) serta menghitung kode biner pada soal kuis | Keterangan langkah (`Langkah 1..N`), label Zona 2 lengkap, serta `FeedbackBanner` benar/keliru lengkap dengan penjumlahan nilai tempat | **5 soal terstratifikasi** per sesi (`2` soal biner -> desimal + `2` susun kartu + `1` konsep saklar), batas lulus `≥ 4/5` | **Selaras** — Stratifikasi menjamin setiap sesi selalu menguji kemampuan konversi biner ke desimal (`2` soal + `1` konsep saklar) sekaligus menyusun kartu (`2` soal). |
| **3. Menyusun kombinasi 4 kartu saklar biner untuk angka `0–15`** | Papan hitung dua arah (`ContainerCard` <-> `FormulaBoard`) dan penyusunan kombinasi tanpa papan hitung otomatis pada kuis | `/sandbox` & `/kuis` | Eksplorasi mandiri (berpasangan sebangku) menyalakan/mematikan 4 saklar untuk kombinasi `0000` (`0`) s.d. `1111` (`15`), lalu menyusun kartu angka target (`9, 11, 13, 14`) pada kuis | Perubahan langsung `FormulaBoard` (rumus & total desimal real-time) di `/sandbox`, serta koreksi nilai tempat di `/kuis` | Teruji `16/16` kombinasi di `/sandbox` dan `2` soal kategori `cards` di setiap sesi `/kuis` | **Selaras** — Transisi bertahap dari bantuan hitung penuh di Sandbox menuju kemandirian penuh saat kuis mendukung pencapaian target penguasaan `0–15`. |

### B. Evaluasi Pengacakan Bank 10 Soal & Perbaikan Stratifikasi
- Pengacakan bebas sebelumnya berisiko menghasilkan sesi tanpa variasi tipe soal. `QuizPage.jsx` telah diperbarui memakai **pengacakan terstratifikasi**:
  - `2` soal acak dari kategori `cards` (`4` soal tersedia untuk angka `9, 11, 13, 14`),
  - `2` soal acak dari kategori `binary-to-decimal` (`4` soal tersedia untuk kode `0110, 1010, 1111, 0101`),
  - `1` soal acak dari kategori `switch-concept` (`2` soal tersedia: arti `1000` dan hitung `0011`).
- Uji Playwright pada 3 sesi berturut-turut (`5/5`, `4/5`, dan replay `2/5`) membuktikan `quizStratifiedAll3SessionsOk: true` dan `randomizationObserved: true`.

### C. Bukti Pendukung Uji Coba Pengguna Awal (Laporan Pengembang)
- **Sumber Informasi:** Laporan langsung dari pengembang (Putu Agus Sumerta Yasa), **bukan** observasi langsung oleh Antigravity maupun pengujian Playwright.
- **Pelaksanaan:** Pengembang melakukan uji coba informal terbimbing kepada adiknya (siswa **kelas II SD**), memperkenalkan media pembelajaran, menjelaskan konsep bilangan biner dan analogi pengemasan jambu, mendampingi penggunaan website, dan memberi kesempatan menjawab soal. Peserta mampu menjawab seluruh soal yang diberikan dengan benar.
- **Batasan Penting (Transparansi Ilmiah):**
  1. Uji coba melibatkan **satu peserta** kelas II SD, bukan peserta didik sasaran utama (siswa kelas VII SMP Negeri 4 Singaraja).
  2. Bersifat **informal dan terbimbing**, tanpa pre-test, post-test, maupun pengukuran efektivitas pembelajaran secara formal.
  3. Temuan ini hanya menjadi **bukti pendukung awal keterpahaman alur/analogi media**, dan **tidak** dijadikan klaim bahwa media telah terbukti efektif secara empiris meningkatkan hasil belajar siswa kelas VII SMP Negeri 4 Singaraja.

### D. Rekomendasi Kelayakan Indikator D.14
Berdasarkan keselarasan menyeluruh pada matriks di atas (tujuan, materi, aktivitas bertahap, simulasi, umpan balik langsung, evaluasi terstratifikasi berambang `4/5`) serta didukung laporan uji coba terbimbing awal, indikator **D.14 ("Media mendukung tujuan pembelajaran") layak dinyatakan `PASS` dari sisi kesesuaian desain pembelajaran**. Catatan untuk pengisian LKM/UAS: cantumkan secara jujur bahwa pengukuran efektivitas empiris di kelas VII SMPN 4 Singaraja belum dilaksanakan.

---

## 6. Hasil Pengujian Regresi Akhir (`npm run build` & `test-qc.mjs`)

- **Build Produksi:** `npm run build` sukses dalam `836ms`, menghasilkan `42 file` (`9.537.401 bytes` / `9,10 MB`) dan precache PWA `52 entries` (`9.289,19 KiB`). Tidak ada berkas `reference-assets/` atau `sounds_download_name_asli/` di dalam `dist/`.
- **Uji Fungsional (Chromium `1366×768`):**
  - Modal Kredit (`creditsModalOk: true`): menampilkan `SIL OFL 1.1`, ISBN `978-602-244-428-2`, `Pixabay Content License`, dan keterangan SVG berbantuan AI.
  - Simulasi angka `1–8` (`simNumbers1to8Ok: true`), tombol **Jeda / Lanjut** (`simPauseResumeOk: true`), label penuh `Boks • Kantong • Plastik` (`simZone2FullLabelOk: true`), dan **Ulangi Animasi** (`simReplayOk: true`).
  - Sandbox semua `16` kombinasi `0000` (`0`) sampai `1111` (`15`) akurat 100% (`sandboxAll16Ok: true`).
  - Kuis terstratifikasi skenario **5/5 (`LULUS MISI!`)**, **4/5 (`LULUS MISI!`)**, **2/5 (`AYO COBA LAGI!`)**, acak ulang **Main Lagi**, dan kembali via **Selesai** seluruhnya lulus (`quizStratifiedAll3SessionsOk: true`, `randomizationObserved: true`).
- **Uji Responsif (`6 Viewport × 5 Rute = 30 Kombinasi`):** `1920×1080`, `1366×768`, `1024×768`, `768×1024`, `390×844`, `360×800` pada rute `/`, `/aturan`, `/simulasi`, `/sandbox`, `/kuis` seluruhnya menghasilkan `overflowX: false`, `fit1ScreenLanding: true`, `overlapHeader: false`, `overlapStart: false`.
- **Aksesibilitas & Kontras:** Tombol primer `7.63:1`, tombol sukses `7.66:1`, bar `ON` `7.63:1`, angka `0` rumus `4.55:1`, navigasi keyboard (`Enter`) saat bisu berfungsi (`keyboardEnterWorkedWhileMuted: true`).
- **Uji Offline PWA Penuh (`context.setOffline(true)` setelah `sw.js` aktif):**
  - **Penting:** Kunjungan pertama ke URL aplikasi tetap memerlukan koneksi internet agar browser dapat mengunduh bundel dan mendaftarkan Service Worker (`sw.js`).
  - Setelah terdaftar, mode offline berhasil melayani **seluruh 5 rute (`/`, `/aturan`, `/simulasi`, `/sandbox`, `/kuis`)** (`offlineAll5RoutesOk: true`) serta memverifikasi gambar, SVG, font `Dela Gothic` & `Nunito`, dan audio `.mp3` tersedia dari cache (`offlineResourcesOk: true`, `offlineError: null`).
- **Lintas Browser:** Teruji penuh di Chromium; `firefox` dan `webkit` berstatus `tested: false` (executable tidak terinstal di mesin uji).
- **Error Runtime Build Lokal:** `0` console errors, `0` page errors, `0` failed requests, `0` unhandled rejections.

---

## 7. Dokumentasi Produk Final (`docs/final-product/`)

Seluruh 8 tangkapan layar bersih untuk lampiran dokumentasi UAS telah disimpan di folder `docs/final-product/`:

1. [01-beranda.png](file:///d:/Download/tantangan-biner/docs/final-product/01-beranda.png) — Halaman Beranda (`1366×768`).
2. [02-pengenalan-materi.png](file:///d:/Download/tantangan-biner/docs/final-product/02-pengenalan-materi.png) — Pengenalan Materi & 4 Wadah Nilai Tempat `8-4-2-1`.
3. [03-simulasi-pengemasan.png](file:///d:/Download/tantangan-biner/docs/final-product/03-simulasi-pengemasan.png) — Simulasi Kemas Bertahap (Zona 1, Zona 2 label lengkap, Zona 3, dan tombol Jeda/Lanjut).
4. [04-ruang-simulasi-bebas.png](file:///d:/Download/tantangan-biner/docs/final-product/04-ruang-simulasi-bebas.png) — Ruang Simulasi Bebas kombinasi `1011 = 11` dengan kontras tinggi.
5. [05-tantangan-kuis.png](file:///d:/Download/tantangan-biner/docs/final-product/05-tantangan-kuis.png) — Tampilan Soal Tantangan Kuis.
6. [06-papan-skor-akhir.png](file:///d:/Download/tantangan-biner/docs/final-product/06-papan-skor-akhir.png) — Papan Skor Akhir (`Skor: 5/5 - LULUS MISI!` + ringkasan diskusi soal 1–5).
7. [07-kredit-dan-referensi.png](file:///d:/Download/tantangan-biner/docs/final-product/07-kredit-dan-referensi.png) — Modal Kredit, Lisensi Tipografi/SVG/Audio Pixabay, & Rujukan Materi.
8. [08-tampilan-mobile.png](file:///d:/Download/tantangan-biner/docs/final-product/08-tampilan-mobile.png) — Tampilan responsif mobile (`390×844`).

*(Catatan: tangkapan layar verifikasi teknis tambahan juga tersimpan di `docs/quality-control/`.)*

---

## 8. Tabel Hasil Pemeriksaan 16 Indikator QC (Penomoran Resmi LKM)

| Kode | Indikator LKM | Status Akhir | Metode Pemeriksaan | Bukti Aktual | Keterbatasan Pengujian | Rekomendasi Centang LKM |
| :---: | :--- | :---: | :--- | :--- | :--- | :--- |
| **A.1** | Materi sesuai tujuan pembelajaran | **PASS** | Review isi seluruh layar vs 3 tujuan pembelajaran biner 4-bit. | Materi `8-4-2-1`, biner `1/0`, konversi `0–15`, dan ambang `4/5` tercover konsisten di `/aturan`–`/kuis`. | Pengukuran efek belajar di kelas dibahas pada D.14. | **Layak dicentang** |
| **A.2** | Informasi dan konsep akurat | **PASS** | Uji otomatis `1–8` Simulasi, `16` kombinasi Sandbox, & bank `10` soal Kuis. | `simNumbers1to8Ok: true`, `sandboxAll16Ok: true`, kunci dan penjumlahan tiap soal akurat 100%. | Tidak ada deviasi numerik ditemukan. | **Layak dicentang** |
| **A.3** | Bahasa komunikatif dan mudah dipahami | **PASS** | Inspeksi teks UI & label satuan seluruh layar. | Kalimat sesuai SMP kelas VII; istilah `Boks • Kantong • Plastik` dan `1 biji jambu satuan` konsisten. | Penilaian gaya bahasa oleh guru mapel/bahasa disarankan saat review kelas. | **Layak dicentang** |
| **A.4** | Sumber referensi dicantumkan | **PASS** *(dengan catatan URL Pixabay)* | Inspeksi Modal Kredit, `docs/ASSET_CREDITS.md`, hash SHA-256 audio, & konfirmasi pengembang. | **11 audio Pixabay (kreator, judul, ID, SHA-256, Pixabay Content License)**, font **SIL OFL 1.1**, `lucide-react` ISC, atribusi **SVG & 3 gambar latar PNG berbantuan AI generatif** sesuai konfirmasi pengembang, serta **bibliografi Kemendikbudristek 2021 + CS Unplugged** tercantum. | 9 dari 11 tautan Pixabay memakai URL pencarian berbasis ID (`/search/<ID>/`) karena Cloudflare `HTTP 403` memblokir verifikasi halaman permalink oleh headless browser; platform AI/lisensi PNG tidak disebut pengembang. | **Layak dicentang** *(cantumkan catatan keterbatasan verifikasi URL Pixabay HTTP 403 bila diminta di LKM)* |
| **B.5** | Tampilan visual konsisten | **PASS** | Inspeksi visual `docs/final-product/01..08.png` + cek `30` kombinasi viewport. | Tema Rounded Neo-Brutalism seragam; kontrol audio di header tidak lagi tumpang-tindih di mobile. | Screenshot final diambil di Chromium desktop/mobile simulasi. | **Layak dicentang** |
| **B.6** | Gambar memiliki kualitas baik | **PASS** | Inspeksi screenshot & pengecekan dimensi PNG (`1672×941`, `2172×724`) + SVG. | Gambar latar tajam, aset ada di `src/assets/`, SVG wadah bersih tanpa teks kecil meluber. | Uji tampilan langsung lewat proyektor LCD kelas belum dilakukan. | **Layak dicentang** |
| **B.7** | Teks mudah dibaca | **PASS** | Ukur kontras CSS via script + audit font lokal `@fontsource`. | Kontras `7.63:1`, `7.66:1`, dan `4.55:1` (semua ≥ `4.5:1` WCAG AA); teks ≥ `12px`. | Keterbacaan jarak jauh di ruang kelas bergantung pada kalibrasi proyektor. | **Layak dicentang** |
| **B.8** | Audio jelas dan tidak mengganggu | **PARTIAL** | Audit metrik 11 MP3 + uji Web Audio API & offline cache (`test-qc.mjs`). | Di **build lokal**: autoplay, BGM lembut `0.25×X`, trim jeda awal, `0` clipping/overlap, mute & offline cache **PASS**. Namun **production live masih build lama** & **uji dengar manusia belum dilakukan**. | Pengujian otomatis tidak mengukur kenyamanan dengar di speaker fisik/headset. | **Centang setelah deploy production dan uji dengar manusia di speaker/headset** |
| **C.9** | Semua tombol berfungsi | **PASS** | Uji klik & keyboard Playwright pada seluruh rute build lokal. | Seluruh tombol (Kredit, Mulai, Navigasi, `1–8`, Jeda/Lanjut, Ulangi, 16 saklar, Reset, Cek Jawaban, Main Lagi, Selesai, Mute) berfungsi. | Berlaku pada build lokal terkini; production menunggu deploy ulang. | **Layak dicentang (setelah deploy)** |
| **C.10** | Navigasi berjalan dengan baik | **PASS** | Uji alur `/ -> /aturan -> /simulasi -> /sandbox -> /kuis -> /` online & offline. | Navigasi maju-mundur, `ProgressBar`, `_redirects`, dan fallback offline SW berjalan lancar. | Diuji pada `vite preview`; verifikasi ulang rute langsung di Cloudflare Pages pascadeploy. | **Layak dicentang (setelah deploy)** |
| **C.11** | Tidak terdapat error sistem | **PASS** | Monitoring console, JS error, network ≥ 400, & unhandled rejection. | Build lokal: `0` error di seluruh skenario; production beranda awal: `0` console error. | Sub-rute versi terbaru baru akan teruji live setelah deploy. | **Layak dicentang (smoke check pascadeploy)** |
| **C.12** | Media kompatibel dengan perangkat sasaran | **PASS** | Uji `6` viewport (`360×800`–`1920×1080`) + uji **offline PWA penuh 5 rute**. | `30/30` kombinasi bebas overflow/overlap; `/`, `/aturan`, `/simulasi`, `/sandbox`, `/kuis` + font/gambar/audio jalan saat offline. | Firefox & WebKit tidak terpasang di mesin uji; PC fisik lab sekolah belum diuji langsung. | **Layak dicentang** *(disarankan cek 1× di browser lab)* |
| **D.13** | Aktivitas belajar jelas | **PASS** | Walkthrough berurutan 4 tahap dari Beranda hingga Papan Skor. | Alur terstruktur: Aturan (3 langkah) -> Simulasi (`1–8`, Jeda/Lanjut) -> Ruang Bebas (`8-4-2-1`) -> Kuis (5 soal acak). | Observasi langsung tanpa pendampingan guru belum dilakukan. | **Layak dicentang** |
| **D.14** | Media mendukung tujuan pembelajaran | **PASS** *(Desain)* | Matriks keselarasan 3 tujuan + uji stratifikasi kuis + laporan uji coba awal pengembang. | Ketiga tujuan belajar selaras dengan fitur & evaluasi terstratifikasi; didukung uji coba terbimbing pengembang pada 1 peserta kelas II SD (menjawab benar). | **Belum diuji secara empiris** kepada siswa kelas VII SMPN 4 Singaraja (tanpa pre/post-test). | **Layak dicentang untuk kesesuaian desain media** *(jelaskan batasan uji lapangan)* |
| **D.15** | Interaksi memberikan umpan balik | **PASS** | Uji respon real-time Sandbox & `FeedbackBanner` Kuis. | Papan rumus & bit langsung berubah saat saklar diklik; Kuis memberi banner hijau/merah + rincian nilai tempat + SFX. | Tidak ada keterbatasan teknis berarti pada build lokal. | **Layak dicentang** |
| **D.16** | Evaluasi dapat digunakan | **PASS** | Uji 3 skenario skor (`5/5`, `4/5`, `2/5`) & stratifikasi 3 sesi kuis acak. | Status `LULUS MISI!` (`≥ 4/5`) & `AYO COBA LAGI!` (`< 4/5`), `StarRating`, ringkasan soal 1–5, & `Main Lagi` berfungsi utuh. | Pengujian otomatis menyimulasikan input jawaban lewat skrip Playwright. | **Layak dicentang** |

---

## 9. Daftar Kendala & Pemeriksaan Manual yang Tersisa

### A. Keterbatasan Teknis yang Tersisa
1. **Verifikasi Permalink 9 Audio Pixabay (`HTTP 403`):** Proteksi Cloudflare memblokir pemeriksaan halaman individual Pixabay melalui headless browser, sehingga 9 dari 11 tautan audio memakai URL pencarian berbasis ID (`/search/<ID>/`). *(Kreator, judul, ID aset, serta kecocokan SHA-256 terhadap unduhan asli tetap akurat dan dipertahankan; pengembang dapat membuka tautan tersebut di browser reguler bila ingin menyalin permalink slug secara manual.)*
2. **Lingkungan Lintas Browser & Production Live:** `firefox` dan `webkit` tidak terpasang di mesin uji, dan versi `https://belajarbiner.sumestawsome.xyz/` masih menjalankan build lama sebelum Anda mengizinkan deployment.

### B. Pemeriksaan Manual yang Perlu Dilakukan Pengembang
1. **Uji dengar manusia** pada musik latar & SFX memakai laptop, speaker proyektor kelas, dan headset (panduan pada Bagian 4.C).
2. **Tinjauan/uji coba terbatas** oleh dosen pembimbing atau guru Informatika + siswa kelas VII SMP Negeri 4 Singaraja (karena uji coba awal baru dilakukan pada 1 adik kelas II SD).
3. **Pelaksanaan `git push origin main` dan pemantauan deployment** secara manual oleh Anda setelah siap memublikasikan build terbaru.

---

## 10. Kesiapan Deployment ke Cloudflare Pages (`https://belajarbiner.sumestawsome.xyz`)

| Pemeriksaan Kesiapan | Status | Bukti Teknis |
| :--- | :---: | :--- |
| Build produksi berhasil | **SIAP** | `npm run build` selesai bersih dalam `836ms`. |
| Kelengkapan folder `dist/` | **SIAP** | `42` file (`9,10 MB`): `index.html`, `assets/`, `fonts/`, `sounds/`, `og-image.png`, `favicon.svg`, `site.webmanifest`, `robots.txt`, `sitemap.xml`, `_redirects`, `sw.js`, `workbox-9c191d2f.js`. |
| Routing SPA sub-rute (`/aturan`, dll.) | **SIAP** | `dist/_redirects` berisi `/*    /index.html   200` + Workbox `navigateFallback: '/index.html'`. |
| Pembaruan Service Worker aman | **SIAP** | `vite.config.js` memakai `registerType: 'autoUpdate'`, `cleanupOutdatedCaches: true`, dan `src/main.jsx` memanggil `registerSW({ immediate: true })` sehingga pengguna lama tidak terjebak cache usang setelah deploy. |
| Kebersihan aset & keamanan | **SIAP** | `reference-assets/` (audio mentah Pixabay & 4 PNG versi lama) serta `tantangan-biner.zip` dikecualikan lewat `.gitignore` dan tidak ikut ke `dist/`; tidak ada file `.env` atau kredensial di repositori. |

**Langkah Deployment Manual (Dilakukan Pengembang Saat Siap Publikasi):**
1. Pastikan seluruh perubahan lokal sudah diperiksa (`git log -1`).
2. Jalankan perintah push dari terminal Anda sendiri: `git push origin main`.
3. Tunggu Cloudflare Pages menyelesaikan build (`npm run build`, output directory `dist`).
4. Buka `https://belajarbiner.sumestawsome.xyz/` dengan hard-reload, lalu lakukan cek cepat tombol **Kredit**, audio saat klik **Mulai Sekarang**, dan kuis acak.
