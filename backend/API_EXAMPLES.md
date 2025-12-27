# API Testing Examples

This file contains sample request bodies for testing the Medical Management System API.

## 1. Authentication

### Login

```json
POST /api/auth/login

{
  "email": "admin@medical.com",
  "password": "admin123"
}
```

## 2. Users

### Create User (ADMIN only)

```json
POST /api/users
Authorization: Bearer <your-jwt-token>

{
  "email": "doctor@medical.com",
  "password": "doctor123",
  "name": "Dr. Smith",
  "role": "PHARMACIST"
}
```

### Get Current User

```json
GET /api/users/me
Authorization: Bearer <your-jwt-token>
```

## 3. Inventory - Medicines

### Create Medicine

```json
POST /api/medicines
Authorization: Bearer <your-jwt-token>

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

### Another Medicine Example

```json
POST /api/medicines
Authorization: Bearer <your-jwt-token>

{
  "name": "Amoxicillin",
  "brand": "Amoxil",
  "batchNo": "AMX-2024-002",
  "expiryDate": "2025-06-30",
  "tabletsPerStrip": 10,
  "stripsPerBox": 5,
  "pricePerTablet": 5.0
}
```

### Get All Medicines

```json
GET /api/medicines
Authorization: Bearer <your-jwt-token>
```

## 4. Inventory - Stock Management

### Add Stock - Example 1 (Multiple boxes)

```json
POST /api/stock/add
Authorization: Bearer <your-jwt-token>

{
  "medicineId": "your-medicine-uuid-here",
  "boxes": 10,
  "strips": 0,
  "tablets": 0
}

// This adds: 10 boxes × 10 strips × 10 tablets = 1000 tablets
```

### Add Stock - Example 2 (Mixed quantities)

```json
POST /api/stock/add
Authorization: Bearer <your-jwt-token>

{
  "medicineId": "your-medicine-uuid-here",
  "boxes": 2,
  "strips": 3,
  "tablets": 7
}

// This adds: (2 × 10 × 10) + (3 × 10) + 7 = 237 tablets
```

### Add Stock - Example 3 (Only strips)

```json
POST /api/stock/add
Authorization: Bearer <your-jwt-token>

{
  "medicineId": "your-medicine-uuid-here",
  "boxes": 0,
  "strips": 5,
  "tablets": 0
}

// This adds: 5 strips × 10 tablets = 50 tablets
```

### Get Stock Information

```json
GET /api/stock
Authorization: Bearer <your-jwt-token>

// Response includes breakdown:
// {
//   "totalTablets": 237,
//   "stock": {
//     "boxes": 2,
//     "strips": 3,
//     "tablets": 7
//   },
//   "stockDisplay": "2 boxes, 3 strips, 7 tablets",
//   "isLowStock": false
// }
```

## 5. Invoices

### Create Invoice - Example 1 (Single item)

```json
POST /api/invoices
Authorization: Bearer <your-jwt-token>

{
  "customerName": "John Doe",
  "customerPhone": "+1234567890",
  "items": [
    {
      "medicineId": "your-medicine-uuid-here",
      "boxes": 1,
      "strips": 0,
      "tablets": 0
    }
  ]
}

// This will:
// 1. Validate stock availability
// 2. Calculate: 1 box = 100 tablets (if 10 strips × 10 tablets)
// 3. Deduct 100 tablets from stock
// 4. Calculate total: 100 tablets × price_per_tablet
// 5. Generate invoice number: MED-2024-0001
```

### Create Invoice - Example 2 (Multiple items)

```json
POST /api/invoices
Authorization: Bearer <your-jwt-token>

{
  "customerName": "Jane Smith",
  "customerPhone": "+9876543210",
  "items": [
    {
      "medicineId": "paracetamol-uuid",
      "boxes": 0,
      "strips": 2,
      "tablets": 5
    },
    {
      "medicineId": "amoxicillin-uuid",
      "boxes": 1,
      "strips": 0,
      "tablets": 0
    }
  ]
}

// Item 1: (2 strips × 10) + 5 = 25 tablets
// Item 2: 1 box = 50 tablets (if 5 strips × 10 tablets)
// Total deducted and billed accordingly
```

### Create Invoice - Example 3 (Walk-in customer, no details)

```json
POST /api/invoices
Authorization: Bearer <your-jwt-token>

{
  "items": [
    {
      "medicineId": "your-medicine-uuid-here",
      "boxes": 0,
      "strips": 1,
      "tablets": 0
    }
  ]
}

// customerName and customerPhone are optional
```

### Get All Invoices

```json
GET /api/invoices
Authorization: Bearer <your-jwt-token>
```

### Get Invoice by ID

```json
GET /api/invoices/your-invoice-uuid-here
Authorization: Bearer <your-jwt-token>
```

## 6. Testing Workflow

### Complete Testing Flow:

1. **Login as Admin**

```json
POST /api/auth/login
{
  "email": "admin@medical.com",
  "password": "admin123"
}
// Save the token from response
```

2. **Create a Medicine**

```json
POST /api/medicines
Authorization: Bearer <token>
{
  "name": "Aspirin",
  "brand": "Bayer",
  "batchNo": "ASP-2024-001",
  "expiryDate": "2025-12-31",
  "tabletsPerStrip": 10,
  "stripsPerBox": 10,
  "pricePerTablet": 1.5
}
// Save the medicine ID from response
```

3. **Add Stock**

```json
POST /api/stock/add
Authorization: Bearer <token>
{
  "medicineId": "<medicine-id-from-step-2>",
  "boxes": 5,
  "strips": 0,
  "tablets": 0
}
```

4. **Check Stock**

```json
GET /api/stock
Authorization: Bearer <token>
```

5. **Create Invoice**

```json
POST /api/invoices
Authorization: Bearer <token>
{
  "customerName": "Test Customer",
  "customerPhone": "+1234567890",
  "items": [
    {
      "medicineId": "<medicine-id-from-step-2>",
      "boxes": 1,
      "strips": 2,
      "tablets": 5
    }
  ]
}
```

6. **Verify Stock Deduction**

```json
GET /api/stock
Authorization: Bearer <token>
// Stock should be reduced by: (1 × 10 × 10) + (2 × 10) + 5 = 125 tablets
```

7. **View Invoice**

```json
GET /api/invoices
Authorization: Bearer <token>
```

## 7. Error Scenarios to Test

### Insufficient Stock

```json
POST /api/invoices
Authorization: Bearer <token>

{
  "items": [
    {
      "medicineId": "your-medicine-uuid",
      "boxes": 1000,  // More than available
      "strips": 0,
      "tablets": 0
    }
  ]
}

// Expected: 400 Bad Request
// "Insufficient stock for medicine: ..."
```

### Invalid Medicine ID

```json
POST /api/invoices
Authorization: Bearer <token>

{
  "items": [
    {
      "medicineId": "invalid-uuid",
      "boxes": 1,
      "strips": 0,
      "tablets": 0
    }
  ]
}

// Expected: 400 Bad Request
```

### Unauthorized Access

```json
POST /api/users
Authorization: Bearer <staff-user-token>

{
  "email": "test@test.com",
  "password": "test123",
  "name": "Test",
  "role": "ADMIN"
}

// Expected: 403 Forbidden
// Only ADMIN can create users
```

## 8. Notes

- Replace `<your-jwt-token>` with actual JWT token from login response
- Replace `your-medicine-uuid-here` with actual medicine IDs from your database
- All dates should be in ISO 8601 format (YYYY-MM-DD)
- Invoice numbers are auto-generated (MED-YYYY-XXXX)
- Stock is always stored in tablets (base unit)
- All operations are validated before execution
