# MailFlow API

**MailFlow API** adalah sistem backend layanan email marketing yang canggih, dirancang untuk menangani pengiriman email massal (bulk email) dengan efisien menggunakan **Message Queue (Bull + Redis)**. 

Sistem ini memecahkan masalah umum pada aplikasi pengiriman email standar (seperti blocking event loop dan timeout) dengan memproses pengiriman email secara asynchronous di background worker.

---

## Fitur Utama

### Manajemen Email & Campaign
- **Bulk Sending**: Mengirim ribuan email tanpa membuat server hang.
- **Scheduling**: Jadwalkan pengiriman email di masa depan.
- **Personalization**: Template engine (Handlebars) support variable `{{name}}`, `{{email}}`, dll.
- **Templates**: Simpan desain email reusable.

### Sistem & Performa
- **Queue System**: Menggunakan Redis & Bull untuk antrian tugas yang reliable.
- **Rate Limiting**: Mengatur kecepatan pengiriman (misal: 10 email/detik) agar aman dari blokir provider.
- **Auto-Retry**: Otomatis mencoba ulang jika pengiriman gagal (max 3x).

### Analytics & Tracking (Advanced)
- **Open Tracking**: Mendeteksi apakah email dibuka (pixel tracking).
- **Click Tracking**: Mendeteksi klik pada link di dalam email.
- **Dashboard**: Statistik campaign (Sent, Delivered, Failed, Opened, Clicked).
- **Webhooks**: Menerima status pengiriman real-time dari Resend.

---

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose)
- **Queue**: Bull (Redis)
- **Email Provider**: Resend API
- **Security**: Helmet, CORS, Rate Limiting, JWT Auth

---

## Cara Kerja (System Flow)

Sistem ini menggunakan arsitektur **Producer-Consumer**.

1.  **Producer (API)**: Saat Admin menekan "Send", API **tidak** mengirim email langsung. API hanya membuat "tugas" (Job) dan memasukkannya ke **Redis Queue**. Response ke user instan ("Queued").
2.  **Consumer (Worker)**: Proses background (Worker) mengambil tugas dari antrian satu per satu.
3.  **Processing**:
    *   Worker mem-personalisasi konten (ganti `{{name}}` dengan nama asli).
    *   Worker menyuntikkan tracking pixel dan tracking link.
    *   Worker mengirim email via **Resend API**.
4.  **Result**: Status update di database (Sent/Failed).

```mermaid
sequenceDiagram
    participant Admin
    participant API
    participant Subscriber
    participant Queue (Redis)
    participant Worker
    participant Resend

    Admin->>API: POST /send (Campaign)
    API->>API: Get Target Subscribers
    API->>Queue (Redis): Add Jobs (1 job/subscriber)
    API-->>Admin: 200 OK (Campaign Queued)

    loop Background Process
        Worker->>Queue (Redis): Pick Job
        Worker->>Worker: Personalize Content
        Worker->>Resend: Send Email
        Resend-->>Worker: Success/Error
        Worker->>DB: Update Status
    end
```

---

## Instalasi & Setup

### 1. Clone Repository
```bash
git clone https://github.com/username/mailflow-api.git
cd mailflow-api
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Konfigurasi Environment (.env)
Buat file `.env` di root folder dan isi:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
REDIS_HOST=your_redis_host
REDIS_PORT=your_redis_port
REDIS_PASSWORD=your_redis_password

JWT_SECRET=your_super_secret_key
JWT_EXPIRE=30d

RESEND_API_KEY=re_123456789
RESEND_FROM_EMAIL=onboarding@resend.dev (atau domain verified anda)

APP_URL=http://localhost:3000
```

### 4. Menjalankan Aplikasi

Anda perlu menjalankan **dua terminal** terpisah:

**Terminal 1 (API Server):**
```bash
npm run dev
```

**Terminal 2 (Worker Processor):**
```bash
node src/workers/email.worker.js
```

---

## API Documentation

### Authentication
| Method | Endpoint | Deskripsi |
|:---|:---|:---|
| `POST` | `/api/auth/register` | Register admin baru |
| `POST` | `/api/auth/login` | Login & dapatkan Token |
| `GET` | `/api/auth/me` | Cek user yang sedang login |

### Subscribers
| Method | Endpoint | Deskripsi |
|:---|:---|:---|
| `GET` | `/api/subscribers` | List semua subscriber |
| `POST` | `/api/subscribers` | Tambah subscriber baru |
| `POST` | `/api/subscribers/import` | Upload CSV subscriber |

### Campaigns
| Method | Endpoint | Deskripsi |
|:---|:---|:---|
| `GET` | `/api/campaigns` | List campaign |
| `POST` | `/api/campaigns` | Buat draft campaign |
| `POST` | `/api/campaigns/:id/send` | **Kirim Campaign (Trigger Queue)** |
| `GET` | `/api/campaigns/:id/logs` | Lihat log pengiriman per email |
| `GET` | `/api/campaigns/:id/export-logs` | **Export log ke CSV** |

### Analytics
| Method | Endpoint | Deskripsi |
|:---|:---|:---|
| `GET` | `/api/analytics/dashboard` | Statistik global dashboard |
| `GET` | `/api/analytics/campaigns/:id` | Statistik detail per campaign |

---

## Testing
Kami menyediakan file `tests.http` untuk testing cepat menggunakan extension **REST Client** di VS Code.
1. Buka `tests.http`
2. Klik "Send Request" pada Login
3. Token otomatis tersimpan
4. Lanjut test endpoint lain

atau import `mailflow-api.postman_collection.json` ke Postman.
