import React from 'react';
import PatientNavbar from '../../components/PatientNavbar';

const PatientDash = () => {
  return (
    <div style={{ display: 'flex' }}>
      <PatientNavbar />
      <div style={{ marginLeft: '280px', padding: '20px', width: '100%' }}>
        <h1>Welcome to Admin Dashboard</h1>
        <p>Access administrative controls here.</p>
      </div>
    </div>
  );
};

export default PatientDash;
