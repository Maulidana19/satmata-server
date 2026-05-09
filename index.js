const express = require('express');
const midtransClient = require('midtrans-client');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Menggunakan PORT 5000 untuk lokal
const PORT = process.env.PORT || 5000;

// --- KONFIGURASI CORS UNTUK LOKAL ---
app.use(cors({
  origin: [
    'http://localhost:5173', // Alamat default Vite
    'http://localhost:3000', // Alamat default Create React App
    'https://satmata.netlify.app' // Tetap izinkan alamat produksi kamu
  ],
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.use(express.json());

// Inisialisasi Midtrans Snap (Mode Sandbox)
const snap = new midtransClient.Snap({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY
});

// Route Utama untuk cek status server
app.get('/', (req, res) => {
  res.send('Server API SATMATA (Local Mode) sedang berjalan...');
});

// Endpoint untuk mendapatkan Snap Token
app.post('/api/payment', async (req, res) => {
  try {
    const { userId, email, tier, price } = req.body;

    const amount = price || 100000;

    const parameter = {
      "transaction_details": {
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
      "metadata": {
        "user_id": userId
      }
    };

    const transaction = await snap.createTransaction(parameter);

    console.log(`✅ Token berhasil dibuat untuk User: ${userId}`);

    res.json({
      snap_token: transaction.token
    });

  } catch (error) {
    console.error('❌ Midtrans Error:', error.message);
    res.status(500).json({
      error: 'Gagal memproses pembayaran',
      message: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server SATMATA aktif di http://localhost:${PORT}`);
});