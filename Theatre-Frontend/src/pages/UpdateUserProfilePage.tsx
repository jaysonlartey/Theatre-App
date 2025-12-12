import React from "react";
import { JSX, useEffect, useState } from "react";
import { UserSidebar } from "../components/UserSideBar";
import { UserUpdateForm } from "../components/UserUpdateForm";
import { User } from "../components/User";

/**
 * `UpdateUserProfilePage` Component
 *
 * Loads and allows the update of a user's profile.
 * After a successful update, the updated user info is passed to the sidebar.
 *
 * @returns {JSX.Element} The update user profile page.
 */
export function UpdateUserProfilePage(): JSX.Element {
  const [user, setUser] = useState<User | null>(null);
  
  // Load the current user from backend
  useEffect(() => {
    async function loadUser() {
      try {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/users/testuser123`);
        if (response.ok) {
          const data = await response.json();
          setUser(data);
        } else {
          console.error("Failed to load user profile");
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    }

    loadUser();
  }, []);

  /**
   * Update handler - sends updated data to backend and reflects it in the state.
   * @param updatedUser - User object with new details
   */
  const handleUpdate = async (updatedUser: User) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/users/${user?.username}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedUser),
      });
  
      const responseText = await response.text();
  
      if (!response.ok) {
        if (responseText.includes("username")) {
          alert("Failed to update: Username is already taken.");
        } else if (responseText.includes("Missing")) {
          alert("Failed to update: One or more required fields are missing.");
        } else {
          alert("Failed to update profile: " + responseText);
        }
        
        return;
      }
      
      const newUser = JSON.parse(responseText);
      setUser(newUser); // This sets the new username 
      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Error updating user:", error);
      alert("Error updating profile. Please try again later.");
    }
  };
  

  if (!user) return <p>Loading...</p>;

  return (
    <div className="user-profile-wrapper">
      {/* Sidebar reflects the user data */}
      <UserSidebar user={user} setPage={() => {}} />
      <main className="user-profile-main">
        <UserUpdateForm user={user} onUpdate={handleUpdate} />
      </main>
    </div>
  );
}
