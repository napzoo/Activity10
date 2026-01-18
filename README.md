# Event Ticketing & QR Code Management System

A full-stack event management application with QR code-based ticketing system. Built with NestJS backend and React + Vite frontend.

## 📋 Prerequisites

Before setting up this project, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **MySQL** (v8.0 or higher) - [Download](https://dev.mysql.com/downloads/)
- **Git** (optional, for cloning) - [Download](https://git-scm.com/)

## 🚀 Setup Instructions

### 1. Clone or Download the Project

```bash
git clone <repository-url>
cd act10_event-tic_qr
```

Or download and extract the ZIP file.

### 2. Database Setup

#### Create MySQL Database

1. Open MySQL command line or MySQL Workbench
2. Create a new database:

```sql
CREATE DATABASE event_management;
```

3. The application will automatically create tables on first run using TypeORM's synchronization feature
4. *(Optional)* If there are migration scripts to run, execute them:

```sql
-- Run any SQL files in the backend folder if needed
USE event_management;
SOURCE backend/UPDATE_ATTENDEE_TABLE.sql;
SOURCE backend/UPDATE_EVENT_DATETIME_COLUMN.sql;
```

### 3. Backend Setup

#### Install Dependencies

```bash
cd backend
npm install
```

#### Configure Environment Variables

1. Create a `.env` file in the `backend` folder
2. Copy the contents from `src/env.example.txt` and update with your configuration:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_mysql_password
DB_DATABASE=event_management

# Application
NODE_ENV=development
PORT=3001
```

**Important**: Replace `your_mysql_password` with your actual MySQL password.

#### Start the Backend Server

```bash
# Development mode with hot reload
npm run start:dev

# OR production mode
npm run start:prod
```

The backend API will be available at `http://localhost:3001`

### 4. Frontend Setup

#### Install Dependencies

Open a new terminal window/tab:

```bash
cd frontend
npm install
```

#### Start the Frontend Development Server

```bash
npm run dev
```

The frontend will be available at `http://localhost:5173` (or another port if 5173 is occupied)

### 5. Install Root Dependencies (Optional)

If you want to use root-level scripts:

```bash
# In the project root directory
npm install
```

## 🏃‍♂️ Running the Application

### Development Mode

You need to run both backend and frontend simultaneously in separate terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
npm run start:dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Production Build

**Backend:**
```bash
cd backend
npm run build
npm run start:prod
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

## 📁 Project Structure

```
act10_event-tic_qr/
├── backend/              # NestJS backend application
│   ├── src/
│   │   ├── app.module.ts
│   │   ├── main.ts
│   │   ├── analytics/    # Analytics module
│   │   ├── attendee-events/  # Attendee events management
│   │   ├── auth/         # Authentication module
│   │   ├── event/        # Event management
│   │   ├── registration/ # Registration module
│   │   ├── user/         # User management
│   │   └── mail/         # Email service
│   ├── package.json
│   └── .env             # Environment variables (create this)
│
├── frontend/            # React + Vite frontend
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API services
│   │   ├── context/     # React context
│   │   └── hooks/       # Custom hooks
│   ├── package.json
│   └── vite.config.ts
│
└── package.json         # Root package.json
```

## 🔑 Key Features

- **Event Management**: Create, edit, and manage events
- **QR Code Ticketing**: Generate QR codes for event tickets
- **Attendee Registration**: User registration and ticket booking
- **Ticket Scanner**: Scan QR codes for event check-in
- **Analytics Dashboard**: View event statistics and reports
- **Team Management**: Manage organizer teams
- **Email Notifications**: Automated email confirmations

## 🛠️ Available Scripts

### Backend Scripts

```bash
npm run start          # Start the application
npm run start:dev      # Start in development mode (watch mode)
npm run start:debug    # Start in debug mode
npm run start:prod     # Start in production mode
npm run build          # Build the application
npm run lint           # Run ESLint
npm run test           # Run tests
```

### Frontend Scripts

```bash
npm run dev           # Start development server
npm run build         # Build for production
npm run preview       # Preview production build
npm run lint          # Run ESLint
```

## 🌐 API Documentation

Once the backend is running, you can access the API documentation at:

```
http://localhost:3001/api
```

*(Swagger/OpenAPI documentation if configured)*

## 🔧 Troubleshooting

### Common Issues

#### Database Connection Error
- Verify MySQL is running
- Check database credentials in `.env` file
- Ensure the database `event_management` exists
- Check if MySQL port 3306 is accessible

#### Port Already in Use
- Backend: Change `PORT` in `.env` file
- Frontend: Vite will automatically suggest another port, or configure in `vite.config.ts`

#### Module Not Found Errors
- Delete `node_modules` folder and `package-lock.json`
- Run `npm install` again

#### CORS Issues
- Ensure backend CORS is configured to allow frontend origin
- Check `main.ts` in backend for CORS settings

### Fresh Install

If you encounter persistent issues, try a fresh installation:

```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd ../frontend
rm -rf node_modules package-lock.json
npm install
```

## 📝 Environment Variables Reference

### Backend (.env)

| Variable | Description | Example |
|----------|-------------|---------|
| `DB_HOST` | MySQL host | `localhost` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_USERNAME` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | `your_password` |
| `DB_DATABASE` | Database name | `event_management` |
| `NODE_ENV` | Environment | `development` or `production` |
| `PORT` | Backend port | `3001` |

## 🤝 Contributing

1. Create a new branch for your feature
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

[Specify your license here]

## 👥 Authors

[Add author information]

## 📞 Support

For issues or questions, please [open an issue](link-to-issues) or contact [support email].

---

**Note**: This application requires both backend and frontend to be running simultaneously for full functionality.
