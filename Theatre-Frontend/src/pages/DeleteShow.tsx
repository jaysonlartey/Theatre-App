import React from "react";
import { useState } from "react";
import { DeleteShowForm } from "./DeleteShowForm";
import "./UpdateShow.css"; // modal styling

/**
 * Component to delete a show. 
 * 
 * This component provides a user interface for deleting a show. It renders a button that, when clicked,
 * opens a modal containing the `DeleteShowForm` component. The modal allows users to input the necessary
 * details to delete a show. Upon successful deletion, the modal closes, and the parent component can
 * optionally handle the deletion result.
 * 
 * State:
 * - `setDeleted` (function): Tracks the message or result of the deletion operation. This state is not
 *   directly used within this component but can be utilized by parent components if needed.
 * - `isOpen` (boolean): Controls the visibility of the modal. Initially set to `false`.
 * 
 * Behavior:
 * - Clicking the "Delete Show" button opens the modal.
 * - Clicking outside the modal or the "Close" button closes the modal.
 * - Submitting the `DeleteShowForm` updates the `setDeleted` state with the deletion result and closes the modal.
 * 
 * Props:
 * - None
 * 
 * Rendering:
 * - Renders a button labeled "Delete Show" to open the modal.
 * - Displays a modal containing the `DeleteShowForm` component when `isOpen` is `true`.
 * - Includes a "Close" button within the modal to close it.
 * 
 * CSS:
 * - Reuses modal styling from `UpdateShow.css` for consistent design.
 * 
 * Error Handling:
 * - This implementation assumes the `DeleteShowForm` handles any errors related to the deletion process.
 */
function DeleteShow() {
  const [, setDeleted] = useState<string>(""); // State to track the deleted message
  const [isOpen, setIsOpen] = useState(false); // State to control modal visibility

  return (
    <>
      {/* Button to open the Delete Show modal */}
      <button onClick={() => setIsOpen(true)} className="add-show-button">
        Delete Show
      </button>

      {/* Modal for deleting a show */}
      {isOpen && (
        <div className="modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <DeleteShowForm
              setDeleted={(msg) => {
                if (msg) {
                  setDeleted(msg); // Update the deleted message state
                  setIsOpen(false); // Close the modal
                }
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

export default DeleteShow;
