# Product Brief — Doa & Dzikir Anak

## Product Statement
Aplikasi membantu anak menghafal doa dan dzikir sesuai sunnah dengan tampilan adaptif berdasarkan kemampuan membaca Arabic.

Core loop:
**Baca → Ikuti → Ulangi → Kurangi Bantuan → Recall → Murajaah → Amalkan**

## Target
- PAUD, ±3–6 tahun: belum membaca, belajar dari suara dan gambar bersama pendamping
- SD awal, ±6–9 tahun: mulai membaca sendiri
- Orang tua
- Homeschooling
- Siswa sekolah Islam/TPQ

## Jenjang
Pendamping memilih jenjang untuk setiap anak dan bisa menggantinya kapan saja lewat "Keluar" di rumah. Catatan hafalan tidak hilang.

| | PAUD | SD awal |
|---|---|---|
| Yang membaca | pendamping atau rekamannya | anak |
| Teks wajib baca untuk anak | tidak ada | satu kalimat pendek per layar, minimal 19px |
| Langkah doa baru | Dengar → Kapan → Arti (atau Kalimatnya sama) → Bisa → Nyalakan lampu | Mulai → Ketuk arti → Cocokkan → Kurangi bantuan → Bagaimana tadi → Nyalakan lampu |
| Yang menilai | pendamping | anak, tiga pilihan |

Doa yang sudah pernah lancar memakai langkah lebih sedikit, dan doa yang sudah hafal langsung diminta dari ingatan.

## Reading Assistance
Tiga level di bawah menjadi tiga tingkat bantuan di latihan SD awal: Arab dan Latin, Arab saja, Tanpa teks. Di PAUD, Latin adalah contekan pendamping. Di halaman baca, ketiganya tetap bisa diatur.

### Level A — Belum Lancar Arabic
- Latin sangat besar
- Arabic tetap muncul di bawah
- arti opsional
- petunjuk warna ON

### Level B — Mulai Membaca
- Arabic besar
- Latin lebih kecil
- arti opsional

### Level C — Sudah Membaca
- Arabic sangat dominan
- Latin default OFF tetapi dapat diaktifkan
- arti opsional

## Aturan Latin
Tidak ada Latin-only mode. Latin adalah scaffolding.

## Color Reading Flow
Warna digunakan untuk visual chunking dan urutan baca, bukan klaim psikologi warna. Gunakan 3–5 visual groups yang tenang. Empat warna potongan selalu berpasangan dengan bentuk: lingkaran, segitiga, persegi, segi enam.

## Tampilan Wajib Setiap Doa
- judul
- Arabic
- Latin
- arti
- sumber/referensi
- grup/kategori
- tags jika tersedia

Sumber tetap tersedia pada child screen, minimal melalui label `Sumber` yang dapat dibuka.

## Empat Momen Paham
1. **Kapan**: gambar ruangan dan tebak gambar menghubungkan doa dengan saatnya.
2. **Arti**: terjemahan dari katalog, untuk SD awal dibagi per potongan tanpa mengubah satu huruf pun.
3. **Kenal**: kata yang sudah dipelajari di doa lain menyala di doa baru.
4. **Bisa**: diucapkan tanpa contoh, dengan bantuan satu ketukan jauhnya.

## Mode Belajar
### Baca
Arabic/Latin sesuai level, arti toggle, sumber tersedia.

### Hafal
Progressive hiding, hint, pengulangan manual, recall.

### Murajaah
Daftar doa yang perlu diulang, satu per layar, self-assessment.

## Suara
Pendamping merekam doa sekali di area pendamping, lalu tombol Dengar memutar suara itu. Tanpa rekaman, kata menyala satu per satu dan pendamping yang membacakan. Rekaman hanya ada di perangkat itu.

Tetap tidak ada: suara buatan mesin, waveform, speech recognition, atau pronunciation scoring.

## Toggle
- Bantuan Baca: Besar / Kecil / Sembunyikan
- Arti: Tampilkan / Sembunyikan
- Petunjuk Warna: Aktif / Mati
- Mode Fokus: Aktif / Mati

## Progress States
- NOT_STARTED
- LEARNING
- MEMORIZING
- REVIEW
- FLUENT

Di layar, kemajuan tampil sebagai lampu: redup setelah latihan pertama, terang setelah lancar di tiga hari yang berbeda. Lupa bisa meredupkan lampu, tetapi tidak pernah memadamkannya.

## Self Assessment
- Masih perlu bantuan
- Sedikit lupa
- Lancar

## Murajaah MVP
Contoh interval: hari yang sama → besok → 3 hari → 7 hari → 14 hari → 30 hari.

## Learning Path
Anak tidak melihat seluruh katalog. Jalurnya adalah satu rumah dengan enam tempat: kamar tidur, ruang keluarga, kamar mandi, ruang makan, pintu depan, dan halaman. Hanya satu ruangan yang mengajak setiap hari, dan ajakan berhenti setelah target harian tercapai.

Doa masuk dan keluar masjid belum ada di data, jadi tempat "masjid" menunggu sumber yang disetujui. Doa bercermin dan doa sesudah belajar juga belum ada di data; keduanya tidak ditulis sendiri.

## Out of Scope MVP
Suara dari server, AI, teacher dashboard, leaderboard, social, stiker atau skor, hitungan hari berturut-turut, full 228 item child browse.
