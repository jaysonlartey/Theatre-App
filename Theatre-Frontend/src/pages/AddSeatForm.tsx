import React from "react";
import { FormEvent, useState } from "react";
import { SeatVisual } from "../types/Seat";
import "./AddSeatForm.css";
/**
 * Props for the AddSeatForm component.
 * @property nextSeatNum - The seat number to assign to the new seat.
 * @property addSeatToBlocks - Callback to add the newly created seat to the seat map view.
 */
interface Props {
  nextSeatNum: number;
  addSeatToBlocks: (seatVisual: SeatVisual) => void;
  seatMapId: number;
}
/**
 * A pop up form component that allows users to add a new seat to the seat map.
 * 
 * The form captures:
 * - Seat price
 * - Seat availability
 * 
 * When submitted:
 * - Sends a POST request to the backend
 * - Converts the response into a SeatVisual object
 * - Updates the local seat map via the `addSeatToBlocks` callback
 * 
 * @component
 * @param {Props} props - Props including the next seat number and function to update state.
 * @returns {JSX.Element} The rendered AddSeatForm component.
 */
export function AddSeatForm({ nextSeatNum, addSeatToBlocks, seatMapId }: Props) {
  const [price, setPrice] = useState<number>(10);
  const [availability, setAvailability] = useState<boolean>(true);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  /**
   * Handles submission of the form to create a new seat.
   * Sends a POST request and then updates the UI using the addSeatToBlocks callback.
   *
   * @param {FormEvent} event - Form submission event.
   */
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);

    try {
      const requestOptions = {
        method: "POST",
        body: JSON.stringify({
          seatNum: nextSeatNum,
          price,
          availability,
          seatMapId: seatMapId,
        }),
        headers: {
          "Content-type": "application/json; charset=UTF-8",
        },
      };

      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/seatMap`, requestOptions);
      const result = await response.json();
      console.log("Response from backend:", result);

      // Convert backend seat data into frontend visual format
      const newSeatVisual: SeatVisual = {
        id: result.seatNum,
        x: ((result.seatNum - 1) % 10) * 40,
        y: Math.floor((result.seatNum - 1) / 10) * 40,
        salable: result.availability,
        note: `Seat ${result.seatNum}`,
        title: `${result.seatNum}`,
        price: result.price
      };

      // Add seat and close form
      addSeatToBlocks(newSeatVisual);
      setShowForm(false);
      setPrice(10); // Reset form
      setAvailability(true);
    } catch (error) {
      console.error("Error adding seat:", error);
      alert("Failed to add seat. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* 
        Fixed-position button in the top-right corner of the seat map div.
        Clicking it toggles the visibility of the pop up(controlled by showForm).
      */}
<div style={{ marginTop: "20px", textAlign: "right" }}>
<button data-testid="add-seat-button" onClick={() => setShowForm(true)}>Add Seat</button>
      </div>
  
      {showForm && (
        <>
          {/* 
            pop up appears when showForm is true.
            Contains a form that lets the user input a seat price and availability.
          */}
          <div className="modal-overlay">
            <form className="modal-form" onSubmit={handleSubmit}>
              <h2>Add New Seat</h2>
  
              {/* Input field for seat price */}
              <label>
                Price:
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  required
                />
              </label>
  
              {/* Dropdown selector for seat availability */}
              <label>
                Availability:
                <select
                  value={availability ? "true" : "false"}
                  onChange={(e) => setAvailability(e.target.value === "true")}
                >
                  <option value="true">Available</option>
                  <option value="false">Not Available</option>
                </select>
              </label>
  
              {/* 
                Submit and Cancel buttons.
                Submit sends data to the backend, disables during loading.
                Cancel hides  pop up.
              */}
              <div className="modal-form-buttons">
                <button type="submit" disabled={loading}>
                  {loading ? "Saving..." : "Save Seat"}
                </button>
                <button type="button" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </>
  );
  
}