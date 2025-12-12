import React from "react";
import { JSX, useState } from "react";
import { UserSidebar } from "../components/UserSideBar";
import { LoadUser } from "../components/LoadUser";
import { User } from "../components/User"; // Assuming this interface exists
import "../styles/UserProfile2.css";


/**
 * `UserProfile` Component
 *
 * Main user profile page for regular users.
 * Combines a sidebar and a main section for either viewing or updating profile information.
 * 
 * - Displays the sidebar (`UserSidebar`) once a user object is available.
 * - Loads or creates the user dynamically using `LoadOrCreateUser`.
 * - Supports switching between "View Profile" and "Update Profile" modes.
 *
 * @component
 * @returns {JSX.Element} A structured user profile page layout with sidebar and main content.
 */
export function UserProfile(): JSX.Element {
  /** Current active view for the user: either "profile" or "update" */
  const [page, setPage] = useState<"profile" | "update">("profile");

  /** Stores the currently loaded user object */
  const [user, setUser] = useState<User | null>(null);
  
  return (
    <div className="user-profile-wrapper">
      {user && <UserSidebar setPage={setPage} user={user} />}
      <main className="user-profile-main">
        <LoadUser page={page} setUser={setUser} user={user} setPage={setPage} />
      </main>
    </div>
  );
}

export default UserProfile;