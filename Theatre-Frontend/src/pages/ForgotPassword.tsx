import React, { useState } from "react";
import "./ForgotPassword.css";

const ForgotPassword: React.FC = () => {

  const [email, setEmail] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  const handleForgotPassword = async () => {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();
    setMessage(data.message || "Something went wrong, try again.");
};


return (
  <div className="forgot-password-container">
    <div className="forgot-password-box">
      <h2>Forgot Password</h2>
      <p className="instruction-text">
        Enter your email address and we’ll send you a link to reset your password.
      </p>
      <input 
        type="email" 
        placeholder="Enter your email" 
        value={email} 
        onChange={(e) => setEmail(e.target.value)} 
      />
      <button onClick={handleForgotPassword}>Send Reset Link</button>
      {message && <p className="response-message">{message}</p>}
    </div>
  </div>
);
};
export default ForgotPassword;
