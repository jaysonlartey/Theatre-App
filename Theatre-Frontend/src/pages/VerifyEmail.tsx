import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
interface VerifyEmailProps {
    openLoginModal: () => void;
    logout: () => void;
  }
  

const VerifyEmail: React.FC<VerifyEmailProps> = ({ openLoginModal }) => {
    const { logout } = useAuth();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [message, setMessage] = useState("Verifying your email...");

    const token = searchParams.get("token");
    useEffect(() => {
        if (!token) {
          setMessage("Invalid verification link.");
          return;
        }
      
        fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/verify?token=${token}`)
          .then(res => {
            if (!res.ok) throw new Error();
            return res.json();
          })
          .then(data => {
            if (data.message) {
              setMessage("Email verified! Redirecting to login…");
              setTimeout(() => {
                logout();                
                navigate("/", { replace: true });
                openLoginModal();
              }, 3000);
            } else {
              setMessage(data.error || "Verification failed.");
            }
          })
          
          .catch(() => {
            setMessage("An error occurred. Please try again.");
          });
      }, [token, navigate, openLoginModal, logout]);
      

    return (
        <div className="verify-email-container">
            <h2>Email Verification</h2>
            <p>{message}</p>
        </div>
    );
};

export default VerifyEmail;
