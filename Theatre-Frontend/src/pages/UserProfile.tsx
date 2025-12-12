import React, { useState, useEffect } from "react";
import { useNavigate, Link} from "react-router-dom";
import "./UserProfile.css";

interface UserProfileProps {
  user: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: string; 
  };
}

const UserProfile: React.FC<UserProfileProps> = ({ user }) => {
  return (
      <div className="profile-container">
          <div className="profile-header">
              <h2>Welcome to your account, {user.name}</h2>
          </div>
          
          <div className="profile-content">
              <div className="left-section">
                  <h3>Bought Tickets</h3>
                  <ul>
                      <li>Lorem ipsum dolor sit x 1</li>
                      <li>Lorem ipsum dolor sit x 45</li>
                  </ul>

                  <h3>Payment History</h3>
                  <p>...</p>

                  {user.role === "admin" && ( 
                      <div>
                          <h3 style={{ color: "blue" }}>Admin Options</h3>
                          <ul>
                              <li><Link to="/create-show">Create a show</Link></li>
                              <li><Link to="/create-seat-map">Create a seat map</Link></li>
                              <li><Link to="/create-free-tickets">Create free tickets</Link></li>
                          </ul>
                      </div>
                  )}

                  <button className="delete-btn">Delete Account</button>
              </div>

              <div className="right-section">
                  <h3>Personal Information</h3>
                  <p><strong>Name:</strong> {user.name}</p>
                  <p><strong>Email:</strong> {user.email}</p>
                  <p><strong>Phone:</strong> {user.phone}</p>
                  <p><strong>Password:</strong> ************</p>
                  <button className="edit-btn">Edit</button>
              </div>
          </div>
      </div>
  );
};
export default UserProfile;