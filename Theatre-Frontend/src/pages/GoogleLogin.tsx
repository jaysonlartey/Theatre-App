import React, { useEffect } from "react";

// Extend the Window interface to include the google property
declare global {
  interface Window {
    google: any;
  }
}
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const GoogleLogin: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  // This is the function that handles Google's response
  async function handleGoogleSignIn(response: any) {
    const idToken = response.credential;

    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: idToken }),
      });

      const data = await res.json();

      if (res.ok) {
        if (data.requiresProfileCompletion) {
          login(data.token, ""); 
          navigate("/complete-profile", { state: { user: data.user } }); 
        } else {
          login(data.token, data.role);
          if (data.role === "admin") navigate("/admin-dashboard");
          else if (data.role === "ticket_person") navigate("/scan-ticket");
          else navigate("/seats");
        }  
      } else {
        alert("Google login failed: " + data.error);
      }
    } catch (err) {
      console.error("Login failed", err);
      alert("Something went wrong logging in with Google.");
    }
  }

  useEffect(() => {
    if (window.google) {
      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID!,
        callback: handleGoogleSignIn,
      });

      window.google.accounts.id.renderButton(
        document.getElementById("google-signin-button")!,
        {
          theme: "outline",
          size: "large",
          type: "standard",
          text: "continue_with",
          shape: "pill",
        }
      );
    }
  }, []);

  return <div id="google-signin-button" style={{ marginTop: "1rem" }}></div>;
};

export default GoogleLogin;
