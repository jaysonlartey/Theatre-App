import React from "react";
import { FormEvent, JSX, useState } from "react";
import "./UpdateShowForm.css"; // reuse styling
import { useNavigate } from "react-router-dom";

/**
 * DeleteShowForm component.
 *
 * This component renders a form that allows the user to delete a show by its name.
 * Upon submission, it sends an HTTP DELETE request to the server and handles
 * the result accordingly, including error navigation and setting a success message.
 *
 * @param {Object} props - Component props
 * @param {(msg: string) => void} props.setDeleted - Callback function to set the deletion result message
 * @returns {JSX.Element} The rendered delete show form
 */
export function DeleteShowForm({
  setDeleted,
  setError,
}: {
  setDeleted: (msg: string) => void; // Callback to set the deletion message
  setError?: (msg: string) => void;
}): JSX.Element {
  const navigate = useNavigate();
  const [showName, setShowName] = useState<string>(""); // State to track the show name input

  /**
   * Handles form submission.
   * Sends a DELETE request to delete the specified show and handles errors.
   */
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault(); // Prevent default form submission behavior

    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_URL}/shows/${showName}`,
      {
        method: "DELETE", // HTTP DELETE request
      }
    );

    let result;
    const contentType = response.headers.get("content-type");

    if (contentType && contentType.includes("application/json")) {
      result = await response.json(); // Parse JSON response
    } else {
      result = await response.text(); // Parse text response
    }

    if (response.status === 400) {
      if (setError) {
        setError(result.errorMessage || result || "Invalid input.");
      } else {
        navigate("../../UserError", {
          state: { errorMessage: result.errorMessage || result },
        });
      }
    } else if (response.status === 500) {
      if (setError) {
        setError(result.errorMessage || result || "Server error.");
      } else {
        navigate("../../SystemError", {
          state: { errorMessage: result.errorMessage || result },
        });
      }
    } else {
      console.log(result); // Log the result
      setDeleted(result.message || result); // Set the deletion message
      setTimeout(() => {
        window.location.reload();
      }, 2000); // Wait 2 seconds before reload
    }
  };

  return (
    <form onSubmit={handleSubmit} className="update-form">
      <h1>Delete a show</h1>
      <p className="form-subtext">
        *Enter the name of the show you want to delete.
      </p>

      <div className="form-columns">
        <div className="column left-column">
          {/* Input for the show name */}
          <label>Show Name:</label>
          <input
            type="text"
            value={showName}
            onChange={(e) => setShowName(e.target.value)} // Update state on input change
            required
          />
        </div>
      </div>

      {/* Submit button */}
      <div className="submit-container">
        <button type="submit">Delete</button>
      </div>
    </form>
  );
}

export default DeleteShowForm;
