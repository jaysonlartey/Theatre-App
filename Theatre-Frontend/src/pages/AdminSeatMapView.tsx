/**
 * SeatMapView.tsx
 * Renders and manages the interactive seat map, including CRUD operations for seats.
 */
import { useParams, useNavigate } from "react-router-dom";
import React, { useEffect, useRef, useState } from "react";
import { AddSeatForm } from "./AddSeatForm";
import { MovedSeat, Seat, SeatMapArray, SeatVisual } from "../types/Seat";
import { Seatmap } from "@alisaitteke/seatmap-canvas-react";
import { UpdateSeatForm } from "./UpdateSeatForm";
import { DeleteSeatForm } from "./DeleteSeatForm";
import "./style.css";
type SeatClickEvent = {
  isSelected: () => boolean;
  item: { salable: boolean };
  select: () => void;
  unSelect: () => void;
};

/**
 * SeatMapView component: 
 * Fetches, displays, and updates an interactive seat map. 
 * Supports adding, updating, and deleting seats visually and in the database.
 *
 * @component
 * @example
 * return (
 *   <SeatMapView />
 * );
 */
const AdminSeatMapView: React.FC = () => {
  const seatmapRef = useRef<InstanceType<typeof Seatmap> | null>(null);
  const [blocks, setBlocks] = useState<SeatMapArray[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSeat, setSelectedSeat] = useState<SeatVisual | null>(null);
  const [showSeatModal, setShowSeatModal] = useState(false);
  const [, setClickCount] = useState(0);
  const [clickTimeout, setClickTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);
  const { id } = useParams();
  const seatMapId = parseInt(id || "1");
  const navigate = useNavigate();
 /**
  * When adding a seat, either sets the seat id as the next available number 
  * or the amount of seats + 1
  * @param seats - The array of seats to be displayed
  * @returns seat id to be set to added seat
  */
  const getNextSeatNum = (seats: SeatVisual[]) => {
  // Sort the seat numbers in ascending order
  const seatNumbers = seats.map(seat => seat.id).sort((a, b) => a - b);

  // Find the first missing seat number
  for (let i = 1; i <= seatNumbers.length; i++) {
    if (!seatNumbers.includes(i)) {
      return i;
    }
  }

  // If no gaps, return the next number after the last seat
  return seatNumbers.length + 1;
};
  
  
  // Visual style and interaction config for the seat map( from a npm package)
  const config = {
    legend: false,
    zoom: false,
    drag: false,
    style: {
      seat: {
        hover: "#8fe100",
        color: "#f0f7fa",
        selected: "#8fe100",
        check_icon_color: "#fff",
        not_salable: "#0088d3",
        focus: "#8fe100",
      },
      legend: {
        font_color: "#3b3b3b",
        show: true,
      },
      block: {
        title_color: "#fff",
      },
    },
  };
  /**
   * Fetches seats from backend on mount and populates the visual blocks.
   * @async
   */
  useEffect(() => {
    const fetchSeats = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/seatMap`, {
          method: "GET",
        });
        const data: Seat[] = await response.json();
        const filteredSeats = data.filter(seat => seat.seatMapId === seatMapId);
        // const sortedData = data.sort((a, b) => a.seatNum - b.seatNum);

        const seatVisuals: SeatVisual[] = filteredSeats.map((seat, index) => ({
          id: seat.seatNum,
          x: (index % 10) * 40,
          y: Math.floor(index / 10) * 40,
          salable: seat.availability,
          note: "General",
          title: `${seat.seatNum}`,
          price: seat.price,
        }));
while (seatVisuals.length < 3) {
  seatVisuals.push({
    id: 1000 + seatVisuals.length,
    x: seatVisuals.length * 40,
    y: Math.floor(seatVisuals.length / 10) * 40,
    salable: true,
    note: "Padding",
    title: "",
    price: 10,
  });
}
        setBlocks([
          {
            seatMapId: seatMapId,
            seats: seatVisuals,
          },
        ]);
      } catch (error) {
        console.error("Failed to fetch seats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSeats();
  }, []);
  /**
   * Handles when a user clicks on a seat.
   * @param seat - The clicked seat's event data.
   */
  const seatClick = (seat: SeatClickEvent & { item: { id: number; salable: boolean; } }) => {
    // Track click count for double-click detection
    setClickCount((prev) => {
      const newCount = prev + 1;
  
      if (newCount === 2) {
        if (clickTimeout) clearTimeout(clickTimeout);
        setClickCount(0);
        openSeatModal(seat.item.id); // Open modal on double-click
      } else {
        const timeout = setTimeout(() => {
          setClickCount(0);
        }, 300); // resets after 300ms if no second click
        setClickTimeout(timeout);
      }
  
      return newCount;
    });
  
    // only toggle selection if seat is available
    if (seat.item.salable) {
      if (!seat.isSelected()) {
        seat.select(); // Select available seats
      } else {
        seat.unSelect(); // Deselect available seats
      }
    }
  };
    /**
   * Opens a modal for seat details upon a double-click.
   * @param seatId - The ID of the seat to open in the modal.
   */
  const openSeatModal = async (seatId: number) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/seatMap/${seatMapId}?seat=${seatId}`);
      if (!response.ok) throw new Error("Failed to fetch seat info");
  
      const seatData: Seat = await response.json();
  
      const seatVisual: SeatVisual = {
        id: seatData.seatNum,
        x: 0,
        y: 0,
        salable: seatData.availability,
        note: "General",
        title: `${seatData.seatNum}`,
        price: seatData.price,
      };
  
      setSelectedSeat(seatVisual);
      setShowSeatModal(true);
    } catch (err) {
      console.error("Error fetching seat:", err);
    }
  };
  
  
    /**
   * Adds a new seat to both state and the seat map.
   * @param seatVisual - Visual representation of the new seat.
   */
  const addSeatToBlocks = (seatVisual: SeatVisual) => {
    const updatedSeats = [...(blocks[0]?.seats || []), seatVisual];
  
    const updatedBlocks = [
      {
        seatMapId: seatMapId,
        seats: updatedSeats,
      },
    ];
  
    setBlocks(updatedBlocks);
  
    if (seatmapRef.current?.replaceData) {
      // re-rendering seats
      seatmapRef.current.replaceData([
        {
          id: seatMapId,
          title: "Stage",
          color: "grey",
          labels: [],
          seats: updatedSeats,
        },
      ]);
    } else {
      console.warn("seatmapRef not ready yet, skipping replaceData.");
    }
  };
    /**
   * Updates a seat’s availability in state and the seat map.
   * @param updatedSeat - Updated seat visual data.
   */
  const updateSeatInBlocks = (updatedSeat: SeatVisual) => {
    if (!blocks[0]) {
      console.error("No blocks available for update.");
      return;
    }
  
    const updatedSeats = blocks[0].seats.map((seat) =>
      seat.id === updatedSeat.id
        ? { ...seat, salable: updatedSeat.salable }
        : seat
    );
    const updatedBlocks = [{ seatMapId: seatMapId, seats: updatedSeats }];
    setBlocks(updatedBlocks);
    console.log("Updated seats data:", updatedSeats);

    seatmapRef.current?.replaceData?.([
      {
        id: seatMapId,
        title: "Stage",
        color: "grey",
        labels: [],
        seats: updatedSeats,
      },
    ]);
  };
  
    /**
   * Deletes a seat from state and removes it visually.(still kinda buggy)
   * @param seatId - ID of the seat to remove.
   */
  const deleteSeatFromBlocks = (seatId: number) => {
    if (!blocks[0]) {
      console.error("No blocks available to delete from.");
      return;
    }
  
    const updatedSeats = blocks[0].seats.filter((seat) => seat.id !== seatId);
    const updatedBlocks = [{ seatMapId: seatMapId, seats: updatedSeats }];
    setBlocks(updatedBlocks);
  
    seatmapRef.current?.replaceData?.([
      {
        id: seatMapId,
        title: "Stage",
        color: "grey",
        labels: [],
        seats: updatedSeats,
      },
    ]);
  };
  
  /**
 * Renders the seat map view and its interactive features.
 * 
 * This component renders a dynamic interface based on the current state of the seat map,
 * providing feedback during loading and displaying the seat map and associated controls when ready.
 * It includes functionalities for adding a seat, viewing seat details, updating and deleting seats.
 *
 * @returns {JSX.Element} The SeatMapView component JSX.
 */
  return (
    <div
      style={{
        flex: 1,
        width: "100%",
        padding: "1rem",
        boxSizing: "border-box",
      }}
    >
      {/* Loading state message */}

      {loading ? (
        <p style={{ color: "white", padding: "1rem" }}>Loading seats...</p>
      ) : blocks.length === 0 || blocks[0].seats.length === 0 ? (
        // If no seats are found, show a message and the option to add a seat
        <>
          <div style={{ color: "black", padding: "2rem" }}>
            <h2>No seats found</h2>
            <p>Click the button to the right to add your first seat.</p>
          </div>
          <AddSeatForm
            nextSeatNum={1}
            addSeatToBlocks={addSeatToBlocks}
            seatMapId={seatMapId}
          />
        </>
      ) : (
        // Seat map view with all seats (READ ALL) and an add seat button
        <div
          style={{ position: "relative", width: "100%", minHeight: "700px" }}
        >
          <button
            onClick={() => navigate("/seatMap")}
            style={{
              marginBottom: "1rem",
              padding: "0.5rem 1rem",
              backgroundColor: "#eee",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Back to Seat Map List
          </button>
          <p
            style={{
              fontStyle: "italic",
              fontWeight: "bold",
              color: "#666",
              marginBottom: "1rem",
              textAlign: "center",
            }}
          >
            Double click a seat to view its details
          </p>
          {/* Add Seat form for adding a new seat */}

          <AddSeatForm
            nextSeatNum={getNextSeatNum(blocks[0].seats || [])}
            addSeatToBlocks={addSeatToBlocks}
            seatMapId={seatMapId}
          />
          {/* Seatmap component rendering the seat map */}

          <Seatmap
            className="seatmap-container"
            ref={seatmapRef}
            seatClick={seatClick}
            blocks={[
              {
                id: blocks[0].seatMapId,
                title: "Stage",
                color: "grey",
                labels: [],
                seats: blocks[0].seats,
              },
            ]}
            config={config}
          />
          {/* Modal for showing selected seat details */}
          {showSeatModal && selectedSeat && (
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                backgroundColor: "white",
                padding: "1.5rem",
                borderRadius: "10px",
                boxShadow: "0 0 10px rgba(0,0,0,0.3)",
                zIndex: 100,
                width: "300px",
                display: "flex",
                flexDirection: "column",
                gap: "1rem",
                color: "black",
              }}
            >
              {" "}
              {/* Display selected seat's details */}
              <h3 style={{ marginBottom: 0 }}>Seat #{selectedSeat.title}</h3>
              <p style={{ margin: 0 }}>
                <strong>Price:</strong> $
                {selectedSeat.price?.toFixed?.(2) ?? "N/A"}
              </p>
              <p style={{ margin: 0 }}>
                <strong>Availability:</strong>{" "}
                {selectedSeat.salable ? "Available" : "Not Available"}
              </p>
              {/* Buttons for updating or deleting the selected seat */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "0.5rem",
                }}
              >
                <UpdateSeatForm
                  initialData={selectedSeat}
                  updateSeatInBlocks={(updatedSeat) => {
                    updateSeatInBlocks(updatedSeat);
                    setShowSeatModal(false);
                  }}
                  seatMapId={seatMapId}
                />

                <DeleteSeatForm
                  deletedSeatId={selectedSeat.id}
                  deleteSeatFromBlocks={(seatId) => {
                    deleteSeatFromBlocks(seatId);
                    setShowSeatModal(false);
                  }}
                  seatMapId={seatMapId}
                />
              </div>
              {/* Close button for the modal */}
              <button
                onClick={() => setShowSeatModal(false)}
                style={{
                  padding: "0.5rem",
                  backgroundColor: "#ccc",
                  border: "none",
                  borderRadius: "5px",
                  cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminSeatMapView;