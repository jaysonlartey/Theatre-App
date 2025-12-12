import React from "react";
import { JSX } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { User } from "./User";
import "../styles/UserSidebar.css";

/**
 * Props for the UserSidebar component.
 * @property {function} setPage - Function to change the current page ("profile" or "update").
 * @property {User} user - The user whose profile is being shown or edited.
 */
interface UserSidebarProps {
  setPage: (page: "profile" | "update") => void;
  user: User;
}

/**
 * `UserSidebar` component
 *
 * A sidebar for the user profile section with navigation buttons to view and update profile.
 * It also displays the current user's username and a static avatar icon.
 *
 * Highlights the active section based on the current URL.
 *
 * @component
 * @param {UserSidebarProps} props - The props passed to the sidebar.
 * @returns {JSX.Element} A sidebar navigation panel for user interactions.
 */
export function UserSidebar({ setPage, user }: UserSidebarProps): JSX.Element {
  const navigate = useNavigate();
  const location = useLocation();
  
  /**
   * Determines if the given path matches the current location path.
   * @param {string} path - The path to compare.
   * @returns {boolean} True if the current URL matches the path.
   */
  const isActive = (path: string) => location.pathname === path;

  return (
    <aside className="user-sidebar">
      <img src="/person-svgrepo-com.svg" alt="User Avatar" className="user-sidebar-logo" />
      <p className="user-username">@{user.username}</p>
      <nav className="sidebar-nav">
        <button
          className={`nav-item ${isActive("/user-profile") ? "active" : ""}`}
          onClick={() => {
            setPage("profile");
            navigate("/profile");
          }}
        >
          View Profile
        </button>
        <button
          className={`nav-item ${isActive("/update-profile") ? "active" : ""}`}
          onClick={() => {
            setPage("update");
            navigate("/update-profile");
          }}
        >
          Update Profile
        </button>
      </nav>
    </aside>
  );
}
