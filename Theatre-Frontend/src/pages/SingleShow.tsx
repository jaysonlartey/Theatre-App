import React from "react";
import { JSX, useState } from "react";
import { DisplayShow } from "./DisplayShow";
import { Show } from "../pages/Home";
import { useNavigate } from "react-router-dom";
import "./SingleShow.css";

/**
 * SingleShow component.
 *
 * This component allows users to search for a specific show by its name. Users can input the show name,
 * fetch its details from the backend, and view the details in a modal. The modal uses an `ErrorBoundary`
 * to handle any rendering errors.
 *
 * @returns {JSX.Element} The rendered single show search component
 */
export function SingleShow(): JSX.Element {
  const navigate = useNavigate();

  const [show, setShow] = useState<Show[]>(); // State to store the fetched show details
  const [showName, setShowName] = useState<string>(""); // State to track the inputted show name
  const [showModal, setShowModal] = useState<boolean>(false); // State to control modal visibility

  /**
   * Fetches the details of a show by its name.
   * Handles errors by navigating to appropriate error pages.
   */
  const callGetShow = async () => {
    try {
      const allShowsResponse = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/shows/all`,
        {
          method: "GET", // Fetch all shows
        }
      );

      if (!allShowsResponse.ok) {
        throw new Error("Failed to fetch all shows.");
      }

      const allShows = await allShowsResponse.json();

      // Find all shows that match the search term
      const matchedShows = allShows.filter((show: Show) =>
        show.showName.toLowerCase().includes(showName.trim().toLowerCase())
      );

      if (matchedShows.length === 0) {
        alert("No shows found matching your search.");
        return;
      }
      setShow(matchedShows); // Update the state with the matched shows
      setShowModal(true); // Open the modal to display the shows
    } catch (error: any) {
      if (error.response?.status === 400) {
        navigate("../../UserError", {
          state: { errorMessage: "Invalid request. Please try again." },
        });
      } else if (error.response?.status === 500) {
        navigate("../../SystemError", {
          state: { errorMessage: "Server error. Please try again later." },
        });
      } else {
        console.error("Error fetching shows:", error);
        alert("An unexpected error occurred. Please try again.");
      }
    }
  };
  return (
    <div className="single-show-container">
      <div className="single-show-form">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            callGetShow();
          }}
        >
          <div className="show-input-row">
            {/* Input field for the show name */}
            <input
              type="text"
              placeholder="Enter show name"
              value={showName}
              onChange={(e) => setShowName(e.target.value)} // Update state on input change
              className="show-name-input"
            />
            {/* Button to fetch the show details */}
            <button className="get-show-button" type="submit">
              <img
                src="../../public/search.svg"
                alt="Search"
                style={{ width: "24px", height: "24px" }}
              />
            </button>
          </div>
        </form>
      </div>

      {/* Modal to display the fetched show */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Matched Shows</h2>
            <ul>
              {show.map((matchedShow, index) => (
                <li key={index}>
                  <DisplayShow show={matchedShow} />{" "}
                </li>
              ))}
            </ul>
            {/* Button to close the modal */}
            <button
              className="close-button"
              onClick={() => setShowModal(false)}
            >
              🗙
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default SingleShow;
