# Catatan rilis Hafalku Doa

Versi aplikasi mengikuti Semantic Versioning (`MAJOR.MINOR.PATCH`) dan dicatat
di `package.json` serta `package-lock.json`. Setiap rilis diberi tag Git
`vMAJOR.MINOR.PATCH`. Selama versi `0.x`, fitur baru menaikkan versi minor;
perbaikan tanpa fitur baru menaikkan versi patch.

## Belum dirilis

### Ditambahkan

- Rumah Doa: satu rumah dengan enam tempat menggantikan tab. Hanya satu ruangan
  yang mengajak, dan ajakannya berhenti setelah target harian tercapai.
- Dua jenjang, PAUD (20 doa) dan SD awal (26 doa), dengan langkah belajarnya
  sendiri. Keduanya memuat doa sehari-hari dari bangun sampai tidur: kamar mandi,
  wudhu, baju, makan, keluar dan masuk rumah, serta doa untuk orang tua. Jenjang SD
  juga memuat bacaan setelah adzan. Pendamping memilih jenjang dan bisa menggantinya
  tanpa kehilangan catatan.
- Halaman awal di `/mulai`, dibuka lewat "Keluar" di rumah, untuk memilih anak atau
  jenjang. Tombol kembali kini bertuliskan tujuannya.
- Gambar bergerak untuk enam tempat dan 26 saat membaca doa. Isinya benda dan
  tempat saja. Masuk ruangan, kertas latihan, kata yang dibaca, dan lampu yang
  menyala juga bergerak. Semuanya diam bila perangkat meminta "kurangi gerakan".
- Rekaman suara pendamping per doa. Tombol Dengar memutarnya sambil menyalakan
  bagian yang sedang dibaca. Rekaman hanya disimpan di perangkat.
- Arti per potongan untuk jalur SD awal. Gabungannya sama persis dengan terjemahan
  di katalog, dan sebuah test menjaganya.
- Kata yang sudah dikenal dari doa lain menyala di doa baru.
- Beberapa anak dalam satu perangkat, dengan jenjang, catatan, dan pengaturan
  sendiri-sendiri.
- Semua halaman terbuka tanpa internet setelah satu kali kunjungan.
- Di iPhone dan iPad, aplikasi meminta pendamping menambahkannya ke Layar Utama
  lebih dulu, karena catatan di browser tidak ikut pindah ke sana.

### Diperbaiki

- Lonceng pada gambar "Memberi salam" diganti balon ucapan. Lampu kubah, bel jam
  weker, dan palang jendela juga digambar ulang supaya tidak menyerupai lonceng atau
  salib.
- Ketukan "Rumah" langsung dijawab walaupun ruangan masih bergerak masuk.
- Ketukan beruntun di titik yang sama dihitung satu. Sebelumnya ketukan kedua bisa
  melompati langkah, menutup arti yang baru dibuka, atau membuka doa lain di katalog.
- Potongan hafalan kini memasangkan Arab dengan Latin yang benar. Sebelumnya
  149 dari 179 doa yang dipotong menampilkan Latin milik potongan lain.
- Potongan tidak lagi berhenti di tengah kalimat "laa … illaa" (sebelumnya
  terjadi pada 13 doa) dan mengikuti jeda pada teksnya.
- Perangkat yang sudah memasang aplikasi kini menerima koreksi doa. Sebelumnya
  data doa di cache tidak pernah diperbarui.

### Diperbarui

- Penilaian menjadi tiga: lancar, sedikit lupa, dan masih perlu bantuan. Hanya
  "lancar" pertama dalam sehari yang dihitung.
- Lampu per doa menggantikan hitungan hari berturut-turut.
- Huruf Arab memakai Scheherazade New, Latin dan arti memakai Andika, judul
  memakai Fredoka. Ketiganya dikirim bersama aplikasi.
- Catatan hafalan dari versi lama dibawa ke format baru pada kunjungan pertama.
- Aplikasi yang dipasang tidak lagi dikunci tegak.
- React Router 8, TypeScript 7, Vite 8.4, Vitest 5, ESLint 10, dan semua paket lain
  ke versi terbaru. Node.js minimal menjadi 22.22.
- JavaScript utama turun dari 546 kB ke 414 kB (125 kB setelah dikompresi), dan
  halaman pendamping dimuat terpisah.
- `npm run doa:rechunk` membangun ulang potongan di dalam bundle tanpa database.

### Dihapus

- Refine, tab bawah, dan halaman lama. Alamat `/hafalan`, `/murajaah`, dan `/saya`
  diarahkan ke halaman penggantinya.
- `@vercel/node`, karena hanya dipakai untuk dua tipe dan membawa celah keamanan.
  Tipenya kini ada di `src/api/http.ts`.

### Verifikasi

- Lint, typecheck (TypeScript 7 dan 6), dan build lulus; 180 test dalam 25 file lulus.
- 71 layar anak diperiksa dengan axe pada delapan ukuran, dari 320×568 sampai
  1180×820, tegak dan mendatar, dan dua di antaranya juga di mesin Safari. 11 layar
  pendamping diperiksa pada dua ukuran ponsel. Tidak ada isi yang melebar keluar layar.
- Ketukan ganda diuji pada 15 tombol di mesin Chrome dan Safari, dengan dan tanpa
  gerakan.
- Pembaruan dari versi lama, koreksi isi, dan pemakaian tanpa jaringan diperiksa
  langsung di Chrome; tanpa jaringan juga di mesin Safari.

### Batas perubahan

- Tidak mengubah teks Arab, Latin, terjemahan, atau referensi doa.
- Ustadz/ustadzah perlu meninjau letak jeda, arti per potongan, dan kalimat
  "kapan dibaca".
- Database belum disentuh. Jalankan `doa:chunks` sebelum `doa:export` berikutnya.
- Belum dicoba di Vercel, di iPhone atau iPad sungguhan, dan bersama anak.
  Rekaman suara baru diuji dengan mikrofon tiruan di Chrome.

## 0.2.0 — 2026-10-08

### Ditambahkan

- Pencarian doa berdasarkan judul, kelompok, bab kurasi, dan tag.
- Jumlah hasil pencarian, pesan ketika doa belum ditemukan, dan tombol untuk
  menghapus pencarian.
- Dua test untuk memastikan Latin besar menjadi bawaan pembaca baru dan
  preferensi ukuran lama tetap tersimpan bersama kemajuan hafalan.

### Diperbarui

- Latin terlihat dan besar secara default untuk pengguna baru, baik saat membaca
  maupun latihan hafalan. Preferensi yang sudah tersimpan tidak ditimpa.
- Pengaturan baca dipisahkan menjadi bantuan membaca, ukuran tulisan Arab,
  dan mode fokus agar lebih mudah ditemukan.
- Warna teal, biru lembut, kuning, dan mint konsisten untuk navigasi serta kontrol.
- Tombol aktif memiliki tanda centang, selain perubahan warna.
- Label ukuran tulisan disederhanakan; daftar doa dan tombol tidak lagi terpotong
  pada layar kecil.
- Label sumber menjelaskan bahwa informasi tersebut dapat dibaca pendamping.

### Verifikasi

- Lint, typecheck, dan build lulus; 89 test dalam 18 file lulus.
- Pembaca diuji pada lebar 320, 375, 414, dan 768 piksel; pencarian dan pemulihan
  hasil kosong diperiksa langsung di browser.
- Build masih memberikan peringatan ukuran chunk JavaScript utama di atas 500 kB.

### Batas perubahan

- Tidak mengubah teks Arab, Latin, terjemahan, atau referensi doa.
- Tidak menambahkan audio, akun, atau penulisan ke database produksi.
- Kemajuan hafalan dan preferensi lama tetap berada di perangkat pengguna.
