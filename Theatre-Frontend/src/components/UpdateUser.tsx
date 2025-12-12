import React, { useState } from "react";
import { JSX } from "react";
import { User } from "./User";
import { UserUpdateForm } from "./UserUpdateForm";
import "../styles/UserUpdateForm.css";
import { UserSidebar } from "./UserSideBar";

interface UpdateUserProps {
  user: User;
  setUser: (updatedUser: User) => void;
}

/**
 * Component to handle user profile update with a form and backend call.
 * 
 * @param user The current user object
 * @param setUser Callback to update user state after a successful update
 * @returns JSX.Element
 */
export function UpdateUser({ user, setUser }: UpdateUserProps): JSX.Element {
    const [, setPage] = useState<"profile" | "update">("profile");
  return (
    <div className="user-profile-wrapper"> 
      {user && <UserSidebar setPage={setPage} user={user} />}
      <main className="user-profile-main">
        {/* <h2 className="update-user-title">Update Your Information</h2> */}
        <UserUpdateForm user={user} onUpdate={setUser}/>
      </main>
    </div>
  );
}
