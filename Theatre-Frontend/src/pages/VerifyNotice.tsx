import React from "react";
import { useNavigate } from "react-router-dom";
import "./VerifyNotice.css"; 

interface VerifyNoticeProps {
    onClose: () => void;
    openLoginModal: () => void;
  }
  
  const VerifyNotice: React.FC<VerifyNoticeProps> = ({ onClose, openLoginModal }) => {
    return (
        <div className="verify-notice-container">
            <h2>Verify Your Email</h2>
            <p>We've sent a verification email to your inbox. Please check your email and click the verification link to activate your account.</p>
            <p>If you don't see the email, check your spam folder.</p>
            <button
      className="go-to-login-btn"
      onClick={() => {
        onClose();         // close the verify‐notice
        openLoginModal();  // then open the login modal
      }}
    >
                Go to Login
            </button>
        </div>
    );
};


export default VerifyNotice;
