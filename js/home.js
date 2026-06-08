// Menginisialisasi variabel array global kosong untuk menyimpan semua data objek produk dari server API
let semuaProduk = [];
// Menginisialisasi variabel string global untuk menandai status filter kategori produk yang aktif secara default
let kategoriTerpilih = "all";

// ── API DATA PRODUK ───────────────────────────────────────
// Memulai deklarasi fungsi asinkron bernama ambilProduk untuk memproses pengambilan data dari database luar
async function ambilProduk() {
    // Membuka blok kode try untuk mencoba mengeksekusi proses pembacaan data jaringan API
    try {
        // Melakukan request HTTP Fetch API menuju URL endpoint data produk dari situs FakeStoreAPI
        const res = await fetch("https://fakestoreapi.com/products");
        // Memeriksa status respon jaringan, jika gagal atau tidak sukses maka lempar pesan error ke blok catch
        if (!res.ok) throw new Error();
        // Mengubah format data respon mentah yang sukses dari server menjadi format objek data array JSON
        semuaProduk = await res.json();
    // Berpindah ke blok catch yang akan menangkap dan mengatasi segala bentuk kegagalan proses di atas
    } catch {
        // Menyisipkan pesan teks error berwarna merah ke dalam elemen DOM produk jika data gagal termuat
        document.getElementById("products").innerHTML =
            `<div class="col-span-full text-center py-10"><p style="color:#ef4444">Gagal mengambil data produk</p></div>`;
    }
// Batas akhir penutup dari baris isi fungsi asinkron ambilProduk
}

// ── CART STATE PER CARD ───────────────────────────────────
// Membuat sebuah objek kosong global bernama cardQty untuk melacak kuantitas produk per kartu belanja
const cardQty = {};

// Mendefinisikan fungsi pembantu getCardQty untuk mengembalikan jumlah kuantitas produk berdasarkan key ID
function getCardQty(id) { return cardQty[id] || 0; }
// Mendefinisikan fungsi pembantu setCardQty untuk memperbarui nilai kuantitas produk dengan batas bawah nol
function setCardQty(id, v) { cardQty[id] = Math.max(0, v); }

// ── CARD PRODUK ELEMENT ───────────────────────────────────
// Memulai deklarasi fungsi buatCardProduk untuk membuat struktur komponen visual satu unit kartu produk
function buatCardProduk(produk) {
    // Membuat sebuah elemen div pembungkus baru di dalam memori dokumen objek model (DOM) browser
    const card = document.createElement("div");
    // Mengisi daftar susunan nama class utility Tailwind CSS pada elemen div pembungkus kartu produk tersebut
    card.className = "card-wrap rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition duration-300 flex flex-col overflow-hidden";
    // Menerapkan properti style inline CSS secara langsung agar kursor mouse tetap berupa panah biasa (default)
    card.style = "cursor:default";

    // Memanggil fungsi internal untuk mengecek jumlah kuantitas produk saat ini yang ada di keranjang
    const inCart = getCardQty(produk.id);

    // Menyisipkan potongan kerangka template literal HTML lengkap untuk merender antarmuka kartu produk
    card.innerHTML = `
        <div style="background:#f9fafb;display:flex;align-items:center;justify-content:center;overflow:hidden;aspect-ratio:1;border-bottom:1px solid #f3f4f6">
            <img src="${produk.image}" alt="${produk.title}"
                style="max-height:160px;max-width:100%;object-fit:contain;padding:16px"
                loading="lazy">
        </div>
        <div style="padding:12px;display:flex;flex-direction:column;flex-grow:1">
            <p style="font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#a8a29e;font-weight:600;margin:0 0 4px">${produk.category}</p>
            <h3 style="font-size:13px;font-weight:600;color:#111827;margin:0 0 6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:38px">${produk.title}</h3>
            <div style="display:flex;align-items:center;gap:4px;margin-bottom:10px">
                <span style="color:#f59e0b;font-size:11px">★</span>
                <span style="font-size:11px;color:#6b7280">${produk.rating.rate} (${produk.rating.count})</span>
            </div>
            <div style="margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:6px">
                <span style="font-size:15px;font-weight:700;color:#111827">$${produk.price}</span>
                <div style="display:flex;align-items:center;gap:6px">
                    <div id="cart-ctrl-${produk.id}" style="display:${inCart > 0 ? 'flex' : 'none'};align-items:center;background:#f4f4f3;border-radius:8px;overflow:hidden">
                        <button class="qty-btn" onclick="changeQty(${produk.id}, -1, event)" style="width:26px;height:26px">−</button>
                        <span class="qty-val" id="qty-val-${produk.id}">${inCart}</span>
                        <button class="qty-btn" onclick="changeQty(${produk.id}, 1, event)" style="width:26px;height:26px">+</button>
                    </div>
                    <button id="add-btn-${produk.id}"
                        onclick="addCardToCart(${produk.id}, event)"
                        style="display:${inCart > 0 ? 'none' : 'flex'};align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;background:#1c1917;border:none;cursor:pointer;transition:background .15s"
                        onmouseover="this.style.background='#292524'" onmouseout="this.style.background='#1c1917'"
                        title="Tambah ke Keranjang">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                    </button>
                    <a href="detail.html?id=${produk.id}"
                        style="font-size:11px;font-weight:600;color:#6b7280;text-decoration:none;padding:4px 8px;border:1px solid #e5e7eb;border-radius:7px;white-space:nowrap;transition:all .15s"
                        onmouseover="this.style.borderColor='#9ca3af';this.style.color='#111827'"
                        onmouseout="this.style.borderColor='#e5e7eb';this.style.color='#6b7280'">
                        Detail
                    </a>
                </div>
            </div>
        </div>
    `;
    // Mengembalikan objek elemen kartu yang telah lengkap dikonstruksi agar bisa ditempel ke halaman DOM
    return card;
// Batas akhir penutup dari keseluruhan baris isi fungsi buatCardProduk
}

// ── KARTU BELANJA (CART ACTIONS) ──────────────────────────
// Membuat objek kamus kosong global bernama produkMap sebagai referensi cepat pencarian data produk lewat ID
const produkMap = {};

// Memulai fungsi addCardToCart untuk menangani aksi penambahan produk pertama kali ke dalam keranjang
function addCardToCart(id, e) {
    // Menghentikan aksi penyebaran event klik (bubbling) agar tidak memicu fungsi klik dari elemen induknya
    e && e.stopPropagation();
    // Memeriksa status login, jika belum masuk sistem maka tampilkan pop up peringatan dan sudahi fungsi
    if (!isLoggedIn()) { showPopup("Login dulu untuk menambahkan ke keranjang.", "warning"); return; }
    // Mencari objek data produk yang sesuai dari variabel referensi produkMap berdasarkan kunci parameter ID
    const produk = produkMap[id];
    // Melakukan validasi proteksi keamanan, jika objek produk tidak ditemukan atau tidak valid maka batalkan
    if (!produk) return;
    // Mengatur kuantitas lokal kartu produk bersangkutan menjadi bernilai integer satu di dalam state cardQty
    setCardQty(id, 1);
    // Memanggil fungsi inti eksternal untuk menyimpan data produk dan kuantitas satu ke memori keranjang global
    addToCart(produk, 1);

    // Mengambil referensi elemen DOM kontroler jumlah kuantitas, tombol tambah, dan wadah teks angka nilai
    const ctrl = document.getElementById(`cart-ctrl-${id}`);
    // Mengambil elemen tombol tambah keranjang berdasarkan ID unik produk untuk diubah tampilan visibilitasnya
    const btn  = document.getElementById(`add-btn-${id}`);
    // Mengambil elemen text penampung angka kuantitas barang pada kartu produk bersangkutan dari dokumen HTML
    const val  = document.getElementById(`qty-val-${id}`);
    // Mengubah tampilan gaya inline CSS blok kontroler kuantitas (+/-) agar muncul di layar (flex)
    if (ctrl) ctrl.style.display = "flex";
    // Menyembunyikan tombol ikon keranjang belanja bawaan awal kartu dengan mengubah properti display menjadi none
    if (btn)  btn.style.display  = "none";
    // Memperbarui isi konten teks angka kuantitas pada kartu tersebut menjadi bertuliskan karakter angka 1
    if (val)  val.textContent    = 1;
    // Memunculkan pesan pop up notifikasi bertipe sukses untuk memberi tahu produk berhasil ditambahkan
    showPopup("Ditambahkan ke keranjang ", "success");
    // Menjalankan fungsi penyegaran komponen navbar agar angka notifikasi ikon keranjang ikut terupdate
    refreshNavbar();
// Batas penutup dari blok baris isi logika fungsi addCardToCart
}

// Memulai fungsi changeQty untuk menambah atau mengurangi jumlah barang belanjaan langsung dari kartu produk
function changeQty(id, delta, e) {
    // Menghentikan perambatan event klik ke elemen html di luarnya agar tidak terjadi salah eksekusi
    e && e.stopPropagation();
    // Memastikan keberadaan data objek produk yang dicari dari map indeks sebelum melanjutkan perhitungan
    const produk = produkMap[id];
    // Jika data produk terbukti tidak ada di database lokal map, maka segera hentikan jalannya fungsi
    if (!produk) return;
    // Menghitung nilai kuantitas baru dengan menambahkan nilai kuantitas saat ini dengan angka perubahan delta
    const newQty = getCardQty(id) + delta;
    // Menyimpan hasil perhitungan kuantitas baru tersebut ke dalam state memori lokal cardQty
    setCardQty(id, newQty);

    // Mengambil referensi elemen DOM pembungkus kontroler kuantitas barang belanja berdasarkan ID produk
    const ctrl = document.getElementById(`cart-ctrl-${id}`);
    // Mengambil objek tombol ikon tambah keranjang dari struktur DOM halaman web berdasarkan ID produk
    const btn  = document.getElementById(`add-btn-${id}`);
    // Mengambil objek teks kontainer penampil nilai kuantitas belanja dari struktur DOM berdasarkan ID produk
    const val  = document.getElementById(`qty-val-${id}`);

    // Mengecek kondisi logika jika kuantitas barang terbaru bernilai kurang dari atau sama dengan angka nol
    if (newQty <= 0) {
        // Memanggil fungsi eksternal sistem untuk menghapus produk secara permanen dari daftar keranjang belanja
        removeFromCart(id);
        // Menyembunyikan komponen tombol kontrol kuantitas (+/-) karena jumlah barang sudah habis kosong
        if (ctrl) ctrl.style.display = "none";
        // Menampilkan kembali tombol dasar ikon tambah keranjang belanja awal pada komponen kartu produk
        if (btn)  btn.style.display  = "flex";
        // Memunculkan pop up info berwarna biru yang menjelaskan bahwa barang telah berhasil dikeluarkan
        showPopup("Produk dihapus dari keranjang.", "info");
    // Alur penanganan alternatif jika kuantitas barang terbaru masih berada di atas angka nol (minimal 1)
    } else {
        // Memperbarui data jumlah kuantitas produk bersangkutan di memori keranjang belanja pusat aplikasi
        updateCartQty(id, newQty);
        // Mengubah tampilan teks angka kuantitas di kartu produk sesuai dengan nilai variabel newQty terbaru
        if (val) val.textContent = newQty;
    }
    // Memperbarui baris tampilan menu navbar untuk menyamakan total angka keranjang belanja teranyar
    refreshNavbar();
// Batas penutup dari blok baris isi logika fungsi changeQty
}

// ── RENDER PRODUK DENGAN FITUR SEARCH DAN KATEGORI ────────
// Memulai fungsi tampilkanProduk untuk memfilter dan memasukkan list elemen kartu produk ke layar utama
function tampilkanProduk(data) {
    // Mengambil komponen elemen kontainer induk pencatat daftar produk bernama id 'products'
    const container = document.getElementById("products");
    // Melakukan validasi, jika elemen kontainer tersebut tidak eksis di halaman aktif maka batalkan fungsi
    if (!container) return;
    // Mengosongkan seluruh isi sisa render komponen kartu produk yang lama dari dalam kontainer HTML
    container.innerHTML = "";

    // Menyalin data array argumen masukan ke dalam variabel lokal penampung bernama allProducts
    const allProducts = data;
    // Mengambil data kategori aktif yang sedang ditekan oleh user dari variabel global kategoriTerpilih
    const activeCat = kategoriTerpilih;
    // Membaca karakter dari form pencarian, mengubahnya ke huruf kecil, dan membuang spasi di ujung teks
    const keyword = document.getElementById("search-input")?.value.toLowerCase().trim() || "";

    // Melakukan proses pemfilteran array produk berdasarkan kecocokan nama teks pencarian dan tombol kategori
    const filtered = allProducts.filter(p => {
        // Mengecek apakah kategori bernilai 'all' atau nama kategori objek produk sama dengan kategori aktif
        const cocokKategori = (activeCat === "all" || p.category === activeCat);
        // Mengecek apakah string judul teks nama produk mengandung karakter kata kunci yang dicari user
        const cocokNama = p.title.toLowerCase().includes(keyword);
        // Mengembalikan nilai boolean benar jika produk lolos seleksi filter kategori sekaligus nama produk
        return cocokKategori && cocokNama;
    });

    // Memeriksa kondisi jika hasil array produk yang sudah difilter ternyata kosong atau tidak ditemukan
    if (!filtered.length) {
        // Merender pesan teks peringatan bahwa barang dengan kata kunci tersebut tidak tersedia di sistem
        container.innerHTML = `<div class="col-span-full text-center py-10"><p class="text-red-500 font-medium" style="color:#ef4444; font-weight:500;">Produk "${keyword}" tidak ditemukan</p></div>`;
        // Menyudahi eksekusi fungsi tampilkanProduk agar tidak memproses kode rendering loop di bawahnya
        return;
    }

    // Melakukan perulangan data array hasil filter untuk digambar satu per satu ke dalam komponen halaman
    filtered.forEach(p => {
        // Memetakan objek data produk ke dalam kamus produkMap agar mudah diakses sewaktu-waktu lewat ID
        produkMap[p.id] = p;
        // Mencari apakah barang bersangkutan sudah tersimpan di keranjang belanja menggunakan pencarian find
        const cartItem = getCart().find(i => i.id === p.id);
        // Jika barang tersebut terbukti ada di keranjang, sinkronisasikan kuantitasnya ke state lokal kartu
        if (cartItem) setCardQty(p.id, cartItem.qty);
        // Menempelkan elemen kartu produk hasil buatan fungsi buatCardProduk ke dalam kontainer utama DOM
        container.appendChild(buatCardProduk(p));
    // Penutup baris dari fungsi perulangan foreach produk terfilter
    });
// Batas akhir penutup dari baris isi fungsi tampilkanProduk
}

// Memulai fungsi tampilkanPopularProduct untuk menampilkan produk rekomendasi terpopuler (rating >= 4)
function tampilkanPopularProduct() {
    // Mencari referensi komponen elemen penampung visual dengan atribut ID bernama 'popular-products'
    const container = document.getElementById("popular-products");
    // Menghentikan laju fungsi jika terdeteksi bahwa halaman web yang dibuka tidak memiliki kontainer ini
    if (!container) return; 
    // Menghapus elemen teks atau kartu lama yang tersisa di dalam elemen kontainer produk populer
    container.innerHTML = "";
    // Memfilter koleksi semua produk dengan rating di atas atau sama dengan 4, lalu jalankan perulangan foreach
    semuaProduk.filter(p => p.rating.rate >= 3).forEach(p => {
        // Memasukkan data produk populer ini ke dalam map referensi global berdasarkan properti ID produk
        produkMap[p.id] = p;
        // Mencari tahu apakah item produk populer ini sudah pernah dimasukkan ke dalam keranjang belanja pusat
        const cartItem = getCart().find(i => i.id === p.id);
        // Jika item ditemukan di keranjang belanja, daftarkan kuantitasnya ke memori penghitung kuantitas kartu
        if (cartItem) setCardQty(p.id, cartItem.qty);
        // Membuat komponen kartu lalu menambahkannya ke dalam struktur DOM kontainer produk populer halaman
        container.appendChild(buatCardProduk(p));
    // Penutup dari fungsi perulangan baris data produk populer terfilter
    });
// Batas penutup dari keseluruhan blok fungsi tampilkanPopularProduct
}

// ── LOGIKA BORDER AKTIF KATEGORI ──────────────────────────
// Memulai fungsi gantiBorderKategori untuk memperbarui gaya visual tombol kategori yang sedang dipilih aktif
function gantiBorderKategori() {
    // Melakukan perulangan ke semua elemen tombol HTML yang memiliki penanda class bernama 'category-btn'
    document.querySelectorAll(".category-btn").forEach(btn => {
        // Mengecek kondisi apakah nilai dataset category tombol sama dengan isi variabel global kategoriTerpilih
        if (btn.dataset.category === kategoriTerpilih) {
            // Menghapus daftar nama class styling Tailwind CSS untuk kondisi tombol tidak aktif (default)
            btn.classList.remove("border-gray-200", "text-gray-600", "bg-white");
            // Menyisipkan daftar class Tailwind CSS baru untuk memberikan efek border tebal tanda aktif dipilih
            btn.classList.add("border-gray-900", "text-gray-900", "bg-stone-100", "border-2");
        // Kondisi alternatif yang dijalankan bagi tombol-tombol kategori lain yang sedang tidak dipilih aktif
        } else {
            // Menghapus indikator class border tebal aktif dari komponen tombol yang tidak terpilih tersebut
            btn.classList.remove("border-gray-900", "text-gray-900", "bg-stone-100", "border-2");
            // Mengembalikan kumpulan nama class bawaan awal agar tombol kembali terlihat biasa / netral
            btn.classList.add("border-gray-200", "text-gray-600", "bg-white");
        }
    // Penutup dari proses perulangan foreach pengecekan tombol kategori
    });
// Batas penutup dari seluruh isi baris fungsi gantiBorderKategori
}

// Memulai fungsi setupKategori untuk memasang event listener klik pada setiap tombol menu kategori produk
function setupKategori() {
    // Menjalankan fungsi pewarnaan border aktif pertama kali saat fungsi inisialisasi menu dipanggil
    gantiBorderKategori();

    // Mengambil semua elemen tombol kategori di halaman web dan memprosesnya menggunakan metode perulangan
    document.querySelectorAll(".category-btn").forEach(btn => {
        // Memasang fungsi pendengar event klik untuk mendeteksi penekanan tombol kategori oleh pengguna
        btn.addEventListener("click", () => {
            // Memperbarui isi variabel kategoriTerpilih sesuai nilai data-category dari tombol yang diklik
            kategoriTerpilih = btn.dataset.category;
            // Merender ulang visual border aktif tombol agar berpindah posisi ke tombol kategori yang baru
            gantiBorderKategori();
            // Menampilkan ulang daftar produk yang sesuai dengan filter kategori terbaru ke layar browser
            tampilkanProduk(semuaProduk);
        });
    // Penutup dari perulangan foreach pemasangan fungsi klik tombol kategori
    });
// Batas penutup dari seluruh susunan fungsi setupKategori
}

// ── LOGIKA SEARCH BAR EVENT LISTENER ──────────────────────
// Memulai fungsi setupPencarian untuk mengonfigurasi interaksi input teks pada kotak form pencarian barang
function setupPencarian() {
    // Mendapatkan objek elemen DOM input teks pencarian berdasarkan atribut ID bernama 'search-input'
    const searchInput = document.getElementById("search-input");
    // Mendapatkan objek elemen DOM tombol silang pembersih teks lewat atribut ID bernama 'clear-search'
    const clearBtn = document.getElementById("clear-search");

    // Melakukan validasi, jika form input pencarian tidak ditemukan di halaman ini maka langsung batalkan
    if (!searchInput) return;

    // Memasang pendengar event 'input' pada kotak pencarian untuk mendeteksi setiap ketikan tombol keyboard
    searchInput.addEventListener("input", () => {
        // Memeriksa jika panjang karakter teks yang diketik oleh user di dalam form sudah lebih dari nol
        if (searchInput.value.length > 0) {
            // Menampilkan tombol silang pembersih teks dengan menghapus class utility pembatas 'hidden'
            clearBtn?.classList.remove("hidden");
        // Kondisi alternatif yang dijalankan jika kotak form pencarian dideteksi kosong tanpa karakter teks
        } else {
            // Menyembunyikan kembali komponen tombol silang pembersih dengan menambahkan class 'hidden'
            clearBtn?.classList.add("hidden");
        }
        // Menjalankan kembali fungsi tampilkanProduk untuk menyaring daftar barang sesuai ketikan huruf user
        tampilkanProduk(semuaProduk);
    });

    // Memasang fungsi pendengar klik pada komponen tombol silang untuk mereset isi form pencarian
    clearBtn?.addEventListener("click", () => {
        // Mengosongkan total seluruh isi teks karakter yang ada di dalam kotak input pencarian produk
        searchInput.value = "";
        // Menyembunyikan tombol silang pembersih itu sendiri dari pandangan layar dengan class 'hidden'
        clearBtn.classList.add("hidden");
        // Menampilkan kembali seluruh produk secara utuh tanpa saringan kata kunci teks pencarian lagi
        tampilkanProduk(semuaProduk);
    });
// Batas penutup dari susunan baris logika isi fungsi setupPencarian
}

// Fungsi pembantu untuk melakukan aksi pasang lepas (toggle) menu hamburger responsif di tampilan mobile
function toggleMobileMenuHome() {
    // Menghubungkan variabel ke komponen elemen wadah menu navigasi ber-ID 'navbar-auth-links'
    const menu = document.getElementById("navbar-auth-links");
    // Membatalkan kelanjutan proses eksekusi fungsi jika objek menu dideteksi tidak ada di halaman
    if (!menu) return;
    
    // Memeriksa kondisi jika status gaya tampilan display menu saat ini berformat string 'flex'
    if (menu.style.display === "flex") {
        // Menyembunyikan tampilan menu navigasi dari layar ponsel dengan merubah nilai display menjadi none
        menu.style.display = "none";
    // Langkah alternatif jika menu navigasi dalam kondisi tersembunyi atau bernilai bukan flex
    } else {
        // Memunculkan susunan daftar link menu navigasi ke layar hp dengan merubah nilai display menjadi flex
        menu.style.display = "flex";
    }
// Batas penutup dari baris isi fungsi toggleMobileMenuHome
}

// ── NAVBAR INJECT (REVISI POSISI BADGE 2 & 3 SAMA PERSIS) ─────────────────────────
// Mendefinisikan fungsi refreshNavbar yang bertugas memicu ulang proses injeksi navigasi atas
function refreshNavbar() {
    // Memanggil fungsi internal utama injectNavbarHome untuk menggambar ulang struktur komponen navbar
    injectNavbarHome();
}

// Memulai deklarasi fungsi injectNavbarHome untuk menyusun tampilan menu link navigasi sesuai status login
function injectNavbarHome() {
    // Mendapatkan objek elemen target wadah penampung menu navbar melalui atribut ID 'navbar-auth'
    const el = document.getElementById("navbar-auth");
    // Menghentikan pembacaan baris kode fungsi jika kontainer navbar-auth tidak dijumpai pada halaman DOM
    if (!el) return;
    // Mengambil profil data user yang sedang aktif terdaftar melalui pemanggilan fungsi getCurrentUser
    const user = getCurrentUser();
    // Menghitung jumlah total item barang yang ada di keranjang jika user login, jika tidak set angka nol
    const cartCount = isLoggedIn() ? getCartCount() : 0;
    
    // Membuat variabel string penampung kosong bernama authLinks untuk memetakan teks struktur menu HTML
    let authLinks = "";

    // Memeriksa kondisi percabangan jika objek profil data user kosong atau pengguna belum terotentikasi
    if (!user) {
        // Menyusun template HTML berisi tombol daftar dan masuk untuk user anonim atau tamu pengunjung biasa
        authLinks = `
            <a href="register.html" style="font-size:13px;font-weight:500;color:#d1d5db;text-decoration:none" onmouseover="this.style.color='#fff'" onmouseout="this.style.color='#d1d5db'">Register</a>
            <a href="login.html" class="nav-login-btn" style="font-size:13px;font-weight:500;color:#fff;background:#374151;padding:6px 14px;border-radius:8px;text-decoration:none;text-align:center;" onmouseover="this.style.background='#4b5563'" onmouseout="this.style.background='#374151'">Login</a>
        `;
    // Jalur percabangan alternatif yang dieksekusi apabila pengguna dipastikan sudah login ke akun pribadi
    } else {
        // Mengambil jumlah pesan notifikasi masuk yang belum terbaca lewat fungsi internal getUnreadCount
        const unread = getUnreadCount();
        // Menentukan sapaan teks nama user, jika data nama kosong gunakan kata cadangan string 'User'
        const namaUser = user.name ? user.name : "User";

        // Badge merah Cart (Diposisikan absolute di atas kanan icon)
        const cartBadge = cartCount > 0
            ? `<span style="background:#ef4444;color:#fff;font-size:10px;font-weight:700;border-radius:999px;position:absolute;top:-4px;right:-6px;display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;padding:0 4px;line-height:1;">${cartCount}</span>` : "";
        
        // Badge merah Notifikasi (Diposisikan absolute di atas kanan icon lonceng)
        const notifBadge = unread > 0
            ? `<span style="background:#ef4444;color:#fff;font-size:10px;font-weight:700;border-radius:999px;position:absolute;top:-4px;right:-6px;display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;padding:0 4px;line-height:1;">${unread > 9 ? "9+" : unread}</span>` : "";

        // Menyusun potongan kode template literal HTML lengkap menu akun privat (Profil, History, Cart, Notif, Logout)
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
    }

    // Memasukkan tag style CSS khusus media query beserta struktur layout pembungkus tombol navigasi ke navbar DOM
    el.innerHTML = `
        <style>
            .nav-auth-container {
                display: flex; align-items: center; justify-content: flex-end; width: 100%;
            }
            .nav-auth-links-wrap {
                display: flex; align-items: center; gap: 18px;
            }
            .hamburger-home-btn {
                display: none; background: none; border: none; color: #d1d5db; font-size: 24px; cursor: pointer; padding: 4px; line-height: 1;
            }
            @media (max-width: 768px) {
                .hamburger-home-btn {
                    display: block;
                }
                .nav-auth-links-wrap {
                    display: none; flex-direction: column; position: absolute; top: 100%; left: 0; right: 0; background: #1f2937; padding: 20px; gap: 18px; border-top: 1px solid #374151; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.3); align-items: flex-start; z-index: 999;
                }
                .nav-auth-links-wrap a, .nav-auth-links-wrap button {
                    font-size: 15px !important; display: block; width: auto; text-align: left;
                }
                .nav-user-greet {
                    border-bottom: 1px solid #374151; padding-bottom: 8px; margin-bottom: 4px; width: 100%; display: block;
                }
                .nav-login-btn {
                    padding: 10px !important; text-align: center !important; width: 100% !important;
                }
            }
        </style>

        <div class="nav-auth-container">
            <button class="hamburger-home-btn" onclick="toggleMobileMenuHome()" title="Menu">☰</button>
            <div id="navbar-auth-links" class="nav-auth-links-wrap">
                ${authLinks}
            </div>
        </div>
    `;

    // Memeriksa keberadaan panel panel notifikasi melayang di body, jika belum ada maka buat elemen baru
    if (!document.getElementById("notif-panel")) {
        // Membuat elemen div baru untuk difungsikan sebagai wadah boks panel melayang notifikasi pesan masuk
        const div = document.createElement("div");
        // Memberikan nama penanda ID 'notif-panel' pada komponen div yang baru saja diciptakan dalam memory
        div.id = "notif-panel";
        // Mengonfigurasi properti penataan letak koordinat dan bayangan boks CSS panel notifikasi secara inline
        div.style.cssText = `display:none;position:fixed;top:56px;right:12px;z-index:9998;width:320px;max-width:calc(100vw - 24px);max-height:420px;overflow-y:auto;background:#fff;border-radius:16px;box-shadow:0 8px 32px rgba(0,0,0,.14);border:1px solid #e5e7eb;`;
        // Mengisi susunan HTML judul header dalam panel notifikasi beserta tombol pemicu hapus riwayat notif
        div.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 16px 10px;border-bottom:1px solid #f3f4f6">
                <span style="font-size:14px;font-weight:700;color:#111827">Notifikasi</span>
                <button onclick="clearAllNotifs()" style="font-size:11px;color:#9ca3af;background:none;border:none;cursor:pointer">Hapus semua</button>
            </div>
            <div id="notif-list" style="padding:8px 0"></div>
        `;
        // Memasukkan (append) elemen struktur panel notifikasi yang sudah lengkap dirakit ke akhir tag body dokumen
        document.body.appendChild(div);
    }
// Penutup akhir dari seluruh isi baris fungsi injectNavbarHome
}

// ── INISIALISASI UTAMA ────────────────────────────────────
// Memulai deklarasi fungsi asinkron utama bernama init untuk mengatur urutan jalannya halaman web pertama kali
async function init() {
    // Memeriksa status login user, jika didapati belum login maka paksa alihkan (redirect) ke halaman login.html
    if (!isLoggedIn()) { window.location.href = "login.html"; return; }
    // Memanggil fungsi internal untuk menggambar susunan komponen bar navigasi atas di awal pemuatan
    injectNavbarHome();
    
    // Memasang teks animasi loading kedalam kontainer produk sebagai indikator visual selama proses fetch data berjalan
    document.getElementById("products").innerHTML =
        `<div class="col-span-full text-center py-10"><p style="color:#9ca3af" class="animate-pulse">Memuat produk...</p></div>`;
    // Menjalankan fungsi penjemputan data produk ke server API luar dan menunggu hingga seluruh proses transfer selesai
    await ambilProduk();
    
    // Memanggil fungsi untuk menyaring dan menggambar kumpulan kartu produk utama ke kontainer halaman web
    tampilkanProduk(semuaProduk);
    // Memanggil fungsi khusus untuk merender daftar produk populer yang memiliki nilai rating bintang tinggi
    tampilkanPopularProduct();
    // Memanggil fungsi penyiapan tombol kategori produk agar bisa merespon aksi klik saringan dari pengguna
    setupKategori();
    // Memanggil fungsi penyiapan kotak bar pencarian agar form input bisa langsung menyaring nama produk
    setupPencarian();
// Batas penutup dari blok baris isi fungsi inisialisasi utama init
}

// Mendaftarkan fungsi init ke event listener DOMContentLoaded agar otomatis dijalankan begitu struktur HTML selesai dibaca browser
document.addEventListener("DOMContentLoaded", init);