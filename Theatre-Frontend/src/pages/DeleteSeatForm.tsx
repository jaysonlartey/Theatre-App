import React from "react";
import { FormEvent, useState } from "react";
import "./AddSeatForm.css";
/**
 * DeleteSeatForm.tsx
 * A form for deleting a seat based on its ID.
 * 
 * The component renders a modal form that allows users to delete a seat by entering its seat ID.
 * Upon submission, it sends a DELETE request to the backend to remove the seat. If successful, 
 * it updates the seat map UI and closes the form; otherwise, it shows an error message.
 * 
 * @component
 * @example
 * return (
 *   <DeleteSeatForm
 *     deletedSeatId={5}
 *     deleteSeatFromBlocks={(seatId) => { * handle deletion * }}
 *   />
 * );
 */
interface Props {
  deletedSeatId: number;
  deleteSeatFromBlocks: (seatId: number) => void;
    seatMapId: number;
}

export function DeleteSeatForm({ deleteSeatFromBlocks, deletedSeatId, seatMapId }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [seatId, setSeatId] = useState<number>(deletedSeatId);
  const [loading, setLoading] = useState<boolean>(false);
  /**
   * Handles the deletion of a seat.
   * 
   * This function is triggered when the delete form is submitted.
   * It sends a DELETE request to the backend using the seat ID entered by the user.
   * If the backend confirms deletion (returns 1), it updates the UI and closes the pop up.
   * If the deletion fails, it logs and shows an error with an alert.
   *
   * @param {FormEvent} event - The form submission event.
   * 
   * @example
   * // Deletes seat with ID 5
   * fetch("http://localhost:1339/seatMap/5", { method: "DELETE" });
   */
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/seatMap/${seatMapId}?seat=${seatId}`, {          method: "DELETE",
          headers: { "Content-Type": "application/json" },
        });
        console.log(response);
        if (response.ok) {
            const text = await response.text();
            const result = parseInt(text);
            if (result === 1) {
              deleteSeatFromBlocks(seatId);
              setShowForm(false);
            } else {
              console.error("Delete failed on backend");
              alert(`Could not delete seat ${seatId}`);
            }
          } else {
            const errorText = await response.text();
            console.error("Delete failed with status", response.status, errorText);
            alert(`Could not delete seat ${seatId}`);
          }
      } catch (error) {
        console.error("Delete error:", error);
      } finally {
        setLoading(false);
      }
  };

  return (
    <>
      {/* Button to trigger the display of the delete form */}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "0.5rem",
          flexWrap: "wrap", // helps on small screens
        }}
      >
        <button onClick={() => setShowForm(true)}>Delete Seat</button>
      </div>

      {/* Modal for deleting seat */}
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
            {/* Modal Header */}
            <h2>Delete Seat</h2>

            <label>
              Seat #
              <input
                type="number"
                value={seatId}
                onChange={(e) => setSeatId(+e.target.value)}
                required
              />
            </label>

            {/* Modal form buttons */}
            <div className="modal-form-buttons">
              <button type="submit" disabled={loading}>
                {loading ? "Deleting..." : "Delete"}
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