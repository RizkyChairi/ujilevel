// untuk menyimpan kestoragean user yang sedang login, register, dan logout
function getCurrentUser() {
// Mengambil data user yang sedang login dari localStorage dengan key "user_sekarang", jika tidak ada maka mengembalikan null
    const raw = localStorage.getItem("user_sekarang");
    // Mengambil data user yang sedang login dari localStorage dengan key "user_sekarang", jika tidak ada maka mengembalikan null
    return raw ? JSON.parse(raw) : null;
}
// Fungsi untuk menyimpan data user yang sedang login ke localStorage
function setCurrentUser(user) {
    // Simpan data user yang sedang login ke localStorage dengan key "user_sekarang" untuk menjaga session tetap aktif
    localStorage.setItem("user_sekarang", JSON.stringify(user));
}
// Fungsi untuk menghapus data user saat logout
function logout() {
    // Menghapus data user yang sedang login dari localStorage untuk mengakhiri session
    localStorage.removeItem("user_sekarang");
}
// Fungsi untuk memeriksa apakah ada user yang sedang login
function isLoggedIn() {
    // Fungsi untuk memeriksa apakah ada user yang sedang login dengan memeriksa apakah getCurrentUser() mengembalikan objek user yang valid atau null
    return getCurrentUser() !== null;
}

// user db
function getUsers() {
    // Mengambil daftar user dari localStorage dengan key "users", jika tidak ada maka mengembalikan array kosong
    return JSON.parse(localStorage.getItem("users") || "[]");
}
// Fungsi untuk menyimpan daftar user ke localStorage
function saveUsers(users) {
    // Simpan daftar user yang sudah diperbarui ke localStorage dengan key "users"
    localStorage.setItem("users", JSON.stringify(users));
}
//
function findUser(email) {
    // Fungsi untuk mencari user di database lokal berdasarkan email, mengembalikan objek user jika ditemukan atau null jika tidak ditemukan
    return getUsers().find(u => u.email === email) || null;
}
// Fungsi untuk melakukan proses login dengan validasi email dan password
function registerUser(name, email, password) {
    // Ambil daftar user yang sudah ada dan periksa apakah email yang didaftarkan sudah terdaftar, jika sudah maka fungsi akan mengembalikan false untuk menandakan registrasi gagal
    const users = getUsers();
    // Cek apakah email sudah terdaftar, jika sudah maka fungsi akan mengembalikan false untuk menandakan registrasi gagal
    if (users.find(u => u.email === email)) return false;
    // Jika email belum terdaftar, tambahkan user baru ke daftar user dan simpan ke localStorage, lalu kembalikan true untuk menandakan registrasi berhasil
    users.push({ name, email, password });
    // Jika email belum terdaftar, tambahkan user baru ke daftar user dan simpan ke localStorage, lalu kembalikan true untuk menandakan registrasi berhasil
    saveUsers(users);
    // Setelah registrasi berhasil, secara otomatis login dengan menyimpan data user yang baru didaftarkan ke session
    return true;
}

// ── PROFILE BYPASS ───────────────────────────────────────
// Fungsi untuk mendapatkan data profil user yang sedang login
function getUserProfile() {
    // Ambil data user yang sedang login untuk mendapatkan emailnya, lalu cari data user lengkap di database lokal berdasarkan email tersebut untuk mendapatkan informasi profil yang selalu sinkron dengan database
    const user = getCurrentUser();
    // Validasi apakah ada user yang sedang login, jika tidak ada maka fungsi akan mengembalikan null
    if (!user) return null;
    // Mengambil data user dari database lokal berdasarkan email user yang sedang login untuk memastikan data profil selalu sinkron dengan database
    return findUser(user.email);
}
// Fungsi untuk memperbarui data profil user, termasuk nama, bio, dan password  
function updateUserProfile(data) {
    const users = getUsers();
    // Cari index user di database berdasarkan email user yang sedang login
    const idx = users.findIndex(u => u.email === data.email);
    // Jika user tidak ditemukan di database (yang seharusnya tidak terjadi karena user sedang login), maka fungsi akan berhenti dan tidak melakukan apa-apa    
    if (idx < 0) return;
    
    // Menyertakan properti baru seperti bio dan password saat update dilakukan
    users[idx] = { ...users[idx], ...data };
    // Simpan kembali database users yang sudah diperbarui ke localStorage
    saveUsers(users);
    
    // Update data session user aktif di storage tanpa menghilangkan konsistensi data inti
    setCurrentUser({ name: users[idx].name, email: users[idx].email });
}

/**
 * changeUserPassword
 * Digunakan untuk memvalidasi password lama dan memperbarui ke password baru.
 * Ditambahkan khusus untuk mendukung fitur ganti password pada profile.html
 */
function changeUserPassword(oldPassword, newPassword) {
    // Ambil data user yang sedang login untuk memastikan ada session aktif
    const currentUser = getCurrentUser();
    // Validasi apakah ada user yang sedang login, jika tidak ada maka fungsi akan mengembalikan false
    if (!currentUser) return false;
// Ambil database users dan cari index user yang sedang login
    const users = getUsers();
    // Cari index user di database berdasarkan email user yang sedang login
    const idx = users.findIndex(u => u.email === currentUser.email);
    // Jika user tidak ditemukan di database (yang seharusnya tidak terjadi karena user sedang login), maka fungsi akan mengembalikan false
    if (idx < 0) return false;

    // Validasi apakah password lama yang dimasukkan user sudah sesuai dengan database lokal
    if (users[idx].password !== oldPassword) {
        return false; // Mengembalikan false jika password lama salah
    }

    // Setel password baru ke dalam database lokal
    users[idx].password = newPassword;
    // Simpan kembali database users yang sudah diperbarui ke localStorage
    saveUsers(users);
    
    return true; // Mengembalikan true jika password berhasil diubah
}

// ── CART (KERANJANG BELANJA) ─────────────────────────────
// Fungsi pembantu untuk mendapatkan key cart yang spesifik per user agar data cart tidak tercampur antar user
function getCartKey() {
    // Ambil user yang sedang login untuk menentukan key cart yang spesifik per user agar data cart tidak tercampur antar user
    const user = getCurrentUser();
    // Fungsi pembantu untuk mendapatkan key cart yang spesifik per user agar data cart tidak tercampur antar user
    return user ? `vs_cart_${user.email}` : null;
}
// Fungsi untuk mendapatkan data cart dari localStorage berdasarkan user yang sedang login
function getCart() {
    // Ambil key cart untuk user yang sedang login
    const key = getCartKey();
    // Jika key tidak tersedia (misalnya user belum login), maka fungsi akan mengembalikan array kosong untuk mencegah error saat mencoba mengakses cart tanpa user yang valid
    if (!key) return [];
    // Mengambil data cart dari localStorage menggunakan key yang sudah disesuaikan dengan user yang sedang login, jika tidak ada maka mengembalikan array kosong
    return JSON.parse(localStorage.getItem(key) || "[]");
}
// Fungsi untuk menyimpan data cart ke localStorage berdasarkan user yang sedang login
function saveCart(cart) {
    // Ambil key cart untuk user yang sedang login
    const key = getCartKey();
    // Jika key tidak tersedia (misalnya user belum login), maka fungsi akan berhenti dan tidak melakukan apa-apa
    if (!key) return;
    // Simpan data cart yang sudah diperbarui ke localStorage dengan key yang sudah disesuaikan dengan user yang sedang login
    localStorage.setItem(key, JSON.stringify(cart));
}
// Fungsi untuk menambahkan produk ke cart, jika sudah ada maka jumlahnya ditambah
function addToCart(produk, qty = 1) {
    // Ambil data cart dan cari index produk di cart berdasarkan id produk
    const cart = getCart();
    // Cari index produk di cart berdasarkan id produk
    const idx = cart.findIndex(i => i.id === produk.id);
    // Jika produk sudah ada di cart, jumlahnya ditambah dengan qty yang diberikan, jika belum ada maka produk baru ditambahkan ke cart dengan properti qty
    if (idx >= 0) cart[idx].qty += qty;
    // Jika produk sudah ada di cart, jumlahnya ditambah dengan qty yang diberikan, jika belum ada maka produk baru ditambahkan ke cart dengan properti qty
    else cart.push({ ...produk, qty });
    // Simpan kembali cart yang sudah diperbarui ke localStorage
    saveCart(cart);
}
// Fungsi untuk memperbarui jumlah produk di cart, jika qty <= 0 maka produk dihapus dari cart
function updateCartQty(produkId, qty) {
    // Ambil data cart dan cari index produk di cart berdasarkan id produk
    const cart = getCart();
    // Cari index produk di cart berdasarkan id produk
    const idx = cart.findIndex(i => i.id === produkId);
    // Jika produk tidak ditemukan di cart, maka fungsi akan berhenti dan tidak melakukan apa-apa
    if (idx < 0) return;
    // Jika qty kurang dari atau sama dengan 0, hapus produk dari cart
    if (qty <= 0) cart.splice(idx, 1);
    // Jika qty valid, perbarui jumlah produk di cart
    else cart[idx].qty = qty;
    // Simpan kembali cart yang sudah diperbarui ke localStorage
    saveCart(cart);
}
// Fungsi untuk menghapus produk dari cart berdasarkan id produk
function removeFromCart(produkId) {
    // Filter cart untuk menghapus produk dengan id yang diberikan, lalu simpan kembali ke localStorage
    saveCart(getCart().filter(i => i.id !== produkId));
}
// Fungsi untuk mengosongkan seluruh cart (misalnya setelah checkout berhasil)
function clearCart() { 
    // Mengosongkan cart dengan menyimpan array kosong ke localStorage untuk user yang sedang login
    saveCart([]); 
}
// Fungsi untuk menghitung total jumlah item di cart, digunakan untuk menampilkan badge jumlah di navbar
function getCartCount() {
    // Menghitung total jumlah item di cart dengan menjumlahkan properti qty dari setiap produk yang ada di cart
    return getCart().reduce((s, i) => s + i.qty, 0);
}

// ── HISTORY (RIWAYAT TRANSAKSI) ──────────────────────────
// Fungsi pembantu untuk mendapatkan key history yang spesifik per user agar data history tidak tercampur antar user
function getHistoryKey() {
    // Ambil user yang sedang login untuk menentukan key history yang spesifik per user agar data history tidak tercampur antar user
    const user = getCurrentUser();
    // Fungsi pembantu untuk mendapatkan key history yang spesifik per user agar data history tidak tercampur antar user
    return user ? `history_${user.email}` : null;
}
// Fungsi untuk mendapatkan data history dari localStorage berdasarkan user yang sedang login
function getHistory() {
    // Ambil key history untuk user yang sedang login
    const key = getHistoryKey();
    // Jika key tidak tersedia (misalnya user belum login), maka fungsi akan mengembalikan array kosong untuk mencegah error saat mencoba mengakses history tanpa user yang valid
    if (!key) return [];
    // Mengambil data history dari localStorage menggunakan key yang sudah disesuaikan dengan user yang sedang login, jika tidak ada maka mengembalikan array kosong
    return JSON.parse(localStorage.getItem(key) || "[]");
}
// Fungsi untuk menyimpan data history ke localStorage berdasarkan user yang sedang login
function saveOrder(order) {
    // Ambil key history untuk user yang sedang login
    const key = getHistoryKey();
    // Jika key tidak tersedia (misalnya user belum login), maka fungsi akan berhenti dan tidak melakukan apa-apa
    if (!key) return;
    // Menambahkan order baru di awal array agar muncul paling atas, dan membatasi penyimpanan maksimal 50 history terakhir
    const history = getHistory();
    // Menambahkan order baru di awal array agar muncul paling atas, dan membatasi penyimpanan maksimal 50 history terakhir
    history.unshift(order);
    // Simpan hanya 20 history terakhir untuk menghemat storage
    localStorage.setItem(key, JSON.stringify(history));
}

// ── NOTIFIKASI (INBOX) ───────────────────────────────────
function getNotifKey() {
    // Ambil user yang sedang login untuk menentukan key notifikasi yang spesifik per user agar data notifikasi tidak tercampur antar user
    const user = getCurrentUser();
    // Fungsi pembantu untuk mendapatkan key notifikasi yang spesifik per user agar data notifikasi tidak tercampur antar user
    return user ? `vs_notif_${user.email}` : null;
}
// Fungsi untuk mendapatkan data notifikasi dari localStorage berdasarkan user yang sedang login
function getNotifs() {
    // Ambil key notifikasi untuk user yang sedang login
    const key = getNotifKey();
    //      Jika key tidak tersedia (misalnya user belum login), maka fungsi akan mengembalikan array kosong untuk mencegah error saat mencoba mengakses notifikasi tanpa user yang valid
    if (!key) return [];
    // Mengambil data notifikasi dari localStorage menggunakan key yang sudah disesuaikan dengan user yang sedang login, jika tidak ada maka mengembalikan array kosong
    return JSON.parse(localStorage.getItem(key) || "[]");
}
// Fungsi untuk menambahkan notifikasi baru ke localStorage berdasarkan user yang sedang login
function pushNotif(message, type = "info") {
    // Ambil key notifikasi untuk user yang sedang login
    const key = getNotifKey();
    // Jika key tidak tersedia (misalnya user belum login), maka fungsi akan berhenti dan tidak melakukan apa-apa
    if (!key) return;
    // Menambahkan notifikasi baru di awal array agar muncul paling atas, dan membatasi penyimpanan maksimal 30 notifikasi terakhir
    const notifs = getNotifs();
    // Menambahkan notifikasi baru di awal array agar muncul paling atas, dan membatasi penyimpanan maksimal 30 notifikasi terakhir
    notifs.unshift({
        // Setiap notifikasi memiliki id unik berdasarkan timestamp, pesan, tipe, waktu, dan status baca untuk memudahkan manajemen notifikasi di kemudian hari
        id: Date.now(),
        // Setiap notifikasi memiliki id unik berdasarkan timestamp, pesan, tipe, waktu, dan status baca untuk memudahkan manajemen notifikasi di kemudian hari
        message,
        // Setiap notifikasi memiliki id unik berdasarkan timestamp, pesan, tipe, waktu, dan status baca
        type,
        // Setiap notifikasi memiliki id unik berdasarkan timestamp, pesan, tipe, waktu, dan status baca
        time: new Date().toLocaleString("id-ID"),
        // Setiap notifikasi memiliki id unik berdasarkan timestamp, pesan, tipe, waktu, dan status baca
        read: false
    });
    // Simpan kembali notifikasi yang sudah diperbarui ke localStorage
    localStorage.setItem(key, JSON.stringify(notifs.slice(0, 30)));
}
// Fungsi untuk menandai semua notifikasi sebagai sudah dibaca
function markAllNotifsRead() {
    // Ambil key notifikasi untuk user yang sedang login
    const key = getNotifKey();
    //  Jika key tidak tersedia (misalnya user belum login), maka fungsi akan berhenti dan tidak melakukan apa-apa
    if (!key) return;
    // Update semua notifikasi dengan properti read: true untuk menandai sebagai sudah dibaca
    const notifs = getNotifs().map(n => ({ ...n, read: true }));
    // Simpan kembali notifikasi yang sudah diperbarui ke localStorage
    localStorage.setItem(key, JSON.stringify(notifs));
}
// Fungsi untuk menghitung jumlah notifikasi yang belum dibaca, digunakan untuk menampilkan badge jumlah di navbar
function getUnreadCount() {
    // Menghitung jumlah notifikasi yang belum dibaca dengan memfilter data notifikasi dan menghitung yang memiliki properti read: false
    return getNotifs().filter(n => !n.read).length;
}
// Fungsi untuk menghapus notifikasi berdasarkan id notifikasi
function clearNotif(id) {
    // Ambil key notifikasi untuk user yang sedang login
    const key = getNotifKey();
    // Jika key tidak tersedia (misalnya user belum login), maka fungsi akan berhenti dan tidak melakukan apa-apa
    if (!key) return;
    // Filter notifikasi untuk menghapus notifikasi dengan id yang diberikan
    const notifs = getNotifs().filter(n => n.id !== id);
    // Simpan kembali notifikasi yang sudah difilter ke localStorage
    localStorage.setItem(key, JSON.stringify(notifs));
}

// ── TOAST CUSTOM ─────────────────────────────────────────
// Fungsi untuk menampilkan notifikasi toast dengan antrian agar tidak tumpang tindih
let _toastQueue = [];
// Fungsi untuk menampilkan notifikasi toast dengan antrian agar tidak tumpang tindih
let _toastRunning = false;
// Fungsi untuk menampilkan notifikasi toast dengan antrian agar tidak tumpang tindih
function showPopup(message, type = "success") {
    _toastQueue.push({ message, type });
    if (!_toastRunning) _processToast();
}
// Fungsi pembantu untuk memproses antrian toast dan menampilkan notifikasi satu per satu dengan animasi
function _processToast() {
    // Jika antrian toast kosong, setel status running ke false dan keluar dari fungsi
    if (!_toastQueue.length) { _toastRunning = false; return; }
    // Setel status running ke true agar proses toast berikutnya tidak dijalankan bersamaan
    _toastRunning = true;
    // Ambil data pesan dan tipe dari antrian toast
    const { message, type } = _toastQueue.shift();
// Konfigurasi gaya dan ikon untuk setiap tipe notifikasi
    const cfg = {
        success: { icon: "✓", accent: "#22c55e",  label: "Berhasil" },
        error:   { icon: "✗", accent: "#ef4444",  label: "Error"    },
        warning: { icon: "⚠", accent: "#f97316",  label: "Perhatian"},
        info:    { icon: "ℹ", accent: "#6366f1",  label: "Info"     },
    };
    // Ambil konfigurasi berdasarkan tipe, jika tipe tidak dikenali maka gunakan konfigurasi default untuk info
    const c = cfg[type] || cfg.info;
// Membuat elemen toast dengan gaya inline untuk memastikan konsistensi tampilan, dan menyertakan ikon, label, pesan, serta tombol close
    const toast = document.createElement("div");
    // Membuat elemen toast dengan gaya inline untuk memastikan konsistensi tampilan, dan menyertakan ikon, label, pesan, serta tombol close
    toast.className = "vs-toast";
    toast.style.cssText = `
    
        position:fixed; top:72px; right:16px; z-index:9999;
        width:300px; max-width:calc(100vw - 32px);
        background:#fff; border-radius:12px;
        box-shadow:0 4px 24px rgba(0,0,0,0.12), 0 1px 4px rgba(0,0,0,0.06);
        border-left:4px solid ${c.accent};
        display:flex; align-items:flex-start; gap:10px;
        padding:14px 14px 14px 16px;
        opacity:0; transform:translateX(20px);
        transition:opacity 0.3s ease, transform 0.3s ease;
        font-family:inherit;
    `;
    // Membuat elemen toast dengan gaya inline untuk memastikan konsistensi tampilan, dan menyertakan ikon, label, pesan, serta tombol close
    toast.innerHTML = `
        <span style="font-size:16px;color:${c.accent};font-weight:700;flex-shrink:0;margin-top:1px">${c.icon}</span>
        <div style="flex-grow:1;min-width:0">
            <p style="font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:.05em;margin:0 0 2px">${c.label}</p>
            <p style="font-size:13px;color:#111827;margin:0;line-height:1.4">${message}</p>
        </div>
        <button class="vs-toast-close" style="background:none;border:none;color:#9ca3af;font-size:18px;cursor:pointer;padding:0;line-height:1;flex-shrink:0;margin-top:-2px">×</button>
    `;
    document.body.appendChild(toast);
// Membuat elemen toast dengan gaya inline untuk memastikan konsistensi tampilan, dan menyertakan ikon, label, pesan, serta tombol close    
    const bar = document.createElement("div");
    // Membuat elemen toast dengan gaya inline untuk memastikan konsistensi tampilan, dan menyertakan ikon, label, pesan, serta tombol close
    bar.style.cssText = `
        position:absolute;bottom:0;left:0;height:3px;border-radius:0 0 0 12px;
        background:${c.accent};width:100%;
        transition:width 5s linear;
    `;
    // Membuat elemen toast dengan gaya inline untuk memastikan konsistensi tampilan, dan menyertakan ikon, label, pesan, serta tombol close
    toast.appendChild(bar);
// Gunakan requestAnimationFrame untuk memastikan animasi transisi berjalan dengan lancar setelah elemen toast ditambahkan ke DOM, lalu mulai animasi masuk dan atur timeout untuk memulai animasi bar yang menunjukkan durasi tampilnya toast
    requestAnimationFrame(() => {
        // Gunakan requestAnimationFrame untuk memastikan animasi transisi berjalan dengan lancar setelah elemen toast ditambahkan ke DOM, lalu mulai animasi masuk dan atur timeout untuk memulai animasi bar yang menunjukkan durasi tampilnya toast
        toast.style.opacity = "1";
        // Gunakan requestAnimationFrame untuk
        toast.style.transform = "translateX(0)";
        // Gunakan requestAnimationFrame untuk
        setTimeout(() => { bar.style.width = "0%"; }, 50);
    });
// Fungsi untuk menutup toast dengan animasi keluar, lalu menghapus elemen toast dari DOM dan memproses toast berikutnya di antrian
    const closeToast = () => {
        // Fungsi untuk menutup toast dengan animasi keluar, lalu menghapus elemen toast dari DOM dan memproses toast berikutnya di antrian
        toast.style.opacity = "0";
        //  Fungsi untuk menutup toast dengan animasi keluar, lalu menghapus elemen toast dari DOM dan memproses toast berikutnya di antrian
        toast.style.transform = "translateX(20px)";
        // Fungsi untuk menutup toast dengan animasi keluar, lalu menghapus elemen toast dari DOM dan memproses toast berikutnya di antrian
        setTimeout(() => {
            // Fungsi untuk menutup toast dengan animasi keluar, lalu menghapus elemen toast dari DOM dan memproses toast berikutnya di antrian
            toast.remove();
            // Setelah toast dihapus, proses toast berikutnya di antrian dengan delay kecil untuk memastikan transisi berjalan lancar
            setTimeout(_processToast, 100);
            //  Setelah toast dihapus, proses toast berikutnya di antrian dengan delay kecil untuk memastikan transisi berjalan lancar
        }, 300);
    };
// Tambahkan event listener pada tombol close untuk menutup toast saat diklik, dan juga atur timeout otomatis untuk menutup toast setelah 5 detik
    toast.querySelector(".vs-toast-close").addEventListener("click", closeToast);
    //          Tambahkan event listener pada tombol close untuk menutup toast saat diklik, dan juga atur timeout otomatis untuk menutup toast setelah 5 detik
    setTimeout(closeToast, 5000);
}

// Fungsi pembantu avatar dikembalikan agar sistem tidak crash/error
function _getAvatarHTML(user) {
    // Fungsi pembantu untuk menghasilkan HTML avatar berdasarkan nama user, menggunakan huruf pertama dari nama dan menampilkan tanda tanya jika nama tidak tersedia
    return user && user.name ? user.name[0].toUpperCase() : "?";
}

// Fungsi pembantu untuk toggle menu hamburger di mobile
function toggleMobileMenu() {
    // Fungsi pembantu untuk toggle menu hamburger di mobile dengan mengubah gaya display antara "flex" dan "none" pada elemen menu, sehingga menu dapat ditampilkan atau disembunyikan saat tombol hamburger diklik
    const menu = document.getElementById("nav-links-container");
    if (!menu) return;
    // Fungsi pembantu untuk toggle menu hamburger di mobile dengan mengubah gaya display antara "flex" dan "none" pada elemen menu, sehingga menu dapat ditampilkan atau disembunyikan saat tombol hamburger diklik    
    if (menu.style.display === "flex") {
        //      Fungsi pembantu untuk toggle menu hamburger di mobile dengan mengubah gaya display antara "flex" dan "none" pada elemen menu, sehingga menu dapat ditampilkan atau disembunyikan saat tombol hamburger diklik
        menu.style.display = "none";
    } else { // Fungsi pembantu untuk toggle menu hamburger di mobile dengan mengubah gaya display antara "flex" dan "none" pada elemen menu, sehingga menu dapat ditampilkan atau disembunyikan saat tombol hamburger diklik
        menu.style.display = "flex";
    }
}

// ── NAVBAR RENDERING (DIPERBARUI TOTAL POSISI BADGE KEDuA-DUANYA) ───────────────────
function renderNavbar(activePage = "", isLanding = false) {
    const user = getCurrentUser();
    const cartCount = isLoggedIn() ? getCartCount() : 0;
    const homeLink = isLanding ? "index.html" : "home.html";

    // Badge merah Cart dibuat absolute agar posisinya sama menempel di atas kanan teks
    const cartBadge = cartCount > 0
        ? `<span style="background:#ef4444;color:#fff;font-size:9px;font-weight:700;border-radius:999px;position:absolute;top:-4px;right:-14px;display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;padding:0 4px;line-height:1;">${cartCount}</span>`
        : "";

    let authLinks;
    if (user) {
        const unread = getUnreadCount();
        
        // Badge merah Notifikasi (Absolute menempel di kanan atas teks)
        const notifBadge = unread > 0
            ? `<span style="background:#ef4444;color:#fff;font-size:9px;font-weight:700;border-radius:999px;position:absolute;top:-4px;right:-14px;display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;padding:0 4px;line-height:1;">${unread > 9 ? "9+" : unread}</span>`
            : "";
        
        const namaUser = user.name ? user.name : "User";

        authLinks = `
                        <span class="nav-user-greet" style="font-size:13px;font-weight:600;color:#f3f4f6;cursor:default">Hi, ${namaUser}</span>
            <a href="profile.html" style="font-size:13px;font-weight:500;color:#d1d5db;text-decoration:none" onmouseover="this.style.color='#fff'" onmouseout="this.style.color='#d1d5db'">Profile</a>
            <a href="history.html" style="font-size:13px;font-weight:500;color:#d1d5db;text-decoration:none" onmouseover="this.style.color='#fff'" onmouseout="this.style.color='#d1d5db'">History</a>
            
            <div style="position:relative;display:inline-block;line-height:1;">
                <a href="cart.html" style="color:#d1d5db;text-decoration:none;display:flex;align-items:center;padding:4px 0" onmouseover="this.style.color='#fff'" onmouseout="this.style.color='#d1d5db'" title="Keranjang Belanja">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                </a>
                ${cartBadge}
            </div>
            
            <div style="position:relative;display:inline-block;line-height:1;">
                <button onclick="toggleNotifPanel()" style="background:none;border:none;cursor:pointer;color:#d1d5db;padding:4px 0;line-height:1;display:flex;align-items:center;" onmouseover="this.style.color='#fff'" onmouseout="this.style.color='#d1d5db'" title="Notifikasi">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                </button>
                ${notifBadge}
            </div>
            
            <button onclick="handleLogout()" style="font-size:13px;font-weight:500;color:#f87171;background:none;border:none;cursor:pointer;text-align:left;padding:4px 0;" onmouseover="this.style.color='#fca5a5'" onmouseout="this.style.color='#f87171'">Logout</button>
        `;

    } else {
        authLinks = `
            <a href="register.html" class="nav-login-btn" style="font-size:13px;font-weight:500;color:#fff;background:#374151;padding:6px 14px;border-radius:8px;text-decoration:none;text-align:center;" onmouseover="this.style.background='#4b5563'" onmouseout="this.style.background='#374151'">Register</a>
            <a href="login.html" class="nav-login-btn" style="font-size:13px;font-weight:500;color:#fff;background:#374151;padding:6px 14px;border-radius:8px;text-decoration:none;text-align:center;" onmouseover="this.style.background='#4b5563'" onmouseout="this.style.background='#374151'">Login</a>
        `;
    }

    return `
        <style>
            .nav-container {
                display: flex; justify-content: space-between; align-items: center; max-width: 1280px; margin: 0 auto; padding: 12px 16px; gap: 8px; position: relative;
            }
            .nav-links {
                display: flex; align-items: center; gap: 18px;
            }
            .hamburger-btn {
                display: none; background: none; border: none; color: #d1d5db; font-size: 24px; cursor: pointer; padding: 4px; line-height: 1;
            }
            @media (max-width: 768px) {
                .hamburger-btn {
                    display: block;
                }
                .nav-links {
                    display: none; flex-direction: column; position: absolute; top: 100%; left: 0; right: 0; background: #1f2937; padding: 20px; gap: 16px; border-top: 1px solid #374151; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); align-items: flex-start; z-index: 999;
                }
                .nav-links a, .nav-links button {
                    font-size: 15px !important; padding: 4px 0; display: inline-block; width: auto; text-align: left;
                }
                .nav-user-greet {
                    border-bottom: 1px solid #374151; padding-bottom: 8px; margin-bottom: 4px; width: 100%; display: block;
                }
                .nav-login-btn {
                    padding: 10px !important; text-align: center !important; width: 100% !important;
                }
            }
        </style>

        <nav style="background:#111827; position: relative;">
            <div class="nav-container">
                <a href="${homeLink}" style="font-size:18px;font-weight:700;color:#fff;text-decoration:none;letter-spacing:.05em;flex-shrink:0">Vestisfera</a>
                
                <button class="hamburger-btn" onclick="toggleMobileMenu()" title="Menu">☰</button>
                
                <div id="nav-links-container" class="nav-links">${authLinks}</div>
            </div>
        </nav>

        <div id="notif-panel" style="
            display:none;position:fixed;top:56px;right:12px;z-index:9998;
            width:320px;max-width:calc(100vw - 24px);max-height:420px;overflow-y:auto;
            background:#fff;border-radius:16px;
            box-shadow:0 8px 32px rgba(0,0,0,0.14),0 2px 8px rgba(0,0,0,0.06);
            border:1px solid #e5e7eb;
        ">
            <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 16px 10px;border-bottom:1px solid #f3f4f6">
                <span style="font-size:14px;font-weight:700;color:#111827">Notifikasi</span>
                <button onclick="clearAllNotifs()" style="font-size:11px;color:#9ca3af;background:none;border:none;cursor:pointer" onmouseover="this.style.color='#ef4444'" onmouseout="this.style.color='#9ca3af'">Hapus semua</button>
            </div>
            <div id="notif-list" style="padding:8px 0"></div>
        </div>
    `;
}

function toggleNotifPanel() {
    // Fungsi untuk toggle panel notifikasi dengan mengubah gaya display antara "block
    const panel = document.getElementById("notif-panel");
    if (!panel) return;
    const isHidden = panel.style.display === "none";
    panel.style.display = isHidden ? "block" : "none";
    if (isHidden) {
        markAllNotifsRead();
        renderNotifList();
        document.querySelectorAll("[onclick='toggleNotifPanel()']").forEach(btn => {
            const badge = btn.parentNode.querySelector("span");
            if (badge) badge.remove();
        });
    }
    setTimeout(() => {
        document.addEventListener("click", closeNotifOnOutside, { once: true });
    }, 10);
}
// Fungsi pembantu untuk menutup panel notifikasi saat pengguna mengklik di luar panel atau tombol notifikasi, dengan memeriksa apakah target klik berada di dalam panel atau tombol, jika tidak maka panel akan disembunyikan
function closeNotifOnOutside(e) {
    const panel = document.getElementById("notif-panel");
    if (!panel) return;
    if (!panel.contains(e.target) && !e.target.closest("[onclick='toggleNotifPanel()']")) {
        panel.style.display = "none";
    }
}
// Fungsi untuk merender daftar notifikasi di dalam panel notifikasi dengan mengambil data notifikasi dari localStorage, dan menampilkan pesan, waktu, serta tombol hapus untuk setiap

function renderNotifList() {
    // Fungsi untuk merender daftar notifikasi di dalam panel notifikasi dengan mengambil data notifikasi dari localStorage, dan menampilkan pesan, waktu, serta tombol hapus untuk setiap
    const list = document.getElementById("notif-list");
    // Fungsi untuk merender daftar notifikasi di dalam panel notifikasi dengan mengambil data notifikasi dari localStorage, dan menampilkan pesan, waktu, serta tombol hapus untuk setiap
    if (!list) return;
    //      Fungsi untuk merender daftar notifikasi di dalam panel notifikasi dengan mengambil data notifikasi dari localStorage, dan menampilkan pesan, waktu, serta tombol hapus untuk setiap
    const notifs = getNotifs();
    if (!notifs.length) {
        // Fungsi untuk merender daftar notifikasi di dalam panel notifikasi dengan mengambil data notifikasi dari localStorage, dan menampilkan pesan, waktu, serta tombol hapus untuk setiap
        list.innerHTML = `<div style="padding:24px 16px;text-align:center;color:#9ca3af;font-size:13px">Belum ada notifikasi</div>`;
        return;
    }
    // Fungsi untuk merender daftar notifikasi di dalam panel notifikasi dengan mengambil data notifikasi dari localStorage, dan menampilkan pesan, waktu, serta tombol hapus untuk setiap
    const icons = { success:"✓", error:"✗", warning:"⚠", info:"ℹ" };
    const accents = { success:"#22c55e", error:"#ef4444", warning:"#f97316", info:"#6366f1" };
    list.innerHTML = notifs.map(n => `
        <div style="display:flex;align-items:flex-start;gap:10px;padding:10px 16px;border-bottom:1px solid #f9fafb;position:relative" class="notif-item">
            <span style="font-size:14px;color:${accents[n.type]||accents.info};flex-shrink:0;margin-top:1px">${icons[n.type]||icons.info}</span>
            <div style="flex-grow:1;min-width:0">
                <p style="font-size:13px;color:#111827;margin:0 0 3px;line-height:1.4">${n.message}</p>
                <p style="font-size:11px;color:#9ca3af;margin:0">${n.time}</p>
            </div>
            <button onclick="deleteNotif(${n.id})" style="background:none;border:none;cursor:pointer;color:#d1d5db;font-size:16px;padding:0;flex-shrink:0;line-height:1" onmouseover="this.style.color='#ef4444'" onmouseout="this.style.color='#d1d5db'">×</button>
        </div>
    `).join("");
}
// Fungsi untuk merender daftar notifikasi di dalam panel notifikasi dengan mengambil data notifikasi dari localStorage, dan menampilkan pesan, waktu, serta tombol hapus untuk setiap
function deleteNotif(id) {
    clearNotif(id);
    renderNotifList();
}
// Fungsi untuk merender daftar notifikasi di dalam panel notifikasi dengan mengambil data notifikasi dari localStorage, dan menampilkan pesan, waktu, serta tombol hapus untuk setiap
function clearAllNotifs() {
    const key = getNotifKey();
    if (!key) return;
    localStorage.removeItem(key);
    renderNotifList();
}
// Fungsi untuk merender daftar notifikasi di dalam panel notifikasi dengan mengambil data notifikasi dari localStorage, dan menampilkan pesan, waktu, serta tombol hapus untuk setiap
function handleLogout() {
    pushNotif("Kamu berhasil logout.", "info");
    logout();
    showPopup("Berhasil logout. Sampai jumpa!", "info");
    setTimeout(() => { window.location.href = "index.html"; }, 1200);
}