import React from "react";
import { JSX, useState } from "react";
import { PastShows } from "./PastShows";
import "../styles/AdminInfo.css";

const ADMIN = {
  firstName: "Alaa",
  lastName: "Kirdi",
  username: "admin123",
  phoneNumber: "5140000000",
  password: "adminSecret2025!@",
  email: "admin@gmail.com"
};

/**
 * AdminInfo Component
 *
 * Displays the administrator's personal information and past shows.
 * Includes toggle functionality for showing/hiding the admin's password.
 *
 * @component
 * @returns {JSX.Element} A styled card containing admin profile details and past shows
 */
export function AdminInfo(): JSX.Element {
  /** Controls visibility of the password field */
  const [showPassword, setShowPassword] = useState(false);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

    return (
        <div className="admin-info-wrapper">
          <h2 className="section-title">Admin Personal Information</h2>
    
          <div className="admin-info-card">
            <div className="left-info">
              <img src="/admin.svg" alt="Admin Avatar" />
            </div>
    
            <div className="right-info">
              <p><strong>First Name:</strong> {user.firstName}</p>
              <p><strong>Last Name:</strong> {user.lastName}</p>
              <p><strong>Username:</strong> {user.username}</p>
              <p><strong>Phone Number:</strong> {user.phoneNumber}</p>
              <p>
                <strong>Password:</strong> {showPassword ? user.password : "*************"}
                <button
                  className="show-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "hide" : "show"}
                </button>
              </p>
              <p><strong>Email:</strong> {user.email}</p>
            </div>
          </div>
    
          {/* Past Shows section */}
          <PastShows />
        </div>
    );
}