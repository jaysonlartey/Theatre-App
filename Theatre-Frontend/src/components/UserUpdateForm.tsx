import React from "react";
import { useState } from "react";
import { User } from "./User";
import "../styles/UserUpdateForm.css";

/**
 * Props for the `UserUpdateForm` component.
 */
interface UserUpdateFormProps {
  /** The current user whose information will be updated */
  user: User;
  // /**
  //  * Function to be called when the user submits updated data.
  //  * @param updatedUser - The modified user object
  //  */
  onUpdate: (updatedUser: User) => void;

}

/**
 * `UserUpdateForm` Component
 *
 * A controlled form that allows users to update their personal information.
 * Displays inputs for first name, last name, username, phone number, email, and password.
 * Includes a toggle to show/hide the password field.
 *
 * @param {UserUpdateFormProps} props - Component props containing the user and update handler
 * @returns {JSX.Element} A React component for updating user details
 */
export function UserUpdateForm({ user, onUpdate}: UserUpdateFormProps) {
  // State to hold current form data values
  // const [formData, setFormData] = useState(user);
  const [formData, setFormData] = useState({
    ...user,
    password: user.password ?? "Password123!", // or "unchanged"
    role: "user",
  });
  // State to toggle password visibility
  const [showPassword, setShowPassword] = useState(false);

  /**
   * Handles changes to input fields by updating local form state.
   *
   * @param event - The input change event
   */
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  /**
   * Handles form submission by preventing default behavior
   * and calling the provided onUpdate callback with new data.
   *
   * @param event - The form submit event
   */
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const originalUsername = JSON.parse(
      localStorage.getItem("user")!
    )?.username;

    const body = {
      ...formData,
      originalUsername,
    };
    try {
      console.log(formData);
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/users/${originalUsername}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(body),
        }
      );

      if (res.ok) {
        localStorage.setItem("user", JSON.stringify(formData));
        localStorage.setItem("username", formData.username);
        onUpdate(formData);
        alert("Updated successfully!");
      } else {
        alert("Update failed.");
      }
    } catch (error) {
      console.error("Update error:", error);
      alert("Error occurred during update.");
    }
  };

  return (
    <div className="user-profile-main">
      <form className="update-form-container" onSubmit={handleSubmit}>
        <label>First Name:</label>
        <input
          type="text"
          name="firstName"
          value={formData.firstName}
          onChange={handleChange}
        />

        <label>Last Name:</label>
        <input
          type="text"
          name="lastName"
          value={formData.lastName}
          onChange={handleChange}
        />

        <label>Username:</label>
        <input
          type="text"
          name="username"
          value={formData.username}
          onChange={handleChange}
        />

        <label>Phone Number:</label>
        <input
          type="text"
          name="phoneNumber"
          value={formData.phoneNumber}
          onChange={handleChange}
        />

        <label>Email:</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
        />

        <label>Password:</label>
        <div className="password-input-wrapper">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={formData.password}
            onChange={handleChange}
          />
          <button
            type="button"
            className="show-password-btn"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <button type="submit">Update</button>
      </form>
    </div>
  );
}
