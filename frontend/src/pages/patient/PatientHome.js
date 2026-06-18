import PatientFooter from "../../components/PatientFooter";
import PatientHeader from "../../components/PatientHeader";

function PatientHome() {
return (
<div>
    <PatientHeader/>
<div className="container-fluid p-0">
    <div id="header-carousel" className="carousel slide carousel-fade" data-bs-ride="carousel">
        <div className="carousel-inner">
            <div className="carousel-item active">
                <img className="w-100" src="img\Premium Photo _ Friendly female doctor holding female patient's hand for encouragement and empathy_.jpg" alt="Image" />
                <div className="carousel-caption d-flex flex-column align-items-center justify-content-center">
                    <div className="p-3" style={{maxWidth: 900}}>
                        <h5 className="text-white text-uppercase mb-3 animated slideInDown">Mentural Disorders</h5>
                        <h1 className="display-1 text-white mb-md-4 animated zoomIn">Relief for heavy, painful, or irregular periods.</h1>
                    </div>
                </div>
            </div>
            <div className="carousel-item">
                <img className="w-100" src="img\Pink ribbon and stethoscope on a pink surface _ Premium Photo.jpg" alt="Image" />
                <div className="carousel-caption d-flex flex-column align-items-center justify-content-center">
                    <div className="p-3" style={{maxWidth: 900}}>
                        <h5 className="text-white text-uppercase mb-3 animated slideInDown">PCOS and Hormonal Imbalance</h5>
                        <h1 className="display-1 text-white mb-md-4 animated zoomIn">Your trusted care for PCOS and irregular cycle.</h1>
                    </div>
                </div>
            </div>
            <div className="carousel-item">
                <img className="w-100" src="img\download.jpg" alt="Image" />
                <div className="carousel-caption d-flex flex-column align-items-center justify-content-center">
                    <div className="p-3" style={{maxWidth: 900}}>
                        <h5 className="text-white text-uppercase mb-3 animated slideInDown">Pregnency & Prenatal Care</h5>
                        <h1 className="display-1 text-white mb-md-4 animated zoomIn">Caring for you and your baby with love and expertixe.</h1>
                    </div>
                </div>
            </div>
            <div className="carousel-item">
                <img className="w-100" src="img\carousel-2.jpg" alt="Image" />
                <div className="carousel-caption d-flex flex-column align-items-center justify-content-center">
                    <div className="p-3" style={{maxWidth: 900}}>
                        <h5 className="text-white text-uppercase mb-3 animated slideInDown">Gynecologic Surgeries</h5>
                        <h1 className="display-1 text-white mb-md-4 animated zoomIn">Expert surgical care with minimally invasive techniques.</h1>
                    </div>
                </div>
            </div>
        </div>
        <button className="carousel-control-prev" type="button" data-bs-target="#header-carousel" data-bs-slide="prev">
            <span className="carousel-control-prev-icon" aria-hidden="true" />
            <span className="visually-hidden">Previous</span>
        </button>
        <button className="carousel-control-next" type="button" data-bs-target="#header-carousel" data-bs-slide="next">
            <span className="carousel-control-next-icon" aria-hidden="true" />
            <span className="visually-hidden">Next</span>
        </button>
    </div>
</div>
{/* Carousel End */}
{/* About Start */}
<div className="container-fluid py-5 wow fadeInUp" data-wow-delay="0.1s">
    <div className="container">
        <div className="row g-5">
            <div className="col-lg-7">
                <div className="section-title mb-4">
                    <h5 className="position-relative d-inline-block text-primary text-uppercase" >About Us</h5>
                    <h1 className="display-5 mb-0" >Compassionate Support for Your Fertility and Health</h1>
                </div>
                <h4 className="text-body fst-italic mb-4">We promise compassionate care, personalized treatments, and unwavering support, ensuring your journey to parenthood is safe, healthy, and hopeful.</h4>
                <p className="mb-4">
                    We specialize in a wide range of women’s health services including menstrual disorder, 
                    PCOS and hormonal imbalance treatment, fertility and family planning, pregnancy and prenatal care, 
                    menopause support, cervical screenings, and gynecologic surgeries. Our team of experienced 
                    gynecologists combines modern medical expertise with a patient-first approach, ensuring you feel 
                    supported, informed, and confident at every step.</p>
                <h5 className="text-body mb-3">Your health, your comfort, and your privacy are our top priorities.</h5>
                <div className="row g-3">
                    <div className="col-sm-6 wow zoomIn" data-wow-delay="0.3s">
                        <h5 className="mb-3"><i className="fa fa-check-circle text-primary me-3" />AI-Powered Diagnostics</h5>
                        <h5 className="mb-3"><i className="fa fa-check-circle text-primary me-3" />Certified Professionals</h5>
                    </div>
                    <div className="col-sm-6 wow zoomIn" data-wow-delay="0.6s">
                        <h5 className="mb-3"><i className="fa fa-check-circle text-primary me-3" />24/7 Availability</h5>
                        <h5 className="mb-3"><i className="fa fa-check-circle text-primary me-3" />Affordable Services</h5>
                    </div>
                </div>
            </div>
            <div className="col-lg-5" style={{minHeight: 500}}>
                <div className="position-relative h-100">
                    <img className="position-absolute w-100 h-100 rounded wow zoomIn" data-wow-delay="0.9s" src="img\готовые сторис медицина.jpg" style={{objectFit: 'cover'}} />
                </div>
            </div>
        </div>
    </div>
</div>
<PatientFooter/>
</div>

);
}   

export default PatientHome;