import React from "react";
import { useRef } from "react";
import { Show } from "../pages/Home";
import { useNavigate } from "react-router-dom";
import "./UpdateShowForm.css";

interface AddShowFormProps {
  setAdded: (result: Show) => void; // Callback to set the added show
}

/**
 * AddShowForm component.
 *
 * This component renders a form that allows the user to add a new show by providing details such as
 * the show name, description, dates, cast, director, location, media, and visibility status. Upon
 * submission, it sends an HTTP POST request to the server and handles the result accordingly, including
 * error navigation and updating the parent component with the newly added show.
 *
 * @param {Object} props - Component props
 * @param {(result: Show) => void} props.setAdded - Callback function to set the newly added show
 * @returns {JSX.Element} The rendered add show form
 */
function AddShowForm(props: AddShowFormProps) {
  const navigate = useNavigate();

  // Refs to access form input values
  const showNameRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLInputElement>(null);
  const startDateRef = useRef<HTMLInputElement>(null);
  const endDateRef = useRef<HTMLInputElement>(null);
  const castRef = useRef<HTMLInputElement>(null);
  const directorNameRef = useRef<HTMLInputElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);
  const mediaRef = useRef<HTMLInputElement>(null);
  const isHiddenRef = useRef<HTMLInputElement>(null);

  /**
   * Handles form submission.
   * Sends a POST request to add a new show and navigates to error pages if needed.
   */
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); // Prevent default form submission behavior

    const requestOptions = {
      method: "POST",
      body: JSON.stringify({
        showName: showNameRef.current?.value || "", // Show name
        description: descriptionRef.current?.value || "", // Description
        startDate: startDateRef.current?.value
          ? startDateRef.current.value
          : "",
        endDate: endDateRef.current?.value ? endDateRef.current.value : "",
        cast: castRef.current?.value.split(",") || [], // Cast as an array
        directorName: directorNameRef.current?.value || "", // Director name
        location: locationRef.current?.value || "", // Location
        isHidden: isHiddenRef.current?.checked || false, // Hidden status
        media: mediaRef.current?.value.split(",") || [], // Media as an array
      }),
      headers: {
        "Content-Type": "application/json; charset=UTF-8", // Content type
      },
    };

    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_URL}/shows`,
      requestOptions
    ); // API call
    const result = await response.json();

    if (response.status === 400) {
      // User error
      props.setAdded({ errorMessage: result.errorMessage || "Invalid input." });
    } else if (response.status === 500) {
      // System error
      props.setAdded({ errorMessage: result.errorMessage || "Server error." });
    } else {
      props.setAdded(result); // Set the added show
      setTimeout(() => {
        window.location.reload();
      }, 2000); // Wait 2 seconds before reload
    }
  };

  return (
    <form onSubmit={handleSubmit} className="update-form">
      <h1>Add a show</h1>
      <p className="form-subtext">*please fill all fields before submitting</p>

      <div className="form-columns">
        <div className="column left-column">
          {/* Input for show name */}
          <label>Show Name:</label>
          <input type="text" ref={showNameRef} required />

          {/* Input for description */}
          <label>Description:</label>
          <input type="text" ref={descriptionRef} required />

          {/* Input for start date */}
          <div className="inline-field">
            <label>Start Date & Time:</label>
            <input type="datetime-local" ref={startDateRef} required />
          </div>

          {/* Input for end date */}
          <div className="inline-field">
            <label>End Date & Time:</label>
            <input type="datetime-local" ref={endDateRef} required />
          </div>

          {/* Input for cast */}
          <label>Cast:</label>
          <input type="text" ref={castRef} required />
          <small>*separate by comma</small>
        </div>

        <div className="column right-column">
          {/* Input for director name */}
          <label>Director Name:</label>
          <input type="text" ref={directorNameRef} required />

          {/* Input for location */}
          <label>Location:</label>
          <input type="text" ref={locationRef} required />

          {/* Checkbox for hidden status */}
          <label className="checkbox-label">
            <input type="checkbox" ref={isHiddenRef} />
            Hidden
          </label>

          {/* Input for media */}
          <label>Media:</label>
          <input type="text" ref={mediaRef} required />
          <small>*separate by comma</small>
        </div>
      </div>

      {/* Submit button */}
      <div className="submit-container">
        <button type="submit">Add Show</button>
      </div>
    </form>
  );
}

export { AddShowForm };
