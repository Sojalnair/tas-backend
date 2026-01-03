const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database setup
const db = new sqlite3.Database('./technician_appointments.db', (err) => {
    if (err) {
        console.error('Database connection error:', err);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// Initialize database table
function initializeDatabase() {
    const createTableQuery = `
    CREATE TABLE IF NOT EXISTS Technician_Appointment (
      appointment_id INTEGER PRIMARY KEY AUTOINCREMENT,
      technician_name VARCHAR(255) NOT NULL,
      customer_name VARCHAR(255) NOT NULL,
      service_type VARCHAR(255) NOT NULL,
      appointment_date DATE NOT NULL,
      appointment_time TIME NOT NULL,
      location VARCHAR(500) NOT NULL,
      issue_description VARCHAR(500),
      status VARCHAR(50) DEFAULT 'Scheduled' CHECK(status IN ('Scheduled', 'In Progress', 'Completed', 'Cancelled')),
      service_charge DECIMAL(10, 2) NOT NULL CHECK(service_charge >= 0),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;

    db.run(createTableQuery, (err) => {
        if (err) {
            console.error('Error creating table:', err);
        } else {
            console.log('Table created or already exists');
        }
    });
}

// GET all appointments
app.get('/api/appointments', (req, res) => {
    const query = 'SELECT * FROM Technician_Appointment ORDER BY appointment_date, appointment_time';

    db.all(query, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ appointments: rows });
    });
});

// GET single appointment
app.get('/api/appointments/:id', (req, res) => {
    const { id } = req.params;
    const query = 'SELECT * FROM Technician_Appointment WHERE appointment_id = ?';

    db.get(query, [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: 'Appointment not found' });
            return;
        }
        res.json({ appointment: row });
    });
});

// POST create appointment
app.post('/api/appointments', (req, res) => {
    const {
        technician_name,
        customer_name,
        service_type,
        appointment_date,
        appointment_time,
        location,
        issue_description,
        status,
        service_charge
    } = req.body;

    // Validation
    if (!technician_name || !customer_name || !service_type || !appointment_date ||
        !appointment_time || !location || service_charge === undefined) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
    }

    // Check if appointment_date is not in the past
    const today = new Date().toISOString().split('T')[0];
    if (appointment_date < today) {
        res.status(400).json({ error: 'Appointment date cannot be in the past' });
        return;
    }

    if (service_charge < 0) {
        res.status(400).json({ error: 'Service charge must be non-negative' });
        return;
    }

    const query = `
    INSERT INTO Technician_Appointment 
    (technician_name, customer_name, service_type, appointment_date, appointment_time, 
     location, issue_description, status, service_charge)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

    const params = [
        technician_name,
        customer_name,
        service_type,
        appointment_date,
        appointment_time,
        location,
        issue_description || null,
        status || 'Scheduled',
        service_charge
    ];

    db.run(query, params, function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.status(201).json({
            message: 'Appointment created successfully',
            appointment_id: this.lastID
        });
    });
});

// PUT update appointment
app.put('/api/appointments/:id', (req, res) => {
    const { id } = req.params;
    const {
        technician_name,
        customer_name,
        service_type,
        appointment_date,
        appointment_time,
        location,
        issue_description,
        status,
        service_charge
    } = req.body;

    // Validation
    if (!technician_name || !customer_name || !service_type || !appointment_date ||
        !appointment_time || !location || service_charge === undefined) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
    }

    const today = new Date().toISOString().split('T')[0];
    if (appointment_date < today) {
        res.status(400).json({ error: 'Appointment date cannot be in the past' });
        return;
    }

    if (service_charge < 0) {
        res.status(400).json({ error: 'Service charge must be non-negative' });
        return;
    }

    const query = `
    UPDATE Technician_Appointment 
    SET technician_name = ?, customer_name = ?, service_type = ?, 
        appointment_date = ?, appointment_time = ?, location = ?, 
        issue_description = ?, status = ?, service_charge = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE appointment_id = ?
  `;

    const params = [
        technician_name,
        customer_name,
        service_type,
        appointment_date,
        appointment_time,
        location,
        issue_description || null,
        status || 'Scheduled',
        service_charge,
        id
    ];

    db.run(query, params, function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ error: 'Appointment not found' });
            return;
        }
        res.json({ message: 'Appointment updated successfully' });
    });
});

// DELETE appointment
app.delete('/api/appointments/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM Technician_Appointment WHERE appointment_id = ?';

    db.run(query, [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ error: 'Appointment not found' });
            return;
        }
        res.json({ message: 'Appointment deleted successfully' });
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});