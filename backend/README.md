# Medical Management System - Backend API

A production-ready Medical Management System backend built with Node.js, Express, PostgreSQL, and Prisma ORM.

## 🚀 Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control (ADMIN, PHARMACIST, STAFF)
- **User Management**: Create and manage users with different roles
- **Inventory Management**: Hierarchical quantity management (boxes → strips → tablets)
- **Invoice & Billing**: Auto-generated invoice numbers with transaction-based stock deduction
- **Validation**: Zod schema validation for all endpoints
- **Error Handling**: Centralized error handling with proper HTTP status codes

## 📋 Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn

## 🛠️ Installation

1. **Install dependencies**:

```bash
npm install
```

2. **Configure environment variables**:

```bash
cp .env.example .env
```

Edit `.env` and update the following:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/medical_management_db?schema=public"
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

3. **Run database migrations**:

```bash
npm run prisma:migrate
```

4. **Seed the database** (optional):

```bash
npm run prisma:seed
```

This creates:

- Admin user: `admin@medical.com` / `admin123`
- Pharmacist user: `pharmacist@medical.com` / `pharmacist123`
- Staff user: `staff@medical.com` / `staff123`
- Sample medicines

5. **Start the server**:

```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 📚 API Documentation

### Base URL

```
http://localhost:5000/api
```

### Authentication

#### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "admin@medical.com",
  "password": "admin123"
}

Response:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "email": "admin@medical.com",
      "name": "Admin User",
      "role": "ADMIN"
    },
    "token": "jwt-token"
  }
}
```

### Users

#### Create User (ADMIN only)

```http
POST /users
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "newuser@medical.com",
  "password": "password123",
  "name": "New User",
  "role": "STAFF"
}
```

#### Get Current User

```http
GET /users/me
Authorization: Bearer <token>
```

### Inventory

#### Create Medicine

```http
POST /medicines
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Paracetamol",
  "brand": "Crocin",
  "batchNo": "PCM-2024-001",
  "expiryDate": "2025-12-31",
  "tabletsPerStrip": 10,
  "stripsPerBox": 10,
  "pricePerTablet": 2.5
}
```

#### Get All Medicines

```http
GET /medicines
Authorization: Bearer <token>
```

#### Add Stock

```http
POST /stock/add
Authorization: Bearer <token>
Content-Type: application/json

{
  "medicineId": "uuid",
  "boxes": 5,
  "strips": 3,
  "tablets": 7
}

// This will convert to tablets: (5 * 10 * 10) + (3 * 10) + 7 = 537 tablets
```

#### Get Stock

```http
GET /stock
Authorization: Bearer <token>

Response includes stock breakdown:
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Paracetamol",
      "totalTablets": 537,
      "stock": {
        "boxes": 5,
        "strips": 3,
        "tablets": 7
      },
      "stockDisplay": "5 boxes, 3 strips, 7 tablets",
      "isLowStock": false
    }
  ]
}
```

### Invoices

#### Create Invoice

```http
POST /invoices
Authorization: Bearer <token>
Content-Type: application/json

{
  "customerName": "John Doe",
  "customerPhone": "+1234567890",
  "items": [
    {
      "medicineId": "uuid",
      "boxes": 1,
      "strips": 2,
      "tablets": 5
    },
    {
      "medicineId": "uuid",
      "boxes": 0,
      "strips": 3,
      "tablets": 0
    }
  ]
}

// Invoice number auto-generated: MED-2024-0001
// Stock automatically deducted
// Total calculated from price_per_tablet
```

#### Get All Invoices

```http
GET /invoices
Authorization: Bearer <token>
```

#### Get Invoice by ID

```http
GET /invoices/:id
Authorization: Bearer <token>
```

## 🔐 Role-Based Access Control

| Endpoint        | ADMIN | PHARMACIST | STAFF |
| --------------- | ----- | ---------- | ----- |
| POST /users     | ✅    | ❌         | ❌    |
| POST /medicines | ✅    | ✅         | ❌    |
| POST /stock/add | ✅    | ✅         | ❌    |
| POST /invoices  | ✅    | ✅         | ✅    |
| GET endpoints   | ✅    | ✅         | ✅    |

## 📊 Database Schema

### Users

- id, email, password (hashed), name, role, isActive

### Medicines

- id, name, brand, batchNo, expiryDate
- tabletsPerStrip, stripsPerBox, pricePerTablet
- **totalTablets** (single source of truth for inventory)

### Invoices

- id, invoiceNumber (MED-YYYY-XXXX), customerName, customerPhone
- totalAmount, createdById

### InvoiceItems

- id, invoiceId, medicineId
- quantity (in tablets), pricePerUnit, totalPrice

## 🧮 Inventory Conversion Logic

The system uses **tablets as the base unit** for all stock operations:

**Storage**: `totalTablets` in database
**Display**: Converted to boxes, strips, tablets

**Example**:

- Input: 2 boxes, 3 strips, 5 tablets
- Conversion: (2 × 10 × 10) + (3 × 10) + 5 = **235 tablets**
- Stored: `totalTablets = 235`
- Display: "2 boxes, 3 strips, 5 tablets"

## 🔄 Transaction Safety

Invoice creation uses Prisma transactions to ensure:

1. ✅ Stock validation
2. ✅ Stock deduction
3. ✅ Invoice creation

All operations succeed together or fail together (atomicity).

## 🛠️ Development Commands

```bash
# Run development server with auto-reload
npm run dev

# Generate Prisma client
npm run prisma:generate

# Create and run migrations
npm run prisma:migrate

# Open Prisma Studio (database GUI)
npm run prisma:studio

# Seed database
npm run prisma:seed
```

## 📝 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── env.js              # Environment configuration
│   │   └── database.js         # Prisma client
│   ├── modules/
│   │   ├── auth/               # Authentication module
│   │   ├── users/              # User management
│   │   ├── inventory/          # Medicine & stock management
│   │   └── invoices/           # Invoice & billing
│   ├── middlewares/
│   │   ├── auth.js             # JWT authentication & authorization
│   │   ├── validate.js         # Zod validation
│   │   └── errorHandler.js     # Error handling
│   ├── utils/
│   │   ├── jwt.js              # JWT utilities
│   │   ├── inventory.js        # Inventory conversion logic
│   │   └── invoice.js          # Invoice number generation
│   ├── app.js                  # Express app
│   └── server.js               # Server entry point
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── seed.js                 # Database seeding
├── .env                        # Environment variables
└── package.json
```

## 🚨 Important Notes

1. **Tablets as Base Unit**: All stock is stored in tablets. Conversion happens at the service layer.
2. **Transaction Safety**: Invoice creation is atomic - all operations succeed or fail together.
3. **Auto-generated Invoice Numbers**: Format MED-YYYY-XXXX, auto-increments per year.
4. **Password Security**: All passwords are hashed using bcrypt with salt rounds = 10.
5. **JWT Expiry**: Default 7 days, configurable via JWT_EXPIRES_IN.

## 📄 License

ISC
