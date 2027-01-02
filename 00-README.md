# Doa & Dzikir Anak — Project Pack

## Ringkasan
Aplikasi web pendamping hafalan doa dan dzikir sesuai sunnah untuk anak dan keluarga.

Stack:
- React + TypeScript, UI dan gerak dibuat sendiri tanpa kerangka admin
- Neon PostgreSQL
- Vercel
- Upstream content: eQuran Doa API
- Suara: rekaman pendamping yang disimpan di perangkat, tanpa server

## Sumber Konten
Upstream:
- `https://equran.id/api/doa`
- `https://equran.id/api/doa/{id}`

Dokumentasi eQuran menyebut konten doa memiliki:
- teks Arab berharakat;
- transliterasi Latin;
- terjemahan Bahasa Indonesia;
- referensi sumber hadits;
- grup/kategori;
- multiple tags.

## Prinsip Produk
**Baca → Ikuti → Ulangi → Kurangi Bantuan → Hafalkan → Murajaah → Amalkan**

Setiap doa membawa anak ke empat momen paham: **kapan** dibaca, apa **arti**nya, bagian mana yang sudah **kenal**, dan **bisa** tanpa contoh.

## Keputusan 1 Januari 2027
Diambil setelah audit untuk PAUD dan SD awal. Bila dokumen lain berbeda, bagian ini yang berlaku.
1. Suara boleh ada: hanya rekaman pendamping, disimpan di perangkat itu saja.
2. Gambar boleh ada: benda dan tempat saja, tanpa orang, hewan, atau maskot. Tanpa lonceng, palang salib, atau bentuk yang menyerupai keduanya.
3. Jeda potongan, arti per potongan, dan teks yang ditandai diperiksa ustadz/ustadzah sebelum rilis.
4. Satu aplikasi dengan dua jenjang, PAUD dan SD awal, dipilih pendamping.
5. Lisensi kode asal diminta ke pemilik repo sebelum rilis.
6. Refine dilepas.

## Non-Negotiable
1. Arabic selalu tersedia.
2. Tidak ada mode Latin-only.
3. Latin adalah bantuan sementara.
4. Arti dapat ditampilkan/disembunyikan.
5. Setiap doa wajib memiliki sumber/referensi dari API eQuran.
6. Doa tanpa `source_reference` tidak boleh `ACTIVE`.
7. Suara hanya dari rekaman pendamping di perangkat. Tidak ada suara buatan mesin untuk teks agama, dan rekaman tidak dikirim ke mana pun.
8. Tidak ada speech recognition atau AI pronunciation scoring.
9. Konten upstream tidak langsung ditampilkan tanpa import/sync + review.
10. UI child-first, bukan dashboard SaaS.

## Dokumen
- `01-PRODUCT-BRIEF.md`
- `02-FRONTEND-BRIEF.md`
- `03-FRONTEND-IMPLEMENTATION-PLAN.md`
- `04-BACKEND-BRIEF.md`
- `05-BACKEND-IMPLEMENTATION-PLAN.md`
- `06-CONTENT-INTEGRITY.md`
- `07-DATABASE-AND-API-CONTRACT.md`
- `08-EQURAN-ADAPTER.md`
- `09-VIBE-CODING-INSTRUCTIONS.md`
- `10-AGENTS.md`
- `11-ANTI-SLOP-UI.md`

## MVP
Jalur anak berisi doa sehari-hari di enam tempat di rumah: 20 untuk PAUD dan 26 untuk SD awal. Hanya satu yang mengajak setiap kali. Daftar lengkap hanya ada di area pendamping. Jangan tampilkan 228 doa sekaligus kepada anak.
