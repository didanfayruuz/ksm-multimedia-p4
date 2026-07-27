const express = require("express");
const db = require("./db");
const { mahasiswaTable } = require("./db/schema");
const { eq } = require("drizzle-orm");
require('dotenv').config();

const app = express();
const port = process.env.PORT || 8080;

// Middleware agar server dapat memahami request dengan body dalam format JSON
app.use(express.json());

// 1. GET /api/mahasiswa - Mendapatkan daftar semua mahasiswa
app.get('/api/mahasiswa', async (req, res) => {
    try{
        const dataMahasiswa = await db.select().from(mahasiswaTable);
        res.status(200).json({
            success: true,
            message: "Berhasil mendapatkan data mahasiswa",
            data: dataMahasiswa
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Terjadi kesalahan pada server" });
    }
});

// 2. POST /api/mahasiswa - Menambahkan mahasiswa baru
app.post('/api/mahasiswa', async (req, res) => {
    try {
        const { nim, nama, umur, jurusan } = req.body;

        // Request body validation
        if (!nim || !nama || !umur || !jurusan) {
            return res.status(400).json({ 
                success: false,
                message: "NIM, Nama, Umur, dan Jurusan harus diisi!" 
            });   
        }

        if (typeof nama !== 'string' || nama.trim().length < 3) {
            return res.status(400).json({ 
                success: false,
                message: "Nama harus berupa string dengan minimal 3 karakter" 
            }); 
        }

        if (typeof nim !== 'string' || !/^\d+$/.test(nim)) {
            return res.status(400).json({ 
                success: false,
                message: "NIM harus berupa string angka dan tidak boleh kosong"
            }); 
        }

        if (typeof umur !== 'number' || umur < 15) {
            return res.status(400).json({ 
                success: false,
                message: "Umur harus berupa angka dan minimal 15 tahun" 
            }); 
        }

        // Insert data mahasiswa baru ke database
        const [ mahasiswaBaru ] = await db.insert(mahasiswaTable).values({
            nama,
            nim,
            umur,
            jurusan
        }).returning();

        res.status(201).json({
            success: true,
            message: "Mahasiswa baru berhasil ditambahkan",
            data: mahasiswaBaru
        });

    } catch (error) {
        // Handling error, jika NIM duplikat, maka akan mengembalikan error 400
        if (error.code === '23505') { // Kode error untuk unique constraint violation di PostgreSQL
            return res.status(400).json({
                success: false,
                message: "NIM sudah terdaftar, silakan gunakan NIM lain"
            });
        }
        console.error(error);
        res.status(500).json({ error: "Terjadi kesalahan pada server" });
    }
});

// 3. PUT /api/mahasiswa/:id - Mengubah/mengupdate data mahasiswa berdasarkan ID
app.put('/api/mahasiswa/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nim, nama, umur, jurusan } = req.body;

        // Validation Opsional: Memastikan setidaknya ada data yang dikirim
        if (!nim && !nama && !umur && !jurusan) {
            return res.status(400).json({
                success: false,
                message: "Sediakan minimal satu data (nim, nama, umur, jurusan) untuk diperbarui"
            });
        }

        // Validasi opsional untuk nama jika diisi
        if (nama && (typeof nama !== 'string' || nama.trim().length < 3)) {
            return res.status(400).json({
                success: false,
                message: "Nama harus berupa string dengan minimal 3 karakter"
            });
        }

        // Validasi opsional untuk nim jika diisi
        if (nim && (typeof nim !== 'string' || !/^\d+$/.test(nim))) {
            return res.status(400).json({
                success: false,
                message: "NIM harus berupa string angka"
            });
        }

        // Validasi opsional untuk umur jika diisi
        if (umur && (typeof umur !== 'number' || umur < 15)) {
            return res.status(400).json({
                success: false,
                message: "Umur harus berupa angka dan minimal 15 tahun"
            });
        }

        // Update data mahasiswa di database menggunakan Drizzle ORM
        const [ updatedMahasiswa ] = await db
            .update(mahasiswaTable)
            .set({
                ...(nama && { nama }),
                ...(nim && { nim }),
                ...(umur && { umur }),
                ...(jurusan && { jurusan })
            })
            .where(eq(mahasiswaTable.id, Number(id))) // Disesuaikan jika primary key bernama 'id'
            .returning();

        // Jika data tidak ditemukan
        if (!updatedMahasiswa) {
            return res.status(404).json({
                success: false,
                message: "Data mahasiswa tidak ditemukan"
            });
        }

        res.status(200).json({
            success: true,
            message: "Data mahasiswa berhasil diperbarui",
            data: updatedMahasiswa
        });

    } catch (error) {
        // Handling error jika NIM bentrok/duplikat saat update
        if (error.code === '23505') {
            return res.status(400).json({
                success: false,
                message: "NIM sudah digunakan oleh mahasiswa lain"
            });
        }
        console.error(error);
        res.status(500).json({ error: "Terjadi kesalahan pada server" });
    }
});

// 4. DELETE /api/mahasiswa/:id - Menghapus data mahasiswa berdasarkan ID
app.delete('/api/mahasiswa/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // Hapus data dari database berdasarkan ID
        const [ deletedMahasiswa ] = await db
            .delete(mahasiswaTable)
            .where(eq(mahasiswaTable.id, Number(id)))
            .returning();

        // Jika ID tidak ditemukan di database
        if (!deletedMahasiswa) {
            return res.status(404).json({
                success: false,
                message: "Data mahasiswa tidak ditemukan"
            });
        }

        res.status(200).json({
            success: true,
            message: "Data mahasiswa berhasil dihapus",
            data: deletedMahasiswa
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Terjadi kesalahan pada server" });
    }
});

app.listen(port, () => {
    console.log(`Server berjalan di http://localhost:${port}`);
});