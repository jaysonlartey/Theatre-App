// src/pages/AdminUpdateSeat.tsx
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { UpdateSeatForm } from "./UpdateSeatForm";
import { SeatVisual } from "../types/Seat";

export default function AdminUpdateSeat() {
  // grab seatNum, not id
  const { seatNum } = useParams<{ seatNum: string }>();
  const [initialData, setInitialData] = useState<SeatVisual | null>(null);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_BACKEND_URL}/seatMap/${seatNum}`)
    .then(async r => {
      if (!r.ok) {
        const text = await r.text();
        throw new Error(text);
      }
      return r.json();
    })
      .then((data) => {
        setInitialData({
          id: data.seatNum,
          x: ((data.seatNum - 1) % 10) * 40,
          y: Math.floor((data.seatNum - 1) / 10) * 40,
          salable: data.availability,
          note: `Seat ${data.seatNum}`,
          title: `${data.seatNum}`,
        });
      })
      .catch(console.error);
  }, [seatNum]);

  if (!initialData) return <div>Loading…</div>;

  const updateSeatInBlocks = (upd: SeatVisual) => {
    console.log("…you’d merge that into your local state…", upd);
  };

  return (
    <div>
      <h1>✏️ Update Seat #{initialData.id}</h1>
      <UpdateSeatForm
        initialData={initialData}
        updateSeatInBlocks={updateSeatInBlocks}
      />
    </div>
  );
}
