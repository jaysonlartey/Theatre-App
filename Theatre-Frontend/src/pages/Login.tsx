import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext"; 
import "./Login.css"; 
import GoogleLogin from "./GoogleLogin";
import "./styles.css";

interface LoginProps {

  onClose: () => void;

  openRegisterModal: () => void;

  // Add existing props here if any

}


const Login: React.FC<LoginProps> = ({ onClose, openRegisterModal }) => {
  // State variables for email and password
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false); 
  // Hook for navigation
  const navigate = useNavigate();

  // Destructure login function from useAuth hook
  const { login } = useAuth();

   // Function to handle login
  const handleLogin = async () => {
     // Make a POST request to the backend login endpoint
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include"
    });
    setIsLoading(true); 
    // Parse the JSON response
    const data = await response.json();

    // Log the response for debugging
    console.log("Login response:", data); 

    // Check if the response contains a token and role
    if (data.token && data.role) {  

      localStorage.setItem("username", data.user.username);
      localStorage.setItem("user", JSON.stringify(data.user));

      await new Promise((resolve) => setTimeout(resolve, 50));
      
      // Call the login function from useAuth hook
      login(data.token, data.role); 

        // Redirect based on role
        if (data.role === "admin") {
            navigate("/admin");
        } else if (data.role === "ticket_person") {
            navigate("/scan-ticket"); 
        } else {
            navigate("/");
            onClose();
        }

        onClose();
    } else {
       // Show an alert if credentials are invalid or account doesn't exist
        alert("Invalid credentials or account doesn't exist.");
    }
    setIsLoading(false); 
};

  return (
    <div className="login-container">
             
      <div className="login-box">
      <h2>Log in</h2> 
 
        <div className="input-group">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <hr />
        </div>
        <div className="input-group">
        <input
          type={showPassword ? "text" : "password"}
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <hr />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "20px"}}className="show-password"> 
        <label>
          <input
            type="checkbox"
            checked={showPassword}
            onChange={() => setShowPassword(!showPassword)}
          /> Show Password
        </label>
        </div>
      </div>
        <button className="sign-in-button" onClick={handleLogin}  disabled={isLoading}>
        {isLoading ? "Logging in..." : "Sign In"}
        </button>
        <button
          className="register-button"
          onClick={() => {
            onClose();         
            openRegisterModal(); 
          }}
        >
          Sign up 
        </button>

          {/* Forgot Password Link */}
          <p
            style={{ marginTop: "20px" }}
            className="forgot-password"
            onClick={() => {
              onClose(); 
              navigate("/forgot-password"); 
            }}
          >
            Forgot your password?
          </p>


        <div className="divider">
          <span>Access quickly</span>
          <hr />
        </div>   
       
        <div className="google-login">
          <GoogleLogin />
        </div>  
      </div>
      </div>
  );
};

export default Login;
