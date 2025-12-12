import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AboutUs.css";  
import show1 from "../assets/show1.jpg";
import show2 from "../assets/show2.jpg";
import show3 from "../assets/show3.jpg"
import Modal from "../components/Modal";
import Register from "./Register";
import Login from "./Login";
const AboutUs: React.FC = () => {
    const navigate = useNavigate();
    const [isRegisterOpen, setIsRegisterOpen] = useState(false);
    const [isLoginOpen, setIsLoginOpen] = useState(false);

    return (
        <div className="about-us-container">
            <h1 className="season-title">Season 2025</h1>

            <div className="show-section">
                {/* <h1 className="show-title">Show 1</h1> */}
                <div className="show-container">
                    <div className="show-details">
                        <h3>About the show</h3>
                        <p>
                        Experience breathtaking performances at JAC Theatre! Our upcoming season features 
                        incredible performances, bringing timeless stories to life.
                        </p>
                       <button
                        className="buy-tickets-btn"
                        onClick={() => {
                            const token = localStorage.getItem("token");
                            if (token) {
                            navigate("/seats");
                            } else {
                                setIsRegisterOpen(true);
                            }
                        }}
                        >
                        BUY TICKETS
                        </button>

                    </div>
                    <img src={show1} alt="The Orphan Sea" className="show-img" />
                </div>
            </div>

            <div className="show-section">
                {/* <h2 className="show-title">Show 2</h2> */}
                <div className="show-container reverse">
                    <img src={show2} alt="Heathers The Musical" className="show-img" />
                    <div className="show-details">
                        <h3>About the show</h3>
                        <p>
                        Don’t miss the award-winning musical that captivated audiences worldwide. Secure 
                        your tickets now for a magical experience at JAC Theatre.
                        </p>
                        <button
                            className="buy-tickets-btn"
                            onClick={() => {
                                const token = localStorage.getItem("token");
                                if (token) {
                                navigate("/seats");
                                } else {
                                    setIsRegisterOpen(true);
                                }
                            }}
                            >
                            BUY TICKETS
                            </button>

                    </div>
                </div>
            </div>

            <div className="show-section">
                {/* <h2 className="show-title">Show 3</h2> */}
                <div className="show-container reverse">
                    <img src={show3} alt="Les Misérables" className="show-img" />
                    <div className="show-details">
                        <h3>About the show</h3>
                        <p>
                        Join us for a night of unforgettable performances. Secure 
                        your tickets now for a magical experience at JAC Theatre.
                        </p>
                        <button
                        className="buy-tickets-btn"
                        onClick={() => {
                            const token = localStorage.getItem("token");
                            if (token) {
                            navigate("/seats");
                            } else {
                                setIsRegisterOpen(true);
                            }
                        }}
                        >
                        BUY TICKETS
                        </button>

                    </div>
                </div>
            </div>
            <div className="season-links">
                <span>Season | <a href="#">2025</a> | <a href="#">2024</a> | <a href="#">2023</a></span>
            </div>

            <footer className="footer">
                <p>Contact Us</p>
            </footer>
            <Modal isOpen={isRegisterOpen} onClose={() => setIsRegisterOpen(false)}>
            <Register
                onClose={() => setIsRegisterOpen(false)} 
                openLoginModal={() => {
                setIsRegisterOpen(false);
                setIsLoginOpen(true);
                }}
            />
            </Modal>


            <Modal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)}>
            <Login
                onClose={() => setIsLoginOpen(false)} 
                openRegisterModal={() => {
                setIsLoginOpen(false);
                setIsRegisterOpen(true);
                }}
            />
            </Modal>

        </div>
    );
};

export default AboutUs;
