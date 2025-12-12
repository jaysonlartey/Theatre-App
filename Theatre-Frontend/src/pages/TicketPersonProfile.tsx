import React from "react";
import { useNavigate } from "react-router-dom";
import "./TicketPersonProfile.css"; 

interface TicketPersonProfileProps {
  user: {
    name: string;
    email: string;
    phone: string;
    role: string;
    scannedTickets: string[]; 
  };
}

const TicketPersonProfile: React.FC<TicketPersonProfileProps> = ({ user }) => {
  const navigate = useNavigate();

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h2>Welcome to your account, {user.name}</h2>
        <h4>Role: {user.role}</h4>
      </div>
      
      <div className="profile-content">
        <div className="left-section">
          <h3>Scanned Ticket History</h3>
          <ul>
            {user.scannedTickets.length > 0 ? (
              user.scannedTickets.map((ticket, index) => <li key={index}>{ticket}</li>)
            ) : (
              <p>No tickets scanned yet.</p>
            )}
          </ul>
        </div>

        <div className="right-section">
          <h3>Personal Information</h3>
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Phone:</strong> {user.phone}</p>
          <button className="edit-btn">Edit Profile</button>
        </div>
      </div>
    </div>
  );
};

export default TicketPersonProfile;
