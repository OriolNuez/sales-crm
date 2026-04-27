# Sales CRM - Data Relationships & Workflows

## Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ ACCOUNTS : owns
    USERS ||--o{ OPPORTUNITIES : owns
    USERS ||--o{ CONTACTS : manages
    USERS ||--o{ CADENCES : creates
    USERS ||--o{ CAMPAIGNS : manages
    USERS ||--o{ ACTIVITIES : logs
    USERS ||--o{ OBJECTIVES : tracks
    USERS ||--o{ TODOS : creates
    
    ACCOUNTS ||--o{ OPPORTUNITIES : has
    ACCOUNTS ||--o{ CONTACTS : has
    ACCOUNTS ||--o{ ACTIVITIES : related_to
    
    OPPORTUNITIES ||--o{ ACTIVITIES : related_to
    OPPORTUNITIES }o--|| ACCOUNTS : belongs_to
    
    CONTACTS ||--o{ ACTIVITIES : related_to
    CONTACTS }o--|| ACCOUNTS : belongs_to
    
    CAMPAIGNS ||--o{ ACCOUNTS : targets
    CAMPAIGNS ||--o{ OPPORTUNITIES : generates
    
    CADENCES ||--o{ CONTACTS : assigned_to
    
    USERS {
        int id PK
        string email
        string password_hash
        string first_name
        string last_name
        string role
        timestamp created_at
    }
    
    ACCOUNTS {
        int id PK
        string name
        string industry
        string website
        string phone
        string address
        int owner_id FK
        string status
        timestamp created_at
    }
    
    OPPORTUNITIES {
        int id PK
        int account_id FK
        string name
        decimal value
        string stage
        int probability
        date close_date
        string salesforce_link
        int owner_id FK
        timestamp created_at
    }
    
    CONTACTS {
        int id PK
        int account_id FK
        string first_name
        string last_name
        string email
        string phone
        string linkedin_url
        string title
        timestamp created_at
    }
    
    CADENCES {
        int id PK
        string name
        string description
        json steps
        boolean active
        int owner_id FK
        timestamp created_at
    }
    
    CAMPAIGNS {
        int id PK
        string name
        string description
        date start_date
        date end_date
        string status
        decimal budget
        int owner_id FK
        timestamp created_at
    }
    
    ACTIVITIES {
        int id PK
        string type
        int contact_id FK
        int opportunity_id FK
        text notes
        string outcome
        date date
        int owner_id FK
        timestamp created_at
    }
    
    OBJECTIVES {
        int id PK
        string name
        decimal target_value
        decimal current_value
        date week_start
        date week_end
        int owner_id FK
        timestamp created_at
    }
    
    TODOS {
        int id PK
        string title
        text description
        string priority
        string status
        date due_date
        int owner_id FK
        timestamp created_at
    }
```

## Sales Process Workflow

```mermaid
flowchart TD
    A[Import Accounts] --> B[Create Contacts]
    B --> C[Assign Cadence]
    C --> D[Log Activities]
    D --> E{Response?}
    E -->|Yes| F[Create Opportunity]
    E -->|No| D
    F --> G[Engage Stage]
    G --> H[Qualify Stage]
    H --> I[Design Stage]
    I --> J[Propose Stage]
    J --> K[Negotiate Stage]
    K --> L[Closing Stage]
    L --> M{Outcome?}
    M -->|Success| N[Won]
    M -->|Failure| O[Lost]
    N --> P[Update Objectives]
    O --> Q[Analyze & Learn]
    
    D --> R[Track in Business Dev]
    R --> S[Update Weekly Metrics]
    S --> P
```

## User Journey Flow

```mermaid
flowchart LR
    A[Login] --> B[Dashboard]
    B --> C{Choose Action}
    
    C --> D[View TODO List]
    C --> E[Manage Accounts]
    C --> F[Track Pipeline]
    C --> G[Log Activities]
    C --> H[Review Objectives]
    C --> I[Manage Campaigns]
    C --> J[Setup Cadences]
    
    E --> E1[Import Excel]
    E1 --> E2[Add Contacts]
    
    F --> F1[Move Opportunities]
    F1 --> F2[Update Details]
    F2 --> F3[Add Salesforce Link]
    
    G --> G1[Log Call/Email/LinkedIn]
    G1 --> G2[View Charts]
    
    H --> H1[Set Weekly Goals]
    H1 --> H2[View Polygon Chart]
    
    I --> I1[Create Campaign]
    I1 --> I2[Track Performance]
    
    J --> J1[Define Steps]
    J1 --> J2[Assign to Contacts]
```

## Pipeline Stage Progression

```mermaid
stateDiagram-v2
    [*] --> Engage
    Engage --> Qualify: Initial Contact Made
    Qualify --> Design: Needs Identified
    Design --> Propose: Solution Designed
    Propose --> Negotiate: Proposal Sent
    Negotiate --> Closing: Terms Agreed
    Closing --> Won: Deal Closed
    Closing --> Lost: Deal Lost
    
    Engage --> Lost: Not Interested
    Qualify --> Lost: Not Qualified
    Design --> Lost: No Fit
    Propose --> Lost: Rejected
    Negotiate --> Lost: Failed
    
    Won --> [*]
    Lost --> [*]
```

## Activity Tracking Flow

```mermaid
flowchart TD
    A[Business Dev Section] --> B{Activity Type}
    B --> C[Phone Call]
    B --> D[Email]
    B --> E[LinkedIn Outreach]
    
    C --> F[Log Details]
    D --> F
    E --> F
    
    F --> G[Link to Contact]
    G --> H[Link to Opportunity]
    H --> I[Save Activity]
    
    I --> J[Update Charts]
    J --> K[Update Metrics]
    K --> L[Update Objectives]
```

## Objectives Visualization Logic

```mermaid
flowchart TD
    A[Weekly Objectives] --> B{Count KPIs}
    B --> C{3 KPIs}
    B --> D{4 KPIs}
    B --> E{5 KPIs}
    B --> F{6 KPIs}
    B --> G{7 KPIs}
    B --> H{8 KPIs}
    
    C --> I[Triangle Chart]
    D --> J[Square Chart]
    E --> K[Pentagon Chart]
    F --> L[Hexagon Chart]
    G --> M[Heptagon Chart]
    H --> N[Octagon Chart]
    
    I --> O[Calculate Performance %]
    J --> O
    K --> O
    L --> O
    M --> O
    N --> O
    
    O --> P[Display Polygon]
    P --> Q[Show Target vs Actual]
```

## Data Import/Export Flow

```mermaid
flowchart LR
    A[User] --> B{Import Type}
    B --> C[Excel - Accounts]
    B --> D[CSV - Contacts]
    
    C --> E[Parse File]
    D --> E
    
    E --> F[Validate Data]
    F --> G{Valid?}
    G -->|Yes| H[Import to Database]
    G -->|No| I[Show Errors]
    
    H --> J[Success Message]
    I --> K[Fix & Retry]
    
    L[Export Request] --> M{Export Type}
    M --> N[Accounts to Excel]
    M --> O[Contacts to CSV]
    M --> P[Pipeline to Excel]
    
    N --> Q[Generate File]
    O --> Q
    P --> Q
    
    Q --> R[Download]
```

## Key Data Relationships

### 1. Account-Centric Model
- **Accounts** are the central entity
- Each account can have multiple **Contacts**
- Each account can have multiple **Opportunities**
- Activities can be linked to accounts

### 2. Opportunity Tracking
- Opportunities belong to one **Account**
- Opportunities have one **Owner** (User)
- Opportunities can have multiple **Activities**
- Opportunities link to external **Salesforce**

### 3. Activity Management
- Activities link to **Contacts**
- Activities link to **Opportunities**
- Activities tracked in **Business Dev** section
- Activities contribute to **Objectives**

### 4. Campaign Integration
- Campaigns target multiple **Accounts**
- Campaigns generate **Opportunities**
- Campaign performance tracked separately

### 5. Cadence Execution
- Cadences assigned to **Contacts**
- Cadence steps generate **Activities**
- Cadence completion tracked

## Performance Metrics Calculation

### Weekly Objectives
1. **Calls Made**: Count of call activities in week
2. **Emails Sent**: Count of email activities in week
3. **Meetings Booked**: Count of meeting activities in week
4. **Opportunities Created**: Count of new opportunities in week
5. **Pipeline Value**: Sum of opportunity values in active stages
6. **Deals Closed**: Count of opportunities moved to Won in week
7. **Revenue Generated**: Sum of won opportunity values in week
8. **LinkedIn Connections**: Count of LinkedIn activities in week

### Polygon Chart Calculation
- Each KPI gets a point on the polygon
- Value = (Current / Target) × 100%
- Points connected to form shape
- Area filled based on performance
- Color coding: Green (>100%), Yellow (70-100%), Red (<70%)

## Security & Access Control

### Authentication Flow
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant D as Database
    
    U->>F: Enter Credentials
    F->>B: POST /api/auth/login
    B->>D: Verify User
    D-->>B: User Data
    B->>B: Generate JWT
    B-->>F: JWT Token
    F->>F: Store Token
    F-->>U: Redirect to Dashboard
    
    U->>F: Access Protected Route
    F->>B: Request with JWT
    B->>B: Verify JWT
    B-->>F: Protected Data
    F-->>U: Display Data
```

### Data Access Rules
- Users can only access their own data
- Admin role can access all data
- Shared accounts visible to team members
- Activity logs maintain audit trail

This document provides a comprehensive view of how all the data entities relate to each other and how the workflows function within the Sales CRM system.