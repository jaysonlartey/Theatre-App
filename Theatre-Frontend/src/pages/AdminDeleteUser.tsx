import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DeleteButton } from "../components/DeleteButton";

export default function AdminDeleteUser() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const handleConfirmDelete = () => {
    fetch(`${import.meta.env.VITE_BACKEND_URL}/users/${id}`, { method: "DELETE" })
      .then(() => navigate("/admin/users"))
      .catch(console.error);
  };

  return (
    <div>
      <h1>Delete User #{id}</h1>
      <DeleteButton onConfirmDelete={handleConfirmDelete} label="Delete User" />
    </div>
  );
}
