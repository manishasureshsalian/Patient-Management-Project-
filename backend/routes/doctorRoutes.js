const express = require('express');
const db = require('../db'); // Ensure db.js is properly configured for database connection
const router = express.Router();

router.get('/doctors', (req, res) => {
    const sql = `SELECT d.doctor_id, u.name, u.email, d.specialization, d.license_number, d.clinic_address 
                 FROM doctors d 
                 JOIN users u ON d.user_id = u.user_id`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: 'Database error', details: err });
        res.json(results);
    });
});

router.post('/doctors', (req, res) => {
    const { name, email, password, specialization, license_number, clinic_address } = req.body;

    if (!name || !email || !password || !specialization || !license_number || !clinic_address) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const userSql = `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'Doctor')`;
    db.query(userSql, [name, email, password], (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error', details: err });

        const userId = result.insertId;
        const doctorSql = `INSERT INTO doctors (user_id, specialization, license_number, clinic_address) VALUES (?, ?, ?, ?)`;
        db.query(doctorSql, [userId, specialization, license_number, clinic_address], (err, result) => {
            if (err) return res.status(500).json({ error: 'Database error', details: err });
            res.json({ message: 'Doctor added successfully', doctorId: result.insertId });
        });
    });
});

router.put('/doctors/:id', (req, res) => {
    const { id } = req.params;
    const { name, email, specialization, license_number, clinic_address } = req.body;

    if (!name || !email || !specialization || !license_number || !clinic_address) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const userSql = `UPDATE users SET name = ?, email = ? WHERE user_id = (SELECT user_id FROM doctors WHERE doctor_id = ?)`;
    db.query(userSql, [name, email, id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error', details: err });

        const doctorSql = `UPDATE doctors SET specialization = ?, license_number = ?, clinic_address = ? WHERE doctor_id = ?`;
        db.query(doctorSql, [specialization, license_number, clinic_address, id], (err, result) => {
            if (err) return res.status(500).json({ error: 'Database error', details: err });
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: 'Doctor record not found' });
            }
            res.json({ message: 'Doctor record updated successfully' });
        });
    });
});

router.delete('/doctors/:id', (req, res) => {
    const { id } = req.params;

    const doctorSql = `DELETE FROM doctors WHERE doctor_id = ?`;
    db.query(doctorSql, [id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error', details: err });
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Doctor record not found' });
        }

        const userSql = `DELETE FROM users WHERE user_id = (SELECT user_id FROM doctors WHERE doctor_id = ?)`;
        db.query(userSql, [id], (err, result) => {
            if (err) return res.status(500).json({ error: 'Database error', details: err });
            res.json({ message: 'Doctor record and associated user deleted successfully' });
        });
    });
});

module.exports = router;
