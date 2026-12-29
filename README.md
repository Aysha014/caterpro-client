# CaterPro – Frontend Application

CaterPro is a modern catering management platform designed to simplify catering service discovery, package management, event booking, and payment processing.

This repository contains the frontend application built with Next.js and React. It provides dedicated interfaces for customers, catering managers, and administrators.

## Live Demo

- **Frontend Application:** https://caterpro-client-beige.vercel.app/
- **Backend API:** https://caterpro-server-theta.vercel.app/
- **Backend Health Check:** https://caterpro-server-theta.vercel.app/health

## Technologies Used

- Next.js
- React
- JavaScript
- CSS
- REST API
- Better Auth
- JWT Authentication
- SSLCommerz Payment Gateway
- Gemini AI

## User Roles and Features

### 1. Customer

- Register and log in.
- Browse catering packages.
- Explore catering categories.
- Book catering services.
- Manage personal bookings.
- View payment history.
- Manage profile information.
- Access AI-powered catering assistance.

### 2. Catering Manager

- Apply for a catering manager account.
- Access the dashboard after administrator approval.
- Create and manage catering packages.
- Manage booking requests.
- Track upcoming events.
- View payments and revenue.
- Manage business profile information.

### 3. Administrator

- View dashboard statistics.
- Manage customers.
- Manage catering managers.
- Review and approve manager applications.
- Manage catering packages.
- Manage categories.
- Monitor all bookings.
- View transactions.

## Key Features

- Responsive user interface.
- Role-based dashboards.
- Customer and manager registration.
- Administrator-controlled manager approval.
- Authentication and protected routes.
- Catering package discovery and management.
- Booking management.
- Payment history.
- AI-powered catering assistance.
- Administrative management interface.

## Project Structure

```text
caterpro-client/
├── app/
│   ├── dashboard/
│   │   ├── admin/
│   │   ├── customer/
│   │   ├── manager/
│   │   └── components/
│   ├── login/
│   ├── register/
│   ├── packages/
│   ├── globals.css
│   ├── layout.js
│   └── page.js
├── components/
├── lib/
│   └── auth.js
├── public/
├── .env.local
├── .gitignore
└── package.json
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Running CaterPro backend API

### 1. Clone the repository

```bash
git clone https://github.com/Aysha014/caterpro-client.git
```

### 2. Navigate to the project directory

```bash
cd caterpro-client
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

For production, configure the deployed backend URL:

```env
NEXT_PUBLIC_API_URL=https://caterpro-server-theta.vercel.app
```

### 5. Run the development server

```bash
npm run dev
```

The frontend will run at:

```text
http://localhost:3000
```

## Dashboard Routes

| Route | Description |
|---|---|
| `/dashboard` | Role-based dashboard |
| `/dashboard/admin/managers` | Manager management |
| `/dashboard/admin/manager-applications` | Manager application approval |
| `/dashboard/admin/customers` | Customer management |
| `/dashboard/admin/packages` | Package management |
| `/dashboard/admin/categories` | Category management |
| `/dashboard/admin/bookings` | Booking management |
| `/dashboard/admin/transactions` | Transaction management |

## Authentication Workflow

1. Users register as customers or catering managers.
2. Customer accounts can access customer functionality.
3. Manager applications are submitted for administrator approval.
4. Administrators can approve or reject applications.
5. Approved managers can access manager functionality.
6. Administrators access the administrative dashboard.

## Backend Integration

The frontend communicates with the CaterPro backend through REST API endpoints.

Authentication is handled using Better Auth, with JWT tokens used for protected API requests.

Default local backend URL:

```text
http://localhost:8000
```

Production backend URL:

```text
https://caterpro-server-theta.vercel.app
```

## Running the Full Application Locally

Start the backend in one terminal:

```bash
cd caterpro-server
npm run dev
```

Start the frontend in another terminal:

```bash
cd caterpro-client
npm run dev
```

Open the application:

http://localhost:3000

## GitHub Repository

https://github.com/Aysha014/caterpro-client

## Developer

Developed as part of the CaterPro full-stack project.
