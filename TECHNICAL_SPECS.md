# Sales CRM - Technical Specifications

## Development Environment Setup

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn package manager
- Git for version control
- Code editor (VS Code recommended)

### Initial Setup Commands
```bash
# Create project directory
mkdir sales-crm
cd sales-crm

# Initialize Git repository
git init

# Create client and server directories
mkdir client server

# Initialize client (React with Vite)
cd client
npm create vite@latest . -- --template react
npm install

# Initialize server (Node.js with Express)
cd ../server
npm init -y
npm install express pg sequelize bcryptjs jsonwebtoken cors dotenv
npm install --save-dev nodemon

# Install additional dependencies
cd ../client
npm install axios react-router-dom recharts xlsx @mui/material @emotion/react @emotion/styled
npm install date-fns

cd ../server
npm install multer express-validator helmet morgan
```

## Environment Variables

### Server (.env)
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sales_crm
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# CORS Configuration
CLIENT_URL=http://localhost:5173

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
```

### Client (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## Database Schema SQL

```sql
-- Create Database
CREATE DATABASE sales_crm;

-- Connect to database
\c sales_crm;

-- Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role VARCHAR(50) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Accounts Table
CREATE TABLE accounts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    industry VARCHAR(100),
    website VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Contacts Table
CREATE TABLE contacts (
    id SERIAL PRIMARY KEY,
    account_id INTEGER REFERENCES accounts(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    linkedin_url VARCHAR(255),
    title VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Opportunities Table
CREATE TABLE opportunities (
    id SERIAL PRIMARY KEY,
    account_id INTEGER REFERENCES accounts(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    value DECIMAL(15, 2),
    stage VARCHAR(50) NOT NULL,
    probability INTEGER DEFAULT 0,
    close_date DATE,
    salesforce_link VARCHAR(500),
    owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_stage CHECK (stage IN ('Engage', 'Qualify', 'Design', 'Propose', 'Negotiate', 'Closing', 'Won', 'Lost'))
);

-- Cadences Table
CREATE TABLE cadences (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    steps JSONB,
    active BOOLEAN DEFAULT true,
    owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Campaigns Table
CREATE TABLE campaigns (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    start_date DATE,
    end_date DATE,
    status VARCHAR(50) DEFAULT 'planning',
    budget DECIMAL(15, 2),
    owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Activities Table
CREATE TABLE activities (
    id SERIAL PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    contact_id INTEGER REFERENCES contacts(id) ON DELETE CASCADE,
    opportunity_id INTEGER REFERENCES opportunities(id) ON DELETE CASCADE,
    notes TEXT,
    outcome VARCHAR(100),
    date DATE NOT NULL,
    owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_activity_type CHECK (type IN ('call', 'email', 'linkedin', 'meeting'))
);

-- Objectives Table
CREATE TABLE objectives (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    target_value DECIMAL(15, 2) NOT NULL,
    current_value DECIMAL(15, 2) DEFAULT 0,
    week_start DATE NOT NULL,
    week_end DATE NOT NULL,
    owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Todos Table
CREATE TABLE todos (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    priority VARCHAR(50) DEFAULT 'medium',
    status VARCHAR(50) DEFAULT 'not_started',
    due_date DATE,
    owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_priority CHECK (priority IN ('low', 'medium', 'high')),
    CONSTRAINT valid_status CHECK (status IN ('not_started', 'in_progress', 'completed'))
);

-- Create Indexes for Performance
CREATE INDEX idx_accounts_owner ON accounts(owner_id);
CREATE INDEX idx_contacts_account ON contacts(account_id);
CREATE INDEX idx_opportunities_account ON opportunities(account_id);
CREATE INDEX idx_opportunities_owner ON opportunities(owner_id);
CREATE INDEX idx_opportunities_stage ON opportunities(stage);
CREATE INDEX idx_activities_contact ON activities(contact_id);
CREATE INDEX idx_activities_opportunity ON activities(opportunity_id);
CREATE INDEX idx_activities_date ON activities(date);
CREATE INDEX idx_objectives_week ON objectives(week_start, week_end);
CREATE INDEX idx_todos_owner ON todos(owner_id);
CREATE INDEX idx_todos_status ON todos(status);

-- Create Updated At Trigger Function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply Trigger to Tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_accounts_updated_at BEFORE UPDATE ON accounts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contacts_updated_at BEFORE UPDATE ON contacts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_opportunities_updated_at BEFORE UPDATE ON opportunities
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cadences_updated_at BEFORE UPDATE ON cadences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_campaigns_updated_at BEFORE UPDATE ON campaigns
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_objectives_updated_at BEFORE UPDATE ON objectives
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_todos_updated_at BEFORE UPDATE ON todos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

## API Response Formats

### Success Response
```json
{
  "success": true,
  "data": {
    // Response data here
  },
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE",
    "details": {}
  }
}
```

### Paginated Response
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

## Authentication Flow

### JWT Token Structure
```json
{
  "userId": 1,
  "email": "user@example.com",
  "role": "user",
  "iat": 1234567890,
  "exp": 1234567890
}
```

### Protected Route Middleware
```javascript
// Verify JWT token
// Extract user info
// Attach to request object
// Continue to route handler
```

## File Upload Specifications

### Supported Formats
- **Accounts Import**: .xlsx, .xls, .csv
- **Contacts Import**: .csv
- **Max File Size**: 10MB
- **Validation**: Required columns check, data type validation

### Excel/CSV Column Mappings

#### Accounts Import
- Name (required)
- Industry
- Website
- Phone
- Address

#### Contacts Import
- First Name (required)
- Last Name (required)
- Email
- Phone
- LinkedIn URL
- Title
- Account Name (for linking)

## Performance Optimization

### Database Optimization
- Indexes on foreign keys
- Indexes on frequently queried columns
- Connection pooling
- Query result caching

### Frontend Optimization
- Code splitting
- Lazy loading routes
- Memoization of expensive calculations
- Virtual scrolling for large lists
- Debounced search inputs

### API Optimization
- Pagination for list endpoints
- Field selection (sparse fieldsets)
- Response compression
- Rate limiting
- Caching headers

## Security Measures

### Backend Security
- Helmet.js for HTTP headers
- CORS configuration
- Input validation and sanitization
- SQL injection prevention (parameterized queries)
- XSS protection
- Rate limiting
- Password hashing with bcrypt
- JWT token expiration

### Frontend Security
- Secure token storage
- HTTPS only in production
- Input sanitization
- CSRF protection
- Content Security Policy

## Testing Strategy

### Unit Tests
- Model validation
- Utility functions
- Service layer logic

### Integration Tests
- API endpoints
- Database operations
- Authentication flow

### E2E Tests
- User workflows
- Critical paths
- Form submissions

## Deployment Checklist

### Pre-deployment
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] SSL certificates installed
- [ ] CORS settings updated
- [ ] Error logging configured
- [ ] Backup strategy in place

### Production Settings
- [ ] NODE_ENV=production
- [ ] Secure JWT secret
- [ ] Database connection pooling
- [ ] Rate limiting enabled
- [ ] Monitoring tools configured
- [ ] CDN for static assets

## Monitoring & Logging

### Metrics to Track
- API response times
- Error rates
- Database query performance
- User activity
- System resource usage

### Logging Levels
- ERROR: Critical issues
- WARN: Warning conditions
- INFO: Informational messages
- DEBUG: Debug information

## Backup & Recovery

### Database Backups
- Daily automated backups
- Weekly full backups
- Transaction log backups
- Backup retention: 30 days
- Test restore procedures monthly

### Data Recovery Plan
1. Identify issue
2. Stop affected services
3. Restore from backup
4. Verify data integrity
5. Resume services
6. Document incident

## Future Enhancements

### Phase 2 Features
- Email integration (Gmail, Outlook)
- Calendar integration
- Mobile app (React Native)
- Advanced reporting
- AI-powered insights
- Workflow automation
- Team collaboration features
- Custom fields
- API webhooks
- Third-party integrations

### Scalability Considerations
- Microservices architecture
- Load balancing
- Database sharding
- Caching layer (Redis)
- Message queue (RabbitMQ)
- Containerization (Docker)
- Orchestration (Kubernetes)

This technical specification provides all the details needed to implement the Sales CRM system with best practices for security, performance, and scalability.