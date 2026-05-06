const express = require('express');
const midtransClient = require('midtrans-client');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Menggunakan PORT dari Environment Variable (penting untuk Render)
const PORT = process.env.PORT || 5000;

// Konfigurasi Middleware
app.use(cors()); // Mengizinkan akses dari frontend React/Netlify
app.use(express.json()); // Membaca data JSON dari body request

// Inisialisasi Midtrans Snap
const snap = new midtransClient.Snap({
  isProduction: false, // Tetap false untuk mode Sandbox
  serverKey: process.env.MIDTRANS_SERVER_KEY
});

// Route Utama (Health Check)
// Berguna untuk memastikan server menyala di dashboard Render
app.get('/', (req, res) => {
  res.send('Server API SATMATA sedang berjalan...');
});

// Endpoint untuk mendapatkan Snap Token
app.post('/api/payment', async (req, res) => {
  try {
    const { userId, email, tier, price } = req.body;

    // Fallback harga jika tidak dikirim dari frontend
    const amount = price || 100000;

    // Parameter Transaksi Midtrans
    const parameter = {
      "transaction_details": {
        // Order ID unik: misal "SATMATA-PLUS-1714900000"
        "order_id": `SATMATA-${tier ? tier.toUpperCase() : 'SUB'}-${Date.now()}`,
        "gross_amount": amount
      },
      "customer_details": {
        "email": email || "user@example.com"
      },
      "item_details": [
        {
          "id": tier || "basic",
          "price": amount,
          "quantity": 1,
          "name": `Langganan SATMATA ${tier || 'Plus'}`
        }
      ],
      // Informasi tambahan untuk database Anda nantinya
      "metadata": {
        "user_id": userId
      }
    };

    // Meminta token ke server Midtrans
    const transaction = await snap.createTransaction(parameter);

    console.log(`Token berhasil dibuat untuk User: ${userId}`);

    // Mengirim token kembali ke Frontend
    res.json({
      snap_token: transaction.token
    });

  } catch (error) {
    console.error('Midtrans Error:', error.message);
    res.status(500).json({
      error: 'Gagal memproses pembayaran',
      message: error.message
    });
  }
});

// Menjalankan Server
app.listen(PORT, () => {
  console.log(`Server SATMATA aktif di port ${PORT}`);
});