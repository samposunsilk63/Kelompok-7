import { materials } from './materials.js';

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

/**
 * 1) Buat project di Firebase Console
 * 2) Enable Authentication -> Sign-in method -> Google
 * 3) Copy Firebase config ke object di bawah ini
 */
const firebaseConfig = {
  apiKey: "AIzaSyDtIfzZZfVOCrdoiRLj_TryAggVO7k04lo",
  authDomain: "arbs-project.firebaseapp.com",
  projectId: "arbs-project",
  storageBucket: "arbs-project.firebasestorage.app",
  messagingSenderId: "269381081080",
  appId: "1:269381081080:web:69296f8df429b3af37a80d",
  measurementId: "G-RXK7Z973LX"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

const $app = document.getElementById('app');

const state = {
  user: null,
  route: parseRoute(location.hash),
  videoUrl: "./video/edukasi.mp4", 
};

window.addEventListener('hashchange', () => {
  state.route = parseRoute(location.hash);
  render();
});

function parseRoute(hash) {
  const clean = (hash || '#/login').replace('#', '');
  const [path, query] = clean.split('?');
  const parts = path.split('/').filter(Boolean);
  const q = Object.fromEntries(new URLSearchParams(query || ''));
  return { parts, q };
}

function nav(to) {
  location.hash = to;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function layout(content) {
  const isLogin = state.route.parts[0] === 'login';

  const userChip = state.user ? `
    <div class="flex items-center gap-3">
      <img class="h-9 w-9 rounded-full" src="${escapeHtml(state.user.photoURL || '')}" alt="">
      <div class="leading-tight">
        <div class="text-sm font-semibold">${escapeHtml(state.user.displayName || 'User')}</div>
        <div class="text-xs text-slate-500">${escapeHtml(state.user.email || '')}</div>
      </div>
    </div>
  ` : '';

  const topbar = state.user ? `
    <div class="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
      <div class="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button class="rounded-xl px-3 py-2 text-sm font-semibold hover:bg-slate-100" onclick="window.__nav('#/dashboard')">
            Tele-Edukasi
          </button>
          <span class="text-xs text-slate-500">ARBs & Diabetes</span>
        </div>
        <div class="flex items-center gap-4">
          ${userChip}
          <button class="rounded-xl px-3 py-2 text-sm font-semibold bg-slate-900 text-white hover:opacity-90" onclick="window.__logout()">
            Keluar
          </button>
        </div>
      </div>
    </div>
  ` : '';

  // Kalau login: jangan pakai wrapper max-w-5xl biar full hero
  if (isLogin) return `${content}`;

  return `${topbar}<main class="mx-auto max-w-5xl px-4 py-6">${content}</main>`;
}

window.__nav = (to) => nav(to);
window.__login = async () => {
  try {
    await signInWithPopup(auth, provider);
  } catch (e) {
    alert("Login gagal: " + (e?.message || e));
    console.error(e);
  }
};
window.__logout = async () => {
  await signOut(auth);
};

onAuthStateChanged(auth, (user) => {
  state.user = user;
  // routing guard
  if (!user) {
    nav('#/login');
  } else {
    const p0 = state.route.parts[0];
    if (!p0 || p0 === 'login') nav('#/dashboard');
  }
  render();
});

window.__scrollTo = (id) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

function viewLogin() {
  return `
  <div class="min-h-screen bg-slate-950 text-white relative overflow-hidden">
    <!-- glow background -->
    <div class="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-blue-600/25 blur-3xl"></div>
    <div class="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-fuchsia-500/20 blur-3xl"></div>

    <!-- NAVBAR -->
    <div class="sticky top-0 z-20 border-b border-white/10 bg-slate-950/60 backdrop-blur">
      <div class="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
        <button class="flex items-center gap-3" onclick="window.__scrollTo('hero')">
          <img src="./logo.png" alt="ARBs Diabetes Care" class="h-9 w-auto" />
          <span class="font-extrabold tracking-tight">ARBs</span>
        </button>

        <div class="hidden md:flex items-center gap-8 text-sm">
          <button class="hover:text-blue-300 transition" onclick="window.__scrollTo('hero')">Beranda</button>
          <button class="hover:text-blue-300 transition" onclick="window.__scrollTo('about')">Tentang Kami</button>
          <button class="hover:text-blue-300 transition" onclick="window.__scrollTo('contact')">Kontak Kami</button>
        </div>

        <button class="rounded-2xl bg-blue-500 px-4 py-2 text-sm font-semibold hover:bg-blue-400 transition"
          onclick="window.__login()">
          Login Google
        </button>
      </div>
    </div>

    <!-- HERO -->
    <section id="hero" class="relative mx-auto max-w-6xl px-6 pt-14 pb-16">
      <div class="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <div class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/80 anim-fadeup delay-100">
            Tele-Edukasi • ARBs & Diabetes
          </div>

          <h1 class="mt-5 text-4xl font-black tracking-tight sm:text-5xl anim-fadeup delay-200">
          Edukasi ARBs untuk Pasien Diabetes,
          <span class="text-blue-300 anim-fadeup delay-300">ringkas dan terstruktur</span>.
          </h1>

          <p class="mt-4 text-white/75 leading-relaxed anim-fadeup delay-450">
          Akses 8 materi edukasi + 1 video MP4. Masuk dengan Google untuk membuka dashboard belajar.
          </p>

          <div class="mt-8 flex flex-wrap gap-3 anim-fadeup delay-600">
            <button class="rounded-2xl bg-blue-500 px-5 py-3 font-semibold hover:bg-blue-400 transition"
              onclick="window.__login()">
              Login dengan Google
            </button>
            <button class="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 font-semibold hover:bg-white/10 transition"
              onclick="window.__scrollTo('about')">
              Tentang Kami ↓
            </button>
          </div>
        </div>

      <!-- LOGIN CARD -->
      <div class="lg:justify-self-end">
      <div class="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur anim-popin delay-300 anim-float">
      <div class="flex flex-col items-center text-center">

      <div class="flex justify-center anim-fadeup delay-450">
        <img src="./logo.png" alt="ARBs Diabetes Care" class="h-20 w-auto" />
      </div>

      <div class="mt-5 text-3xl font-black tracking-tight text-white anim-fadeup delay-600">
        Masuk
      </div>

      <div class="mt-2 text-white/70 anim-fadeup" style="animation-delay: 750ms">
        Gunakan akun Google untuk melanjutkan.
      </div>

      <button
        class="mt-6 w-full rounded-2xl bg-blue-500 text-white font-semibold py-3 transition hover:bg-blue-400 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/30 anim-fadeup"
        style="animation-delay: 900ms"
        onclick="window.__login()"
      >
        Login dengan Google
      </button>

      <div class="mt-4 text-xs text-white/60 anim-fadeup" style="animation-delay: 1050ms">
        Saat testing, buka lewat <code class="px-2 py-1 rounded-lg bg-white/10">localhost</code>.
      </div>

    </div>
  </div>
</div>
    </section>

    <!-- ABOUT -->
    <section id="about" class="mx-auto max-w-6xl px-6 py-16 border-t border-white/10">
      <h2 class="text-2xl font-black tracking-tight">Tentang Kami</h2>
      <div class="mt-3 text-white/75 leading-relaxed space-y-4">
        <p>ARBs Diabetic Care.com adalah platform edukasi kesehatan yang berfokus pada pemanfaatan terapi ARBs dalam perawatan Diabetes Melitus Tipe 2.</p>
        <p>Kami menyediakan informasi terpercaya mengenai fungsi ARBs dalam mengontrol tekanan darah sekaligus melindungi ginjal dan jantung dari komplikasi diabetes.</p>
        <p>Selain artikel informatif, kami juga menyediakan video edukasi mengenai pemanfaatan terapi ARBs dalam perawatan Diabetes Melitus Tipe 2 untuk memudahkan pemahaman pengguna.</p>
        <p>Melalui platform ini, masyarakat dapat memahami cara penggunaan, efek samping, serta pentingnya pemantauan terapi secara rutin.</p>
        <p>ARBs Diabetic Care.com hadir sebagai sumber informasi berbasis ilmiah yang mendukung pengelolaan diabetes yang lebih aman, efektif, dan berkelanjutan.</p>
      </div>

      <div class="mt-6 grid gap-4 md:grid-cols-3">
        <div class="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div class="font-extrabold">Ringkas</div>
          <div class="mt-1 text-sm text-white/70">Materi singkat, jelas, dan mudah dipahami.</div>
        </div>
        <div class="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div class="font-extrabold">Terstruktur</div>
          <div class="mt-1 text-sm text-white/70">8 topik edukasi + 1 video MP4.</div>
        </div>
        <div class="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div class="font-extrabold">Akses Mudah</div>
          <div class="mt-1 text-sm text-white/70">Cukup login Google, bisa dari HP/laptop.</div>
        </div>
      </div>
    </section>

    <!-- CONTACT -->
    <section id="contact" class="mx-auto max-w-6xl px-6 py-16 border-t border-white/10">
  <h2 class="text-2xl font-black tracking-tight">Kontak Kami</h2>

  <p class="mt-4 text-white/75 leading-relaxed">
    Apakah Anda memerlukan bantuan atau memiliki pertanyaan tentang layanan kami? Jangan ragu untuk menghubungi kami.
    Tim kami siap memberikan solusi terbaik dan informasi yang Anda butuhkan terkait edukasi terapi ARBs dalam perawatan
    Diabetes Melitus Tipe 2.
  </p>

  <div class="mt-8 space-y-4">
    <div class="flex items-start gap-4">
      <div class="mt-1 text-xl">📍</div>
      <div>
        <div class="font-extrabold">Alamat:</div>
        <div class="text-white/75">Jl. Kartini No. 11A</div>
      </div>
    </div>

    <div class="flex items-start gap-4">
      <div class="mt-1 text-xl">📞</div>
      <div>
        <div class="font-extrabold">Hubungi Kami:</div>
        <div class="text-white/75">0298324861</div>
      </div>
    </div>

    <div class="flex items-start gap-4">
      <div class="mt-1 text-xl">📧</div>
      <div>
        <div class="font-extrabold">Email:</div>
        <div class="text-white/75">arbsdiabeticcare.com</div>
      </div>
    </div>
  </div>

  <p class="mt-8 text-white/75 leading-relaxed">
    Kami siap membantu Anda mendapatkan informasi yang akurat dan terpercaya demi pengelolaan diabetes yang lebih optimal.
  </p>

  <div class="mt-10 text-center text-xs text-white/50">
    © ${new Date().getFullYear()} ARBs Tele-Edukasi
  </div>
</section>
  </div>`;
}

function cardMenu({ title, subtitle, href, badge = "", icon = "📘" }) {
  return `
  <a href="${href}"
     class="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm
            transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:border-slate-300">

    <div class="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-blue-600/10 blur-2xl opacity-0 group-hover:opacity-100 transition"></div>

    <div class="flex items-start gap-4">
      <div class="shrink-0 h-12 w-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-xl
                  shadow-sm group-hover:scale-[1.03] transition">
        ${icon}
      </div>

      <div class="min-w-0 flex-1">
        <div class="flex items-start justify-between gap-3">
          <div class="text-lg font-extrabold leading-snug text-slate-900">
            ${escapeHtml(title ?? "")}
          </div>

          ${badge ? `
            <div class="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
              ${escapeHtml(badge)}
            </div>
          ` : ``}
        </div>

        <div class="mt-1 text-sm text-slate-600">
          ${escapeHtml(subtitle ?? "")}
        </div>

        <div class="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
          Buka
          <span class="inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
        </div>
      </div>
    </div>
  </a>`;
}

function viewDashboard() {
  const iconByIndex = ["📘","🧠","💊","⚠️","🩺","⛔","🚫","👩‍⚕️"]; // 1–8

  const cards = materials.map((m, idx) =>
    cardMenu({
      title: `${idx + 1}. ${m.title}`,
      subtitle: "Materi edukasi ringkas dan terstruktur",
      href: `#/materi?id=${encodeURIComponent(m.id)}`,
      badge: "Materi",
      icon: iconByIndex[idx] || "📘",
    })
  ).join("");

  const videoCard = cardMenu({
    title: "9. Video Edukasi",
    subtitle: "Tonton video MP4 edukasi",
    href: "#/video",
    badge: "Video",
    icon: "🎬",
  });

  return layout(`
    <div class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div class="flex items-end justify-between gap-4">
        <div>
          <div class="text-sm font-semibold text-slate-500">Tele-Edukasi</div>
          <div class="mt-1 text-3xl font-black tracking-tight text-slate-900">Dashboard</div>
          <div class="mt-1 text-slate-600">Pilih materi edukasi atau video.</div>
        </div>

        <button class="rounded-2xl px-4 py-2.5 text-sm font-semibold border border-slate-200 bg-white hover:bg-slate-50"
                onclick="window.__nav('#/about')">
          Tentang
        </button>
      </div>
    </div>

    <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      ${cards}
      ${videoCard}
    </div>
  `);
}

function renderBlocks(blocks) {
  return blocks.map((b) => {
    if (b.type === 'p') {
      return `<p class="mt-3 leading-relaxed text-slate-800">${escapeHtml(b.text)}</p>`;
    }
    if (b.type === 'bullets') {
      const items = b.items.map(it => `<li class="mt-1">${escapeHtml(it)}</li>`).join('');
      return `
        <div class="mt-5">
          <div class="font-bold">${escapeHtml(b.title)}</div>
          <ul class="mt-2 list-disc pl-5 text-slate-800">${items}</ul>
        </div>
      `;
    }
    if (b.type === 'callout') {
      const base = b.kind === 'warning'
        ? 'border-amber-200 bg-amber-50 text-amber-900'
        : 'border-blue-200 bg-blue-50 text-blue-900';
      return `<div class="mt-5 rounded-2xl border ${base} p-4 text-sm leading-relaxed">${escapeHtml(b.text)}</div>`;
    }
    return '';
  }).join('');
}

function viewMateri() {
  const id = state.route.q.id;
  const m = materials.find(x => x.id === id) || materials[0];

  // Menentukan apakah materi ini adalah "Pengertian ARBs" atau "Cara Mengatasi & Pemantauan"
  const isPengertianArbsPage = m.title === 'Pengertian ARBs';  // Point 1
  const isCaraMengatasiPage = m.title === 'Cara Mengatasi & Pemantauan';  // Point 5

  return layout(`
    <div class="flex items-start justify-between gap-4">
      <div>
        <div class="text-xs text-slate-500">Materi Edukasi</div>
        <div class="text-2xl font-black tracking-tight">${escapeHtml(m.title)}</div>
      </div>
      <button class="rounded-2xl px-4 py-2 text-sm font-semibold border hover:bg-slate-100" onclick="window.__nav('#/dashboard')">
        ← Kembali
      </button>
    </div>

    <div class="mt-6 rounded-3xl border bg-white p-6 shadow-sm">
      ${renderBlocks(m.blocks)}

      <!-- Tampilkan gambar di "Pengertian ARBs" (Point 1) -->
      ${isPengertianArbsPage ? `
        <div class="mt-6">
          <h3 class="text-lg font-semibold">Contoh Obat ARBs</h3>
          <ul class="image-list pl-6 space-y-0 mt-0 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            <li class="flex items-center gap-4">
              <img src="losartan.jpeg" alt="Logo ARBs" class="w-32 h-32 object-cover rounded-lg" />
              <span class="text-center">Losartan</span>
            </li>
            <li class="flex items-center gap-4">
              <img src="valsartan.jpeg" alt="Logo ARBs" class="w-32 h-32 object-cover rounded-lg" />
              <span class="text-center">Valsartan</span>
            </li>
            <li class="flex items-center gap-4">
              <img src="candesartan.jpeg" alt="Logo ARBs" class="w-32 h-32 object-cover rounded-lg" />
              <span class="text-center">Candesartan</span>
            </li>
            <li class="flex items-center gap-4">
              <img src="telmisartan.jpeg" alt="Logo ARBs" class="w-32 h-32 object-cover rounded-lg" />
              <span class="text-center">Telmisartan</span>
            </li>
            <li class="flex items-center gap-4">
              <img src="irbesartan.jpeg" alt="Logo ARBs" class="w-32 h-32 object-cover rounded-lg" />
              <span class="text-center">Irbesartan</span>
            </li>
          </ul>
        </div>
      ` : ''}

      <!-- Tampilkan gambar di "Cara Mengatasi & Pemantauan" (Point 5) -->
      ${isCaraMengatasiPage ? `
        <div class="mt-6">
          <h3 class="text-lg font-semibold">Segera konsultasi jika muncul</h3>
          <ul class="image-list pl-6 space-y-0 mt-0 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            <li class="flex items-center gap-4">
              <img src="pusing.jpg" alt="Logo ARBs" class="w-32 h-32 object-cover rounded-lg" />
              <span class="text-center">Pusing Berat</span>
            </li>
            <li class="flex items-center gap-4">
              <img src="lemas.jpg" alt="Logo ARBs" class="w-32 h-32 object-cover rounded-lg" />
              <span class="text-center">Lemes Ekstrem</span>
            </li>
            <li class="flex items-center gap-4">
              <img src="bengkak.jpg" alt="Logo ARBs" class="w-32 h-32 object-cover rounded-lg" />
              <span class="text-center">Bengkak Wajah</span>
            </li>
            <li class="flex items-center gap-4">
              <img src="kencing'.jpg" alt="Logo ARBs" class="w-32 h-32 object-cover rounded-lg" />
              <span class="text-center">Jumlah Urine Sangat Sedikit</span>
            </li>
          </ul>
        </div>
      ` : ''}
    </div>
  
    <div class="mt-6 flex flex-wrap gap-3">
      <button class="rounded-2xl px-4 py-2 text-sm font-semibold bg-slate-900 text-white hover:opacity-90" onclick="window.scrollTo({top:0, behavior:'smooth'})">
        Ke atas
      </button>
      <button class="rounded-2xl px-4 py-2 text-sm font-semibold border hover:bg-slate-100" onclick="window.__nav('#/dashboard')">
        Dashboard
      </button>
    </div>
  `);
}

function viewVideo() {
  return layout(`
    <div class="flex items-start justify-between gap-4">
      <div>
        <div class="text-xs text-slate-500">Video Edukasi</div>
        <div class="text-2xl font-black tracking-tight">Video MP4</div>
        <div class="mt-1 text-slate-600">Letakkan file di <code>/video/edukasi.mp4</code> atau ubah URL di <code>app.js</code>.</div>
      </div>
      <button class="rounded-2xl px-4 py-2 text-sm font-semibold border hover:bg-slate-100" onclick="window.__nav('#/dashboard')">
        ← Kembali
      </button>
    </div>
      
    <div class="mt-6 rounded-3xl border bg-white p-4 shadow-sm">
      <video class="w-full rounded-2xl" controls preload="metadata">
        <source src="${escapeHtml(state.videoUrl)}" type="video/mp4" />
        Browser kamu tidak mendukung pemutar video.
      </video>
    </div>
  `);
}

function viewAbout() {
  return layout(`
    <div class="flex items-start justify-between gap-4">
      <div>
        <div class="text-2xl font-black tracking-tight">Tentang</div>
        <div class="mt-1 text-slate-600">Web edukasi ARBs untuk pasien diabetes (materi + video).</div>
      </div>
      <button class="rounded-2xl px-4 py-2 text-sm font-semibold border hover:bg-slate-100" onclick="window.__nav('#/dashboard')">
        ← Kembali
      </button>
    </div>

    <div class="mt-6 rounded-3xl border bg-white p-6 shadow-sm leading-relaxed text-slate-800">
      <p>Ini adalah web statis (tanpa build) yang memakai Tailwind CDN dan Firebase Auth (Google login).</p>
      <p class="mt-3">Kalau nanti kamu mau ada progress “sudah dibaca” atau quiz, kita tinggal tambah penyimpanan (Firestore/DB) dan halaman admin.</p>
    </div>
  `);
}

function viewNotFound() {
  return layout(`
    <div class="rounded-3xl border bg-white p-6 shadow-sm">
      <div class="text-xl font-black">Halaman tidak ditemukan</div>
      <button class="mt-4 rounded-2xl px-4 py-2 text-sm font-semibold border hover:bg-slate-100" onclick="window.__nav('#/dashboard')">
        Ke Dashboard
      </button>
    </div>
  `);
  
}

function render() {
  const [p0] = state.route.parts;

  // guard: if user is not logged in, always show login
  if (!state.user) {
    $app.innerHTML = viewLogin();
    return;
  }

  if (p0 === 'dashboard' || !p0) $app.innerHTML = viewDashboard();
  else if (p0 === 'materi') $app.innerHTML = viewMateri();
  else if (p0 === 'video') $app.innerHTML = viewVideo();
  else if (p0 === 'about') $app.innerHTML = viewAbout();
  else $app.innerHTML = viewNotFound();
}

render();

// Menghilangkan splash screen setelah 2 detik
const splashScreen = document.getElementById('splash');
if (splashScreen) {
  setTimeout(() => {
    splashScreen.classList.add('hide');
    setTimeout(() => splashScreen.classList.add('gone'), 500); 
  }, 2000); 
}



