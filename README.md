# Tele-Edukasi ARBs (Web Statis)

## Cara jalanin (paling gampang)
1. Buka folder ini di VS Code
2. Install extension **Live Server**
3. Klik kanan `index.html` -> **Open with Live Server**

## Setup Login Google (Firebase)
1. Buat project di Firebase Console
2. Authentication -> Sign-in method -> aktifkan **Google**
3. Project settings -> General -> bagian **Your apps** -> ambil `firebaseConfig`
4. Isi `firebaseConfig` di `app.js`

## Video MP4
- Taruh file MP4 kamu di folder `/video/` dengan nama `edukasi.mp4`
- Atau ubah `state.videoUrl` di `app.js`
