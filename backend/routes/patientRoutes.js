const express = require('express');
const db = require('../db'); // Ensure db.js is properly configured for database connection
const router = express.Router();

router.get('/patients', (req, res) => {
    const sql = `
        SELECT 
            p.patient_id, 
            u.name, 
            u.email, 
            p.aadhar_number, 
            p.gender, 
            p.dob 
        FROM 
            patients p 
        JOIN 
            users u 
        ON 
            p.user_id = u.user_id
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: 'Database error', details: err });
        res.json(results);
    });
});

router.post('/patients', (req, res) => {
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

router.put('/patients/:id', (req, res) => {
    const { id } = req.params;
    const { name, email, aadhar_number, gender, dob } = req.body;

    if (!name || !email || !aadhar_number || !gender || !dob) {
        return res.status(400).json({ error: 'Name, email, aadhar_number, gender, and dob are required' });
    }

    const userSql = `UPDATE users SET name = ?, email = ? WHERE user_id = (SELECT user_id FROM patients WHERE patient_id = ?)`;
    db.query(userSql, [name, email, id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error', details: err });

        const patientSql = `UPDATE patients SET aadhar_number = ?, gender = ?, dob = ? WHERE patient_id = ?`;
        db.query(patientSql, [aadhar_number, gender, dob, id], (err, result) => {
            if (err) return res.status(500).json({ error: 'Database error', details: err });
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: 'Patient record not found' });
            }
            res.json({ message: 'Patient record updated successfully' });
        });
    });
});

router.delete('/patients/:id', (req, res) => {
    const { id } = req.params;

    const patientSql = `DELETE FROM patients WHERE patient_id = ?`;
    db.query(patientSql, [id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error', details: err });
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Patient record not found' });
        }

        const userSql = `DELETE FROM users WHERE user_id = (SELECT user_id FROM patients WHERE patient_id = ?)`;
        db.query(userSql, [id], (err, result) => {
            if (err) return res.status(500).json({ error: 'Database error', details: err });
            res.json({ message: 'Patient record and associated user deleted successfully' });
        });
    });
});

module.exports = router;
