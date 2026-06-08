// Memulai fungsi asinkron bernama init untuk mengonfigurasi dan memuat data detail produk di landing page
async function init() {
    // Mengekstrak nilai dari parameter query 'id' yang tertera pada URL browser saat ini
    const id = new URLSearchParams(window.location.search).get("id");
    // Melakukan fetch request ke FakeStoreAPI untuk mengambil data mentah produk berdasarkan ID yang didapat
    const res = await fetch(`https://fakestoreapi.com/products/${id}`);
    // Mengonversi hasil respons mentah dari server API menjadi format objek data JSON yang bisa diolah
    const produk = await res.json();
    // Menyisipkan susunan HTML komponen navbar ke elemen 'navbar-root' dengan mode detail dan flag landing page (true)
    document.getElementById("navbar-root").innerHTML = renderNavbar("detail", true);
    // Memanggil fungsi internal untuk menampilkan visualisasi informasi detail produk ke area utama halaman
    tampilkanDetail(produk);
    // Memanggil fungsi pencarian produk sejenis untuk memunculkan daftar rekomendasi di bagian bawah detail
    tampilkanRekomendasi(produk.category, produk.id);
// Penutup batas akhir dari blok baris fungsi inisialisasi utama halaman detail landing page
}

// Memulai deklarasi fungsi untuk memetakan visualisasi detail data produk beserta area ajakan bertindak (CTA)
function tampilkanDetail(produk) {
    // Di landing page tidak ada tombol beli, hanya info + prompt login yang ditampung ke variabel ctaArea
    const ctaArea = `
        <div class="mt-6 p-4 bg-stone-50 rounded-2xl border border-stone-200 text-center">
            <p class="text-sm text-gray-600 mb-3">Ingin membeli produk ini? <span class="font-semibold text-amber-700">Login</span> atau <span class="font-semibold text-amber-700">Daftar</span> dulu!</p>
            <div class="flex gap-3 justify-center">
                <a href="login.html" class="bg-black text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-800 transition">Login</a>
                <a href="register.html" class="border border-gray-300 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 transition">Daftar</a>
            </div>
            
        </div>
    `;

    // Mengisi struktur template HTML lengkap ke dalam elemen penampung DOM dengan ID 'detail-product'
    document.getElementById("detail-product").innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div class="bg-gray-100 rounded-2xl p-6 flex justify-center items-center min-h-[260px]">
                <img src="${produk.image}" alt="${produk.title}" class="max-h-72 lg:max-h-96 object-contain w-full">
            </div>
            <div>
                <p class="text-xs text-stone-500 uppercase font-semibold tracking-wider mb-2">${produk.category}</p>
                <h1 class="text-2xl lg:text-3xl font-bold text-gray-900 leading-snug">${produk.title}</h1>
                <div class="flex items-center gap-3 mt-3">
                    <span class="text-yellow-400">★</span>
                    <span class="font-semibold text-gray-800 text-sm">${produk.rating.rate}</span>
                    <span class="text-gray-400 text-sm">· ${produk.rating.count} ulasan</span>
                </div>
                <p class="text-3xl font-bold text-amber-800 mt-4">$${produk.price}</p>
                <div class="mt-5">
                    <p class="text-sm font-semibold text-gray-800 mb-2">Deskripsi</p>
                    <p class="text-sm text-gray-600 leading-relaxed">${produk.description}</p>
                </div>
                ${ctaArea}
            </div>
        </div>
    `;
// Penutup batas akhir dari blok baris fungsi tampilkanDetail untuk menampilkan detail informasi produk
}

// Memulai definisi fungsi asinkron untuk mencari sekaligus merender daftar rekomendasi barang sejenis
async function tampilkanRekomendasi(category, currentId) {
    // Mengirim permintaan data produk ke FakeStoreAPI berdasarkan kategori produk yang sedang dibuka
    const res = await fetch(`https://fakestoreapi.com/products/category/${category}`);
    // Mengubah data umpan balik dari server API kategori tersebut ke bentuk array objek data JSON
    const data = await res.json();
    // Menyaring list produk untuk membuang produk utama dari daftar agar tidak merekomendasikan dirinya sendiri
    const list = data.filter(p => p.id !== Number(currentId));
    // Menghubungkan variabel ke komponen elemen penampung HTML ber-ID 'rekomendasi' di halaman web
    const container = document.getElementById("rekomendasi");
    // Memeriksa kondisi jika tidak ada item rekomendasi lain, maka sembunyikan seluruh section rekomendasi tersebut
    if (!list.length) { container.closest("section").classList.add("hidden"); return; }
    // Memulai metode perulangan foreach untuk memproses setiap data objek produk rekomendasi satu per satu
    list.forEach(produk => {
        // Membuat sebuah elemen div baru di dalam memori DOM untuk difungsikan sebagai wadah kartu produk
        const card = document.createElement("div");
        // Memberikan kumpulan nama class utility Tailwind CSS pada elemen kartu baru untuk mengatur gaya visualnya
        card.className = "rounded-xl border border-gray-200 bg-white p-4 shadow-sm hover:shadow-lg transition flex flex-col";
        // Menyisipkan potongan struktur kode template literal HTML beserta variabel data produk ke dalam kartu
        card.innerHTML = `
            <div class="h-44 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-center mb-3 overflow-hidden">
                <img src="${produk.image}" alt="${produk.title}" class="max-h-full max-w-full object-contain p-3" loading="lazy">
            </div>
            <div class="flex flex-col flex-grow">
                <p class="text-xs text-stone-500 uppercase font-semibold mb-1">${produk.category}</p>
                <h3 class="text-sm font-semibold text-gray-900 line-clamp-2 mb-2" style="min-height:40px">${produk.title}</h3>
                <div class="flex items-center gap-1 mb-2">
                    <span class="text-yellow-500 text-xs">⭐</span>
                    <span class="text-xs text-gray-500">${produk.rating.rate} (${produk.rating.count})</span>
                </div>
                <div class="mt-auto flex items-center justify-between pt-2">
                    <span class="text-lg font-bold text-gray-900">$${produk.price}</span>
                    <a href="detail1.html?id=${produk.id}" class="bg-amber-700 hover:bg-amber-800 text-white px-3 py-1.5 rounded-lg text-xs font-medium">Detail</a>
                </div>
            </div>
        `;
        // Memasukkan elemen kartu rekomendasi produk yang sudah siap ke dalam elemen kontainer di halaman
        container.appendChild(card);
    // Penutup baris dari fungsi perulangan foreach untuk memetakan setiap item rekomendasi
    });
// Penutup batas akhir dari keseluruhan isi blok fungsi asinkron tampilkanRekomendasi
}

// Menjalankan fungsi pemicu utama init secara langsung ketika dokumen script detail1.js ini dimuat browser
init();