import React from "react";
import { JSX, useEffect } from "react";
import { User } from "./User";
import { UpdateUser } from "./UpdateUser";
import { UserProfileCard } from "./UserProfileCard";
import "../styles/UserProfile2.css";

interface LoadUserProps {
  /** Current view state (either 'profile' or 'update') */
  page: "profile" | "update";

  /** User object representing the current user */
  user: User | null;

  /** Callback to update user state after load or update */
  setUser: (user: User) => void;

  /** Optional callback to switch between views */
  setPage?: (page: "profile" | "update") => void;
}


export function LoadUser({
  page,
  user,
  setUser,
  
}: LoadUserProps): JSX.Element {
  const username = localStorage.getItem("username");
  console.log("username in LoadUser:", user); // debug
  if (!username) return <p>Error: Username not found</p>; // Fail fast

  useEffect(() => {
    async function loadUser() {
      console.log("going through useEffect");
      try {
        if (!username) {
          console.warn("Username not found in localStorage");
          return;
        }
        console.log("Username from localStorage:", username);

        const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/users/${username}`);
        if (!res.ok) throw new Error("User not found.");
        const data = await res.json();
        console.log(data);
        setUser(data);
      } catch (err) {
        console.error("Failed to load user:", err);
      }
    }

    if (!user) {
      loadUser();
    }
  }, [user, setUser, username]);

  if (!user) return <p>Loading user profile...</p>;

  return page === "profile" ? (
    <UserProfileCard user={user} />
  ) : (
    <UpdateUser user={user} setUser={setUser} />
  );
}