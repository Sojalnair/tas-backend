# Technician Appointment System - Backend

Backend API for managing technician service appointments built with Express.js and SQLite.

## Features

- RESTful API endpoints for CRUD operations
- SQLite database with automatic initialization
- Input validation and error handling
- CORS enabled for frontend integration
- Date validation (no past dates allowed)
- Service charge validation (non-negative values)

## Technology Stack

- Node.js
- Express.js
- SQLite3
- CORS

## Database Schema

**Technician_Appointment Table:**
- `appointment_id` - Primary Key (Auto-increment)
- `technician_name` - Technician's name
- `customer_name` - Customer's name
- `service_type` - Type of service
- `appointment_date` - Date of appointment
- `appointment_time` - Time of appointment
- `location` - Service location
- `issue_description` - Issue details (optional)
- `status` - Appointment status (Scheduled/In Progress/Completed/Cancelled)
- `service_charge` - Service charge amount
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

## Installation

1. Clone the repository:
```bash
git clone <your-backend-repo-url>
cd tas-backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

The server will run on `http://localhost:5000`

## API Endpoints

### Get All Appointments
```
GET /api/appointments
```

### Get Single Appointment
```
GET /api/appointments/:id
```

### Create Appointment
```
POST /api/appointments
Content-Type: application/json

{
  "technician_name": "John Doe",
  "customer_name": "Jane Smith",
  "service_type": "AC Repair",
  "appointment_date": "2025-01-15",
  "appointment_time": "10:00",
  "location": "123 Main St",
  "issue_description": "AC not cooling",
  "status": "Scheduled",
  "service_charge": 150.00
}
```

### Update Appointment
```
PUT /api/appointments/:id
Content-Type: application/json

{
  "technician_name": "John Doe",
  "customer_name": "Jane Smith",
  "service_type": "AC Repair",
  "appointment_date": "2025-01-15",
  "appointment_time": "10:00",
  "location": "123 Main St",
  "issue_description": "AC not cooling",
  "status": "Completed",
  "service_charge": 150.00
}
```

### Delete Appointment
```
DELETE /api/appointments/:id
```

## Validation Rules

- All fields except `issue_description` are required
- `appointment_date` must not be in the past
- `service_charge` must be non-negative
- `status` must be one of: Scheduled, In Progress, Completed, Cancelled

## Project Structure

```
tas-backend/
├── server.js              # Main server file
├── package.json           # Dependencies
├── .gitignore            # Git ignore rules
└── README.md             # Documentation
```

## Environment Variables

You can optionally set the PORT:
```
PORT=5000
```

## Notes

- SQLite database file (`technician_appointments.db`) will be created automatically
- Database file is gitignored and should not be committed
- CORS is enabled for all origins (adjust for production)