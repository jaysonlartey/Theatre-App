import React from "react";
import { useNavigate } from "react-router-dom";
import "./AdminProfile.css";

const AdminProfile = ({ user }) => {
  const navigate = useNavigate();

  const handleCreateShow = () => navigate("/admin/create-show");
  const handleCreateSeatMap = () => navigate("/admin/create-seat-map");
  const handleCreateFreeTickets = () => navigate("/admin/create-free-tickets");
  const handleEditProfile = () => navigate("/edit-profile");
  const handleDeleteAccount = () => {
    const confirmDelete = window.confirm("Are you sure you want to delete your account?");
    if (confirmDelete) {
      alert("Account deleted successfully."); 
      navigate("/logout");
    }
  };

  return (
    <div className="admin-profile-container">
      <div className="profile-header">
        <h2>Welcome to your admin account, {user.name}</h2>
      </div>
      
      <div className="profile-content">
        <div className="left-section">
          <h3>Bought Tickets</h3>
          <p>...</p>
          <h3>Payment History</h3>
          <p>...</p>
          <h3 className="admin-options">Admin Options</h3>
          <ul>
            <li onClick={handleCreateShow}>Create a show</li>
            <li onClick={handleCreateSeatMap}>Create a seat map</li>
            <li onClick={handleCreateFreeTickets}>Create free tickets</li>
          </ul>
          <button className="delete-btn" onClick={handleDeleteAccount}>Delete Account</button>
        </div>

        <div className="right-section">
          <h3>Personal Information</h3>
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Phone:</strong> {user.phone}</p>
          <p><strong>Password:</strong> ************</p>
          <button className="edit-btn" onClick={handleEditProfile}>Edit</button>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
