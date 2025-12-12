import React from "react";
import { JSX, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/AdminSidebar.css";
import { User } from "./User";

interface AdminSidebarProps {
  currentPage: "info" | "users" | "seatmap";
  setCurrentPage: (page: "info" | "users" | "seatmap") => void;
  user: User;
}

/**
 * AdminSidebar Component
 *
 * Displays the sidebar navigation for the Admin Panel with sections for:
 * - Admin personal information
 * - User management (includes dropdown for "Add User")
 *
 * Handles routing and dropdown state.
 *
 * @component
 * @param {AdminSidebarProps} props - Props to control navigation state
 * @param {"info" | "users"} props.currentPage - The current active admin page
 * @param {(page: "info" | "users") => void} props.setCurrentPage - Callback to update the current page
 * @returns {JSX.Element} Sidebar element with navigation controls
 */
export function AdminSidebar({ currentPage, setCurrentPage, user }: AdminSidebarProps): JSX.Element {
    const navigate = useNavigate();
    const [dropdownOpen, setDropdownOpen] = useState(false); // Dropdown open state
  
     /**
     * Navigate to the Admin Personal Info page.
     * Closes the user dropdown if open.
     */
    const handleInfoClick = () => {
      setCurrentPage("info");
      navigate("/admin"); // Navigate to Admin Info page
      setDropdownOpen(false); // Close dropdown if open
    };
  
     /**
     * Toggles the visibility of the Users dropdown section.
     * Updates the current page to "users".
     */
    const handleUsersClick = () => {
      setCurrentPage("users");
      setDropdownOpen((prev) => !prev); // Toggle dropdown
      navigate("/admin/users"); // Navigate to All Users page
    };
  
  /**
   * Navigates to the Add User form.
   * Closes the dropdown after selection.
   */
    const handleAddUserClick = () => {
      navigate("/admin/users/add"); // Navigate to Add User page
      setDropdownOpen(false); // Close dropdown after clicking
    };
      const handleViewSeatmapClick = () => {
      setCurrentPage("seatmap");
      navigate("/seatMap");
    }
    return (
      <aside className="admin-sidebar">
        <img src="/admin.svg" alt="Admin avatar" className="sidebar-logo" />
        <p className="admin-name">@{user.username}</p>
        <button className="upload-btn">Upload Photo</button>
  
        <nav className="sidebar-nav">
          {/* Personal Information Button */}
          <button
            className={`nav-item ${currentPage === "info" ? "active" : ""}`}
            onClick={handleInfoClick}
          >
            Personal Information
          </button>
  
          {/* Users Dropdown */}
          <div className="nav-item-dropdown">
            <button
                className={`user-dropdown ${currentPage === "users" ? "active" : ""}`}
                onClick={handleUsersClick}
            >
                Users {dropdownOpen ? "▲" : "▼"}
            </button>
  
            {/* Dropdown content only visible when open */}
            {dropdownOpen && (
            <div className="dropdown-content">
            <button
                className="nav-subitem"
                onClick={handleAddUserClick}
            >
                  + Add User
                </button>
              </div>             
            )}
          </div>
                    <button className="nav-item" onClick={handleViewSeatmapClick}>
          View Seatmaps
        </button>
        </nav>
      </aside>
    );
}