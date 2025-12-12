// src/pages/AdminDeleteSeat.tsx
import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DeleteSeatForm } from "./DeleteSeatForm";

export default function AdminDeleteSeat() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const deleteSeatFromBlocks = (deletedId: number) => {
    console.log("…you’d remove that from your local state…", deletedId);
    navigate("/admin/seats");
  };

  return (
    <div>
      <h1>🗑️ Delete Seat #{id}</h1>
      <DeleteSeatForm
        deletedSeatId={Number(id)}
        deleteSeatFromBlocks={deleteSeatFromBlocks}
      />
    </div>
  );
}
