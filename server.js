const express = require('express');
const app = express();
const port = 8080;

app.use(express.json());

let daftarMahasiswa = [
    { nim: "2410114002", nama: "Farhan Baskoro", umur: 21, jurusan: "Informatika" },
    { nim: "2410114004", nama: "Laras Widyaningrum", umur: 21, jurusan: "Sistem Informasi" },
    { nim: "2410114006", nama: "Rian Herdian", umur: 21, jurusan: "Teknologi Informasi" }
];

app.get('/mahasiswa', (req, res) => {
    res.status(200).json(daftarMahasiswa); 
});

app.get('/mahasiswa/:nim', (req, res) => {
    const nimParam = req.params.nim;
    const mahasiswa = daftarMahasiswa.find(m => m.nim === nimParam);

    if (mahasiswa) {
        res.json(mahasiswa);
    } else {
        res.status(404).json({ message: "Mahasiswa tidak ditemukan" }); 
    }
});

app.post('/mahasiswa', (req, res) => {
    const { nim, nama, jurusan } = req.body;
    
    if (!nim || !nama || !jurusan) {
        return res.status(400).json({ pesan: "NIM, Nama, Umur, dan Jurusan harus diisi!" });
    }

    const mahasiswaBaru = { nim, nama, umur, jurusan };
    daftarMahasiswa.push(mahasiswaBaru);

    res.json({
        message: `Berhasil menambahkan mahasiswa baru bernama ${nama}`
    });
});

app.listen(port, () => {
    console.log(`Server is running on port http://localhost:${port}`);
});