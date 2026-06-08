// Inisialisasi Tampilan Awal Navbar & Konten dengan parameter menu 'cart'
document.getElementById("navbar-root").innerHTML = renderNavbar("cart");
// Cek Status Login, Jika Tidak Login Tampilkan Empty State, Jika Sudah Login Render Konten Keranjang Belanja
if (!isLoggedIn()) {
    // Menghapus class 'hidden' untuk menampilkan elemen atau container pemberitahuan belum login
    document.getElementById("not-logged-in").classList.remove("hidden");
// Alur alternatif jika pengguna dipastikan sudah dalam status berhasil masuk/login
} else {
    // Memanggil fungsi utama untuk memproses dan merender seluruh isi data keranjang belanja
    renderCart();
}
// Fungsi untuk merender halaman keranjang belanja dengan menampilkan daftar produk yang ada di keranjang, serta mengelola interaksi seperti menambah, mengurangi, atau menghapus produk, dan juga menampilkan ringkasan harga
function renderCart() {
    // Mengambil data array objek produk yang tersimpan di dalam local storage keranjang belanja
    const cart = getCart();
    
    // Jika keranjang kosong, tampilkan empty state & sembunyikan konten utama
    if (cart.length === 0) {
        // Menampilkan elemen pemberitahuan bahwa keranjang belanja masih kosong ke layar pengguna
        document.getElementById("empty-cart").classList.remove("hidden");
        // Menyembunyikan container konten keranjang agar tidak menampilkan layout kosong yang rusak
        document.getElementById("cart-content").classList.add("hidden");
        // Menghentikan eksekusi fungsi renderCart lebih lanjut karena tidak ada produk untuk diproses
        return;
    }
    
    // Jika ada stands isi, tampilkan layout utama dengan menghapus class 'hidden' pada container konten
    document.getElementById("cart-content").classList.remove("hidden");
    // Menyembunyikan elemen penanda keranjang kosong karena saat ini terdeteksi ada produk di dalamnya
    document.getElementById("empty-cart").classList.add("hidden");

    // Mengambil elemen DOM container tempat daftar item produk keranjang akan disisipkan
    const itemsEl = document.getElementById("cart-items");
    // Mengosongkan seluruh isi konten HTML di dalam elemen daftar item sebelum melakukan render ulang
    itemsEl.innerHTML = "";
    
    // Baris Top Atas (Info Jumlah Item & Tombol Hapus Semua) dengan membuat elemen div baru
    const topBar = document.createElement("div");
    // Mengatur susunan class utility Tailwind CSS untuk membuat tampilan baris atas menjadi responsif dan rapi
    topBar.className = "flex justify-between items-center mb-4 pb-2 border-b border-gray-100";
    // Mengisi struktur komponen HTML internal baris atas beserta teks jumlah produk dan tombol hapus semua
    topBar.innerHTML = `
        <span class="text-xs text-gray-500 font-medium">Daftar Produk (${cart.length})</span>
        <button id="clear-cart-btn" class="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1 transition" style="background:none; border:none; cursor:pointer;">
            🗑️ Hapus Semua Produk
        </button>
    `;
    // Memasukkan elemen baris atas yang baru dibuat ke dalam container utama item keranjang
    itemsEl.appendChild(topBar);

    // Menginisialisasi variabel penampung subtotal harga awal dan total kuantitas produk dengan nilai nol
    let subtotal = 0, totalQty = 0;

    // Looping item keranjang belanja untuk memproses setiap data produk secara berulang satu per satu
    cart.forEach(item => {
        // Hitung subtotal dan totalQty untuk ringkasan belanja dengan mengalikan harga produk dan jumlahnya
        subtotal += item.price * item.qty;
        // Hitung subtotal dan totalQty untuk ringkasan belanja dengan menjumlahkan harga produk dikalikan kuantitasnya, serta menjumlahkan total kuantitas dari semua produk di keranjang
        totalQty += item.qty;
        // Membuat elemen div baru yang akan digunakan sebagai pembungkus kartu informasi produk
        const el = document.createElement("div");
        // Mengatur class Tailwind CSS pada elemen kartu produk untuk memberikan style latar belakang, bayangan, dan layout flex
        el.className = "bg-white rounded-2xl shadow-sm p-4 flex gap-4 items-start mb-3";
        // Mengisi template literal HTML ke dalam kartu produk untuk merender gambar, judul, harga, dan tombol aksi
        el.innerHTML = `
            <div class="w-18 h-18 flex-shrink-0 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-center p-2" style="width:72px;height:72px">
                <img src="${item.image}" alt="${item.title}" class="max-h-full max-w-full object-contain">
            </div>
            <div class="flex-grow min-w-0">
                <p class="text-xs text-stone-500 uppercase font-semibold mb-0.5">${item.category}</p>
                <h3 class="text-sm font-semibold text-gray-900 line-clamp-2 mb-1">${item.title}</h3>
                <p class="text-amber-700 font-bold text-sm">$${item.price}</p>
            </div>
            <div class="flex flex-col items-end gap-2 flex-shrink-0">
                <div class="flex items-center gap-2 bg-gray-100 rounded-lg px-2 py-1">
                    <button class="qty-minus w-6 h-6 flex items-center justify-center text-gray-600 hover:text-black font-bold" data-id="${item.id}">−</button>
                    <span class="text-sm font-bold w-5 text-center">${item.qty}</span>
                    <button class="qty-plus w-6 h-6 flex items-center justify-center text-gray-600 hover:text-black font-bold" data-id="${item.id}">+</button>
                </div>
                <p class="text-sm font-semibold text-gray-700">$${(item.price * item.qty).toFixed(2)}</p>
                <button class="remove-item text-xs text-red-400 hover:text-red-600 transition" data-id="${item.id}">Hapus</button>
            </div>
        `;
        // Memasukkan kartu produk yang telah terisi data lengkap ke dalam container list item keranjang
        itemsEl.appendChild(el);
    });

    // ── LOGIKA MODAL CUSTOM: HAPUS SEMUA PRODUK ── Mencari elemen tombol pemicu bersihkan keranjang
    const clearCartBtn = document.getElementById("clear-cart-btn");
    // Menghubungkan variabel dengan elemen HTML modal konfirmasi pengosongan seluruh keranjang belanja
    const clearModal   = document.getElementById("clear-cart-modal");
    // Menghubungkan variabel dengan elemen tombol batal yang ada di dalam komponen dialog modal
    const cancelClear  = document.getElementById("btn-cancel-clear");
    // Menghubungkan variabel dengan elemen tombol konfirmasi setuju hapus semua di dalam komponen modal
    const confirmClear = document.getElementById("btn-confirm-clear");

    // Melakukan validasi pengaman untuk memastikan elemen tombol hapus semua dan komponen modal ada di halaman
    if (clearCartBtn && clearModal) {
        // Mengatur fungsi aksi ketika tombol hapus semua produk diklik oleh pengguna di halaman
        clearCartBtn.onclick = () => {
            // Membuka modal dengan menghapus class utility 'hidden' yang menyembunyikannya semula
            clearModal.classList.remove("hidden");
            // Menambahkan class 'flex' agar modal tampil ke tengah layar dengan struktur layout flexbox
            clearModal.classList.add("flex");
        };
    }

    // Mendefinisikan sebuah arrow function khusus untuk menutup tampilan modal dialog konfirmasi
    const closeClearModal = () => {
        // Menyembunyikan kembali elemen modal konfirmasi dengan memberikan class penanda 'hidden'
        clearModal.classList.add("hidden");
        // Menghapus display layout 'flex' agar elemen benar-benar hilang sepenuhnya dari area pandang
        clearModal.classList.remove("flex");
    };

    // Memasang event listener klik pada tombol batal untuk memicu penutupan komponen modal secara langsung
    if (cancelClear) cancelClear.onclick = closeClearModal;

    // Memeriksa keberadaan elemen tombol konfirmasi hapus sebelum memasang logika aksi eksekusi
    if (confirmClear) {
        // Mengatur fungsi penanganan klik pada tombol konfirmasi setuju kosongkan seluruh keranjang belanja
        confirmClear.onclick = () => {
            // Memanggil fungsi global core untuk menghapus seluruh data produk yang tersimpan di keranjang
            clearCart();
            // Menampilkan sebuah komponen alert popup pemberitahuan informasi pembersihan ke pengguna
            showPopup("Keranjang belanja dikosongkan.", "info");
            // Memanggil fungsi penutup modal agar dialog konfirmasi hilang setelah proses hapus selesai
            closeClearModal();
            // Memanggil fungsi penyegaran internal untuk memperbarui visual halaman keranjang terbaru
            rerender();
        };
    }

    // Mengisi Nilai Finansial Ringkasan Belanja Sidebar berupa teks subtotal yang dibulatkan 2 desimal
    document.getElementById("subtotal").textContent = `$${subtotal.toFixed(2)}`;
    // Memperbarui visual informasi total harga akhir yang harus dibayarkan pada komponen sidebar summary
    document.getElementById("total-price").textContent = `$${subtotal.toFixed(2)}`;
    // Memperbarui informasi angka total kuantitas barang belanjaan yang tertera di panel ringkasan
    document.getElementById("total-qty").textContent = totalQty;

    // Fungsi Rerender Internal yang bertugas untuk menyegarkan tampilan data komponen tanpa memuat ulang page
    function rerender() {
        // Memastikan container utama konten keranjang belanja disembunyikan terlebih dahulu saat proses memuat
        document.getElementById("cart-content").classList.add("hidden");
        // Memastikan visual status keranjang kosong juga disembunyikan untuk menghindari bentrok tampilan
        document.getElementById("empty-cart").classList.add("hidden");
        // Melakukan pemanggilan ulang fungsi utama renderCart untuk memetakan ulang kondisi data belanjaan terbaru
        renderCart();
        // Memperbarui visual navbar atas untuk merefresh status indikator counter angka keranjang belanja
        document.getElementById("navbar-root").innerHTML = renderNavbar("cart");
    }

    // Event Listener Manajemen Kuantitas Tambah (+) dengan melakukan looping pada semua tombol tambah kuantitas
    document.querySelectorAll(".qty-plus").forEach(btn => {
        // Mengatur fungsi penangan aksi klik untuk setiap tombol tambah kuantitas produk yang ditemukan
        btn.onclick = () => {
            // Mengambil id produk yang unik dari atribut dataset HTML dan mengubah tipenya menjadi Number
            const id = Number(btn.dataset.id);
            // Mencari objek data produk yang sesuai di dalam list keranjang berdasarkan kecocokan ID produk
            const it = getCart().find(x => x.id === id);
            // Memastikan data produk ditemukan di keranjang sebelum menjalankan fungsi pembaruan jumlah barang
            if (it) updateCartQty(id, it.qty + 1);
            // Menjalankan fungsi render ulang internal untuk langsung memperbarui nominal harga di layar
            rerender();
        };
    });

    // Event Listener Manajemen Kuantitas Kurang (-) / Hapus jika kuantitas bernilai kurang atau sama dengan 0
    document.querySelectorAll(".qty-minus").forEach(btn => {
        // Mengatur fungsi penangan aksi klik untuk setiap tombol kurangi kuantitas produk di dalam list
        btn.onclick = () => {
            // Mengekstrak informasi ID produk terkait melalui properti dataset tombol yang sedang diklik
            const id = Number(btn.dataset.id);
            // Menemukan referensi objek produk bersangkutan di dalam array data keranjang belanja saat ini
            const it = getCart().find(x => x.id === id);
            // Memulai blok pengondisian apabila item produk yang dicari tervalidasi ada di dalam keranjang
            if (it) {
                // Memeriksa jika kuantitas produk saat ini bernilai 1 atau kurang sebelum dikurangi kembali
                if (it.qty <= 1) { 
                    // Mengeluarkan produk tersebut sepenuhnya dari daftar keranjang belanja karena jumlahnya menjadi 0
                    removeFromCart(id); 
                    // Menampilkan pesan umpan balik popup bahwa item produk tersebut telah berhasil dihapus
                    showPopup("Produk dihapus dari keranjang.", "info"); 
                // Alur alternatif jika kuantitas item produk ternyata masih berada di atas angka 1
                } else { 
                    // Mengurangi jumlah kuantitas produk sebanyak 1 angka dari total kuantitas yang sebelumnya
                    updateCartQty(id, it.qty - 1); 
                }
            }
            // Melakukan refresh visual halaman dengan memicu kembali fungsi penyegaran rerender internal
            rerender();
        };
    });

    // Event Listener Hapus Barang Satuan secara langsung tanpa konfirmasi modal (Tombol Teks "Hapus")
    document.querySelectorAll(".remove-item").forEach(btn => {
        // Menetapkan fungsi penanganan ketika elemen tombol teks hapus satuan diklik oleh user
        btn.onclick = () => {
            // Memanggil fungsi hapus produk dari keranjang berdasarkan ID produk yang diambil dari dataset
            removeFromCart(Number(btn.dataset.id));
            // Menampilkan popup notifikasi sukses info bahwa produk tunggal tersebut berhasil dibersihkan
            showPopup("Produk dihapus dari keranjang.", "info");
            // Menyegarkan komponen visual halaman keranjang agar list produk terupdate secara real-time
            rerender();
        };
    });
}

// ── CHECKOUT ACTIONS ── Memasang penangkap event klik pada elemen tombol utama proses checkout belanjaan
document.getElementById("checkout-btn").addEventListener("click", () => {
    // Memberikan proteksi pembatasan akses; jika user belum login, proses checkout dihentikan seketika
    if (!isLoggedIn()) return;
    // Mengambil data item produk keranjang belanja terbaru untuk dihitung kalkulasi total akhirnya
    const cart = getCart();
    // Menghitung akumulasi nilai subtotal belanja menggunakan metode array reduce dengan nilai awal nol
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

    // Kirim data harga ke komponen modal pembayaran dengan mengisi teks elemen subtotal di modal ringkasan
    document.getElementById("modal-subtotal").textContent = `$${subtotal.toFixed(2)}`;
    // Menuliskan tarif ongkos kirim ke dalam modal pembayaran dengan nilai default gratis atau nol dolar
    document.getElementById("modal-ongkir").textContent = `$0`;
    
    // Mengambil referensi elemen DOM tempat menampilkan total pembayaran akhir di dalam modal checkout
    const totalValEl = document.getElementById("modal-total-val");
    // Mengecek apakah elemen penampung nilai total pembayaran tersebut terdeteksi ada di dalam halaman HTML
    if (totalValEl) {
        // Memasukkan teks nominal subtotal akhir yang telah diformat desimal ke elemen total modal tersebut
        totalValEl.textContent = `$${subtotal.toFixed(2)}`;
    // Penanganan alternatif jika elemen penampung utama tidak ditemukan dalam struktur layout modal
    } else {
        // Memperbarui konten teks elemen alternatif untuk menampilkan total pembayaran belanjaan pengguna
        document.getElementById("total").textContent = `Total Pembayaran: $${subtotal.toFixed(2)}`;
    }
    
    // Pastikan info sisa dompet disembunyikan agar rapi persis seperti di gambar dengan memeriksa elemen balance
    if(document.getElementById("modal-balance")) document.getElementById("modal-balance").parentElement.style.display = "none";
    // Menyembunyikan pembungkus dari elemen sisa saldo untuk menjaga estetika layout modal tetap minimalis
    if(document.getElementById("modal-sisa")) document.getElementById("modal-sisa").parentElement.style.display = "none";

    // Membuka jendela tampilan modal checkout dengan menghapus class utility pembatas 'hidden'
    document.getElementById("checkout-modal").classList.remove("hidden");
    // Menerapkan class display 'flex' agar struktur modal checkout tampil presisi di tengah viewport layar
    document.getElementById("checkout-modal").classList.add("flex");
});

// Aksi Tutup Modal Batal Checkout dengan mendengarkan sinyal klik pada tombol batal transaksi checkout
document.getElementById("cancel-checkout").addEventListener("click", () => {
    // Menyembunyikan kembali tampilan modal dialog ringkasan checkout dengan menyisipkan class 'hidden'
    document.getElementById("checkout-modal").classList.add("hidden");
    // Menghapus class visual layout 'flex' pada komponen modal checkout yang sedang aktif terbuka
    document.getElementById("checkout-modal").classList.remove("flex");
});

// Aksi Konfirmasi Pembayaran Berhasil ketika pengguna menekan tombol setuju bayar di dalam modal
document.getElementById("confirm-checkout").addEventListener("click", () => {
    // Mengambil snapshot daftar barang belanjaan terakhir yang dibeli dari dalam penyimpanan lokal keranjang
    const cart = getCart();
    // Mengalkulasi total nominal finansial pembelanjaan untuk dicatat ke dalam database riwayat pesanan
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

    // Menyimpan rekam jejak pesanan ke history dengan mengirimkan objek manifest pesanan yang terstruktur lengkap
    saveOrder({
        // Menghasilkan nilai ID pesanan yang unik dan tak berulang memanfaatkan fungsi penanda waktu timestamp
        id: Date.now(),
        // Mencatat waktu dan tanggal lokal transaksi dalam format string bahasa Indonesia (id-ID)
        date: new Date().toLocaleString("id-ID"),
        // Menyimpan salinan array daftar item produk yang dibeli pada transaksi checkout ini
        items: cart,
        // Menyimpan nilai nominal subtotal pembelanjaan yang telah dikunci menjadi string berformat dua desimal
        subtotal: subtotal.toFixed(2),
        // Menyimpan nilai nominal total pembayaran akhir yang sah untuk laporan riwayat belanja user
        total: subtotal.toFixed(2),
        // Memberikan tanda pengenal status bahwa pesanan ini telah selesai terbayar penuh secara sukses
        status: "Selesai"
    });
    
    // Mengosongkan data keranjang belanja pengguna karena seluruh item di dalamnya kini sudah berhasil dipesan
    clearCart();
    // Menyembunyikan dialog modal transaksi checkout dari layar dengan menyisipkan kembali class 'hidden'
    document.getElementById("checkout-modal").classList.add("hidden");
    // Menghilangkan format pengaturan display 'flex' dari elemen komponen pembungkus modal checkout tersebut
    document.getElementById("checkout-modal").classList.remove("flex");
    
    // Mengirimkan dorongan pesan notifikasi toast sukses yang merangkum jumlah total uang dan item produk
    pushNotif(`Pembelian berhasil! Total $${subtotal.toFixed(2)} · ${cart.length} produk telah dipesan.`, "success");
    // Menampilkan pesan dialog popup selamat beranimasi meriah di layar bahwa pesanan sedang segera diproses
    showPopup("Pembayaran berhasil! Pesananmu sedang diproses 🎉", "success");
    
    // Mengatur penundaan waktu selama 1,5 detik sebelum mengalihkan navigasi halaman user ke halaman history
    setTimeout(() => { window.location.href = "history.html"; }, 1500);
});