// Mengubah isi elemen HTML 'navbar-root' dengan komponen navbar yang disesuaikan untuk menu history
document.getElementById("navbar-root").innerHTML = renderNavbar("history");

// Memeriksa status otentikasi login pengguna saat ini sebelum memproses data riwayat belanja
if (!isLoggedIn()) {
    // Menampilkan elemen pemberitahuan belum login dengan menghapus class utility 'hidden'
    document.getElementById("not-logged-in").classList.remove("hidden");
// Alur alternatif yang dieksekusi jika pengguna dipastikan sudah masuk atau login ke sistem
} else {
    // Memanggil fungsi utama untuk mengolah dan merender seluruh riwayat daftar transaksi pengguna
    renderHistory();
}

// Memulai deklarasi fungsi utama untuk memetakan visual data riwayat transaksi belanja ke halaman web
function renderHistory() {
    // Mengambil data array berisi objek riwayat transaksi pesanan dari fungsi penyimpanan lokal getHistory
    const history = getHistory();

    // Memeriksa kondisi jika data array riwayat transaksi kosong atau pengguna belum pernah checkout produk
    if (history.length === 0) {
        // Memunculkan visual state kosong yang memberi tahu user bahwa belum ada riwayat pembelian
        document.getElementById("empty-history").classList.remove("hidden");
        // Menghentikan laju eksekusi kode program di dalam fungsi renderHistory agar tidak berlanjut ke bawah
        return;
    }

    // Mengambil referensi elemen DOM penampung daftar list riwayat transaksi pesanan di halaman HTML
    const listEl = document.getElementById("history-list");
    // Memastikan kontainer daftar list tampil di layar dengan menghapus class utility 'hidden'
    listEl.classList.remove("hidden");
    // Membersihkan seluruh isi konten HTML internal yang lama di dalam elemen list sebelum merender data baru
    listEl.innerHTML = "";

    // Melakukan perulangan looping menggunakan forEach untuk memproses setiap item objek pesanan satu per satu
    history.forEach((order, i) => {
        // Membuat elemen HTML baru berupa tag 'details' yang bisa di-expand (buka-tutup) di dalam memori DOM
        const el = document.createElement("details");
        // Mengatur kumpulan nama class Tailwind CSS pada elemen details untuk kebutuhan styling kartu dan layout
        el.className = "bg-white rounded-2xl shadow-sm overflow-hidden group";

        // Membuat cuplikan gambar produk (preview) maksimal 3 item pertama memanfaatkan method slice, map, dan join
        const itemsPreview = order.items.slice(0, 4).map(it =>
            `<img src="${it.image}" alt="${it.title}" class="w-10 h-10 object-contain bg-gray-50 rounded-lg border border-gray-100 p-1">`
        ).join("");

        // Memetakan seluruh daftar produk di dalam satu pesanan menjadi elemen list HTML detail menggunakan map dan join
        const itemsList = order.items.map(it => `
            <div class="flex items-center gap-3 py-2">
                <img src="${it.image}" alt="${it.title}" class="w-12 h-12 object-contain bg-gray-50 rounded-lg border border-gray-100 p-1 flex-shrink-0">
                <div class="flex-grow min-w-0">
                    <p class="text-sm font-medium text-gray-900 line-clamp-1">${it.title}</p>
                    <p class="text-xs text-gray-500">${it.qty}x · $${it.price}</p>
                </div>
                <p class="text-sm font-bold text-gray-800 flex-shrink-0">$${(it.price * it.qty).toFixed(2)}</p>
            </div>
        `).join("");
    
        // Menyusun elemen teks total pembayaran akhir yang sudah diformat ke pengaturan angka lokal Indonesia
        const totalInfo = order.total ? `<div class="flex justify-between font-bold text-gray-900 text-base"><span>Total Bayar</span><span class="text-black-600">$${Number(order.total).toLocaleString("id-ID")}</span></div>` : "";

        // Menyisipkan susunan kerangka template literal HTML lengkap ke bagian dalam elemen pembungkus 'details'
        el.innerHTML = `
            <summary class="px-6 py-4 cursor-pointer flex items-center justify-between gap-4 hover:bg-gray-50 transition select-none">
                <div class="flex items-center gap-4 min-w-0">
                    <div class="flex gap-1 flex-shrink-0">${itemsPreview}</div>
                    <div class="min-w-0">
                        <p class="text-xs text-gray-400 mb-0.5">${order.date}</p>
                        <p class="text-sm font-semibold text-gray-900">${order.items.length} produk · <span class="text-black-600">$${order.total}</span></p>
                    </div>
                </div>
                <div class="flex items-center gap-3 flex-shrink-0">
                    <span class="bg-emerald-100 text-emerald-700 text-xs font-semibold px-3 py-1 rounded-full">${order.status}</span>
                    <svg class="w-4 h-4 text-gray-400 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                </div>
            </summary>
            <div class="px-6 pb-5 border-t border-gray-100">
                <div class="divide-y divide-gray-50 mt-2">${itemsList}</div>
                <div class="mt-4 pt-3 border-t border-gray-100 space-y-1">
                    ${totalInfo}
                </div>
            </div>
        `;

        // Memasukkan elemen kartu details riwayat pesanan yang sudah terisi lengkap ke dalam container list utama di halaman
        listEl.appendChild(el);
    // Penutup baris dari fungsi perulangan foreach untuk memetakan setiap nota pesanan riwayat transaksi
    });
// Penutup dari keseluruhan isi blok fungsi renderHistory pembentuk list riwayat belanja
}