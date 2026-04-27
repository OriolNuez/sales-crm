# Sales CRM System

A comprehensive, modern Sales CRM built with React, Node.js, Express, and PostgreSQL. Features a beautiful dark theme with glassmorphism effects, real-time analytics, and complete sales pipeline management.

![Sales CRM](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## 🚀 Features

### Core Modules

- **Dashboard** - Real-time statistics and overview of all sales activities
- **TODO Management** - Task tracking with account linking and priority management
- **Accounts** - Company management with Excel import/export functionality
- **Pipeline** - Visual Kanban board with 8 opportunity stages
- **Business Development** - Activity tracking (calls, emails, LinkedIn) with analytics
- **Contacts** - Contact management with CSV import/export
- **Cadences** - Sales sequence management (Backend ready)
- **Campaigns** - Marketing campaign tracking (Backend ready)
- **Objectives** - Weekly KPI tracking with performance visualization (Backend ready)

### Key Features

✨ **Modern UI/UX**
- Dark theme with glassmorphism effects
- Responsive design for all devices
- Horizontal top navigation
- Gradient accents and hover effects

📊 **Analytics & Visualization**
- Real-time charts (Line, Pie, Bar)
- Activity trend analysis
- Pipeline value tracking
- Performance metrics

🔐 **Security**
- JWT-based authentication
- Protected API routes
- Secure password hashing with bcrypt

📤 **Data Management**
- Excel import/export for accounts
- CSV import/export for contacts
- Bulk data operations

🔗 **Integrations**
- Salesforce link support for opportunities
- LinkedIn URL tracking for contacts

## 🛠️ Tech Stack

### Frontend
- **React 18+** - UI framework
- **Vite** - Build tool
- **Material-UI (MUI)** - Component library
- **Recharts** - Data visualization
- **Axios** - HTTP client
- **React Router** - Navigation

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **Sequelize** - ORM
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **XLSX** - Excel file handling
- **Multer** - File uploads

## 📋 Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## 🚀 Installation

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/sales-crm.git
cd sales-crm
```

### 2. Set up the database

```bash
# Create PostgreSQL database
createdb sales_crm

# Or using psql
psql -U postgres
CREATE DATABASE sales_crm;
\q
```

### 3. Configure environment variables

**Backend (.env)**
```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=3001
DB_USER=your_postgres_username
DB_PASSWORD=your_postgres_password
DB_NAME=sales_crm
DB_HOST=localhost
DB_PORT=5432
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

**Frontend (.env)**
```bash
cd client
cp .env.example .env
```

Edit `client/.env`:
```env
VITE_API_URL=http://localhost:3001/api
```

### 4. Install dependencies

**Backend**
```bash
cd server
npm install
```

**Frontend**
```bash
cd client
npm install
```

### 5. Start the application

**Backend** (Terminal 1)
```bash
cd server
npm start
```

The server will start on http://localhost:3001

**Frontend** (Terminal 2)
```bash
cd client
npm run dev
```

The app will open on http://localhost:5173

## 📖 Usage

### First Time Setup

1. Navigate to http://localhost:5173
2. Click "Register" to create your account
3. Fill in your details and submit
4. Login with your credentials

### Creating Your First Account

1. Go to "Accounts" in the navigation
2. Click "Add Account"
3. Fill in company details
4. Save

### Managing Opportunities

1. Navigate to "Pipeline"
2. Click "Add Opportunity"
3. Select an account
4. Set amount, probability, and stage
5. Drag opportunities between stages or use the dropdown

### Tracking Activities

1. Go to "Business Development"
2. Switch to "Activities" tab
3. Click "Log Activity"
4. Select type (Call, Email, LinkedIn, Meeting)
5. Link to contact and account
6. Add notes and outcome

### Importing Data

**Accounts (Excel/CSV)**
1. Go to "Accounts"
2. Click "Import"
3. Select your Excel or CSV file
4. Data will be imported automatically

**Contacts (CSV)**
1. Go to "Business Development" → "Contacts" tab
2. Click "Import"
3. Select your CSV file
4. Contacts will be imported

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Accounts
- `GET /api/accounts` - Get all accounts
- `GET /api/accounts/:id` - Get single account
- `POST /api/accounts` - Create account
- `PUT /api/accounts/:id` - Update account
- `DELETE /api/accounts/:id` - Delete account
- `POST /api/accounts/import` - Import from Excel
- `GET /api/accounts/export` - Export to Excel
- `GET /api/accounts/stats` - Get statistics

### Opportunities
- `GET /api/opportunities` - Get all opportunities
- `GET /api/opportunities/:id` - Get single opportunity
- `POST /api/opportunities` - Create opportunity
- `PUT /api/opportunities/:id` - Update opportunity
- `DELETE /api/opportunities/:id` - Delete opportunity
- `GET /api/opportunities/stats` - Get statistics

### Contacts
- `GET /api/contacts` - Get all contacts
- `GET /api/contacts/:id` - Get single contact
- `POST /api/contacts` - Create contact
- `PUT /api/contacts/:id` - Update contact
- `DELETE /api/contacts/:id` - Delete contact
- `POST /api/contacts/import` - Import from CSV
- `GET /api/contacts/export/csv` - Export to CSV
- `GET /api/contacts/stats` - Get statistics

### Activities
- `GET /api/activities` - Get all activities
- `GET /api/activities/:id` - Get single activity
- `POST /api/activities` - Create activity
- `PUT /api/activities/:id` - Update activity
- `DELETE /api/activities/:id` - Delete activity
- `GET /api/activities/stats` - Get statistics
- `GET /api/activities/chart-data` - Get chart data

### TODOs
- `GET /api/todos` - Get all todos
- `GET /api/todos/:id` - Get single todo
- `POST /api/todos` - Create todo
- `PUT /api/todos/:id` - Update todo
- `DELETE /api/todos/:id` - Delete todo
- `GET /api/todos/stats` - Get statistics

### Cadences
- `GET /api/cadences` - Get all cadences
- `GET /api/cadences/:id` - Get single cadence
- `POST /api/cadences` - Create cadence
- `PUT /api/cadences/:id` - Update cadence
- `DELETE /api/cadences/:id` - Delete cadence
- `POST /api/cadences/:id/duplicate` - Duplicate cadence
- `GET /api/cadences/stats` - Get statistics

### Campaigns
- `GET /api/campaigns` - Get all campaigns
- `GET /api/campaigns/:id` - Get single campaign
- `POST /api/campaigns` - Create campaign
- `PUT /api/campaigns/:id` - Update campaign
- `DELETE /api/campaigns/:id` - Delete campaign
- `GET /api/campaigns/stats` - Get statistics

### Objectives
- `GET /api/objectives` - Get all objectives
- `GET /api/objectives/:id` - Get single objective
- `POST /api/objectives` - Create objective
- `PUT /api/objectives/:id` - Update objective
- `DELETE /api/objectives/:id` - Delete objective
- `GET /api/objectives/current-week` - Get current week objectives
- `GET /api/objectives/performance-data` - Get performance data for charts
- `GET /api/objectives/stats` - Get statistics

## 🗄️ Database Schema

### Tables
- `users` - User accounts
- `accounts` - Company/account records
- `contacts` - Contact information
- `opportunities` - Sales opportunities
- `activities` - Sales activities (calls, emails, etc.)
- `todos` - Task management
- `cadences` - Sales sequences
- `campaigns` - Marketing campaigns
- `objectives` - Weekly KPIs

### Relationships
- Accounts → Contacts (One-to-Many)
- Accounts → Opportunities (One-to-Many)
- Accounts → TODOs (One-to-Many)
- Contacts → Activities (One-to-Many)
- Opportunities → Activities (One-to-Many)
- Users → All entities (Owner relationship)

## 🎨 Design System

### Colors
- **Primary**: #00E599 (Neon Green)
- **Secondary**: #6366F1 (Indigo)
- **Background**: #0A0A0A (Very Dark)
- **Paper**: #141414 (Dark Gray)
- **Error**: #F43F5E (Red)
- **Success**: #10B981 (Green)

### Typography
- **Font Family**: Inter, -apple-system, BlinkMacSystemFont, Segoe UI
- **Headings**: 600-700 weight
- **Body**: 400-500 weight

## 🔒 Security

- Passwords hashed with bcrypt (10 rounds)
- JWT tokens for authentication
- Protected API routes with middleware
- SQL injection prevention via Sequelize ORM
- XSS protection with React
- CORS configured for frontend origin

## 🚧 Development

### Running in Development Mode

```bash
# Backend with auto-reload
cd server
npm run dev

# Frontend with hot reload
cd client
npm run dev
```

### Database Migrations

```bash
cd server
# Run migrations
npm run migrate

# Rollback migrations
npm run migrate:undo
```

### Testing

```bash
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test
```

## 📦 Building for Production

### Backend
```bash
cd server
npm run build
npm start
```

### Frontend
```bash
cd client
npm run build
# Serve the dist folder with your preferred web server
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

- **Your Name** - Initial work

## 🙏 Acknowledgments

- Material-UI for the component library
- Recharts for data visualization
- The React and Node.js communities

## 📞 Support

For support, email your-email@example.com or open an issue in the repository.

## 🗺️ Roadmap

- [ ] Complete Cadences frontend page
- [ ] Complete Campaigns frontend page
- [ ] Complete Objectives frontend page with polygon charts
- [ ] Email integration
- [ ] Calendar integration
- [ ] Mobile app
- [ ] Advanced reporting
- [ ] AI-powered insights
- [ ] Multi-language support

---

Made with ❤️ by Bob