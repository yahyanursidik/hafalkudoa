# Frontend Brief

## Tujuan
UI anak harus tenang, mudah, mobile-first, Arabic-focused, tombol besar, dan tidak terasa seperti admin dashboard.

## Stack
- React
- TypeScript
- Custom UI, tanpa kerangka admin
- CSS dan View Transitions untuk gerak, tanpa pustaka animasi
- Vercel

## Navigation Anak
Tidak ada tab. Anak berpindah lewat tempat: rumah → ruangan → doa. Tombol kiri atas selalu jalan keluar: "Rumah" dari ruangan dan pelajaran, "Keluar" dari rumah ke halaman awal untuk memilih anak atau jenjang.

Anak kecil sering mengetuk dua kali. Ketukan beruntun di titik yang sama dihitung satu, supaya tidak ada langkah yang terlompati.

Area pendamping (rekam suara, anak dan jenjang, pengaturan, semua doa) dibuka dengan menahan gambar gembok kira-kira satu detik. Keyboard dan pembaca layar membukanya langsung.

## Home
Satu rumah dengan enam tempat, pas satu layar tanpa digulir. Hanya satu ruangan yang mengajak. Murajaah, doa baru, dan target harian menentukan ruangan itu. Tidak perlu chart.

## Learning Screen
Satu langkah per layar, dengan satu aksi utama. Urutan langkah tiap jenjang ada di `01-PRODUCT-BRIEF.md`.

Halaman baca untuk pendamping memakai urutan:
1. judul
2. posisi/progress
3. Arabic
4. Latin sesuai reading level
5. arti bila ON
6. sumber ringkas
7. controls
8. CTA recall

Contoh:
```txt
Doa Sebelum Tidur
2 / 5

[ ARABIC BESAR ]

[ LATIN SESUAI LEVEL ]

Arti:
...

Sumber:
HR. ...

[Bantuan Baca] [Arti] [Warna]

[Coba Tanpa Melihat]
```

## Source UI
Setiap doa wajib menyediakan source. Jika panjang, tampilkan `Sumber >` dan buka detail sheet. Jangan membuat penilaian sanad sendiri.

## Tombol Anak
Aksi utama PAUD selebar setengah layar dan setinggi 112px ke atas, hampir 2 cm di ponsel. Primary SD awal 56–64px. Secondary minimal ±48px.

Labelnya kata kerja pendek: Dengar, Lanjut, Bantu aku, Kurangi bantuan, Nyalakan, Kembali ke rumah.

## Huruf
- Arab: Scheherazade New, 44px, atau 34px bila doanya panjang
- Latin dan arti: Andika, minimal 19px untuk anak
- Judul: Fredoka
- Teks pendamping: minimal 16px

Ketiganya dikirim bersama aplikasi, jadi bentuknya sama di semua perangkat.

## Reading Level
Arab selalu lebih besar daripada Latin di latihan. Di halaman baca, pendamping bisa memilih Latin besar, Latin kecil, atau tanpa Latin.

## Color Flow
Gunakan chunk, bukan warna per huruf. Arabic, Latin, dan arti pada chunk yang sama memakai warna dan bentuk yang sama. Jangan mengandalkan warna sebagai satu-satunya indikator.

## Focus Mode
Sembunyikan kepala halaman dan elemen sekunder. Sisakan konten hafalan dan akses ke sumber.

## Gambar dan Gerak
- Gambar menjelaskan saat sebuah doa dibaca: benda dan tempat saja, tanpa orang, hewan, atau maskot.
- Yang bergerak hanya satu hal yang perlu dilihat: ruangan yang mengajak, gambar doa yang dibuka, kata yang dibaca.
- Masuk ruangan, kertas yang naik, dan lampu yang menyala menunjukkan apa yang baru terjadi. Tidak ada gerak untuk hiasan.
- Semua berhenti bila perangkat meminta "kurangi gerakan".
- Gerakkan `transform` dan `opacity` saja, bukan ukuran atau tata letak, supaya ponsel sederhana tetap lancar. Garis air dan jalan boleh mengalir lewat `stroke-dashoffset`.

## Accessibility
- high contrast
- target tap besar
- Arabic tidak clipping
- RTL support
- screen reader labels
- keyboard accessible
- tidak hanya warna

## Suara
Satu tombol Dengar: memutar rekaman pendamping bila ada, dan menuntun pendamping membaca kata demi kata bila belum. Jangan membuat waveform, pengatur kecepatan, suara buatan mesin, atau pengenalan suara.
