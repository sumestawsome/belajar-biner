# Laporan Quality Control & Pengujian Produksi Media Pembelajaran

- **Nama Produk:** Tantangan Kartu Biner 4-Bit (*Misi Kemas Jambu*)
- **URL Production:** `https://belajarbiner.sumestawsome.xyz`
- **Sasaran Pengguna:** Peserta didik kelas VII SMP Negeri 4 Singaraja (usia 12–13 tahun)
- **Tujuan Pembelajaran:** Memahami konsep bilangan biner 4-bit dan konversinya ke desimal dengan ketuntasan minimal 4 dari 5 soal benar
- **Tanggal Audit:** 9 Desember 2026
- **Lingkungan Pengujian:**
  - **Build Lokal (Setelah Perbaikan):** Vite `v8.4.1` + React `19.3.1` + Tailwind CSS `v4.3.5` + `vite-plugin-pwa`, dijalankan melalui `vite preview` (`http://localhost:4181`) dengan Chromium via pustaka `playwright` v1.65.2 (`npm test` -> `test-qc.mjs`).
  - **Production Live:** `https://belajarbiner.sumestawsome.xyz/` diakses langsung melalui Chromium.
  - **Catatan Alat Uji:** Server *Playwright MCP* tidak terdaftar pada konfigurasi MCP sesi ini, sehingga seluruh pengujian browser nyata dilakukan langsung menggunakan runner `playwright` (Chromium) di workspace proyek.

---

## 1. Ringkasan Kondisi Awal Website

1. **Perbedaan antara Workspace Lokal dan Production Live (`https://belajarbiner.sumestawsome.xyz`):**
   - Versi production live masih menjalankan build lama (sebelum perbaikan bug audio lanjutan, tombol **Kredit**, bundel font luring, maupun pengacakan 10 soal kuis). Terbukti dari pemeriksaan live bahwa `#credits-btn` belum ada, `data-audio-active` belum ada, dan ikon speaker menampilkan status aktif (`data-muted="false"`) padahal `AudioContext` dalam keadaan `suspended` (`ambientLoopActive: false`, `gameBgmActive: false`).
2. **Kondisi Kode Lokal Sebelum Audit Akhir:**
   - Terdapat perubahan lanjutan yang sempat tertunda: aset PNG beranda sudah dipindahkan ke `src/assets/`, tetapi `LandingPage.jsx` masih mengimpor `../../assets/*.png` yang tidak lagi ada.
   - `package.json` memiliki skrip `"test": "node test-visual.mjs"` yang merujuk file uji statis lama (`index.html` via `file://`).
   - Tombol kontrol audio `#audio-mute-btn` pada halaman permainan menggunakan posisi `fixed bottom-4 left-4` yang pada pemeriksaan visual mobile (`390×844`) menutupi label tombol `OFF` pada kartu **Plastik (2)**.
   - Kontras tombol primer `#FF8F00` dan tombol hijau `#22C55E` masih memakai teks putih (rasio kontras < `4.5:1`), serta label Zona 2 simulasi memakai singkatan `0B • 0K • 0P`.

---

## 2. Akar Permasalahan Bug Musik

Berdasarkan inspeksi kode aktual pada `src/utils/soundManager.js`, `src/components/AudioControlButton.jsx`, `src/App.jsx`, dan `src/pages/LandingPage.jsx`:

1. **Ketidaksinkronan Indikator Tombol Musik dengan Status Audio Sebenarnya:**
   `AudioControlButton.jsx` sebelumnya hanya membaca `status.muted` dari `localStorage` (`false` secara bawaan). Ketika browser memblokir *autoplay* pada kunjungan pertama tanpa riwayat interaksi (`AudioContext.state === 'suspended'`), `AudioControlButton` tetap menampilkan ikon speaker aktif (`Volume2`) meski `ambientLoopNode` maupun `gameBgmNode` belum memutar suara sama sekali.
2. **Event Aktivasi Gestur & Penguncian Stream Asinkron:**
   - `attachUnlockListeners()` sebelumnya hanya memantau `pointerdown` dan `keydown`. Di sebagian kebijakan browser yang lebih ketat, `pointerdown` belum selalu dianggap aktivasi user penuh dibanding `click` / `touchend`, sehingga audio baru aktif setelah pengguna mengeklik `#audio-mute-btn` dua kali (mematikan lalu menghidupkan kembali).
   - Selain itu, `toggleMute()` langsung membalik `muted` menjadi `true` pada klik pertama meskipun masalah sebenarnya hanyalah `AudioContext` yang masih `suspended`.
   - `startLandingStreams()` dan `startGameBgmStream()` tidak memanggil `this.notify()` setelah `AudioBufferSourceNode` dibuat di dalam promise asinkron, dan belum memiliki lock `ambientStarting` / `gameBgmStarting` untuk mencegah antrean ganda saat `RouteMetaSync` dan handler klik memanggil `enterGameMode()` berdekatan.

---

## 3. Daftar File dan Kode yang Diperbaiki

| File | Ringkasan Perbaikan |
| :--- | :--- |
| [src/utils/soundManager.js](file:///d:/Download/tantangan-biner/src/utils/soundManager.js) | Menambahkan listener aktivasi `click`, `touchend`, `pointerdown`, `keydown`; menambahkan handler `ctx.onstatechange`; memanggil `this.notify()` saat stream aktif; menambah flag pengunci `ambientStarting` & `gameBgmStarting` agar BGM tidak ganda; memastikan `toggleMute()` saat `suspended` mengaktifkan audio terlebih dulu; membungkus promise audio dalam `.catch()` aman (nol *unhandled rejection*); menghormati status `muted` dari `localStorage`. |
| [src/components/AudioControlButton.jsx](file:///d:/Download/tantangan-biner/src/components/AudioControlButton.jsx) | Menyelaraskan ikon `VolumeX`/`Volume2`, `aria-label`, `aria-pressed`, dan atribut `data-audio-active` + `data-context-state` dengan status nyata `AudioContext`; menambah varian `inline` di header halaman belajar agar bebas overlap di mobile. |
| [src/pages/LandingPage.jsx](file:///d:/Download/tantangan-biner/src/pages/LandingPage.jsx) | Memperbaiki path impor gambar latar ke `../assets/*.png`; menambahkan tombol **Kredit** (`#credits-btn`) dan modal **Kredit & Rujukan Materi** (lisensi font OFL, keterangan aset, rujukan Informatika SMP Kelas VII & *CS Unplugged*). |
| [src/App.jsx](file:///d:/Download/tantangan-biner/src/App.jsx) | Mengubah `<MotionConfig reducedMotion="user">` agar menghormati preferensi aksesibilitas OS. |
| [src/pages/RulesIntroPage.jsx](file:///d:/Download/tantangan-biner/src/pages/RulesIntroPage.jsx) | Memperbaiki arah badge urutan mobile menjadi konsisten `8 Boks ← ×2 4 Kantong ← ×2 2 Plastik ← ×2 1 Biji`; memperjelas label `1 biji jambu satuan`; menaruh `<AudioControlButton inline />` di header. |
| [src/pages/SimulationPage.jsx](file:///d:/Download/tantangan-biner/src/pages/SimulationPage.jsx) | Menambahkan tombol **Jeda / Lanjut** (`#toggle-autoplay-btn`); mengubah singkatan Zona 2 menjadi `Boks • Kantong • Plastik`; menaikkan label wadah dari `11px` ke `12px`; memindahkan kontrol audio ke header. |
| [src/pages/SandboxPage.jsx](file:///d:/Download/tantangan-biner/src/pages/SandboxPage.jsx) | Memindahkan `<AudioControlButton inline />` ke sticky header agar tidak menutupi kartu wadah pada mobile. |
| [src/pages/QuizPage.jsx](file:///d:/Download/tantangan-biner/src/pages/QuizPage.jsx) | Memperluas bank soal menjadi 10 soal (konsep saklar ON/OFF, biner→desimal, dan menyusun kartu angka ≥ 9) serta mengacak 5 soal tiap sesi dan saat **Main Lagi** ditekan; memindahkan `<AudioControlButton inline />` ke header. |
| [src/components/ui/Button.jsx](file:///d:/Download/tantangan-biner/src/components/ui/Button.jsx), [IconButton.jsx](file:///d:/Download/tantangan-biner/src/components/ui/IconButton.jsx), [ContainerCard.jsx](file:///d:/Download/tantangan-biner/src/components/ui/ContainerCard.jsx), [FormulaBoard.jsx](file:///d:/Download/tantangan-biner/src/components/ui/FormulaBoard.jsx), [FeedbackBanner.jsx](file:///d:/Download/tantangan-biner/src/components/ui/FeedbackBanner.jsx), [Badge.jsx](file:///d:/Download/tantangan-biner/src/components/ui/Badge.jsx), [BinaryDigit.jsx](file:///d:/Download/tantangan-biner/src/components/ui/BinaryDigit.jsx), [Text.jsx](file:///d:/Download/tantangan-biner/src/components/ui/Text.jsx), [Divider.jsx](file:///d:/Download/tantangan-biner/src/components/ui/Divider.jsx) | Meningkatkan kontras warna teks `#2B1400` pada tombol `#FF8F00`/`#22C55E` dan bar `ON`, menggelapkan `0` nonaktif papan rumus ke `#64748B`, menaikkan ukuran teks kartu minimum ke `12px–16px`, serta menghapus `<text>` kecil di dalam SVG `Boks` dan `Kantong`. |
| [index.html](file:///d:/Download/tantangan-biner/index.html), [src/main.jsx](file:///d:/Download/tantangan-biner/src/main.jsx), [vite.config.js](file:///d:/Download/tantangan-biner/vite.config.js), [package.json](file:///d:/Download/tantangan-biner/package.json) | Memasang `@fontsource/nunito` dan `@fontsource/jetbrains-mono` luring, menghapus link Google Fonts eksternal, mengonfigurasi `vite-plugin-pwa` (Workbox pre-cache 52 aset, batas 5 MiB, `navigateFallback: '/index.html'`), dan mengganti `npm test` ke `node test-qc.mjs`. |

---

## 4. Hasil Functional Testing

Pengujian fungsional dilakukan melalui Chromium pada build lokal (`npm run build` sukses dalam `812ms` + PWA pre-cache `52 entries / 9284.41 KiB`) dengan hasil seluruh pengujian lolos:

| Fitur / Alur Uji | Hasil (Build Lokal) | Perbandingan Versi Production (`https://belajarbiner.sumestawsome.xyz`) |
| :--- | :--- | :--- |
| Beranda (`/`) & Modal Kredit | **PASS** — Seluruh lapisan muncul halus; tombol **Kredit** membuka dan menutup modal rujukan dengan benar. | Production memuat HTTP 200 tanpa error console, namun **belum** memiliki tombol Kredit maupun bundel luring terbaru. |
| Tombol **Mulai Sekarang** -> `/aturan` | **PASS** — Berpindah rute tanpa error dan langsung memicu audio & musik latar game. | Rute dasar berfungsi di production, tetapi bug indikator audio masih muncul pada sesi pertama. |
| Pengenalan Aturan (`/aturan` Sub-Langkah 1–3) | **PASS** — Persamaan wadah, urutan mobile `8 → 4 → 2 → 1`, dan saklar biner `ON/OFF` berfungsi. | Versi production masih menampilkan urutan badge mobile `1 → 8`. |
| Simulasi Bertahap (`/simulasi`) angka `1–8` | **PASS** — Seluruh angka `1` (`0001`) s.d. `8` (`1000`) tepat, Zona 2 berlabel penuh, **Jeda/Lanjut** dan **Ulangi Animasi** berfungsi. | Versi production belum memiliki tombol **Jeda/Lanjut** dan masih memakai singkatan `B • K • P`. |
| Ruang Simulasi Bebas (`/sandbox`) `0000–1111` | **PASS** — Seluruh **16 kombinasi** (`0000` = `0` sampai `1111` = `15`), sinkronisasi dua arah saklar kartu & `FormulaBoard`, serta **Reset (0000)** akurat 100%. | Sama secara logika konversi dasar; build lokal memiliki kontras label & tombol yang telah diperbaiki. |
| Kuis Evaluasi (`/kuis`) 3 Skenario | **PASS** — Bank 10 soal teracak menjadi 5 soal berbeda antar sesi; skenario **5/5 (`LULUS MISI!`)**, **4/5 (`LULUS MISI!` + koreksi soal salah)**, dan **2/5 (`AYO COBA LAGI!`)** lolos; **Main Lagi** & **Selesai** (`/`) berfungsi. | Versi production masih menggunakan 5 soal statis dan belum menyertakan soal konsep saklar ON/OFF tambahan. |
| Console / Network / JS Exceptions | **PASS** — `0` console error, `0` page error, `0` failed requests, `0` unhandled rejection. | Production: `0` console error saat kunjungan beranda awal. |

---

## 5. Hasil Responsive & Accessibility Testing

### A. Pengujian 6 Ukuran Viewport × 5 Rute (30 Kombinasi)
Pengujian dijalankan pada `1920×1080`, `1366×768`, `1024×768`, `768×1024`, `390×844`, dan `360×800` untuk rute `/`, `/aturan`, `/simulasi`, `/sandbox`, dan `/kuis`:
- **Horizontal Overflow (`scrollWidth > innerWidth`):** `false` pada seluruh 30 kombinasi.
- **Fit 1 Layar di Beranda (`/`):** `true` pada keenam ukuran layar tanpa perlu scroll vertikal.
- **Overlap Tombol Audio / Header / Kartu:** Sempat ditemukan tombol audio menimpa kartu **Plastik** di mobile pada audit screenshot awal (`08-mobile-390-sandbox.png` versi lama), lalu diperbaiki dengan menempatkan `<AudioControlButton inline />` ke dalam sticky header. Setelah regresi, seluruh 30 kombinasi bernilai `overlapHeader: false` dan `overlapStart: false`.

### B. Pengujian Aksesibilitas, Kontras, & Mode Offline
- **Rasio Kontras WCAG AA (≥ 4.5:1) di Build Lokal:**
  - Tombol Primer (`#2B1400` di atas `#FF8F00`): **`7.63:1`** (PASS)
  - Tombol Sukses (`#2B1400` di atas `#22C55E`): **`7.66:1`** (PASS)
  - Bar `ON (1)` Kartu Wadah (`#2B1400` di atas `#FF8F00`): **`7.63:1`** (PASS)
  - Angka `0` Nonaktif Papan Rumus (`#64748B` di atas `#F8FAFC`): **`4.55:1`** (PASS)
- **Navigasi Keyboard (`Tab` & `Enter`) dan Mode Audio Mati:** Mengaktifkan saklar kartu di `/sandbox` memakai `Enter` saat suara dibisukan menghasilkan `1000` (`8 jambu`) tanpa hambatan.
- **Pengujian Mode Offline Nyata (`context.setOffline(true)`):** Setelah `sw.js` aktif (`swRegistered: true`), browser diputus dari jaringan dan tetap mampu memuat ulang `/` serta membuka `/sandbox` dan `/kuis` secara luring (`offlineRoutesOk: true`, `offlineError: null`). *(Catatan: pengujian menggunakan `vite preview` + Chromium PWA cache; tetap perlu diuji pada browser PC lab sekolah setelah deploy).*

---

## 6. Hasil Pengujian Audio

Pengujian dilakukan pada konteks browser Chromium **tanpa** flag `--autoplay-policy=no-user-gesture-required` untuk menyimulasikan sesi baru siswa:
1. **Sebelum Interaksi Pertama di Sesi Baru:** `ctxState` terbaca `"suspended"`, 11 berkas `.mp3` berhasil dimuat (`loaded11: true`), dan indikator `#audio-mute-btn` jujur menampilkan status nonaktif (`data-audio-active="false"`).
2. **Saat Tombol "Mulai Sekarang" Ditekan:** Gestur klik langsung mengubah `ctxState` menjadi `"running"`, memicu `click-start`, menghentikan ambient beranda (`ambientStopped: true`), memutar `music-game-loop` (`gameBgmActive: true`), dan memperbarui indikator menjadi aktif (`data-audio-active="true"`).
3. **Preferensi Mute Tersimpan:** Setelah tombol speaker diklik menjadi bisu (`localStorage`), halaman dimuat ulang dan tombol **Mulai Sekarang** ditekan kembali; status tetap `muted: true`, `gameBgmActive: false`, `ambientLoopActive: false`, `audioPlaying: false`.
4. **Kalibrasi Buffer Web Audio:** Seluruh 11 file memiliki `trimStart` dan `trimEnd` otomatis (mis. `swish-kemas.mp3` dipangkas `468.5ms` jeda hening awal) serta `0` *unhandled promise rejection*.

---

## 7. Tabel Hasil Pemeriksaan 16 Indikator Quality Control

| No | Indikator QC | Status | Metode Pengujian | Bukti / Temuan | Alasan Penilaian | Rekomendasi LKM |
| :---: | :--- | :---: | :--- | :--- | :--- | :--- |
| **A.1** | Materi sesuai tujuan pembelajaran | **PASS** | Inspeksi konten & alur 4 layar vs tujuan pembelajaran biner 4-bit (ketuntasan ≥ 4/5). | Materi membahas wadah `8-4-2-1`, biner `1/0`, konversi desimal-biner `0–15`, dan kuis 5 soal berambang `4/5`. | Cakupan materi pada aplikasi sesuai tujuan pembelajaran informatika kelas VII (catatan: efektivitas ke siswa diuji di D.14). | Layak dicentang (dengan tinjauan RPP oleh guru). |
| **A.2** | Informasi dan konsep akurat | **PASS** | Uji otomatis 1–8 di Simulasi, 16 kombinasi `0000–1111` di Sandbox, dan 10 soal Bank Kuis. | `simNumbers1to8Ok: true`, `sandboxAll16Ok: true`, seluruh kunci & penjelasan nilai tempat konsisten. | Seluruh perhitungan biner 4-bit dan nilai tempat `8-4-2-1` akurat 100%. | Layak dicentang. |
| **A.3** | Bahasa komunikatif dan mudah dipahami | **PASS** | Review teks antarmuka seluruh layar & konsistensi istilah satuan. | Kalimat instruksi ringan untuk usia 12–13 tahun; singkatan `B/K/P` & ambiguitas "buah vs biji jambu" sudah diperjelas. | Istilah seragam, instruksi ringkas, dan tidak kaku. | Layak dicentang (bisa dikonfirmasi guru bahasa/mapel). |
| **A.4** | Sumber referensi dicantumkan | **PARTIAL** | Inspeksi modal Kredit di Beranda dan isi berkas proyek (`public/fonts/OFL.txt`, kode, audio). | Font OFL (*Dela Gothic One*, *Nunito*, *JetBrains Mono*) & rujukan *Informatika SMP Kelas VII* / *CS Unplugged* tercantum. Sumber/lisensi asli pihak ketiga untuk 3 gambar latar PNG & 11 MP3 **belum diverifikasi penulis**. | Aplikasi sudah memiliki Modal Kredit, tetapi asal lisensi spesifik gambar latar & file audio harus diisi jujur oleh penulis sebelum pengumpulan akhir. | Jangan centang penuh sebelum penulis melengkapi daftar sumber/lisensi gambar latar & audio di Modal Kredit / LKM. |
| **B.5** | Tampilan visual konsisten | **PASS** | Inspeksi visual 11 screenshot desktop & mobile serta cek 30 kombinasi viewport. | Tema Rounded Neo-Brutalism seragam, `overflowX: false`, dan tombol audio di header tidak bertumpuk. | Konsistensi visual dan tata letak terverifikasi pada tangkapan layar terbaru. | Layak dicentang. |
| **B.6** | Gambar memiliki kualitas baik | **PASS** | Inspeksi visual screenshot Beranda, Aturan, Simulasi, Sandbox, Kuis, & `vite build`. | PNG latar tersimpan di `src/assets/`, SVG wadah bersih tanpa teks kecil meluber di dalam gambar. | Semua gambar termuat tajam dan proporsional di desktop maupun HP. | Layak dicentang. |
| **B.7** | Teks mudah dibaca | **PASS** | Pengukuran rasio kontras CSS (`test-qc.mjs`) & pengecekan ukuran font komponen UI. | Kontras tombol `7.63:1` & `7.66:1`, bar `ON` `7.63:1`, angka `0` papan rumus `4.55:1`; teks kartu ≥ `12px`; font bundel lokal `@fontsource`. | Memenuhi standar WCAG AA (≥ 4.5:1) dan aman untuk proyektor kelas. | Layak dicentang. |
| **B.8** | Audio jelas dan tidak mengganggu | **PARTIAL** | Uji Web Audio API Chromium (build lokal) & inspeksi production live. | Di build lokal: bug musik teratasi, volume BGM lembut (`0.25×X`), 11 SFX bebas jeda awal, mute berfungsi. **Namun**, versi production belum di-deploy ulang & kualitas suara pada speaker fisik lab belum didengar manusia. | Secara teknis lolos di lokal, tetapi masih butuh deploy ulang ke production serta uji dengar langsung di kelas. | Centang setelah deploy production dan cek dengar di speaker lab. |
| **C.9** | Semua tombol berfungsi | **PASS** | Uji klik & keyboard Playwright di seluruh rute (`test-qc.mjs`). | Tombol Kredit, Mulai Sekarang, Navigasi, Coba Saklar, Angka `1–8`, Jeda/Lanjut, Ulangi, 16 saklar Sandbox, Reset, Cek Jawaban, Main Lagi, Selesai, dan Mute berfungsi. | Seluruh tombol interaktif memberikan respons sesuai fungsinya. | Layak dicentang (setelah deploy). |
| **C.10** | Navigasi berjalan dengan baik | **PASS** | Uji perpindahan `/ -> /aturan -> /simulasi -> /sandbox -> /kuis -> /` serta fallback offline. | Seluruh rute terhubung bolak-balik, `ProgressBar` tahap `1/4` s.d. `4/4` akurat, `_redirects` & SW `navigateFallback` siap. | Alur navigasi maju, mundur, dan akses langsung sub-rute berjalan lancar. | Layak dicentang. |
| **C.11** | Tidak terdapat error sistem | **PASS** | Monitoring `console.error`, `pageerror`, HTTP ≥ 400, `unhandledrejection`, & `npm run build`. | Build lokal & `test-qc.mjs`: `0` console error, `0` page error, `0` missing asset, `0` unhandled rejection. | Bebas error runtime pada build lokal yang sudah diperbaiki. | Layak dicentang (lakukan smoke check setelah deploy). |
| **C.12** | Media kompatibel dengan perangkat sasaran | **PASS** | Uji 6 viewport (`360×800` s.d. `1920×1080`) + uji PWA offline Chromium (`setOffline(true)`). | Semua viewport lolos tanpa overflow; SW offline melayani `/`, `/sandbox`, `/kuis` (hanya diuji di Chromium, belum di Firefox/Safari/PC lab nyata). | Kompatibel lintas ukuran layar HP, tablet, laptop, dan mode offline PWA di Chromium. | Layak dicentang (disarankan cek cepat di browser lab komputer sekolah). |
| **C.13** | Aktivitas belajar jelas | **PASS** | Walkthrough alur 4 tahap belajar berurutan dari Beranda ke Kuis. | Tahap jelas: Aturan (3 sub-langkah) -> Simulasi Bertahap (+ Jeda) -> Ruang Bebas (`8-4-2-1`) -> Kuis (5 soal acak). | Struktur aktivitas terpandu dari pengenalan, demonstrasi, eksplorasi, hingga evaluasi. | Layak dicentang. |
| **C.14** | Media mendukung tujuan pembelajaran | **MANUAL REVIEW** | Analisis kesesuaian pedagogis vs tujuan pembelajaran siswa kelas VII SMPN 4 Singaraja. | Desain mendukung pemahaman nilai tempat biner melalui visual konkret & analogi wadah jambu, namun **uji lapangan langsung ke peserta didik belum dilakukan**. | Tidak boleh mengklaim efektivitas belajar secara empiris tanpa uji coba/penilaian guru dan siswa sasaran. | Membutuhkan tinjauan dosen/guru pamong & uji coba terbatas ke siswa. |
| **C.15** | Interaksi memberikan umpan balik | **PASS** | Uji input Sandbox dan jawaban benar/salah di QuizPage. | Perubahan saklar langsung memperbarui kode biner & penjumlahan; Kuis menampilkan `FeedbackBanner` hijau/merah + penjelasan perhitungan. | Umpan balik visual, tekstual, dan audio (saat unmute) langsung diterima pengguna. | Layak dicentang. |
| **C.16** | Evaluasi dapat digunakan | **PASS** | Uji 3 skenario hasil kuis (`5/5`, `4/5`, `2/5`) & acak bank 10 soal. | `5/5` dan `4/5` berstatus `LULUS MISI!`, `2/5` berstatus `AYO COBA LAGI!`, ringkasan diskusi soal 1–5 tampil, dan `Main Lagi` mengacak soal ulang. | Sistem evaluasi mandiri berjalan utuh dan siap dipakai mengukur ketuntasan `≥ 4/5`. | Layak dicentang. |

---

## 8. Bukti Screenshot dan Temuan Pengujian

Seluruh tangkapan layar bukti pengujian tersimpan di `docs/quality-control/`:

- [01-landing-credits-desktop.png](file:///d:/Download/tantangan-biner/docs/quality-control/01-landing-credits-desktop.png) — Beranda & Modal Kredit (`1366×768`) menampilkan rujukan materi dan lisensi font.
- [02-rules-step2-desktop.png](file:///d:/Download/tantangan-biner/docs/quality-control/02-rules-step2-desktop.png) — Layar Aturan Sub-Langkah 2/3 (`8-4-2-1`) dengan SVG wadah bersih tanpa teks meluber.
- [03-simulation-desktop.png](file:///d:/Download/tantangan-biner/docs/quality-control/03-simulation-desktop.png) — Layar Simulasi Bertahap dengan tombol **Jeda / Lanjut** dan label Zona 2 lengkap (`0 Boks • 0 Kantong • 1 Plastik`).
- [04-sandbox-1011-desktop.png](file:///d:/Download/tantangan-biner/docs/quality-control/04-sandbox-1011-desktop.png) — Ruang Simulasi Bebas kombinasi `1011 = 11` dengan kontras tinggi `#2B1400` dan tombol speaker di header.
- [05-quiz-score-5of5.png](file:///d:/Download/tantangan-biner/docs/quality-control/05-quiz-score-5of5.png) — Papan Skor Akhir `5/5 - LULUS MISI!` dari soal acak bank 10 soal.
- [06-quiz-score-retry.png](file:///d:/Download/tantangan-biner/docs/quality-control/06-quiz-score-retry.png) — Papan Skor Akhir `2/5 - AYO COBA LAGI!` (di bawah batas ketuntasan `4/5`).
- [07-mobile-390-landing.png](file:///d:/Download/tantangan-biner/docs/quality-control/07-mobile-390-landing.png) — Tampilan Beranda mobile `390×844` pas 1 layar.
- [08-mobile-390-sandbox.png](file:///d:/Download/tantangan-biner/docs/quality-control/08-mobile-390-sandbox.png) — Ruang Simulasi Bebas mobile `390×844` bersih tanpa overlap kartu setelah kontrol audio dipindah ke header.
- [09-mobile-390-kuis.png](file:///d:/Download/tantangan-biner/docs/quality-control/09-mobile-390-kuis.png) — Kuis mobile `390×844` dengan soal acak `11 biji jambu`.
- [10-desktop-1366-landing.png](file:///d:/Download/tantangan-biner/docs/quality-control/10-desktop-1366-landing.png) — Beranda laptop `1366×768` pas 1 layar.
- [11-production-live-desktop.png](file:///d:/Download/tantangan-biner/docs/quality-control/11-production-live-desktop.png) — Kondisi **production live** `https://belajarbiner.sumestawsome.xyz/` sebelum deploy ulang (masih menampilkan versi lama tanpa Kredit dan dengan ikon audio aktif saat `AudioContext` `suspended`).

---

## 9. Daftar Kendala yang Masih Tersisa

1. **Versi Production Live Belum Diperbarui:** Domain `https://belajarbiner.sumestawsome.xyz` masih melayani kode lama karena deployment production sengaja ditahan menunggu persetujuan Anda.
2. **Keterbatasan Bukti Lisensi Aset Gambar Latar & Audio:** Asal sumber pihak ketiga/lisensi untuk 3 gambar latar (`Underwater Flower Light Rays.png`, `Pineapple House on a Grassy Hill.png`, `Vibrant Underwater Coral Border.png`) dan 11 berkas `.mp3` di `public/sounds/` tidak tercatat dalam repositori sehingga tidak dapat diklaim sebagai CC0/CC-BY tanpa konfirmasi pemilik aset.
3. **Cakupan Browser & Hardware Fisik:** Pengujian otomatis dilakukan dengan Chromium headless di Windows; belum diuji langsung di Firefox, Safari/iOS, serta PC/proyektor laboratorium komputer SMP Negeri 4 Singaraja.
4. **Playwright MCP Server:** Tidak aktif pada konfigurasi sesi, sehingga eksekusi browser dilakukan via skrip Playwright lokal (`test-qc.mjs`).

---

## 10. Daftar Indikator yang Membutuhkan Pemeriksaan Manual

1. **Indikator A.4 (Sumber Referensi):** Lengkapi dan verifikasi sumber serta jenis lisensi asli untuk 3 gambar latar laut dan 11 file audio `.mp3` pada modal Kredit di [src/pages/LandingPage.jsx](file:///d:/Download/tantangan-biner/src/pages/LandingPage.jsx).
2. **Indikator B.8 (Kejelasan Audio):** Dengarkan langsung pemutaran musik latar dan SFX lewat speaker proyektor/headset lab untuk memastikan tingkat kekerasan suara sudah pas di ruang kelas, serta lakukan uji ulang setelah deploy production.
3. **Indikator D.14 (Dukungan Tujuan Pembelajaran):** Lakukan uji coba/review pedagogis bersama dosen pengampu atau guru Informatika SMP Negeri 4 Singaraja dan peserta didik kelas VII.

---

## 11. Kesimpulan Kesiapan Media untuk Pengumpulan UAS

Pada **build lokal terkini (`dist/`)**, seluruh bug teknis utama—termasuk bug indikator/aktivasi musik latar pada sesi browser baru, path aset gambar, tombol Jeda/Lanjut simulasi, pengacakan 10 soal kuis, kontras warna WCAG AA, bundel font luring, dukungan offline PWA Service Worker, dan overlap tombol audio di mobile—telah **diperbaiki dan lolos uji regresi penuh dengan 0 error**.

Media dinilai **siap secara teknis** untuk pengumpulan UAS setelah Anda:
1. Menyetujui & melakukan deploy ulang build terbaru ke Cloudflare Pages (`https://belajarbiner.sumestawsome.xyz`), dan
2. Mengisi catatan sumber/lisensi asli gambar latar & berkas audio (Indikator A.4) serta meminta tinjauan manual dosen/guru untuk kesesuaian pembelajaran (Indikator D.14).

---

## 12. Checklist Akhir Pengisian LKM Tahap Produksi

- [x] Materi mencakup tujuan konversi biner 4-bit (`8-4-2-1`) ke desimal dengan ketuntasan `≥ 4/5`.
- [x] Akurasi matematis terverifikasi (`1–8` simulasi bertahap, `0000–1111` = `0–15` sandbox, 10 bank soal kuis).
- [x] Bahasa komunikatif dan istilah `Biji` / `buah jambu` konsisten.
- [ ] **[Manual]** Lengkapi sumber & lisensi asli 3 gambar latar PNG dan 11 file `.mp3` (font OFL & buku rujukan sudah tercantum).
- [x] Tampilan visual konsisten di 6 ukuran layar (`360×800` s.d. `1920×1080`) tanpa overflow maupun elemen bertumpuk.
- [x] Kualitas gambar & SVG bersih tanpa teks kecil meluber.
- [x] Kontras warna tombol/teks memenuhi WCAG AA (`≥ 4.5:1`) dan font dibundel luring (`@fontsource`).
- [ ] **[Manual + Deploy]** Deploy ulang production agar perbaikan bug audio aktif di `belajarbiner.sumestawsome.xyz`, lalu cek audio langsung di speaker kelas.
- [x] Semua tombol, navigasi 4 tahap, kontrol keyboard (`Tab` + `Enter`), dan mode offline PWA teruji tanpa error di build lokal.
- [x] Aktivitas belajar, umpan balik benar/salah, dan evaluasi acak 5 soal (`5/5`, `4/5`, `2/5`) berjalan sesuai desain.
- [ ] **[Manual]** Tinjauan pedagogis / uji coba kepada guru atau siswa kelas VII SMP Negeri 4 Singaraja.
