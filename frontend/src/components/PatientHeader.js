function PatientHeader() {
    const handleLogout = () => {
        // Perform logout logic here (e.g., clear user data, redirect to login page)
        localStorage.removeItem('userId'); // Clear user ID from local storage
        window.location.href = '/'; // Redirect to the home page or login page
    }
  return (
        <div>
   
        {/* Navbar Start */}
        <nav className="navbar navbar-expand-lg bg-white navbar-light shadow-sm px-5 py-3 py-lg-0">
            <a href="index.html" className="navbar-brand p-0">
            <h1 className="m-0" style={{color: '#dd8029d9'}}><i className="fa fa-kidney me-2" />Health Buddy</h1>
            </a>
            <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarCollapse">
            <span className="navbar-toggler-icon" />
            </button>
            <div className="collapse navbar-collapse" id="navbarCollapse">
            <div className="navbar-nav ms-auto py-0">
                <a href="/PatientHome" className="nav-item nav-link">Home</a>
                <a href="/Appointment" className="nav-item nav-link">Appoinment</a>
                <a href="/ViewAppointmentsPatient" className="nav-item nav-link">View Appoinment</a>
                <a href="/SettingsPatient" className="nav-item nav-link">Change Password</a>
                <a onClick={handleLogout} className="nav-item nav-link">Logout</a>
            </div>
            </div>
        </nav>
        </div>

  );
}

export default PatientHeader;