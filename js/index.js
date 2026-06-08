// Memeriksa apakah fungsi isLoggedIn tersedia dan bernilai true, jika ya langsung alihkan pengguna ke halaman home.html
if (typeof isLoggedIn === "function" && isLoggedIn()) window.location.href = "home.html";

// Menginisialisasi variabel array global kosong bernama allProducts untuk menampung objek data produk dari API
let allProducts = [];
// Menginisialisasi variabel string global activeCat dengan nilai awal "all" sebagai penanda filter kategori aktif
let activeCat = "all";

// Memulai deklarasi fungsi asinkron bernama loadProducts untuk memproses pengambilan dan pemuatan data produk
async function loadProducts() {
    // Mengambil objek elemen HTML berdasarkan atribut id pencatat kontainer produk bernama 'landing-products'
    const container = document.getElementById("landing-products");
    // Menyisipkan visual state berupa teks animasi loading berdenyut ke kontainer sebelum proses fetch berjalan
    container.innerHTML = `<div class="col-span-full text-center py-10"><p class="text-gray-400 animate-pulse">Memuat produk...</p></div>`;
    // Membuka blok try untuk mencoba mengeksekusi rangkaian perintah pembacaan data jaringan API luar
    try {
        // Mengirimkan permintaan HTTP GET menggunakan Fetch API ke alamat endpoint database FakeStoreAPI
        const res = await fetch("https://fakestoreapi.com/products");
        // Mengecek status respon jaringan, jika server mengalami error atau gagal maka lempar kode ke blok catch
        if (!res.ok) throw new Error();
        // Mengonversi data respon mentah jaringan yang sukses dari server menjadi format objek data array JSON
        allProducts = await res.json();
        // Memanggil fungsi renderProducts untuk menyaring dan menggambarkan komponen kartu produk ke halaman web
        renderProducts();
        // Memanggil fungsi renderPopular untuk memfilter serta menampilkan produk rekomendasi dengan rating terbaik
        renderPopular();
    // Berpindah ke blok catch yang bertugas menangkap dan menangani segala bentuk kesalahan proses pembacaan data
    } catch {
        // Menyisipkan pesan teks kesalahan berwarna merah ke dalam kontainer jika data produk gagal dijemput
        container.innerHTML = `<div class="col-span-full text-center py-10"><p class="text-red-500 font-bold">Gagal memuat produk dari server</p></div>`;
    }
// Batas akhir penutup dari baris isi blok fungsi asinkron loadProducts
}

// Memulai deklarasi fungsi buatCard untuk menyusun elemen visual kartu display produk dari parameter objek masukan
function buatCard(produk) {
    // Membuat sebuah objek elemen div pembungkus kartu baru di dalam memori dokumen objek model (DOM) browser
    const card = document.createElement("div");
    // Menerapkan daftar nama class utility Tailwind CSS pada elemen div kartu untuk mengatur layout, border, dan shadow
    card.className = "rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition flex flex-col overflow-hidden";
    // Menyisipkan template literal HTML terstruktur lengkap yang berisi layout detail gambar, judul, rating, dan harga produk
    card.innerHTML = `
        <div style="background:#f9fafb;display:flex;align-items:center;justify-content:center;overflow:hidden;aspect-ratio:1;border-bottom:1px solid #f3f4f6">
            <img src="${produk.image}" alt="${produk.title}"
                style="max-height:160px;max-width:100%;object-fit:contain;padding:14px"
                loading="lazy">
        </div>
        <div style="padding:12px;display:flex;flex-direction:column;flex-grow:1">
            <p style="font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#a8a29e;font-weight:600;margin:0 0 4px">${produk.category}</p>
            <h3 style="font-size:13px;font-weight:600;color:#111827;margin:0 0 6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:38px">${produk.title}</h3>
            <div style="display:flex;align-items:center;gap:4px;margin-bottom:10px">
                <span style="color:#f59e0b;font-size:11px">★</span>
                <span style="font-size:11px;color:#6b7280">${produk.rating.rate} (${produk.rating.count})</span>
            </div>
            <div style="margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:8px">
                <span style="font-size:15px;font-weight:700;color:#111827">$${produk.price}</span>
                <a href="detail1.html?id=${produk.id}"
                    style="font-size:11px;font-weight:600;color:#6b7280;text-decoration:none;padding:5px 10px;border:1px solid #e5e7eb;border-radius:7px;white-space:nowrap;transition:all .15s"
                    onmouseover="this.style.borderColor='#9ca3af';this.style.color='#111827'"
                    onmouseout="this.style.borderColor='#e5e7eb';this.style.color='#6b7280'">
                    Detail
                </a>
            </div>
        </div>
        
    `;
    // Mengembalikan objek elemen kartu produk yang telah selesai dirakit agar bisa ditempelkan langsung ke DOM halaman
    return card;
// Batas penutup dari seluruh susunan baris fungsi buatCard produk
}

// Memulai fungsi renderProducts untuk menyaring koleksi produk berdasarkan kata kunci pencarian beserta tombol kategori aktif
function renderProducts() {
    // Mencari objek referensi komponen elemen penampung utama produk lewat atribut ID bernama 'landing-products'
    const container = document.getElementById("landing-products");
    // Melakukan validasi pengaman, jika kontainer tersebut tidak eksis atau tidak dijumpai di halaman aktif maka batalkan fungsi
    if (!container) return;
    // Mengosongkan sisa tampilan data visual kartu produk lama yang tersimpan di dalam innerHTML kontainer
    container.innerHTML = "";

    // Membaca input teks dari kolom pencarian, mengubah ke huruf kecil, serta memangkas sasi kosong di ujung teks string
    const keyword = document.getElementById("search-input")?.value.toLowerCase().trim() || "";

    // Memproses penyaringan data array allProducts menggunakan method filter berdasarkan kategori dan kecocokan nama produk
    const filtered = allProducts.filter(p => {
        // Memeriksa jika status kategori aktif bernilai "all" atau properti category produk sama dengan filter terpilih
        const cocokKategori = (activeCat === "all" || p.category === activeCat);
        // Memeriksa jika string teks nama judul produk mengandung susunan karakter kata kunci yang diinput oleh user
        const cocokNama = p.title.toLowerCase().includes(keyword);
        // Mengembalikan nilai benar jika objek produk bersangkutan berhasil lolos seleksi filter kategori dan kata nama
        return cocokKategori && cocokNama;
    });

    // Memeriksa kondisi logika jika hasil data array produk yang sudah difilter ternyata kosong atau tidak ditemukan
    if (!filtered.length) {
        // Merender isi teks peringatan berwarna merah ke layar yang memberitahu bahwa produk yang dicari tidak tersedia
        container.innerHTML = `<div class="col-span-full text-center py-10"><p class="text-red-500 font-medium">Produk "${keyword}" tidak ditemukan</p></div>`;
        // Menghentikan laju eksekusi sisa baris fungsi renderProducts ke bawah agar tidak memicu perintah looping append
        return;
    }

    // Melakukan perulangan data array hasil filter untuk membuat dan menempelkan satu per satu kartu produk ke kontainer
    filtered.forEach(p => container.appendChild(buatCard(p)));
// Batas akhir penutup dari seluruh isi blok fungsi renderProducts
}

// Memulai deklarasi fungsi renderPopular untuk menggambar deretan produk terpopuler yang memiliki nilai rating tinggi
function renderPopular() {
    // Menghubungkan variabel lokal ke objek elemen penampung visual lewat pencarian atribut ID 'popular-products'
    const container = document.getElementById("popular-products");
    // Menghentikan laju jalannya fungsi jika halaman aktif dideteksi tidak memiliki kontainer list produk populer
    if (!container) return;
    // Membersihkan seluruh komponen atau teks internal lama yang berada di dalam kontainer produk populer halaman web
    container.innerHTML = "";
    // Memfilter data array untuk menyaring produk dengan rating rate >= 4, lalu jalankan fungsi perulangan foreach
    allProducts.filter(p => p.rating.rate >= 3).forEach(p => {
        // Menambahkan elemen kartu produk hasil olahan fungsi buatCard langsung sebagai anak elemen dari kontainer
        container.appendChild(buatCard(p));
    // Penutup dari fungsi perulangan baris data produk populer terfilter
    });
// Batas penutup dari keseluruhan isi blok fungsi renderPopular
}

// Memulai fungsi gantiStyleTombol untuk memperbarui gaya tampilan visual border dan latar tombol kategori yang ditekan
function gantiStyleTombol() {
    // Mengambil seluruh elemen tombol di halaman web yang memiliki atribut class bernama 'cat-btn' untuk diputar looping
    document.querySelectorAll(".cat-btn").forEach(btn => {
        // Memeriksa kecocokan jika nilai dari atribut dataset cat tombol sama dengan nilai variabel global activeCat
        if (btn.dataset.cat === activeCat) {
            // Memberikan warna latar abu-abu terang pada properti style background inline CSS tombol kategori aktif
            btn.style.background = "#f5f5f4";
            // Memberikan warna teks abu-abu gelap pekat pada properti style color inline CSS tombol kategori aktif
            btn.style.color = "#111827";
            // Memberikan warna border hitam pekat pada komponen tombol kategori yang sedang dipilih aktif oleh user
            btn.style.borderColor = "#000000";
            // Mengatur ketebalan garis tepi border luar tombol aktif menjadi berukuran tebal integer dua piksel (2px)
            btn.style.borderWidth = "2px";
        // Alur penanganan alternatif bagi kumpulan tombol-tombol kategori lain yang sedang tidak dipilih aktif
        } else {
            // Mengembalikan warna latar belakang tombol tidak aktif menjadi bersih berwarna putih polos (#ffffff)
            btn.style.background = "#ffffff";
            // Mengatur warna teks karakter tombol tidak aktif menjadi warna abu-abu netral (#374151)
            btn.style.color = "#374151";
            // Mengembalikan warna garis border luar tombol tidak aktif menjadi abu-abu terang halus (#e5e7eb)
            btn.style.borderColor = "#e5e7eb";
            // Mengatur kembali ketebalan garis tepi border luar tombol tidak aktif menjadi setebal satu piksel (1px)
            btn.style.borderWidth = "1px";
        }
    // Penutup dari proses perulangan foreach pengecekan style tombol kategori
    });
// Batas penutup dari seluruh susunan baris logika fungsi gantiStyleTombol
}

// Melakukan seleksi ke semua elemen dengan class 'cat-btn' untuk dipasangi fungsi pendengar interaksi klik mouse
document.querySelectorAll(".cat-btn").forEach(btn => {
    // Mendaftarkan fungsi event listener 'click' pada masing-masing tombol menu filter kategori produk
    btn.addEventListener("click", () => {
        // Mengubah isi nilai variabel global activeCat mengikuti string dataset cat milik tombol yang diklik user
        activeCat = btn.dataset.cat;
        // Memperbarui visual border dan latar tombol menu agar efek aktif berpindah ke tombol pilihan terbaru
        gantiStyleTombol();
        // Memanggil ulang fungsi renderProducts untuk menyaring dan menggambar daftar barang sesuai filter kategori teranyar
        renderProducts();
    });
// Penutup baris dari fungsi perulangan foreach pemasangan klik tombol kategori
});

// Memulai susunan fungsi setupSearchEngine untuk mengonfigurasi logika pengetikan kata kunci di kolom cari barang
function setupSearchEngine() {
    // Mengambil referensi objek input pencarian teks dari dokumen HTML melalui pencarian ID 'search-input'
    const searchInput = document.getElementById("search-input");
    // Mengambil referensi objek tombol silang pembersih input teks dari dokumen HTML lewat pencarian ID 'clear-search'
    const clearSearch = document.getElementById("clear-search");

    // Melakukan validasi, apabila kolom form pencarian tidak ditemukan di halaman aktif maka batalkan fungsi ini
    if (!searchInput) return;

    // Menempelkan fungsi pendengar event 'input' pada kotak pencarian untuk mendeteksi setiap ketikan teks user
    searchInput.addEventListener("input", () => {
        // Mengecek kondisi jika panjang string karakter teks yang diketik oleh pengguna di dalam kotak input sudah > 0
        if (searchInput.value.length > 0) {
            // Memunculkan tombol ikon silang pembersih teks dengan menghapus nama class utility pembatas 'hidden'
            clearSearch?.classList.remove("hidden");
        // Kondisi alternatif yang dijalankan jika kotak input form pencarian dideteksi kosong tanpa karakter teks
        } else {
            // Menyembunyikan kembali ikon tombol silang pembersih dari pandangan dengan menambahkan class 'hidden'
            clearSearch?.classList.add("hidden");
        }
        // Memicu ulang pemanggilan fungsi renderProducts untuk memfilter daftar barang real-time sesuai ketikan huruf
        renderProducts();
    });

    // Menempelkan fungsi pendengar klik pada ikon tombol silang untuk mempermudah user mereset isi teks pencarian
    clearSearch?.addEventListener("click", () => {
        // Mengosongkan total seluruh isi teks karakter yang berada di dalam kotak input pencarian produk
        searchInput.value = "";
        // Menyembunyikan kembali tombol silang pembersih itu sendiri dari pandangan layar dengan class 'hidden'
        clearSearch.classList.add("hidden");
        // Memanggil ulang fungsi renderProducts untuk menampilkan semua produk utuh tanpa saringan kata kunci lagi
        renderProducts();
    });
// Batas penutup dari susunan baris logika isi fungsi setupSearchEngine
}

// Menjalankan fungsi gantiStyleTombol pertama kali agar tombol kategori "all" langsung memiliki style aktif di awal
gantiStyleTombol();
// Memanggil fungsi penyiapan mesin pencari agar form input dan tombol silang siap merespon interaksi pengetikan
setupSearchEngine();
// Memanggil fungsi loadProducts untuk memicu proses pemuatan data produk dari server API saat halaman terbuka
loadProducts();

// ── LOGIKA PENYESUAIAN TINGGI NAVBAR OTOMATIS ────────────────────────────────────────
// Memulai fungsi jalankanHitungNavbar untuk menghitung tinggi fisik header dan menyimpannya ke variabel CSS
function jalankanHitungNavbar() {
    // Menghubungkan variabel lokal ke objek komponen kontainer header lewat pencarian ID 'main-header'
    const headerEl = document.getElementById('main-header');
    // Memeriksa jika elemen headerEl tersebut terbukti nyata ada atau eksis di dalam struktur DOM halaman aktif
    if (headerEl) {
        // Membaca nilai tinggi fisik riil (termasuk padding dan border) dari komponen header dalam satuan piksel
        const tingginyo = headerEl.offsetHeight;
        // Menyimpan nilai tinggi tersebut ke dalam variabel global CSS '--navbar-height' di tingkat dokumen root (HTML)
        document.documentElement.style.setProperty('--navbar-height', tingginyo + 'px');
    }
// Batas penutup dari isi baris logika fungsi jalankanHitungNavbar
}
// Mendaftarkan fungsi hitung tinggi ke event DOMContentLoaded agar langsung berjalan begitu dokumen HTML selesai dibaca
window.addEventListener('DOMContentLoaded', jalankanHitungNavbar);
// Mendaftarkan fungsi hitung tinggi ke event resize jendela browser agar tinggi navbar tetap akurat saat layar diubah
