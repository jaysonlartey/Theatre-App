import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const AdminSeatMapList: React.FC = () => {
  const [seatMapIds, setSeatMapIds] = useState<number[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${import.meta.env.VITE_BACKEND_URL}/seatMap/map/list`)
      .then((res) => res.json())
      .then((data) => setSeatMapIds(data))
      .catch((err) => console.error("Error fetching seat maps", err));
  }, []);

  return (
    <div style={{ padding: "2rem" }}>
      <h2 color="black">Select a Seat Map</h2>
      {seatMapIds.map((id) => (
        <button
          key={id}
          onClick={() => navigate(`/seatMap/${id}`)}
          style={{ margin: "1rem" }}
        >
          Seat Map #{id}
        </button>
      ))}
      <button
        onClick={async () => {
          const newId = Math.max(0, ...seatMapIds) + 1;
          for (let i = 1; i <= 3; i++) {
            await fetch(`${import.meta.env.VITE_BACKEND_URL}/seatMap`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                seatNum: i,
                price: 10,
                availability: true,
                seatMapId: newId,
              }),
            });
          }
          navigate(`/seatMap/${newId}`);
        }}
        style={{ display: "block", marginTop: "2rem" }}
      >
        + Add New Seat Map
      </button>
    </div>
  );
};

export default AdminSeatMapList;