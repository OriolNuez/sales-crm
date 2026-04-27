# Sales CRM - Setup Guide

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **PostgreSQL** (v14 or higher) - [Download](https://www.postgresql.org/download/)
- **npm** or **yarn** package manager
- **Git** (optional, for version control)

## Step 1: Database Setup

### Create PostgreSQL Database

1. Open your PostgreSQL client (psql, pgAdmin, or similar)

2. Create the database:
```sql
CREATE DATABASE sales_crm;
```

3. Connect to the database:
```sql
\c sales_crm
```

4. Run the schema file:
```bash
psql -U your_username -d sales_crm -f database_schema.sql
```

Or copy and paste the contents of `database_schema.sql` into your PostgreSQL client.

### Verify Database Setup

Check that all tables were created:
```sql
\dt
```

You should see 9 tables:
- users
- accounts
- contacts
- opportunities
- activities
- cadences
- campaigns
- objectives
- todos

## Step 2: Server Setup

### Configure Environment Variables

1. Navigate to the server directory:
```bash
cd server
```

2. The `.env` file is already created. Update it with your PostgreSQL credentials:
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sales_crm
DB_USER=your_postgres_username
DB_PASSWORD=your_postgres_password

# JWT Configuration (change in production!)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_min_32_chars
```

### Install Dependencies

Dependencies are already installed, but if needed:
```bash
npm install
```

### Start the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will start on `http://localhost:5000`

### Verify Server is Running

Open your browser or use curl:
```bash
curl http://localhost:5000/health
```

You should see:
```json
{
  "success": true,
  "message": "Sales CRM API is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Step 3: Client Setup

### Configure Environment Variables

1. Navigate to the client directory:
```bash
cd client
```

2. The `.env` file is already created with:
```env
VITE_API_URL=http://localhost:5000/api
```

### Install Dependencies

Dependencies are already installed, but if needed:
```bash
npm install
```

### Start the Client

Development mode:
```bash
npm run dev
```

The client will start on `http://localhost:5173`

## Step 4: Create Your First User

### Using API (Postman, curl, or similar)

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "SecurePassword123!",
    "first_name": "Admin",
    "last_name": "User"
  }'
```

Response:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "email": "admin@example.com",
      "first_name": "Admin",
      "last_name": "User",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

Save the token - you'll need it for authenticated requests!

## Step 5: Test Authentication

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "SecurePassword123!"
  }'
```

### Get Current User

```bash
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Common Issues & Solutions

### Issue: Database Connection Failed

**Error:** `Unable to connect to the database`

**Solutions:**
1. Verify PostgreSQL is running:
   ```bash
   # macOS
   brew services list
   
   # Linux
   sudo systemctl status postgresql
   
   # Windows
   # Check Services app
   ```

2. Check database credentials in `server/.env`

3. Verify database exists:
   ```sql
   \l
   ```

### Issue: Port Already in Use

**Error:** `Port 5000 is already in use`

**Solutions:**
1. Change the port in `server/.env`:
   ```env
   PORT=5001
   ```

2. Or kill the process using the port:
   ```bash
   # macOS/Linux
   lsof -ti:5000 | xargs kill -9
   
   # Windows
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   ```

### Issue: Module Not Found

**Error:** `Cannot find module 'express'`

**Solution:**
```bash
cd server
rm -rf node_modules package-lock.json
npm install
```

### Issue: Sequelize Sync Errors

**Error:** `Sequelize sync failed`

**Solution:**
1. Drop and recreate the database:
   ```sql
   DROP DATABASE sales_crm;
   CREATE DATABASE sales_crm;
   ```

2. Run the schema file again:
   ```bash
   psql -U your_username -d sales_crm -f database_schema.sql
   ```

## Development Workflow

### Running Both Server and Client

**Terminal 1 (Server):**
```bash
cd server
npm run dev
```

**Terminal 2 (Client):**
```bash
cd client
npm run dev
```

### Making Database Changes

1. Update the model file in `server/src/models/`
2. Update `database_schema.sql`
3. Restart the server
4. Sequelize will sync the changes

### Adding New API Endpoints

1. Create controller in `server/src/controllers/`
2. Create route in `server/src/routes/`
3. Register route in `server/src/server.js`
4. Test with Postman or curl

## Next Steps

Now that your development environment is set up:

1. ✅ Server is running on `http://localhost:5000`
2. ✅ Client is running on `http://localhost:5173`
3. ✅ Database is configured and connected
4. ✅ Authentication is working

**Ready to build the CRM features!**

The next phase will implement:
- TODO List module
- Accounts management
- Contacts management
- Opportunities pipeline
- And more...

## Useful Commands

### Server Commands
```bash
# Start development server
npm run dev

# Start production server
npm start

# Check for errors
npm run lint
```

### Client Commands
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Database Commands
```bash
# Connect to database
psql -U your_username -d sales_crm

# List tables
\dt

# Describe table
\d table_name

# View table data
SELECT * FROM users;

# Backup database
pg_dump sales_crm > backup.sql

# Restore database
psql sales_crm < backup.sql
```

## Support

For issues or questions:
1. Check this setup guide
2. Review the error logs
3. Check the planning documents:
   - `SALES_CRM_PLAN.md`
   - `DATABASE_SCHEMA_EXPLAINED.md`
   - `TECHNICAL_SPECS.md`

Happy coding! 🚀