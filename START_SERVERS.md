# 🚀 Quick Start Guide

## Start the Backend Server

**Terminal 1:**
```bash
cd /Users/oriolnuez/Desktop/SalesUI_2/server
npm run dev
```

**Expected Output:**
```
✅ Database connection established successfully.
✅ Database synchronized successfully
🚀 Sales CRM API Server Running on port 3001
```

## Start the Frontend Server

**Terminal 2:**
```bash
cd /Users/oriolnuez/Desktop/SalesUI_2/client
npm run dev
```

**Expected Output:**
```
VITE ready in X ms
Local: http://localhost:5173/
```

## If Port 3001 is Already in Use

Run this command first:
```bash
lsof -ti:3001 | xargs kill -9
```

Then start the backend server again.

## Access the Application

Open your browser and go to: **http://localhost:5173**

## First Time Setup

1. Click "Sign up" or "Register"
2. Create your account with:
   - Email
   - Password (min 6 characters)
   - First Name
   - Last Name
3. Login with your credentials
4. Start using the CRM!

## Troubleshooting

### Backend won't start
- Check PostgreSQL is running: `brew services list | grep postgresql`
- Kill processes on port 3001: `lsof -ti:3001 | xargs kill -9`
- Verify you're in the server directory: `pwd`

### Frontend shows CORS error
- Make sure backend is running on port 3001
- Check backend terminal for errors
- Restart both servers

### Database connection error
- Start PostgreSQL: `brew services start postgresql@14`
- Check database exists: `psql -U oriolnuez -l | grep sales_crm`

## Quick Commands

**Kill all Node processes:**
```bash
pkill -f node
```

**Restart PostgreSQL:**
```bash
brew services restart postgresql@14
```

**Check what's running on port 5000:**
```bash
lsof -i:5000