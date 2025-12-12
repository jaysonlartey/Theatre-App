// src/pages/AdminAddSeat.tsx
import React, { useState } from "react";
import { AddSeatForm } from "./AddSeatForm";
import { SeatVisual } from "../types/Seat";

export default function AdminAddSeat() {
  const [blocks, setBlocks] = useState<SeatVisual[]>([]);
  const nextSeatNum = blocks.length + 1;
  const addSeatToBlocks = (s: SeatVisual) => setBlocks((b) => [...b, s]);

  return (
    <div>
      <h1>🪑 Add a Seat</h1>
      <AddSeatForm
        nextSeatNum={nextSeatNum}
        addSeatToBlocks={addSeatToBlocks}
      />
      {/* maybe render a preview of `blocks` here */}
    </div>
  );
}
