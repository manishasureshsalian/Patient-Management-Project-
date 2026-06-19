const express = require('express');
const db = require('../db'); // Ensure db.js is properly configured for database connection
const router = express.Router();

router.post('/book-appointment', (req, res) => {
    const { doctor_id, patient_id, date, time } = req.body;

    if (!doctor_id || !patient_id || !date || !time) {
        return res.status(400).json({ error: 'Doctor ID, Patient ID, date, and time are required' });
    }

    // Reject past dates
    if (new Date(date) < new Date(new Date().toDateString())) {
        return res.status(400).json({ error: 'Cannot book appointments for past dates' });
    }

    // Check if doctor is explicitly blocked for this date, otherwise treat as available
    const checkBlockedSql = `
        SELECT Status FROM calendar 
        WHERE Doctor_id = ? AND date = ? AND Status IN ('blocked', 'holiday')
        LIMIT 1
    `;

    db.query(checkBlockedSql, [doctor_id, date], (err, blocked) => {
        if (err) return res.status(500).json({ error: 'Database error', details: err });

        if (blocked.length > 0) {
            return res.status(400).json({ error: `Doctor is not available on this date (${blocked[0].Status})` });
        }

        const bookAppointmentSql = `
            INSERT INTO appointment (Doctor_id, Patient_id, Date, time, Status) 
            VALUES (?, ?, ?, ?, 'Pending')
        `;

        db.query(bookAppointmentSql, [doctor_id, patient_id, date, time], (err, result) => {
            if (err) return res.status(500).json({ error: 'Database error', details: err });

            res.json({ message: 'Appointment booked successfully', appointmentId: result.insertId });
        });
    });
});

router.post('/view-appointments', (req, res) => {
    const { patient_id } = req.body;

    if (!patient_id) {
        return res.status(400).json({ error: 'Patient ID is required' });
    }

    const getAppointmentsSql = `
        SELECT a.Appointment_id, a.Doctor_id, a.Patient_id, a.Date, a.time, a.Status, a.created_at, u.name AS Doctor_name
        FROM appointment a
        JOIN users u ON a.Doctor_id = u.user_id
        WHERE a.Patient_id = ?
        ORDER BY a.Date DESC, a.time ASC
    `;

    db.query(getAppointmentsSql, [patient_id], (err, results) => {
        if (err) return res.status(500).json({ error: 'Database error', details: err });

        res.json({ appointments: results });
    });
});

router.post('/view-doctor-appointments', (req, res) => {
    const { doctor_id } = req.body;

    if (!doctor_id) {
        return res.status(400).json({ error: 'Doctor ID is required' });
    }

    const getAppointmentsSql = `
        SELECT a.Appointment_id, a.Patient_id, a.Date, a.time, a.Status, a.created_at, u.name AS Patient_name
        FROM appointment a
        JOIN patients p ON a.Patient_id = p.user_id
        JOIN users u ON p.user_id = u.user_id
        WHERE a.Doctor_id = ?
        ORDER BY a.Date DESC, a.time ASC
    `;

    db.query(getAppointmentsSql, [doctor_id], (err, results) => {
        if (err) return res.status(500).json({ error: 'Database error', details: err });

        res.json({ appointments: results });
    });
});

// Add this new route to your backend
router.post('/update-appointment-status', (req, res) => {
    const { appointment_id, status } = req.body;

    if (!appointment_id || !status) {
        return res.status(400).json({ error: 'Appointment ID and status are required' });
    }

    const validStatuses = ['Pending', 'Approved', 'Rejected'];
    if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status value' });
    }

    const updateStatusSql = `
        UPDATE appointment
        SET Status = ?
        WHERE Appointment_id = ?
    `;

    db.query(updateStatusSql, [status, appointment_id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error', details: err });
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Appointment not found' });
        }

        res.json({ success: true, message: 'Status updated successfully' });
    });
});

// router.post('/set-availability', (req, res) => {
//     const { doctor_id, date, status, start_time, end_time, description, max_appointments } = req.body;

//     if (!doctor_id || !date || !status || !start_time || !end_time || !max_appointments) {
//         return res.status(400).json({ error: 'All fields are required' });
//     }

//     if (start_time >= end_time) {
//         return res.status(400).json({ error: 'Start time must be before end time' });
//     }

//     const setAvailabilitySql = `
//         INSERT INTO calendar (Doctor_id, Status, date, start_time, end_time, Description, max_appointments)
//         VALUES (?, ?, ?, ?, ?, ?, ?)
//         ON DUPLICATE KEY UPDATE 
//             Status = VALUES(Status),
//             start_time = VALUES(start_time),
//             end_time = VALUES(end_time),
//             Description = VALUES(Description),
//             max_appointments = VALUES(max_appointments)
//     `;

//     db.query(setAvailabilitySql, [doctor_id, status, date, start_time, end_time, description, max_appointments], (err) => {
//         if (err) return res.status(500).json({ error: 'Database error', details: err });

//         res.json({ message: 'Availability set successfully' });
//     });
// });

// router.post('/set-range-availability', (req, res) => {
//     const { doctor_id, start_date, end_date, start_time, end_time, max_appointments } = req.body;

//     if (!doctor_id || !start_date || !end_date || !start_time || !end_time || !max_appointments) {
//         return res.status(400).json({ error: 'All fields are required' });
//     }

//     if (start_date > end_date) {
//         return res.status(400).json({ error: 'Start date must be before end date' });
//     }

//     if (start_time >= end_time) {
//         return res.status(400).json({ error: 'Start time must be before end time' });
//     }

//     const setRangeAvailabilitySql = `
//         INSERT INTO calendar (Doctor_id, Status, date, start_time, end_time, Description, max_appointments)
//         VALUES (?, 'available', ?, ?, ?, 'Regular working hours', ?)
//         ON DUPLICATE KEY UPDATE 
//             Status = VALUES(Status),
//             start_time = VALUES(start_time),
//             end_time = VALUES(end_time),
//             Description = VALUES(Description),
//             max_appointments = VALUES(max_appointments)
//     `;

//     const currentDate = new Date(start_date);
//     const endDate = new Date(end_date);
//     const queries = [];

//     while (currentDate <= endDate) {
//         const dateStr = currentDate.toISOString().split('T')[0];
//         queries.push(new Promise((resolve, reject) => {
//             db.query(setRangeAvailabilitySql, [doctor_id, dateStr, start_time, end_time, max_appointments], (err) => {
//                 if (err) reject(err);
//                 else resolve();
//             });
//         }));
//         currentDate.setDate(currentDate.getDate() + 1);
//     }

//     Promise.all(queries)
//         .then(() => res.json({ message: 'Range availability set successfully' }))
//         .catch((err) => res.status(500).json({ error: 'Database error', details: err }));
// });

// router.get('/calendar', (req, res) => {
//     const doctor_id = req.query.doctor_id;
    
//     // Validate doctor_id is provided
//     if (!doctor_id) {
//         return res.status(400).json({ error: 'Doctor ID is required' });
//     }
    
//     const getCalendarSql = `
//         SELECT * FROM calendar 
//         WHERE Doctor_id = ?
//         ORDER BY date, start_time
//     `;
    
//     db.query(getCalendarSql, [doctor_id], (err, results) => {
//         if (err) return res.status(500).json({ error: 'Database error', details: err });
        
//         // Transform DB results to calendar events format
//         const events = results.map(row => ({
//             id: row.id,
//             title: row.Status,
//             start: `${row.date}T${row.start_time}`,
//             end: `${row.date}T${row.end_time}`,
//             description: row.Description,
//             color: getStatusColor(row.Status),
//             extendedProps: {
//                 max_appointments: row.max_appointments,
//                 description: row.Description,
//                 remaining_slots: row.max_appointments - (row.booked_appointments || 0)
//             }
//         }));
        
//         res.json(events);
//     });
// });

// // Helper function to determine event color based on status
// function getStatusColor(status) {
//     switch(status.toLowerCase()) {
//         case 'available':
//             return '#4caf50'; // green
//         case 'booked':
//             return '#2196f3'; // blue
//         case 'blocked':
//             return '#f44336'; // red
//         case 'holiday':
//             return '#9e9e9e'; // gray
//         default:
//             return '#4caf50'; // default green
//     }
// }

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


router.get('/check-doctor-availability', (req, res) => {
    const doctorId = req.query.doctor_id;

    // Query to fetch all doctors
    const getDoctorsSql = `
        SELECT d.doctor_id, u.name, d.specialization
        FROM doctors d 
        JOIN users u ON d.user_id = u.user_id 
        WHERE u.role = 'Doctor'
    `;

    db.query(getDoctorsSql, (err, doctors) => {
        if (err) {
            console.error('Error fetching doctors:', err);
            return res.status(500).json({ error: 'Database error' });
        }

        // If no doctor_id is provided, return the list of doctors with no events
        if (!doctorId) {
            return res.json({ doctors, events: [] });
        }

        // Fetch only blocked/holiday dates for this doctor (future dates).
        // All other future dates are treated as available.
        const getBlockedSql = `
            SELECT c.Calendar_id, c.Doctor_id, c.Status, c.date, c.start_time, c.end_time, c.Description
            FROM calendar c
            WHERE c.Doctor_id = ? AND c.date >= CURDATE() AND c.Status IN ('blocked', 'holiday')
            ORDER BY c.date ASC
        `;

        db.query(getBlockedSql, [doctorId], (err, blocked) => {
            if (err) {
                console.error('Error fetching calendar:', err);
                return res.status(500).json({ error: 'Database error' });
            }

            // Generate available events for next 365 days, excluding blocked dates
            const blockedDates = new Set(blocked.map(r => r.date.toISOString().split('T')[0]));
            const events = [];
            const today = new Date();

            for (let i = 0; i < 365; i++) {
                const d = new Date(today);
                d.setDate(today.getDate() + i);
                const dateStr = d.toISOString().split('T')[0];

                if (!blockedDates.has(dateStr)) {
                    events.push({
                        id: `avail-${doctorId}-${dateStr}`,
                        title: 'Available',
                        start: `${dateStr}T09:00:00`,
                        end: `${dateStr}T17:00:00`,
                        color: '#28a745',
                        description: 'Regular working hours',
                        editable: false,
                        textColor: '#fff',
                        borderColor: '#28a745',
                        className: 'available-slot'
                    });
                }
            }

            // Also include blocked/holiday events so the calendar shows them
            blocked.forEach(row => {
                events.push({
                    id: row.Calendar_id,
                    title: row.Status.charAt(0).toUpperCase() + row.Status.slice(1),
                    start: `${row.date.toISOString().split('T')[0]}T${row.start_time}`,
                    end: `${row.date.toISOString().split('T')[0]}T${row.end_time}`,
                    color: row.Status === 'holiday' ? '#9e9e9e' : '#f44336',
                    description: row.Description || '',
                    editable: false,
                    textColor: '#fff',
                });
            });

            res.json({ doctors, events });
        });
    });
});
module.exports = router;