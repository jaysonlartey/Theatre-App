import React from "react";
import { JSX } from "react";
import { SingleShow } from "./SingleShow";
import AllShows from "./AllShows";
import AddShow from "./AddShow";
import Alert from "react-bootstrap/Alert";
import { useLocation } from "react-router-dom";

export interface Show {
  _id: number; // Unique identifier for the show
  showName: string; // Name of the show
  description: string; // Description of the show
  startDate: Date; // Start date of the show
  endDate: Date; // End date of the show
  cast: string[]; // List of cast members
  directorName: string; // Name of the director
  location: string; // Location of the show
  isHidden: boolean; // Whether the show is hidden
  media: string[]; // List of media URLs
}

/**
 * Home component.
 *
 * This component serves as the main page of the application. It includes:
 * - A search feature for a single show (`SingleShow` component).
 * - A list of all shows (`AllShows` component).
 * - A form to add a new show (`AddShow` component).
 * - Displays an error message if passed via navigation state.
 *
 * @returns {JSX.Element} The rendered home page component
 */
export function Home(): JSX.Element {
  const { state } = useLocation(); // Access state passed via navigation

  return (
    <>
      {/* Display an error message if present in the state */}
      {state && state.errorMessage && (
        <Alert variant="danger">{state.errorMessage}</Alert>
      )}
      {/* Component to search for a single show */}
      <SingleShow />
      {/* Component to display all shows */}
      <AllShows />
      {/* Component to add a new show */}
      <AddShow />
    </>
  );
}

export default Home;
