async function init() {
    if (!isLoggedIn()) {
        document.getElementById("navbar-root").innerHTML = renderNavbar("detail");
        document.getElementById("detail-product").innerHTML = `
            <div class="mt-12 p-8 bg-stone-50 rounded-2xl border border-stone-200 text-center max-w-md mx-auto shadow-sm">
                <div class="text-4xl mb-3">🔒</div>
                <h2 class="text-xl font-bold text-gray-900 mb-2">Akses Terbatas</h2>
                <p class="text-sm text-gray-600 mb-6">Kamu harus login terlebih dahulu untuk dapat melihat detail produk dan berbelanja.</p>
                <div class="flex gap-3 justify-center">
                    <a href="login.html" class="bg-black text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-800 transition shadow-sm">Login</a>
                    <a href="register.html" class="border border-gray-300 text-gray-700 px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 transition">Daftar</a>
                </div>
            </div>
        `;
        
        const rekomendasiSec = document.getElementById("rekomendasi");
        if (rekomendasiSec) {
            const sectionWrapper = rekomendasiSec.closest("section");
            if (sectionWrapper) sectionWrapper.classList.add("hidden");
        }
        return;
    }

    const id = new URLSearchParams(window.location.search).get("id");
    const apini = fetch(`https://fakestoreapi.com/products/${id}`);
    const res = await (apini);
    const produk = await res.json();
    document.getElementById("navbar-root").innerHTML = renderNavbar("detail");
    tampilkanDetail(produk);
    tampilkanRekomendasi(produk.category, produk.id);
}

function tampilkanDetail(produk) {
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
                <div class="mt-6 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <p class="text-sm font-semibold text-gray-700 mb-3">Jumlah</p>
                    <div class="flex items-center gap-3 mb-4">
                        <button id="minusBtn" class="w-9 h-9 rounded-lg bg-white border border-gray-200 text-gray-700 text-lg font-bold hover:bg-gray-100 transition flex items-center justify-center">−</button>
                        <span id="qty" class="text-xl font-bold text-gray-900 w-8 text-center">1</span>
                        <button id="plusBtn" class="w-9 h-9 rounded-lg bg-white border border-gray-200 text-gray-700 text-lg font-bold hover:bg-gray-100 transition flex items-center justify-center">+</button>
                    </div>
                    <div class="flex gap-3">
                        <button id="addCartBtn" class="flex-1 bg-black text-white font-semibold py-3 rounded-xl hover:bg-gray-800 transition text-sm">🛒 Tambah ke Keranjang</button>
                        <button id="buyBtn" class="flex-1 border-2 border-black text-gray-900 font-semibold py-3 rounded-xl hover:bg-black hover:text-white transition text-sm">Beli Sekarang</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    let qty = 1;
    const qtyEl = document.getElementById("qty");
    
    document.getElementById("plusBtn").addEventListener("click", () => { qty++; qtyEl.textContent = qty; });
    document.getElementById("minusBtn").addEventListener("click", () => { if (qty > 1) { qty--; qtyEl.textContent = qty; } });
    
    document.getElementById("addCartBtn").addEventListener("click", () => {
        addToCart(produk, qty);
        showPopup("Produk ditambahkan ke keranjang 🛒", "success");
        document.getElementById("navbar-root").innerHTML = renderNavbar("detail");
    });
    
    document.getElementById("buyBtn").addEventListener("click", () => {
        addToCart(produk, qty);
        window.location.href = "cart.html";
    });
}

async function tampilkanRekomendasi(category, currentId) {
    const res = await fetch(`https://fakestoreapi.com/products/category/${category}`);
    const data = await res.json();
    const list = data.filter(p => p.id !== Number(currentId));
    const container = document.getElementById("rekomendasi");
    
    if (!list.length) { container.closest("section").classList.add("hidden"); return; }
    
    list.forEach(produk => {
        const card = document.createElement("div");
        card.className = "rounded-xl border border-gray-200 bg-white p-4 shadow-sm hover:shadow-lg transition flex flex-col";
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
                    <a href="detail.html?id=${produk.id}" class="bg-amber-700 hover:bg-amber-800 text-white px-3 py-1.5 rounded-lg text-xs font-medium">Detail</a>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

init();