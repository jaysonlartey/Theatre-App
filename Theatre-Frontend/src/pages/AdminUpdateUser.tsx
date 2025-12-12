// src/pages/AdminUpdateUser.tsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { UserUpdateForm } from "../components/UserUpdateForm";
import { User } from "../components/User";

export default function AdminUpdateUser() {
  // pull username, not id
  const { username } = useParams<{ username: string }>();
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!username) return;
    fetch(`${import.meta.env.VITE_BACKEND_URL}/users/${username}`)
    .then(r => {
        if (!r.ok) throw new Error("User not found");
        return r.json();
      })
      .then(u => setUser(u))
      .catch(err => {
        console.error(err);
        navigate("/admin/users", { replace: true });
      });
  }, [username, navigate]);

  if (!user) return <p>Loading…</p>;

  const handleUpdate = (updated: User) => {
    fetch(`${import.meta.env.VITE_BACKEND_URL}/users/${username}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    })
      .then(() => navigate("/admin/users"))
      .catch(console.error);
  };

  return (
    <div>
      <h1>Update {user.username}</h1>
      <UserUpdateForm user={user} onUpdate={handleUpdate} />
    </div>
  );
}
