import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Login from './pages/Login';

import PatientDash from './pages/patient/PatientDash';

import Appointment from './pages/patient/Appointment';
import DoctorAvailability from './pages/patient/DoctorAvailibility';
import ViewAppointmentsPatient from './pages/patient/ViewAppointmentPatient';
import PatientHome from './pages/patient/PatientHome';
import SettingsPatient from './pages/patient/SettingsPatient';
function App() {
  return (
  <BrowserRouter>
  <Routes>
  <Route path="/" element={<Login />} />
  <Route path="/Register" element={<Register />} />
  <Route path="/Forgot-Password" element={<ForgotPassword />} />

  <Route path="/PatientDash" element={<PatientDash />} />
  <Route path="/Appointment" element={<Appointment />} />
  <Route path="/DoctorAvailability" element={<DoctorAvailability />} />
  <Route path="/ViewAppointmentsPatient" element={<ViewAppointmentsPatient />} />
  <Route path="/PatientHome" element={<PatientHome />} />
  <Route path="/SettingsPatient" element={<SettingsPatient />} />


  </Routes>  
  </BrowserRouter>
  );
}

export default App;
