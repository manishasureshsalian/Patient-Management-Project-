function DoctorHeader() {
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
            <h1 className="m-0 text-primary"><i className="fa fa-kidney me-2" />Easymed Appointments</h1>
            </a>
            <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarCollapse">
            <span className="navbar-toggler-icon" />
            </button>
            <div className="collapse navbar-collapse" id="navbarCollapse">
            <div className="navbar-nav ms-auto py-0">
                <a href="/DoctorHome" className="nav-item nav-link">Home</a>
                <a href="/ManageCalendar" className="nav-item nav-link">Manage Calendar</a>
                <a href="/ViewAppointment" className="nav-item nav-link">View Appoinment</a>
                <a href="/SettingsDoctor" className="nav-item nav-link">Change Password</a>
                <a onClick={handleLogout} className="nav-item nav-link">logout</a>
            </div>
            </div>
        </nav>
        </div>

  );
}

export default DoctorHeader;