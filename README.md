# Reliance Digital Staff Sales Tracker

A modern web application built for Reliance Digital to track staff sales performance, calculate metrics against targets, and provide comprehensive reporting.

## Tech Stack
- Next.js 14 (App Router)
- React
- TypeScript
- Tailwind CSS
- Turso Database (libSQL)
- bcryptjs for password hashing
- jose for JWT sessions
- Zod for validation
- ExcelJS for export

## Prerequisites
- Node.js 20+
- Turso account (https://turso.tech) for database

## Setup Instructions

1. Clone the repository
\`\`\`bash
git clone <repository-url>
cd trackers
\`\`\`

2. Install dependencies
\`\`\`bash
npm install
\`\`\`

3. Set up Turso Database
- Create a new Turso database
- Get the database URL and Auth Token

4. Environment Variables
Copy `.env.example` to `.env` and fill in the values:
\`\`\`
TURSO_DATABASE_URL="your-database-url"
TURSO_AUTH_TOKEN="your-auth-token"
SESSION_SECRET="your-secure-random-string-min-32-chars"
ADMIN_INITIAL_PASSWORD="your-secure-initial-password"
ADMIN_EMPLOYEE_ID="53005577" # Optional; defaults to 53005577
\`\`\`

5. Database Initialization
Run migrations to set up the schema:
\`\`\`bash
npm run db:migrate
\`\`\`

Seed the initial admin user:
\`\`\`bash
npm run db:seed
\`\`\`

6. Start Development Server
\`\`\`bash
npm run dev
\`\`\`

## First Login
- Run `npm run db:migrate` and `npm run db:seed` against the same Turso database configured for the deployment.
- Login with the value of `ADMIN_EMPLOYEE_ID` (or `53005577` if omitted) and `ADMIN_INITIAL_PASSWORD`.
- You will be immediately prompted to change your password
- Once logged in, go to the Admin Dashboard > Staff Management to create staff users

## Barcode Scanner Usage
The application is designed to work seamlessly with USB/Bluetooth barcode scanners:
- Navigate to the "Add Sale" page
- Click on the EAN or IMEI input fields
- Scan the barcode
- The system will validate the length and format, and automatically move to the next field if valid
- EAN must be valid EAN format
- IMEI must be exactly 15 digits

## Deployment
Build the application:
\`\`\`bash
npm run build
\`\`\`

Start the production server:
\`\`\`bash
npm run start
\`\`\`

## Key Features
- Multi-step sale addition wizard
- Real-time target tracking (Daily/Weekly/Monthly)
- Movement Register with soft-delete capabilities
- IMEI release functionality upon sale deletion
- Comprehensive Excel exports
- Role-based access control (Staff vs Admin)

## Assumptions & Notes
- Times are handled in the `Asia/Kolkata` timezone
- Currency is formatted as INR
- Deletions are soft-deletes (status changed from ACTIVE to DELETED)
- Passwords require min 8 characters, 1 uppercase, 1 lowercase, 1 number, and 1 special character
