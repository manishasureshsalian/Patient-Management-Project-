import React, { useState, useEffect } from 'react';
import { Grid, Typography, Alert, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import axios from 'axios';
import PatientNavbar from '../../components/PatientNavbar';
import PatientHeader from '../../components/PatientHeader';
import PatientFooter from '../../components/PatientFooter';

const ViewAppointmentsPatient = () => {
    const [appointments, setAppointments] = useState([]);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        const fetchAppointments = async () => {
            const patientId = localStorage.getItem('userId'); // Get patient ID from localStorage
            if (!patientId) {
                setErrorMessage('Patient ID not found in localStorage');
                return;
            }

            try {
                const response = await axios.post('http://localhost:5000/api/view-appointments', {
                    patient_id: patientId, // Send patient_id in the request body
                });
                setAppointments(response.data.appointments);
            } catch (error) {
                console.error('Error fetching appointments:', error);
                setErrorMessage(error.response?.data?.error || 'Failed to fetch appointments');
            }
            
        };

        fetchAppointments();
    }, []);

    return (
        <>
            <PatientHeader />
            <div class="container-fluid bg-primary py-5 hero-header mb-5">
        <div class="row py-3">
            <div class="col-12 text-center">
                <h1 class="display-3 text-white animated zoomIn">View Appoinments</h1>
                <a href="" class="h4 text-white">Home</a>
                <i class="far fa-circle text-white px-2"></i>
                <a href="" class="h4 text-white">View Appoinments</a>
            </div>
        </div>
    </div>
            <div>
                <Grid container spacing={2} justifyContent="center" alignItems="center" style={{ marginTop: '20px' }}>
                    {/* <Grid item xs={12}>
                        <Typography variant="h4" align="center">Your Appointments</Typography>
                    </Grid> */}
                    <Grid item xs={12}>
                        {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
                        {appointments.length > 0 ? (
                            <TableContainer component={Paper} style={{ marginTop: '20px',marginBottom: '20px' }}>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Appointment ID</TableCell>
                                            <TableCell>Date</TableCell>
                                            <TableCell>Time</TableCell>
                                            <TableCell>Status</TableCell>
                                            <TableCell>Doctor Name</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {appointments.map((appointment) => (
                                            <TableRow key={appointment.Appointment_id}>
                                                <TableCell>{appointment.Appointment_id}</TableCell>
                                                <TableCell>
                                                    {new Date(appointment.Date).toLocaleDateString('en-GB')}
                                                </TableCell>
                                                <TableCell>{appointment.time}</TableCell>
                                                <TableCell>{appointment.Status}</TableCell>
                                                <TableCell>{appointment.Doctor_name}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        ) : (
                            <Typography variant="body1" align="center" style={{ marginTop: '20px',marginBottom: '20px' }}>
                                No appointments found.
                            </Typography>
                        )}
                    </Grid>
                </Grid>
            </div>
            <PatientFooter/>
        </>
    );
};

export default ViewAppointmentsPatient;