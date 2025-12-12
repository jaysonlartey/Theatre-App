import React, { FormEvent, JSX, useState } from "react";
import { Show } from "../pages/Home";
import { useNavigate } from "react-router-dom";
import "./UpdateShowForm.css"; // CSS for modal

/**
 * UpdateShowForm component.
 *
 * This component renders a form that allows users to update the details of an existing show.
 * Users can edit fields such as the show name, description, dates, cast, director, location,
 * visibility status, and media. Upon submission, the updated details are sent to the backend
 * via an HTTP PUT request.
 *
 * @param {Object} props - Component props
 * @param {(val: Show) => void} props.setUpdated - Callback function to set the updated show
 * @returns {JSX.Element} The rendered update show form component
 */
export function UpdateShowForm({
  setUpdated,
  show,
  setError,
}: {
  setUpdated: (val: Show) => void;
  show: Show;
  setError?: (msg: string) => void;
}): JSX.Element {
  const navigate = useNavigate();

  // State for the old show name (used to identify the show to update)
  const [oldShowName, setOldShowName] = useState<string | null>(
    show.showName || null
  );

  // States for the new show details
  const [newShowName, setNewShowName] = useState<string | null>(
    show.showName || null
  );
  const [newDescription, setNewDescription] = useState<string | null>(
    show.description || null
  );
  const [newStartDate, setNewStartDate] = useState<Date | null>(
    new Date(show.startDate) || null
  );
  const [newEndDate, setNewEndDate] = useState<Date | null>(
    new Date(show.endDate) || null
  );
  const [newCast, setNewCast] = useState<string[] | null>(show.cast || null);
  const [newDirectorName, setNewDirectorName] = useState<string | null>(
    show.directorName || null
  );
  const [newLocation, setNewLocation] = useState<string | null>(
    show.location || null
  );
  const [newIsHidden, setNewIsHidden] = useState<boolean>(
    show.isHidden || false
  );
  const [newMedia, setNewMedia] = useState<string[] | null>(show.media || null);

  /**
   * Handles form submission.
   * Sends a PUT request to update the show details and handles errors.
   */
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault(); // Prevent default form submission behavior

    const requestOptions = {
      method: "PUT", // HTTP PUT request
      body: JSON.stringify({
        showName: oldShowName, // Old show name
        newShowName: newShowName, // New show name
        newDescription: newDescription, // New description
        newStartDate: newStartDate, // New start date
        newEndDate: newEndDate, // New end date
        newCast: newCast, // New cast
        newDirectorName: newDirectorName, // New director name
        newLocation: newLocation, // New location
        newIsHidden: newIsHidden, // New hidden status
        newMedia: newMedia, // New media
      }),
      headers: {
        "Content-Type": "application/json; charset=UTF-8", // Content type
      },
    };

    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_URL}/shows/update`,
      requestOptions
    );
    const result = await response.json();

    if (response.status === 400) {
      if (setError) {
        setError(result.errorMessage || "Invalid input.");
      } else {
        navigate("../../UserError", {
          state: { errorMessage: result.errorMessage },
        });
      }
    } else if (response.status === 500) {
      if (setError) {
        setError(result.errorMessage || "Server error.");
      } else {
        navigate("../../SystemError", {
          state: { errorMessage: result.errorMessage },
        });
      }
    } else {
      setUpdated(result); // Update the state with the updated show
      setTimeout(() => {
        window.location.reload();
      }, 2000); // Wait 2 seconds before reload
    }
  };

  return (
    <form onSubmit={handleSubmit} className="update-form">
      <h1>Edit a show</h1>
      <p className="form-subtext">
        *don't leave anything blank. If you don't want to make changes on a
        certain parameter, just re-enter the same values
      </p>

      <div className="form-columns">
        {/* LEFT COLUMN */}
        <div className="column left-column">
          <label>Show to edit:</label>
          <input
            type="text"
            value={oldShowName || ""}
            onChange={(e) => setOldShowName(e.target.value)}
            required
          />

          <label>Name:</label>
          <input
            type="text"
            value={newShowName || ""}
            onChange={(e) => setNewShowName(e.target.value)}
            required
          />

          <label>Description:</label>
          <textarea
            value={newDescription || ""}
            onChange={(e) => setNewDescription(e.target.value)}
            required
          />

          <div className="inline-field">
            <label>Start date and time:</label>
            <input
              type="datetime-local"
              value={
                newStartDate ? newStartDate.toISOString().slice(0, 16) : ""
              }
              onChange={(e) =>
                setNewStartDate(
                  e.target.value ? new Date(e.target.value) : null
                )
              }
              required
            />
          </div>

          <div className="inline-field">
            <label>End date and time:</label>
            <input
              type="datetime-local"
              value={newEndDate ? newEndDate.toISOString().slice(0, 16) : ""}
              onChange={(e) =>
                setNewEndDate(e.target.value ? new Date(e.target.value) : null)
              }
              required
            />
          </div>

          <label>Cast:</label>
          <textarea
            value={newCast ? newCast.join(",") : ""}
            onChange={(e) => setNewCast(e.target.value.split(","))}
            required
          />
          <small>*separate by comma</small>
        </div>

        {/* RIGHT COLUMN */}
        <div className="column right-column">
          <label>Director's name:</label>
          <input
            type="text"
            value={newDirectorName || ""}
            onChange={(e) => setNewDirectorName(e.target.value)}
            required
          />

          <label>Location:</label>
          <input
            type="text"
            value={newLocation || ""}
            onChange={(e) => setNewLocation(e.target.value)}
            required
          />

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={newIsHidden}
              onChange={(e) => setNewIsHidden(e.target.checked)}
            />
            Hidden
          </label>

          <label>Media:</label>
          <textarea
            value={newMedia ? newMedia.join(",") : ""}
            onChange={(e) => setNewMedia(e.target.value.split(","))}
            required
          />
          <small>*separate by comma</small>
        </div>
      </div>

      <div className="submit-container">
        <button type="submit">Edit</button>
      </div>
    </form>
  );
}

export default UpdateShowForm;
