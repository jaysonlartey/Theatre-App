import React from "react";
import { useNavigate } from "react-router-dom";
import { AddUserForm } from "../components/AddUserForm";
import { User } from "../components/User";

export default function AdminAddUser() {
  const navigate = useNavigate();

  // callback we hand down into AddUserForm
  const handleAdded = (newUser: User) => {
    // e.g. redirect back to list
    navigate("/admin/users");
  };

  return (
    <div>
      <h1>Add New User</h1>
      <AddUserForm setAdded={handleAdded} />
    </div>
  );
}
