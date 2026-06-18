const express = require('express');
const db = require('../db'); // Ensure db.js is properly configured for database connection
const router = express.Router();

router.post('/book-appointment', (req, res) => {
    const { doctor_id, patient_id, date, time } = req.body;

    if (!doctor_id || !patient_id || !date || !time) {
        return res.status(400).json({ error: 'Doctor ID, Patient ID, date, and time are required' });
    }

    const checkAvailabilitySql = `
        SELECT * FROM calendar 
        WHERE Doctor_id = ? AND date = ? AND Status = 'available' 
        AND start_time <= ? AND end_time >= ? 
        AND (SELECT COUNT(*) FROM appointment WHERE Doctor_id = ? AND Date = ? AND time = ?) < max_appointments
    `;

    db.query(checkAvailabilitySql, [doctor_id, date, time, time, doctor_id, date, time], (err, results) => {
        if (err) return res.status(500).json({ error: 'Database error', details: err });

        if (results.length === 0) {
            return res.status(400).json({ error: 'No available slots for the selected time' });
        }

        const bookAppointmentSql = `
            INSERT INTO appointment (Doctor_id, Patient_id, Date, time, Status) 
            VALUES (?, ?, ?, ?, 'pending')
        `;

        db.query(bookAppointmentSql, [doctor_id, patient_id, date, time], (err, result) => {
            if (err) return res.status(500).json({ error: 'Database error', details: err });

            res.json({ message: 'Appointment booked successfully', appointmentId: result.insertId });
        });
    });
});


function getStatusColor(status) {
    if (!status) return '#4caf50'; // Default green
    
    switch(status.toLowerCase()) {
        case 'available': return '#4caf50'; // Green
        case 'booked': return '#2196f3'; // Blue
        case 'blocked': return '#f44336'; // Red
        case 'holiday': return '#9e9e9e'; // Gray
        default: return '#4caf50'; // Default green
    }
}

// Set availability for a single day
router.post('/set-availability', (req, res) => {
    const { doctor_id, date, status, start_time, end_time, description, max_appointments } = req.body;

    if (!doctor_id || !date || !status || !start_time || !end_time || !max_appointments) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    if (start_time >= end_time) {
        return res.status(400).json({ error: 'Start time must be before end time' });
    }

    const setAvailabilitySql = `
        INSERT INTO calendar (Doctor_id, Status, date, start_time, end_time, Description, max_appointments)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
            Status = VALUES(Status),
            start_time = VALUES(start_time),
            end_time = VALUES(end_time),
            Description = VALUES(Description),
            max_appointments = VALUES(max_appointments)
    `;

    db.query(setAvailabilitySql, [doctor_id, status, date, start_time, end_time, description, max_appointments], (err) => {
        if (err) return res.status(500).json({ error: 'Database error', details: err });
        res.json({ message: 'Availability set successfully' });
    });
});

router.post('/set-range-availability', (req, res) => {
    const { doctor_id, start_date, end_date, start_time, end_time, max_appointments } = req.body;

    if (!doctor_id || !start_date || !end_date || !start_time || !end_time || !max_appointments) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    if (start_date > end_date) {
        return res.status(400).json({ error: 'Start date must be before end date' });
    }

    if (start_time >= end_time) {
        return res.status(400).json({ error: 'Start time must be before end time' });
    }

    const setRangeAvailabilitySql = `
        INSERT INTO calendar (Doctor_id, Status, date, start_time, end_time, Description, max_appointments)
        VALUES (?, 'available', ?, ?, ?, 'Regular working hours', ?)
        ON DUPLICATE KEY UPDATE 
            Status = VALUES(Status),
            start_time = VALUES(start_time),
            end_time = VALUES(end_time),
            Description = VALUES(Description),
            max_appointments = VALUES(max_appointments)
    `;

    const currentDate = new Date(start_date);
    const endDate = new Date(end_date);
    const queries = [];

    while (currentDate <= endDate) {
        const dateStr = currentDate.toISOString().split('T')[0];
        queries.push(new Promise((resolve, reject) => {
            db.query(setRangeAvailabilitySql, [doctor_id, dateStr, start_time, end_time, max_appointments], (err) => {
                if (err) reject(err);
                else resolve();
            });
        }));
        currentDate.setDate(currentDate.getDate() + 1);
    }

    Promise.all(queries)
        .then(() => res.json({ message: 'Range availability set successfully' }))
        .catch((err) => res.status(500).json({ error: 'Database error', details: err }));
});

router.get('/calendar', (req, res) => {
    const doctor_id = req.query.doctor_id;

    if (!doctor_id) {
        return res.status(400).json({ error: 'Doctor ID is required' });
    }

    const getCalendarSql = `
        SELECT * FROM calendar 
        WHERE Doctor_id = ?
        ORDER BY date, start_time
    `;

    db.query(getCalendarSql, [doctor_id], (err, results) => {
        if (err) return res.status(500).json({ error: 'Database error', details: err });

        const events = results.map(row => ({
            id: row.Calendar_id,
            title: row.Status,
            start: `${row.date}T${row.start_time}`,
            end: `${row.date}T${row.end_time}`,
            description: row.Description,
            color: getStatusColor(row.Status),
            extendedProps: {
                max_appointments: row.max_appointments,
                description: row.Description,
                remaining_slots: row.max_appointments - (row.booked_appointments || 0)
            }
        }));

        res.json(events);
    });
});

router.get('/manage-appointments', (req, res) => {
    const doctorUserId = req.session.user_id;

    if (!doctorUserId) {
        return res.status(401).json({ error: 'Unauthorized access' });
    }

    const getDoctorIdSql = `
        SELECT doctor_id FROM doctors WHERE user_id = ?
    `;

    db.query(getDoctorIdSql, [doctorUserId], (err, doctorResults) => {
        if (err) return res.status(500).json({ error: 'Database error', details: err });

        if (doctorResults.length === 0) {
            return res.status(404).json({ error: 'Doctor not found' });
        }

        const doctorId = doctorResults[0].doctor_id;

        const getAppointmentsSql = `
            SELECT a.Appointment_id, a.Date, a.time, a.Status, p.patient_id, u.name AS patient_name,
                   c.Status AS calendar_status, c.max_appointments,
                   COALESCE((SELECT COUNT(*) FROM appointment ca WHERE ca.Doctor_id = a.Doctor_id AND ca.Date = a.Date AND ca.Status IN ('pending', 'confirmed')), 0) AS booked_count
            FROM appointment a
            JOIN patients p ON a.Patient_id = p.patient_id
            JOIN users u ON p.user_id = u.id
            LEFT JOIN calendar c ON a.Doctor_id = c.Doctor_id AND a.Date = c.date
            WHERE a.Doctor_id = ?
            ORDER BY a.Date DESC, a.time ASC
        `;

        db.query(getAppointmentsSql, [doctorId], (err, appointments) => {
            if (err) return res.status(500).json({ error: 'Database error', details: err });

            res.json({ appointments });
        });
    });
});

router.post('/appointment-action', (req, res) => {
    const doctorUserId = req.session.user_id;
    const { appointment_id, action } = req.body;

    if (!doctorUserId) {
        return res.status(401).json({ error: 'Unauthorized access' });
    }

    if (!appointment_id || !action) {
        return res.status(400).json({ error: 'Appointment ID and action are required' });
    }

    const getDoctorIdSql = `
        SELECT doctor_id FROM doctors WHERE user_id = ?
    `;

    db.query(getDoctorIdSql, [doctorUserId], (err, doctorResults) => {
        if (err) return res.status(500).json({ error: 'Database error', details: err });

        if (doctorResults.length === 0) {
            return res.status(404).json({ error: 'Doctor not found' });
        }

        const doctorId = doctorResults[0].doctor_id;

        let updateAppointmentSql;
        if (action === 'confirm') {
            updateAppointmentSql = `
                UPDATE appointment SET Status = 'confirmed' WHERE Appointment_id = ? AND Doctor_id = ?
            `;
        } else if (action === 'cancel') {
            updateAppointmentSql = `
                UPDATE appointment SET Status = 'cancelled' WHERE Appointment_id = ? AND Doctor_id = ?
            `;
        } else {
            return res.status(400).json({ error: 'Invalid action' });
        }

        db.query(updateAppointmentSql, [appointment_id, doctorId], (err) => {
            if (err) return res.status(500).json({ error: 'Database error', details: err });

            res.json({ message: `Appointment ${action}ed successfully` });
        });
    });
});

module.exports = router;