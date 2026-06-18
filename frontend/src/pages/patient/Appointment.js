import React, { useState, useEffect } from 'react';
import { TextField, Button, Grid, Typography, Alert, MenuItem, Select, InputLabel, FormControl } from '@mui/material';
import axios from 'axios';
import PatientNavbar from '../../components/PatientNavbar';
import PatientHeader from '../../components/PatientHeader';
import PatientFooter from '../../components/PatientFooter';

const Appointment = () => {
    const [formData, setFormData] = useState({
        doctor_id: '',
        patient_id: localStorage.getItem('userId') || '',
        date: '',
        time: '',
    });

    const [doctors, setDoctors] = useState([]);
    const [responseMessage, setResponseMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [selectedDoctor, setSelectedDoctor] = useState(null);

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/auth/users/doctors');
                setDoctors(response.data);
                console.log("Fetched doctors:", response.data);
            } catch (error) {
                console.error('Error fetching doctors:', error);
                setErrorMessage('Failed to load doctors list');
            }
        };

        fetchDoctors();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        console.log("Selected:", name, value); // Debug
        setFormData({ ...formData, [name]: value });
        
        if (name === 'doctor_id') {
            const selected = doctors.find(doc => doc.user_id === parseInt(value)); // Use user_id
            setSelectedDoctor(selected);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setResponseMessage('');
        setErrorMessage('');

        try {
            const response = await axios.post('http://localhost:5000/api/book-appointment', formData);
            setResponseMessage(response.data.message);
            setFormData({
                ...formData,
                date: '',
                time: ''
            });
        } catch (error) {
            setErrorMessage(error.response?.data?.error || 'An error occurred');
        }
    };

    return (
        <>
            <PatientHeader />
            <div class="container-fluid bg-primary py-5 hero-header mb-5">
        <div class="row py-3">
            <div class="col-12 text-center">
                <h1 class="display-3 text-white animated zoomIn">Book Appoinment</h1>
                <a href="" class="h4 text-white">Home</a>
                <i class="far fa-circle text-white px-2"></i>
                <a href="" class="h4 text-white">Book Appoinment</a>
            </div>
        </div>
    </div>
            <div >
                <Grid container spacing={2} justifyContent="center" alignItems="center" style={{ marginTop: '20px' }}>
                    <Grid item xs={12}>
                        {/* <Typography variant="h4" align="center">Book Appointment</Typography> */}
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <form onSubmit={handleSubmit}>
                            <FormControl fullWidth margin="normal" required>
                                <InputLabel id="doctor-select-label">Doctor</InputLabel>
                                <Select
                                    labelId="doctor-select-label"
                                    name="doctor_id"
                                    value={formData.doctor_id || ''} // Controlled value
                                    onChange={handleChange}
                                    label="Doctor"
                                >
                                    {doctors.length > 0 ? (
                                        doctors.map((doctor) => (
                                            <MenuItem key={doctor.user_id} value={doctor.user_id}> {/* Use user_id */}
                                                {doctor.name || 'Unnamed Doctor'}
                                            </MenuItem>
                                        ))
                                    ) : (
                                        <MenuItem disabled>No doctors available</MenuItem>
                                    )}
                                </Select>
                            </FormControl>
                            
                            {selectedDoctor && (
                                <Alert severity="info" style={{ marginTop: '10px', marginBottom: '10px' }}>
                                    Selected: {selectedDoctor.name || 'Doctor'}
                                </Alert>
                            )}
                            
                            <TextField
                                fullWidth
                                label="Patient ID"
                                name="patient_id"
                                value={formData.patient_id}
                                margin="normal"
                                disabled
                            />
                            <TextField
                                fullWidth
                                label="Date"
                                name="date"
                                type="date"
                                value={formData.date}
                                onChange={handleChange}
                                margin="normal"
                                InputLabelProps={{ shrink: true }}
                                required
                            />
                            <TextField
                                fullWidth
                                label="Time"
                                name="time"
                                type="time"
                                value={formData.time}
                                onChange={handleChange}
                                margin="normal"
                                InputLabelProps={{ shrink: true }}
                                required
                            />
                            <Button 
                            type="submit" 
                            variant="contained"  
                            sx={{mb:2, backgroundColor:'#dd8029d9' }}
                            fullWidth style={{ marginTop: '20px',marginBottom: '20px' }}>
                                Book Appointment
                            </Button>
                        </form>
                        {responseMessage && <Alert severity="success" style={{ marginTop: '20px' }}>{responseMessage}</Alert>}
                        {errorMessage && <Alert severity="error" style={{ marginTop: '20px' }}>{errorMessage}</Alert>}
                    </Grid>
                </Grid>
            </div>
            <PatientFooter/>
        </>
    );
};

export default Appointment;