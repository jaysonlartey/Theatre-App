import React from "react";
import { JSX, useState } from "react";
import { DeleteButton } from "./DeleteButton";
import "../styles/UserDetailsCard.css";

/**
 * Represents a user object with optional and required fields.
 */
interface User {
  /** First name of the user (optional) */
  firstName?: string;

  /** Last name of the user (optional) */
  lastName?: string;

  /** Unique username (required) */
  username: string;

  /** User's phone number (optional) */
  phoneNumber?: string;

  /** User's email address (optional) */
  email?: string;

  /** User's password (optional) */
  password?: string;
}

/**
 * Props for the UserDetailsCard component.
 */
interface UserDetailsCardProps {
  /** The user object to display */
  user: User;

  /** Callback function triggered when deleting a user */
  onDelete: () => Promise<Response>;

  /** Callback function triggered to go back to the previous view */
  onBack: () => void;
}

/**
 * Displays detailed information about a user inside a styled card.
 * Includes the ability to toggle password visibility and delete the user.
 *
 * @param {UserDetailsCardProps} props - The properties passed to the component.
 * @returns {JSX.Element} A JSX element rendering the user's details.
 */
export function UserDetailsCard({
  user,
  onDelete,
  onBack,
}: UserDetailsCardProps): JSX.Element {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="user-details-card">
      <img src="/person-svgrepo-com.svg" alt="User Icon" className="user-details-icon" />
      <h2 className="details-title">User Details</h2>

      <div className="user-info">
        <p><strong>First Name:</strong> {user.firstName || "Not Provided"}</p>
        <p><strong>Last Name:</strong> {user.lastName || "Not Provided"}</p>
        <p><strong>Username:</strong> {user.username || "Not Provided"}</p>
        <p><strong>Phone Number:</strong> {user.phoneNumber || "Not Provided"}</p>
        <p><strong>Email:</strong> {user.email || "Not Provided"}</p>
        <p>
          <strong>Password:</strong> {showPassword ? user.password || "Not Provided" : "**************"}
          <button
            className="show-toggle"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "hide" : "show"}
          </button>
        </p>
      </div>

      <div className="details-actions">
        <button className="back-btn" onClick={onBack}>
          ← Back to All Users
        </button>

        <DeleteButton onConfirmDelete={onDelete} label="Delete This User" />
      </div>
    </div>
  );
}
