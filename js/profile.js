// Memeriksa status login pengguna menggunakan fungsi isLoggedIn(); jika belum login, arahkan ke halaman login.html
if (!isLoggedIn()) { window.location.href = "login.html"; }

// Memilih elemen kontainer navbar dengan id "navbar-root" dan menyuntikkan isi navbar menggunakan fungsi renderNavbar
document.getElementById("navbar-root").innerHTML = renderNavbar("profile");

// Memanggil fungsi getUserProfile() untuk mengambil data profil pengguna yang sedang aktif dan menyimpannya dalam variabel konstan
const profilUser = getUserProfile();

// Memeriksa apakah data profil pengguna berhasil ditemukan/tersedia
if (profilUser) {
    // Memasukkan nama pengguna ke elemen teks tampilan atas (display-name); jika tidak ada, gunakan default "User"
    document.getElementById("display-name").textContent = profilUser.name || "User";
    // Memasukkan email pengguna ke elemen teks tampilan atas (display-email); jika tidak ada, tampilkan string kosong
    document.getElementById("display-email").textContent = profilUser.email || "";
    // Mengisi input nama dengan nama pengguna dari data profil
    document.getElementById("input-name").value = profilUser.name || "";
    // Mengisi input email dengan email pengguna dari data profil
    document.getElementById("input-email").value = profilUser.email || "";
    // Mengisi input bio (deskripsi diri) dengan bio pengguna dari data profil
    document.getElementById("input-bio").value = profilUser.bio || "";

    // Memeriksa apakah data nama pengguna tersedia untuk memproses inisial avatar
    if (profilUser.name) {
        // Membagi string nama berdasarkan spasi, mengambil huruf pertama dari setiap kata, lalu menggabungkannya dan membatasi maksimal 2 karakter
        const initials = profilUser.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
        // Mencari elemen wadah inisial avatar di DOM
        const initialsContainer = document.getElementById("avatar-initials");
        // Jika elemen tersebut ditemukan, perbarui teks kontennya dengan inisial yang telah digenerate
        if (initialsContainer) {
            initialsContainer.textContent = initials;
        }
    }
}

// Menambahkan event listener pada tombol dengan id "save-profile-btn" untuk menangani pembaruan informasi dasar
document.getElementById("save-profile-btn").addEventListener("click", () => {
    // Mengambil nilai teks dari input nama dan menghapus spasi berlebih
    const name = document.getElementById("input-name").value.trim();
    // Mengambil nilai teks dari input bio dan menghapus spasi berlebih
    const bio = document.getElementById("input-bio").value.trim();
    
    // Jika input nama kosong, tampilkan peringatan popup kepada pengguna dan hentikan proses
    if (!name) { showPopup("Nama tidak boleh kosong.", "warning"); return; }
    
    // Mengambil kembali data profil terbaru untuk memastikan objek data lengkap
    const profile = getUserProfile();
    // Memanggil fungsi update profil dengan menyertakan nama dan bio yang baru, menggunakan spread operator untuk mempertahankan properti lainnya
    updateUserProfile({ ...profile, name: name, bio: bio });
    
    // Memuat ulang halaman (refresh) agar perubahan data nama langsung terlihat di tampilan UI
    window.location.reload();
});

// Menambahkan event listener pada tombol dengan id "change-password-btn" untuk menangani perubahan kata sandi
document.getElementById("change-password-btn").addEventListener("click", () => {
    // Mengambil nilai password lama dari input
    const oldPassword = document.getElementById("input-old-password").value;
    // Mengambil nilai password baru dari input
    const newPassword = document.getElementById("input-new-password").value;

    // Memeriksa apakah salah satu dari field password kosong; jika ya, beri peringatan
    if (!oldPassword || !newPassword) {
        showPopup("Semua password harus diisi.", "warning");
        return;
    }

    // Memeriksa apakah password baru memenuhi syarat panjang minimum 6 karakter
    if (newPassword.length < 6) {
        showPopup("Password baru minimal 6 karakter.", "warning");
        return;
    }

    // Memeriksa apakah password baru sama dengan password lama; jika ya, tidak diizinkan
    if (oldPassword === newPassword) {
        showPopup("Password baru harus berbeda dengan password lama.", "warning");
        return;
    }

    // Memeriksa apakah fungsi khusus "changeUserPassword" tersedia di aplikasi
    if (typeof changeUserPassword === "function") {
        // Mencoba memanggil fungsi untuk mengganti password di database
        const success = changeUserPassword(oldPassword, newPassword);
        // Jika sukses, tampilkan pesan dan arahkan pengguna keluar setelah jeda 1,5 detik
        if (success) {
            showPopup("Password berhasil diubah! Mengalihkan...", "success");
            setTimeout(() => {
                logout(); 
                window.location.href = "login.html";
            }, 1500);
        } else {
            // Jika gagal (misalnya password lama salah), tampilkan pesan error
            showPopup("Password lama salah.", "error");
        }
    } else {
        // Jalur alternatif jika tidak ada fungsi API khusus: manual update ke data profil
        const profile = getUserProfile();
        // Memverifikasi apakah password lama yang dimasukkan sesuai dengan data yang tersimpan
        if (profile.password && profile.password !== oldPassword) {
            showPopup("Password lama salah.", "error");
            return;
        }
        // Memperbarui password di objek profil dan menyimpan datanya
        updateUserProfile({ ...profile, password: newPassword });
        // Memberikan notifikasi sukses dan melakukan logout paksa untuk keamanan
        showPopup("Password berhasil diubah! Mengalihkan...", "success");
        setTimeout(() => {
            logout();
            window.location.href = "login.html";
        }, 1500);
    }
});