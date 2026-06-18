const express = require('express');
const db = require('../db');
const router = express.Router();

// Register
router.post('/register', (req, res) => {
  const { name, email, password, aadhar_number, gender, dob } = req.body;

  if (!name || !email || !password || !aadhar_number || !gender || !dob) {
    return res.status(400).json({ error: 'Name, email, password, aadhar_number, gender, and dob are required' });
  }

  const userSql = `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'Patient')`;
  db.query(userSql, [name, email, password], (err, result) => {
    if (err) return res.status(500).json({ error: 'Database error', details: err });

    const userId = result.insertId;
    const patientSql = `INSERT INTO patients (user_id, aadhar_number, gender, dob) VALUES (?, ?, ?, ?)`;
    db.query(patientSql, [userId, aadhar_number, gender, dob], (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error', details: err });
      res.json({ message: 'Patient added successfully', patientId: result.insertId });
    });
  });
});

// Login
// router.post('/login', (req, res) => {
//   const { email, password } = req.body;
//   const sql = 'SELECT * FROM users WHERE email = ? AND password = ?';
//   db.query(sql, [email, password], (err, result) => {
//     if (err) return res.status(500).send(err);
//     if (result.length > 0) {
//       res.json({ success: true, role: result[0].role });
//     } else {
//       res.status(401).send('Invalid credentials');
//     }
//   });
// });


router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const sql = 'SELECT user_id, role FROM users WHERE email = ? AND password = ?';
  
  db.query(sql, [email, password], (err, result) => {
    if (err) return res.status(500).send(err);
    if (result.length > 0) {
      res.json({ success: true, user_id: result[0].user_id, role: result[0].role });
    } else {
      res.status(401).send('Invalid credentials');
    }
  });
});


router.post('/change-password-doctor', (req, res) => {
  const { adminId, currentPassword, newPassword } = req.body;

  const sql = 'SELECT * FROM users WHERE user_id = ? AND role = "Doctor"';
  db.query(sql, [adminId], (err, result) => {
    if (err) return res.status(500).send('Error occurred');

    const user = result[0]; // Fetch the specific admin user by ID
    if (user) {
      if (user.password === currentPassword) {
        const updateSql = 'UPDATE users SET password = ? WHERE user_id = ?';
        db.query(updateSql, [newPassword, adminId], (err) => {
          if (err) return res.status(500).send('Failed to update password');
          res.json({ success: true });
        });
      } else {
        res.status(401).send('Incorrect current password');
      }
    } else {
      res.status(404).send('Doctor user not found');
    }
  });
});

router.post('/change-password-admin', (req, res) => {
  const { adminId, currentPassword, newPassword } = req.body;

  const sql = 'SELECT * FROM users WHERE user_id = ? AND role = "Admin"';
  db.query(sql, [adminId], (err, result) => {
    if (err) return res.status(500).send('Error occurred');

    const user = result[0]; // Fetch the specific admin user by ID
    if (user) {
      if (user.password === currentPassword) {
        const updateSql = 'UPDATE users SET password = ? WHERE user_id = ?';
        db.query(updateSql, [newPassword, adminId], (err) => {
          if (err) return res.status(500).send('Failed to update password');
          res.json({ success: true });
        });
      } else {
        res.status(401).send('Incorrect current password');
      }
    } else {
      res.status(404).send('Admin user not found');
    }
  });
});

router.post('/change-password-patient', (req, res) => {
  const { adminId, currentPassword, newPassword } = req.body;

  const sql = 'SELECT * FROM users WHERE user_id = ? AND role = "Patient"';
  db.query(sql, [adminId], (err, result) => {
    if (err) return res.status(500).send('Error occurred');

    const user = result[0]; // Fetch the specific admin user by ID
    if (user) {
      if (user.password === currentPassword) {
        const updateSql = 'UPDATE users SET password = ? WHERE user_id = ?';
        db.query(updateSql, [newPassword, adminId], (err) => {
          if (err) return res.status(500).send('Failed to update password');
          res.json({ success: true });
        });
      } else {
        res.status(401).send('Incorrect current password');
      }
    } else {
      res.status(404).send('Patient user not found');
    }
  });
});




// Get Users
router.get('/users', (req, res) => {
  const sql = 'SELECT user_id, name, email, role FROM users';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

// Get Doctor Users
router.get('/users/doctors', (req, res) => {
  const sql = 'SELECT user_id, name, email, role FROM users WHERE role = "Doctor"';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});
// Get Police Users
router.get('/users/police', (req, res) => {
  const sql = 'SELECT user_id, name, email, role FROM users WHERE role = "Police"';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

// Delete User
router.delete('/users/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM users WHERE user_id = ?';
  db.query(sql, [id], (err) => {
    if (err) return res.status(500).send(err);
    res.send('User deleted successfully');
  });
});

// Update User
router.put('/users/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, role } = req.body;
  const sql = 'UPDATE users SET name = ?, email = ?, role = ? WHERE user_id = ?';
  db.query(sql, [name, email, role, id], (err) => {
    if (err) return res.status(500).send(err);
    res.send('User updated successfully');
  });
});

// Get User by ID
router.get('/users/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'SELECT user_id, name, email, role FROM users WHERE user_id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).send(err);
    if (result.length > 0) {
      res.json(result[0]);
    } else {
      res.status(404).send('User not found');
    }
  });
});

router.get('/dashboard', async (req, res) => {
  try {
    const stats = {};

    // Count total patients
    stats.totalPatients = await new Promise((resolve, reject) => {
      db.query('SELECT COUNT(*) AS count FROM patients', (err, result) => {
        if (err) return reject(err);
        resolve(result[0].count);
      });
    });

    // Count total doctors
    stats.totalDoctors = await new Promise((resolve, reject) => {
      db.query('SELECT COUNT(*) AS count FROM doctors', (err, result) => {
        if (err) return reject(err);
        resolve(result[0].count);
      });
    });

    // Count total appointments
    stats.totalAppointments = await new Promise((resolve, reject) => {
      db.query('SELECT COUNT(*) AS count FROM appointment', (err, result) => {
        if (err) return reject(err);
        resolve(result[0].count);
      });
    });

    // Count total available calendar slots
    stats.totalAvailableSlots = await new Promise((resolve, reject) => {
      db.query('SELECT COUNT(*) AS count FROM calendar WHERE Status = "available"', (err, result) => {
        if (err) return reject(err);
        resolve(result[0].count);
      });
    });

    // Recent appointments (last 5 records)
    stats.recentAppointments = await new Promise((resolve, reject) => {
      db.query(
        `
        SELECT a.Appointment_id, a.Date, a.time, a.Status, 
               d.specialization AS doctor_specialization, 
               u.name AS doctor_name, 
               p.gender AS patient_gender 
        FROM appointment a
        JOIN doctors d ON a.Doctor_id = d.user_id
        JOIN users u ON d.user_id = u.user_id
        JOIN patients p ON a.Patient_id = p.user_id
        ORDER BY a.created_at DESC
        LIMIT 5
        `,
        (err, result) => {
          if (err) return reject(err);
          resolve(result);
        }
      );
    });

    res.json(stats);
  } catch (err) {
    console.error('Error fetching dashboard stats:', err);
    res.status(500).send('Unable to fetch dashboard stats');
  }
});
module.exports = router;
