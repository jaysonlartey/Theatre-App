import React from "react";
import { FormEvent, useState } from "react";
import {  SeatVisual } from "../types/Seat";
import "./AddSeatForm.css"; // reuse same modal CSS
/**
 * Props for the UpdateSeatForm component.
 * @property updateSeatInBlocks - Callback function to update a seat in the current seat block state.
 * @property blocks - Current array of seat blocks.
 */
interface Props {
    updateSeatInBlocks: (seat: SeatVisual) => void;
    initialData: SeatVisual;
      seatMapId: number;
  }
/**
 * A form that allows users to update the availability of a seat in the seat map.
 * 
 * This component renders a button to open a pop up. Inside the pop up, users can:
 * - Enter the seat number
 * - Choose a new availability status
 * 
 * Upon submission:
 * - It sends a PUT request to the backend
 * - If successful, it updates the local seat map view dynamically
 * 
 * @component
 * @param {Props} props - Contains `updateSeatInBlocks` to update state and `blocks` to get existing seats.
 * @returns {JSX.Element} The rendered form component.
 */
export function UpdateSeatForm({ updateSeatInBlocks, initialData, seatMapId }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [seatId, setSeatId] = useState<number>(initialData.id);
  const [availability, setAvailability] = useState<boolean>(initialData.salable); // Availability value
  const [price, setPrice] = useState<number>(initialData.price); // Availability value
  const [loading, setLoading] = useState<boolean>(false); // Form submission loading state
  /**
   * Submits the updated seat availability to the backend.
   * If the update is successful, it updates the seat locally in the UI.
   *
   * @param {FormEvent} event - The form submission event.
   */
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
  
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/seatMap/${seatMapId}?seat=${seatId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ availability,
          price
        }),
      });
      if (response.ok) {
        const updatedSeat: SeatVisual = {
          ...initialData,
          salable: availability,
          price: price
        };
  
        updateSeatInBlocks(updatedSeat);
        setShowForm(false);
      } else {
        console.error("Update failed");
        alert("Failed to update seat. Try again.");

      }
    } catch (error) {
      console.error("Update error:", error);
      alert("Failed to update seat. Try again.");

    } finally {
      setLoading(false);
    }
  };
  
/**
 * UpdateSeatForm.tsx
 * A form for updating the details of a seat, including its ID and availability.
 * 
 * The component renders a modal that allows users to update the seat ID and availability status.
 * The form is displayed upon clicking the "Update Seat" button, and it submits the updated information
 * when the form is submitted.
 * 
 * @component
 * @example
 * return (
 *   <UpdateSeatForm
 *     initialData={selectedSeat}
 *     updateSeatInBlocks={(updatedSeat) => { *handle update* }} />
 * );
 */
  return (
    <>
      {/* Button to trigger the display of the update form */}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "0.5rem",
          flexWrap: "wrap", // helps on small screens
        }}
      >
        <button onClick={() => setShowForm(true)}>Update Seat</button>
      </div>
      {/* Modal for updating seat details, shows seat number and availability to update */}
      {showForm && (
        <div
          className="modal-overlay"
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            zIndex: 1000,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <form
            className="modal-form"
            onSubmit={handleSubmit}
            style={{
              backgroundColor: "white",
              padding: "1.5rem",
              borderRadius: "10px",
              boxShadow: "0 0 10px rgba(0, 0, 0, 0.3)",
              width: "300px",
            }}
          >
            {/* Modal header */}

            <h2>Update Seat</h2>
            {/* Seat ID input field */}

            <label>
              Price
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(+e.target.value)}
                required
              />
            </label>
            {/* Availability input field */}

            <label>
              Availability
              <select
                value={availability.toString()}
                onChange={(e) => setAvailability(e.target.value === "true")}
              >
                <option value="true">Available</option>
                <option value="false">Unavailable</option>
              </select>
            </label>
            {/* Buttons for submitting or canceling the form */}

            <div className="modal-form-buttons">
              <button type="submit" disabled={loading}>
                {loading ? "Updating..." : "Update"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}