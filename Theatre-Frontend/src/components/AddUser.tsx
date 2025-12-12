import React from "react";
import { JSX, useState } from "react";
import { AddUserForm } from "./AddUserForm";
import { User } from "./User";
import { AdminSidebar } from "./AdminSidebar"; // Sidebar stays
import { useNavigate } from "react-router-dom"; 
import "../styles/AddUser.css";
interface Props{
  user: User
}
/**
 * AddUser component used in the Admin Panel to add a new user.
 *
 * - Displays a sidebar for navigation.
 * - Shows a form to add a user.
 * - Displays added user info after successful submission.
 *
 * @returns {JSX.Element} The JSX layout for the Add User admin view.
 */
export function AddUser({ user }: Props): JSX.Element {
  /** State to hold the user that was just added */
  const [added, setAdded] = useState<User>();

  /** State to control the active page in the admin sidebar */
  const [currentPage, setCurrentPage] = useState<"info" | "users">("users");
  
  const navigate = useNavigate();

  return (  
    <div className="admin-wrapper">
      <AdminSidebar currentPage={currentPage} setCurrentPage={setCurrentPage} user={user} />

      <main className="admin-main">
        <div className="form-card">
          {/* All Users Button */}
          <div className="form-header">
            <h2 className="section-title">Add New User</h2>
            <button type="button" onClick={() => navigate("/admin/users")}>
              All Users
            </button>

        </div>

        {/* Form */}
        <div className="form-section">
            <AddUserForm setAdded={setAdded} />
        </div>

        {/* Display Added User */}
        {added && (
           <div className="added-user-card">
              <h3>The added user is:</h3>
              <p><strong>First Name:</strong> {added.firstName}</p>
              <p><strong>Last Name:</strong> {added.lastName}</p>
              <p><strong>Username:</strong> {added.username}</p>
              <p><strong>Phone Number:</strong> {added.phoneNumber}</p>
              <p><strong>Email:</strong> {added.email}</p>
            </div>
        )}
        </div>
      </main>
    </div>
  );
}
