import React from "react";
import { Seat } from "../types/Seat";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

function SeatDetailPage() {
  const { seatNum } = useParams<{ seatNum: string }>();
  const [seat, setSeat] = useState<Seat | null>(null);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_BACKEND_URL}/seatMap/${seatNum}`)
      .then(res => res.json())
      .then(setSeat)
      .catch(console.error);
  }, [seatNum]);

  if (!seat) return <p>Loading…</p>;
  return (
    <div>
      <h1>Seat #{seat.seatNum}</h1>
      <p>Price: ${seat.price}</p>
      <p>Available: {seat.availability ? "Yes" : "No"}</p>
    </div>
  );
}
export default SeatDetailPage;
