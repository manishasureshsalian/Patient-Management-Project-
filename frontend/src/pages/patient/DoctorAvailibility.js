import React, { useState, useEffect } from 'react';
import { Grid, Typography, Alert, MenuItem, Select, InputLabel, FormControl } from '@mui/material';
import axios from 'axios';
import PatientNavbar from '../../components/PatientNavbar';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

const DoctorAvailability = () => {
    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState('');
    const [events, setEvents] = useState([]);
    const [errorMessage, setErrorMessage] = useState('');
    const [calendarView, setCalendarView] = useState('dayGridMonth'); // Default to month view

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/check-doctor-availability');
                setDoctors(response.data.doctors);
            } catch (error) {
                console.error('Error fetching doctors:', error);
                setErrorMessage('Failed to load doctors');
            }
        };

        fetchDoctors();
    }, []);

    const handleDoctorChange = async (e) => {
        const doctorId = e.target.value;
        setSelectedDoctor(doctorId);
        setEvents([]);

        if (!doctorId) {
            return;
        }

        try {
            const response = await axios.get('http://localhost:5000/api/check-doctor-availability', {
                params: { doctor_id: doctorId },
            });
            
            // Process events to only show "Available" status
            const filteredEvents = response.data.events
                .filter(event => event.title === 'Available')
                .map(event => ({
                    ...event,
                    display: 'background', // Makes the event appear as a colored background
                    backgroundColor: '#28a745', // Green color for available
                    title: 'Available' // Ensure title is always "Available"
                }));
            
            setEvents(filteredEvents);
            setErrorMessage('');
        } catch (error) {
            console.error('Error fetching doctor availability:', error);
            setErrorMessage('Failed to load doctor availability');
        }
    };

    // Custom render function for calendar events
    const renderEventContent = (eventInfo) => {
        return (
            <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center',
                height: '100%', 
                width: '100%',
                padding: '4px',
                color: 'white',
                backgroundColor: '#28a745',
                borderRadius: '4px',
                fontWeight: 'bold'
            }}>
                Available
            </div>
        );
    };

    const handleEventClick = (clickInfo) => {
        const event = clickInfo.event;
        const doctorName = doctors.find(d => d.doctor_id === parseInt(selectedDoctor))?.name;
        
        alert(
            `Doctor: Dr. ${doctorName}\n` +
            `Status: Available\n` +
            `Date: ${event.start.toLocaleDateString()}\n` +
            `Time: ${event.start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ` +
            `${event.end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}\n` +
            `${event.extendedProps.description ? `Description: ${event.extendedProps.description}` : ''}`
        );
    };

    return (
        <>
            <PatientNavbar />
            <div style={{ marginLeft: '280px', padding: '20px', width: 'calc(100% - 280px)' }}>
                <Grid container spacing={2} justifyContent="center" alignItems="center" style={{ marginTop: '20px' }}>
                    <Grid item xs={12}>
                        <Typography variant="h4" align="center">Check Doctor Availability</Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth margin="normal" required>
                            <InputLabel id="doctor-select-label">Select Doctor</InputLabel>
                            <Select
                                labelId="doctor-select-label"
                                value={selectedDoctor}
                                onChange={handleDoctorChange}
                                label="Select Doctor"
                            >
                                <MenuItem value="">Select a Doctor</MenuItem>
                                {doctors.length > 0 ? (
                                    doctors.map((doctor) => (
                                        <MenuItem key={doctor.doctor_id} value={doctor.doctor_id}>
                                            {`${doctor.name} (${doctor.specialization || 'No specialization'})`}
                                        </MenuItem>
                                    ))
                                ) : (
                                    <MenuItem disabled>No doctors available</MenuItem>
                                )}
                            </Select>
                        </FormControl>
                        {errorMessage && <Alert severity="error" style={{ marginTop: '20px' }}>{errorMessage}</Alert>}
                    </Grid>
                    <Grid item xs={12}>
                        {selectedDoctor && (
                            <>
                                <div style={{ margin: '20px 0' }}>
                                    <FullCalendar
                                        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                                        initialView={calendarView}
                                        events={events}
                                        headerToolbar={{
                                            left: 'prev,next today',
                                            center: 'title',
                                            right: 'dayGridMonth,timeGridWeek'
                                        }}
                                        views={{
                                            dayGridMonth: {
                                                eventContent: (arg) => {
                                                    return {
                                                        html: '<div class="fc-event-available">Available</div>'
                                                    };
                                                }
                                            }
                                        }}
                                        eventClick={handleEventClick}
                                        dayMaxEvents={1} // Limit displayed events per day
                                        eventTimeFormat={{
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            hour12: true
                                        }}
                                        height="auto"
                                        contentHeight={800}
                                        eventColor="#28a745"
                                        eventTextColor="#ffffff"
                                        displayEventTime={false} // Hide event time in month view
                                        eventDisplay="block" // Display as blocks
                                        viewDidMount={(view) => setCalendarView(view.view.type)}
                                    />
                                </div>
                                <style jsx="true">{`
                                    .fc-event-available {
                                        background-color: #28a745;
                                        color: white;
                                        padding: 4px 8px;
                                        border-radius: 4px;
                                        font-weight: bold;
                                        text-align: center;
                                        display: block;
                                        margin: 2px 0;
                                    }
                                    
                                    .fc-daygrid-event {
                                        white-space: normal !important;
                                        align-items: center;
                                    }
                                    
                                    .fc-day-today {
                                        background-color: rgba(255, 220, 40, 0.15) !important;
                                    }
                                    
                                    .fc-event-time {
                                        display: none;
                                    }
                                `}</style>
                            </>
                        )}
                    </Grid>
                </Grid>
            </div>
        </>
    );
};

export default DoctorAvailability;