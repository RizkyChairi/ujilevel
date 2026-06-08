// Menginisialisasi variabel string global bernama verifiedEmail dengan nilai awal kosong untuk menyimpan email yang sukses diverifikasi
let verifiedEmail = "";

// Menambahkan event listener pada tombol dengan id "verify-email-btn" untuk menjalankan fungsi saat tombol diklik
document.getElementById("verify-email-btn").addEventListener("click", () => {
    // Mengambil nilai input dari elemen id "reset-email" dan menghapus spasi di awal atau akhir teks
    const emailInput = document.getElementById("reset-email").value.trim();

    // Memeriksa apakah input email kosong, jika ya, tampilkan popup peringatan dan hentikan eksekusi fungsi
    if (!emailInput) {
        showPopup("Silakan masukkan email Anda.", "warning");
        return;
    }

    // Mengecek apakah fungsi "findUser" tersedia di dalam sistem untuk mencari data user
    if (typeof findUser === "function") {
        // Memanggil fungsi findUser dengan emailInput untuk mendapatkan data user
        const user = findUser(emailInput);

        // Jika user ditemukan (tidak null atau undefined)
        if (user) {
            // Menyimpan email user yang ditemukan ke dalam variabel global verifiedEmail
            verifiedEmail = user.email;
            // Menampilkan email yang terverifikasi ke elemen dengan id "target-user-email" di layar
            document.getElementById("target-user-email").textContent = verifiedEmail;
            
            // Menyembunyikan langkah verifikasi email dengan menambahkan kelas "hidden"
            document.getElementById("step-email").classList.add("hidden");
            // Menampilkan langkah pengisian password baru dengan menghapus kelas "hidden"
            document.getElementById("step-password").classList.remove("hidden");
            // Memberikan notifikasi sukses kepada pengguna
            showPopup("Akun terverifikasi! Silakan masukkan password baru.", "success");
        } else {
            // Jika user tidak ditemukan, tampilkan pesan error bahwa email belum terdaftar
            showPopup("Email tidak terdaftar dalam sistem.", "error");
        }
    } else {
        // Jika sistem autentikasi tidak dapat dimuat, tampilkan pesan error
        showPopup("Gagal memuat sistem autentikasi.", "error");
    }
});

// Menambahkan event listener pada tombol dengan id "submit-reset-btn" untuk memproses update password
document.getElementById("submit-reset-btn").addEventListener("click", () => {
    // Mengambil nilai password baru yang dimasukkan pengguna
    const newPassword = document.getElementById("reset-new-password").value;

    // Memeriksa apakah input password baru kosong, jika ya, tampilkan peringatan
    if (!newPassword) {
        showPopup("Password baru tidak boleh kosong.", "warning");
        return;
    }

    // Memeriksa apakah panjang password kurang dari 6 karakter, jika ya, tampilkan peringatan
    if (newPassword.length < 6) {
        showPopup("Password minimal terdiri dari 6 karakter.", "warning");
        return;
    }

    // Memastikan fungsi "getUsers" dan "saveUsers" tersedia agar dapat memproses perubahan data
    if (typeof getUsers === "function" && typeof saveUsers === "function") {
        // Mengambil seluruh data pengguna yang ada dalam sistem
        const users = getUsers();
        
        // Mencari index pengguna di array "users" yang email-nya cocok dengan verifiedEmail (mengabaikan huruf besar/kecil)
        const idx = users.findIndex(u => u.email.toLowerCase() === verifiedEmail.toLowerCase());

        // Jika ditemukan index yang valid (indeks 0 atau lebih)
        if (idx >= 0) {
            // Memperbarui password user tersebut dengan password baru
            users[idx].password = newPassword;
            // Menyimpan kembali daftar user yang sudah diperbarui ke penyimpanan sistem
            saveUsers(users);

            // Menampilkan pesan sukses bahwa password telah berhasil direset
            showPopup("Password berhasil di-reset! Mengalihkan...", "success");

            // Setelah 1,5 detik, mengalihkan pengguna kembali ke halaman "login.html"
            setTimeout(() => {
                window.location.href = "login.html";
            }, 1500);
        } else {
            // Jika user tidak ditemukan saat proses reset, tandakan sebagai sesi kedaluwarsa
            showPopup("Terjadi kesalahan sistem. Sesi kedaluwarsa.", "error");
        }
    } else {
        // Jika sistem tidak dapat memperbarui database, tampilkan pesan error
        showPopup("Gagal memperbarui basis data.", "error");
    }
});