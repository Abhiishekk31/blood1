# 🩸 Blood Donation App - How to Run

Follow these simple steps to start the Full-Stack Blood Donation Application on your local machine.

## Prerequisites
- **Docker & Docker Compose** (for the Backend and Database)
- **Node.js (v18+)** and **npm** (for the Vite React Frontend)

---

## 🚀 1. Start the Backend & Database
The backend and PostgreSQL database are fully containerized and will automatically set up the schema and seed data for you.

1. Open a terminal and ensure you are in the project root folder.
2. Run Docker Compose in detached mode:
   ```bash
   DOCKER_BUILDKIT=0 docker-compose up --build -d
   ```
   *(Note: The `DOCKER_BUILDKIT=0` flag is used to bypass macOS specific build permission issues).*

The backend API will now be running on `http://localhost:3001` and the database on `localhost:5432`.

---

## 📱 2. Start the Mobile Frontend (Expo)
The frontend has been ported to a modern React Native application for mobile.

1. Open a **new terminal tab/window**.
2. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
3. Install dependencies (if you haven't already):
   ```bash
   npm install
   ```
4. Start the Expo development server (with macOS permission bypass):
   ```bash
   mkdir -p /tmp/fake-tmp /tmp/fake-home
   TMPDIR=/tmp/fake-tmp HOME=/tmp/fake-home npm_config_cache=/tmp/npm-cache npx expo start --clear
   ```
5. **To test on your phone:**
   - Install the **Expo Go** app from the App Store or Play Store.
   - Scan the QR code that appears in your terminal.
   - Ensure your phone and computer are on the **same Wi-Fi network**.

---

## 🌐 3. Legacy Web Version
If you still need the web-only version, it has been moved to:
👉 `/Users/abhishek/Desktop/blood-donation/frontend-web`

---

## 🔑 Default Login Credentials

The database is automatically seeded with two test accounts you can use immediately:

### Admin Account
- **Email:** `admin@blood.app`
- **Password:** `admin123`
*(Use this account to view the Admin Dashboard, approve/cancel requests, manage users, and view the global inventory).*

### Standard Donor Account
- **Email:** `user@blood.app`
- **Password:** `user123`
*(Use this account to create requests, log donations, and update your personal profile).*

---

## 🛑 Stopping the Application
To stop the backend servers, run the following in the project root:
```bash
docker-compose down
```
To stop the frontend server, simply press `Ctrl + C` in the Vite terminal.

---

## 📦 4. Build the Android APK
To generate a standalone `.apk` file for your phone:

1. Install EAS CLI globally if you haven't:
   ```bash
   npm install -g eas-cli
   ```
2. Log in to your Expo account:
   ```bash
   eas login
   ```
3. Run the build command:
   ```bash
   cd frontend
   eas build --platform android --profile preview
   ```
4. Once finished, Expo will provide a link to download the `.apk` file.

---
