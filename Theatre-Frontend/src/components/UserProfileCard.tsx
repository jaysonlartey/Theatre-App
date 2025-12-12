import React from "react";
import { JSX, useState } from "react";
import { User } from "./User";
import "../styles/UserProfileCard.css";

/**
 * Props expected by the UserProfileCard component.
 * @property {User} user - The user whose profile details will be displayed.
 */
interface Props {
  user: User;
}

/**
 * `UserProfileCard` component
 *
 * Renders a detailed, styled card with a user's personal and account information.
 * Provides the ability to toggle the visibility of the user's password.
 *
 * @component
 * @param {Props} props - Props passed to the component
 * @param {User} props.user - The user object containing personal info
 * @returns {JSX.Element} A visual card showing the user's profile data
 */
export function UserProfileCard({ user }: Props): JSX.Element {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="user-details-card">
      <img src="/person-svgrepo-com.svg" className="user-avatar" />
      <h2 className="details-title">User Details</h2>

      <div className="user-info">
        <p><strong>First Name:</strong> {user.firstName}</p>
        <p><strong>Last Name:</strong> {user.lastName}</p>
        <p><strong>Username:</strong> {user.username}</p>
        <p><strong>Phone Number:</strong> {user.phoneNumber}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p>
          <strong>Password:</strong> {showPassword ? user.password : "***************"}
          <button className="show-toggle" onClick={() => setShowPassword(prev => !prev)}>
            {showPassword ? "hide" : "show"}
          </button>
        </p>
      </div>
    </div>
  );
}
