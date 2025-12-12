import React, { JSX, useState } from "react";
import { UpdateShowForm } from "./UpdateShowForm";
import { Show } from "../pages/Home";
import "./UpdateShow.css"; // CSS for modal

/**
 * UpdateShow component.
 *
 * This component provides a button to open a modal for updating a show's details. The modal contains
 * the `UpdateShowForm` component, which allows users to edit and submit updated show information.
 *
 * @returns {JSX.Element} The rendered update show component
 */
function UpdateShow(): JSX.Element {
  const [, setUpdated] = useState<Show | undefined>(undefined); // State to track the updated show
  const [isOpen, setIsOpen] = useState(false); // State to control modal visibility

  return (
    <>
      {/* Button to open the Update Show modal */}
      <button onClick={() => setIsOpen(true)}>Open Update Popup</button>

      {/* Modal for updating a show */}
      {isOpen && (
        <div className="modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <UpdateShowForm
              setUpdated={(show) => {
                setUpdated(show); // Update the show state
                setIsOpen(false); // Close the modal
              }}
            />
            {/* Button to close the modal */}
            <button className="close-button" onClick={() => setIsOpen(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default UpdateShow;
