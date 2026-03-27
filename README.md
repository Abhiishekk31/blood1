# 🩸 Blood Donation App

Full-stack blood donation management application with React Native Web frontend, Express.js backend, and PostgreSQL database.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React Native Web (Expo) |
| Backend | Node.js + Express |
| Database | PostgreSQL 15 |
| Auth | JWT + bcryptjs |
| Deployment | Docker Compose |

## Quick Start

### 1. Start Backend + Database (Docker)

```bash
cd blood-donation
docker-compose up --build -d
```

This will:
- Start PostgreSQL on port `5432`
- Start Express backend on port `3001`
- Auto-run database migrations
- Seed initial data

### 2. Start Frontend

```bash
cd frontend
npm install
npx expo start --web
```

The app will open in your browser at `http://localhost:8081`.

## Seed Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@blood.app` | `admin123` |
| User | `user@blood.app` | `user123` |

## API Endpoints

### Auth
- `POST /api/auth/register` — Register
- `POST /api/auth/login` — Login (returns JWT)
- `GET /api/auth/me` — Current user

### Users (Admin)
- `GET /api/users` — List all users
- `PUT /api/users/:id` — Update user
- `DELETE /api/users/:id` — Delete user

### Blood Requests
- `GET /api/requests` — List open requests
- `POST /api/requests` — Create request
- `PUT /api/requests/:id` — Update request
- `DELETE /api/requests/:id` — Delete request
- `PATCH /api/requests/:id/status` — Change status

### Donations
- `GET /api/donations` — List donations
- `POST /api/donations` — Log donation
- `DELETE /api/donations/:id` — Delete donation

### Inventory (Admin)
- `GET /api/inventory` — Get stock levels
- `PUT /api/inventory/:blood_group` — Update stock

## Project Structure

```
blood-donation/
├── docker-compose.yml
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js
│   ├── db/
│   │   ├── pool.js
│   │   ├── migrate.js
│   │   └── seed.js
│   ├── middleware/
│   │   └── auth.js
│   └── routes/
│       ├── auth.js
│       ├── users.js
│       ├── requests.js
│       ├── donations.js
│       └── inventory.js
└── frontend/
    ├── App.js
    ├── package.json
    ├── app.json
    ├── api/
    │   └── client.js
    ├── context/
    │   └── AuthContext.js
    ├── navigation/
    │   └── AppNavigator.js
    ├── components/
    │   ├── BloodGroupBadge.js
    │   ├── UrgencyBadge.js
    │   └── Card.js
    └── screens/
        ├── LoginScreen.js
        ├── RegisterScreen.js
        ├── HomeScreen.js
        ├── BloodRequestsScreen.js
        ├── CreateRequestScreen.js
        ├── DonationsScreen.js
        ├── LogDonationScreen.js
        ├── AdminDashboardScreen.js
        └── InventoryScreen.js
```

## Stopping

```bash
# Stop backend + DB
docker-compose down

# Stop with volume cleanup (resets DB)
docker-compose down -v
```
