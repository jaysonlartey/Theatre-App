import React from "react";
import { useState } from "react";
import { AddShowForm } from "./AddShowForm";
import { Show } from "../pages/Home";
import "./UpdateShow.css"; // reuse same modal CSS as UpdateShow
import { useAuth } from "../context/AuthContext";
/**
 * Component to add a new show.
 *
 * This component renders a button that, when clicked, opens a modal containing the `AddShowForm` component.
 * The modal allows users to input details for a new show and submit the form. Upon submission, the modal
 * closes, and the parent component is updated with the newly added show.
 *
 * State:
 * - `isOpen` (boolean): Tracks whether the modal is open or closed.
 * - `setAdded` (function): Updates the state with the newly added show. This state is not directly used
 *   within this component but can be utilized by parent components if needed.
 *
 * Props:
 * - None
 *
 * Behavior:
 * - Clicking the "Add Show" button opens the modal.
 * - Clicking outside the modal or the "Close" button closes the modal.
 * - Submitting the `AddShowForm` updates the `setAdded` state and closes the modal.
 *
 * CSS:
 * - Reuses the modal styling from `UpdateShow.css`.
 */
function AddShow() {
  const [, setAdded] = useState<Show | undefined>(undefined); // State to track the added show
  const [isOpen, setIsOpen] = useState(false); // State to control modal visibility
  const { userRole } = useAuth();

  // Success and error popup state
  const [successPopup, setSuccessPopup] = useState<string | null>(null);
  const [errorPopup, setErrorPopup] = useState<string | null>(null);

  // Auto-hide popups after 5s
  React.useEffect(() => {
    if (successPopup || errorPopup) {
      const timer = setTimeout(() => {
        setSuccessPopup(null);
        setErrorPopup(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successPopup, errorPopup]);

  return (
    <>
      {/* Success Popup */}
      {successPopup && (
        <div className="success-popup">
          <p>{successPopup}</p>
        </div>
      )}
      {/* Error Popup */}
      {errorPopup && (
        <div className="fail-popup">
          <p>{errorPopup}</p>
        </div>
      )}
      {userRole === "admin" && (
        <div>
          {/* Button to open the Add Show modal */}
          <button className="add-show-button" onClick={() => setIsOpen(true)}>
            Add Show
          </button>
        </div>
      )}
      {/* Modal for adding a new show */}
      {isOpen && (
        <div className="modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <AddShowForm
              setAdded={(showOrError: any) => {
                if (showOrError && showOrError.showName) {
                  setAdded(showOrError); // Update the added show state
                  setSuccessPopup("Show added successfully!");
                  setIsOpen(false); // Close the modal
                } else if (showOrError && showOrError.errorMessage) {
                  setErrorPopup(showOrError.errorMessage);
                } else {
                  setErrorPopup("Failed to add show.");
                }
              }}
            />
            {/* Button to close the modal */}
            <button className="close-button" onClick={() => setIsOpen(false)}>
              🗙
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default AddShow;
