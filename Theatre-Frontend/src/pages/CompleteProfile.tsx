import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const CompleteProfile: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = location.state?.user;

  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("user");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!user?.email || !phone || !role) {
      alert("All fields are required.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/complete-profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email, phone, role }),
      });

      const data = await res.json();
      if (res.ok) {
        alert("Profile completed!");
        navigate("/seats");
      } else {
        alert("Failed to complete profile: " + data.message);
      }
    } catch (error) {
      console.error("Profile completion failed", error);
      alert("An error occurred while completing the profile.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="complete-profile-container">
      <h2>Complete Your Profile</h2>
      <p>Welcome, {user?.firstName || user?.email}!</p>

      <input
        type="text"
        placeholder="Phone Number"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />

      <label>Select Role:</label>
      <select value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="user">User</option>
        <option value="ticket_person">Ticket Person</option>
        <option value="admin">Admin</option>
      </select>

      <button onClick={handleSubmit} disabled={isSubmitting}>
        {isSubmitting ? "Submitting..." : "Submit"}
      </button>
    </div>
  );
};

export default CompleteProfile;
