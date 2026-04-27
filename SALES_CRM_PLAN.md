# Sales CRM - Comprehensive Plan & Architecture

## Project Overview
A full-stack Sales CRM application built with React, Node.js, Express, and PostgreSQL. The system will help sales teams manage their entire sales process from prospecting to closing deals.

## Technology Stack

### Frontend
- **React** (v18+) - UI framework
- **React Router** - Navigation
- **Axios** - HTTP client
- **Chart.js / Recharts** - Data visualization
- **Material-UI / Tailwind CSS** - UI components
- **XLSX / SheetJS** - Excel/CSV import/export

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **Sequelize / Prisma** - ORM
- **JWT** - Authentication
- **Multer** - File uploads
- **bcrypt** - Password hashing

### Development Tools
- **Vite** - Build tool
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Nodemon** - Development server

## System Architecture

```mermaid
graph TB
    subgraph Client
        A[React Frontend]
        A1[Dashboard]
        A2[TODO List]
        A3[Cadences]
        A4[Accounts]
        A5[Campaigns]
        A6[Pipeline]
        A7[Objectives]
        A8[Business Dev]
    end
    
    subgraph Server
        B[Express API Server]
        B1[Auth Middleware]
        B2[API Routes]
        B3[Controllers]
        B4[Services]
    end
    
    subgraph Database
        C[(PostgreSQL)]
        C1[Users]
        C2[Accounts]
        C3[Opportunities]
        C4[Contacts]
        C5[Activities]
        C6[Cadences]
        C7[Campaigns]
        C8[Objectives]
    end
    
    A --> B
    B --> C
    A1 --> B2
    A2 --> B2
    A3 --> B2
    A4 --> B2
    A5 --> B2
    A6 --> B2
    A7 --> B2
    A8 --> B2
    
    B2 --> B3
    B3 --> B4
    B4 --> C
```

## Database Schema

### Core Tables

#### users
- id (PK)
- email (unique)
- password_hash
- first_name
- last_name
- role
- created_at
- updated_at

#### accounts
- id (PK)
- name
- industry
- website
- phone
- address
- owner_id (FK -> users)
- status
- created_at
- updated_at

#### opportunities
- id (PK)
- account_id (FK -> accounts)
- name
- value
- stage (Engage, Qualify, Design, Propose, Negotiate, Closing, Won, Lost)
- probability
- close_date
- salesforce_link
- owner_id (FK -> users)
- created_at
- updated_at

#### contacts
- id (PK)
- account_id (FK -> accounts)
- first_name
- last_name
- email
- phone
- linkedin_url
- title
- created_at
- updated_at

#### cadences
- id (PK)
- name
- description
- steps (JSON)
- active
- owner_id (FK -> users)
- created_at
- updated_at

#### campaigns
- id (PK)
- name
- description
- start_date
- end_date
- status
- budget
- owner_id (FK -> users)
- created_at
- updated_at

#### activities
- id (PK)
- type (call, email, linkedin, meeting)
- contact_id (FK -> contacts)
- opportunity_id (FK -> opportunities)
- notes
- outcome
- date
- owner_id (FK -> users)
- created_at

#### objectives
- id (PK)
- name
- target_value
- current_value
- week_start
- week_end
- owner_id (FK -> users)
- created_at
- updated_at

#### todos
- id (PK)
- title
- description
- priority
- status
- due_date
- owner_id (FK -> users)
- created_at
- updated_at

## Feature Specifications

### 1. Dashboard
- Overview cards with key metrics
- Recent activities feed
- Pipeline value chart
- Weekly objectives progress
- Quick actions menu

### 2. TODO List
- Create, read, update, delete tasks
- Priority levels (High, Medium, Low)
- Status tracking (Not Started, In Progress, Completed)
- Due date management
- Filter and sort options

### 3. Cadences Section
- Create multi-step sales cadences
- Define sequence of touchpoints (email, call, LinkedIn)
- Set timing between steps
- Assign cadences to contacts
- Track cadence completion

### 4. Accounts Section
- List view with search and filters
- Excel/CSV import functionality
- Account detail view
- Associated contacts and opportunities
- Activity history
- CRUD operations

### 5. Campaigns Section
- Campaign creation and management
- Budget tracking
- Timeline visualization
- Associated accounts and opportunities
- Performance metrics
- Status management (Planning, Active, Completed)

### 6. Pipeline Section
- Kanban board view by stage
- Opportunity cards with key info
- Drag-and-drop stage changes
- Opportunity detail modal
- Salesforce link field
- Value and probability tracking
- Filtering by owner, account, date range
- Pipeline value calculations

**Stages:**
1. Engage
2. Qualify
3. Design
4. Propose
5. Negotiate
6. Closing
7. Won
8. Lost

### 7. Objectives/Metrics Section
- Weekly KPI tracking
- Dynamic polygon visualization (3-8 sided based on KPI count)
- KPI types:
  - Calls made
  - Emails sent
  - Meetings booked
  - Opportunities created
  - Pipeline value
  - Deals closed
  - Revenue generated
  - LinkedIn connections
- Historical comparison
- Goal setting and tracking
- Performance trends

### 8. Business Development Section
- Activity logging (calls, emails, LinkedIn)
- Contact list with CSV import
- Activity charts:
  - Daily/weekly activity volume
  - Activity type breakdown
  - Response rates
  - Conversion metrics
- Activity calendar view
- Quick log entry form
- Contact engagement history

## API Endpoints Structure

### Authentication
- POST `/api/auth/register` - User registration
- POST `/api/auth/login` - User login
- POST `/api/auth/logout` - User logout
- GET `/api/auth/me` - Get current user

### Accounts
- GET `/api/accounts` - List accounts
- POST `/api/accounts` - Create account
- GET `/api/accounts/:id` - Get account details
- PUT `/api/accounts/:id` - Update account
- DELETE `/api/accounts/:id` - Delete account
- POST `/api/accounts/import` - Import from Excel/CSV

### Opportunities
- GET `/api/opportunities` - List opportunities
- POST `/api/opportunities` - Create opportunity
- GET `/api/opportunities/:id` - Get opportunity details
- PUT `/api/opportunities/:id` - Update opportunity
- DELETE `/api/opportunities/:id` - Delete opportunity
- PATCH `/api/opportunities/:id/stage` - Update stage

### Contacts
- GET `/api/contacts` - List contacts
- POST `/api/contacts` - Create contact
- GET `/api/contacts/:id` - Get contact details
- PUT `/api/contacts/:id` - Update contact
- DELETE `/api/contacts/:id` - Delete contact
- POST `/api/contacts/import` - Import from CSV

### Cadences
- GET `/api/cadences` - List cadences
- POST `/api/cadences` - Create cadence
- GET `/api/cadences/:id` - Get cadence details
- PUT `/api/cadences/:id` - Update cadence
- DELETE `/api/cadences/:id` - Delete cadence

### Campaigns
- GET `/api/campaigns` - List campaigns
- POST `/api/campaigns` - Create campaign
- GET `/api/campaigns/:id` - Get campaign details
- PUT `/api/campaigns/:id` - Update campaign
- DELETE `/api/campaigns/:id` - Delete campaign

### Activities
- GET `/api/activities` - List activities
- POST `/api/activities` - Log activity
- GET `/api/activities/:id` - Get activity details
- PUT `/api/activities/:id` - Update activity
- DELETE `/api/activities/:id` - Delete activity
- GET `/api/activities/stats` - Get activity statistics

### Objectives
- GET `/api/objectives` - List objectives
- POST `/api/objectives` - Create objective
- GET `/api/objectives/:id` - Get objective details
- PUT `/api/objectives/:id` - Update objective
- DELETE `/api/objectives/:id` - Delete objective
- GET `/api/objectives/weekly` - Get current week objectives

### Todos
- GET `/api/todos` - List todos
- POST `/api/todos` - Create todo
- GET `/api/todos/:id` - Get todo details
- PUT `/api/todos/:id` - Update todo
- DELETE `/api/todos/:id` - Delete todo

### Dashboard
- GET `/api/dashboard/stats` - Get dashboard statistics
- GET `/api/dashboard/recent-activities` - Get recent activities

## UI/UX Design Principles

### Layout
- Sidebar navigation with icons and labels
- Top bar with user profile and notifications
- Main content area with breadcrumbs
- Responsive design (mobile, tablet, desktop)

### Color Scheme
- Primary: Professional blue (#2563eb)
- Success: Green (#10b981)
- Warning: Orange (#f59e0b)
- Danger: Red (#ef4444)
- Neutral: Gray scale

### Components
- Data tables with sorting and pagination
- Modal dialogs for forms
- Toast notifications for feedback
- Loading states and skeletons
- Empty states with helpful messages
- Confirmation dialogs for destructive actions

## File Structure

```
sales-crm/
├── client/                    # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   │   ├── common/      # Buttons, inputs, etc.
│   │   │   ├── layout/      # Sidebar, header, etc.
│   │   │   └── charts/      # Chart components
│   │   ├── pages/           # Page components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Todos.jsx
│   │   │   ├── Cadences.jsx
│   │   │   ├── Accounts.jsx
│   │   │   ├── Campaigns.jsx
│   │   │   ├── Pipeline.jsx
│   │   │   ├── Objectives.jsx
│   │   │   └── BusinessDev.jsx
│   │   ├── services/        # API service functions
│   │   ├── hooks/           # Custom React hooks
│   │   ├── context/         # React context providers
│   │   ├── utils/           # Utility functions
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/                   # Node.js backend
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   │   └── database.js
│   │   ├── models/          # Database models
│   │   │   ├── User.js
│   │   │   ├── Account.js
│   │   │   ├── Opportunity.js
│   │   │   ├── Contact.js
│   │   │   ├── Cadence.js
│   │   │   ├── Campaign.js
│   │   │   ├── Activity.js
│   │   │   ├── Objective.js
│   │   │   └── Todo.js
│   │   ├── controllers/     # Route controllers
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Custom middleware
│   │   │   ├── auth.js
│   │   │   └── errorHandler.js
│   │   ├── services/        # Business logic
│   │   ├── utils/           # Utility functions
│   │   └── server.js        # Entry point
│   ├── package.json
│   └── .env.example
│
├── README.md
└── .gitignore
```

## Implementation Phases

### Phase 1: Foundation (Tasks 1-4)
- Project setup and structure
- Database configuration
- Backend API server
- Authentication system

### Phase 2: Core Features (Tasks 5-10)
- TODO List
- Cadences
- Accounts with Excel import
- Campaigns
- Pipeline with stages
- Salesforce integration field

### Phase 3: Analytics & Tracking (Tasks 11-15)
- Objectives/Metrics
- Performance visualization
- Business Development tracking
- Activity charts
- CSV import for contacts

### Phase 4: Polish & Integration (Tasks 16-22)
- UI/UX refinement
- Data relationships
- Export functionality
- Search and filtering
- Dashboard
- Documentation
- Testing

## Key Features Summary

✅ **TODO List** - Task management with priorities and due dates
✅ **Cadences** - Multi-step sales sequences
✅ **Accounts** - Customer account management with Excel import
✅ **Campaigns** - Marketing campaign tracking
✅ **Pipeline** - Opportunity management with 8 stages + Salesforce links
✅ **Objectives** - Weekly KPI tracking with dynamic polygon charts
✅ **Business Development** - Activity tracking with charts and CSV import
✅ **Authentication** - Secure JWT-based auth ready for multi-user
✅ **Dashboard** - Centralized metrics and insights
✅ **Responsive Design** - Works on all devices

## Next Steps

1. Review this plan and provide feedback
2. Confirm any additional requirements or changes
3. Switch to Code mode to begin implementation
4. Start with Phase 1 (Foundation setup)

This comprehensive CRM will provide a complete solution for managing your sales process from prospecting through closing deals, with robust tracking and analytics capabilities.