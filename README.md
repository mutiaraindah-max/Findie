# Findie — Campus Lost & Found

Aplikasi mobile berbasis geospasial dengan tema strawberry milk pink untuk melaporkan dan mencari barang hilang atau ditemukan di lingkungan kampus.

**Identitas:** isi nama, NIM, dan kampus pada repositori sebelum responsi PGPBL.

## Deskripsi dan tujuan

Laporan barang hilang dan ditemukan sering tersebar dan tidak menyertakan lokasi yang jelas. Findie menghimpun laporan pengguna dalam satu daftar dan peta interaktif, sehingga mahasiswa dapat menemukan informasi lokasi kejadian yang relevan.

## Fitur utama

- Login dan registrasi menggunakan email/password Firebase Authentication.
- Satu jenis akun: akun yang sama dapat melaporkan kehilangan dan temuan.
- Form laporan: nama barang, kategori, jenis, deskripsi, tanggal, nama lokasi, koordinat GPS/manual dan akurasi; lokasi penitipan opsional untuk temuan.
- Daftar laporan menggunakan SectionList dengan pencarian dan filter, termasuk Laporan saya.
- Peta Leaflet dalam WebView dengan marker, popup dan legenda.
- Edit, hapus, dan perubahan status Aktif/Selesai hanya untuk laporan yang dibuat akun sendiri.
- Logout dari tab Akun.

## Alur

Login/daftar → input laporan → ambil GPS atau pilih titik → simpan di Firebase → tampil di daftar dan peta → pelapor mengedit, menyelesaikan, atau menghapus laporan sendiri.

Tidak ada role pemilik/penemu, akun demo, atau klaim barang. Semua akun yang masuk dapat membaca laporan. Pengecekan kepemilikan fisik dilakukan secara langsung, bukan oleh aplikasi.

## Komponen pembangun

| Komponen | Materi PGPBL |
|---|---|
| React Native 0.88.2, Expo SDK 58, TypeScript | Acara 7 |
| StyleSheet, Flexbox, TouchableOpacity, FontAwesome6 (edit/hapus) | Acara 8 |
| Expo Router, NativeTabs, SectionList, TextInput | Acara 9 |
| Expo Location, GPS/akurasi, Firebase Create dan Read | Acara 10 |
| LeafletJS, WebView, marker, popup, Delete, tautan Google Maps | Acara 11 |
| Form edit, parameter id, Firebase Update | Acara 12 |
| Firebase Email/Password Auth, Realtime Database, marker, CRUD | Adaptasi konsep Acara 3–6 (Ionic) |
| AsyncStorage | Penyimpanan sesi autentikasi Firebase |

Project ini menggunakan React Native, bukan campuran dua framework Ionic dan React Native. Materi Acara 1–6 dimanfaatkan konsep dasarnya (pembuatan project, UI, Auth, peta, CRUD). Git dan GitHub digunakan oleh praktikan untuk riwayat pengembangan.

## Sumber data

Laporan yang dimasukkan pengguna, koordinat GPS perangkat atau pemilihan titik manual. Basemap OpenStreetMap (https://www.openstreetmap.org/copyright). Lokasi pusat awal peta contoh Yogyakarta; dapat disesuaikan di src/ReportMap.tsx. Data laporan hanya dapat dibaca oleh pengguna yang sudah autentikasi; jangan memasukkan alamat rumah, NIM lengkap, nomor identitas atau data sensitif.

## Firebase dan hak akses

Authentication menyimpan akun dan UID, bukan password dalam Realtime Database. Realtime Database menyimpan titik di points/{id} dengan name, description, category, kind, status, date, place, handover, coordinates, accuration, ownerId, createdAt dan updatedAt.

Saat menambah laporan, ownerId diisi UID akun yang login. Saat edit/hapus, UI memeriksa kesamaan ownerId dan UID. Security Rules yang disediakan juga mengizinkan penulisan hanya untuk pemilik laporan dan melarang perubahan ownerId. Semua akun terautentikasi dapat membaca points. Jangan mengganti dengan aturan publik. Tidak ada verifikasi tautan email wajib: login tidak membuktikan akses inbox, status mahasiswa, atau kepemilikan fisik barang.

## Menjalankan project

Baca MULAI-DISINI.md untuk tutorial Firebase Console, .env.local, Rules, dan menjalankan aplikasi.

    npm ci
    npm start -- -c

Project menggunakan Firebase sebenarnya. Tanpa konfigurasi, layar meminta pengaturan Firebase; tidak menampilkan akun simulasi.

## Tangkapan layar

Tambahkan hasil tangkapan layar asli setelah aplikasi berjalan di HP. Simpan dalam folder screenshots/, misalnya login.png, beranda.png, form-gps.png, peta.png, daftar.png dan edit.png; kemudian sisipkan tautan gambar dalam README. Mockup bukan screenshot aplikasi.

## Pengujian

Lihat HASIL-PENGUJIAN.md. Sebelum responsi, jalankan uji nyata untuk login, GPS, CRUD, dan pembatasan pemilik di Firebase/Rules Simulator.

## Referensi

- Modul Praktikum PGPBL (Acara 1–12) dan laker PGPBL 2026 Acara 10–12.
- https://docs.expo.dev/router/introduction/
- https://firebase.google.com/docs/auth/web/password-auth
- https://firebase.google.com/docs/database/security/rules-conditions
- https://leafletjs.com/
