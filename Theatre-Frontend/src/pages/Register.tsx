import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext"; 
import GoogleLogin from "./GoogleLogin";
import "./Register.css"; 
import "./styles.css";
interface RegisterProps {
    onClose: () => void;
    openLoginModal?: () => void;
  }
const Register: React.FC<RegisterProps> = ({   onClose, openLoginModal }) => {
     // State variables for user registration details
    const [firstname, setFirstname] = useState<string>("");
    const [lastname, setLastname] = useState<string>("");
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [phone, setPhone] = useState<string>("");
    const [role, setRole] = useState<string>("user");
    const [isLoading, setIsLoading] = useState<boolean>(false); 
    const [showPassword, setShowPassword] = useState<boolean>(false);

     // Hook for navigation
    const navigate = useNavigate();

    // Destructure login function from useAuth hook
    const { login } = useAuth();

     // Function to handle user registration
    const handleRegister = async () => {
        if (!firstname || !lastname || !email || !password || !phone) {
            alert("All fields are required!");
            return;
        }

        // Set loading state to true
        setIsLoading(true); 

        try {
               // Check if user already exists
            const checkResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/check-user`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const checkData = await checkResponse.json();
            if (checkResponse.ok && checkData.exists) {
                alert("User already exists. Please log in.");
                navigate("/login");
                return;
            }

             // Register the new user
                const registerResponse = await fetch(
                     `${import.meta.env.VITE_BACKEND_URL}/auth/register`,
                    {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                    firstName: firstname,
                    lastName: lastname,
                    email,
                    password,
                    phone,
                    role,
                    }),
                }
          );

            const registerData = await registerResponse.json();
            
               // Check if registration was successful
            if (registerResponse.ok) {
                onClose(); 
                navigate("/verify-notice"); 
                 // Call the login function from useAuth hook
                login(registerData.token, registerData.role);
            } else {
                alert(registerData.message || "Registration failed.");
            }
        } catch (error) {
            console.error("Registration failed:", error);
            alert("Something went wrong. Please try again.");
        } finally {
            setIsLoading(false); 
        }
    };

    return (
        <div className="register-container">
             
            <div className="register-box">   
            <h2>Sign up</h2>            
                <input type="text" placeholder="First Name" onChange={(e) => setFirstname(e.target.value)} />
                <input type="text" placeholder="Last Name" onChange={(e) => setLastname(e.target.value)} />
                <input type="email" placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
                <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                onChange={(e) => setPassword(e.target.value)}
                />
                <label>
                <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={() => setShowPassword(!showPassword)}
                /> Show Password
                </label>
                <input type="text" placeholder="Phone Number" onChange={(e) => setPhone(e.target.value)} />
                
                {/* Role Selection Dropdown */}
                <label>Select Role:</label>
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="user">User</option>
                    <option value="ticket_person">Ticket Person</option>
                    <option value="admin">Admin</option>
                </select>

                {/* Show Loading Indicator */}
                <button 
                    className="register-button" 
                    onClick={handleRegister} 
                    disabled={isLoading}
                >
                    {isLoading ? "Registering..." : "Sign Up"}
                </button>

                <div className="divider_2">
                    <span>Access quickly</span>
                </div>
                <div className="google-login">
                    <GoogleLogin />
                </div>  
                <p className="login-link">Have an account? <span onClick={openLoginModal}>Log in</span></p>
            </div>
        </div>
    );
};

export default Register;
