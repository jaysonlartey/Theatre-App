import React from "react";
import { useState, useEffect } from "react";
import ListShows from "./ListShows";

/**
 * Component to fetch and display all shows.
 *
 * This component is responsible for retrieving a list of all shows from the backend API and rendering
 * them using the `ListShows` component. It uses React's `useState` to manage the state of the fetched
 * shows and `useEffect` to trigger the API call when the component is mounted.
 *
 * State:
 * - `shows` (array): Stores the list of shows fetched from the backend. Initially set to an empty array.
 *
 * Behavior:
 * - On component mount, the `useEffect` hook triggers the `callGetAllShows` function to fetch the list
 *   of shows from the backend API at `http://localhost:1020/shows/all`.
 * - The API response is parsed as JSON, and the resulting data is stored in the `shows` state using
 *   the `setShows` function.
 * - The `shows` state is then passed as a prop to the `ListShows` component for rendering.
 *
 * API Interaction:
 * - Endpoint: `http://localhost:1020/shows/all`
 * - Method: `GET`
 * - Response: Expects a JSON array of show objects.
 *
 * Rendering:
 * - Renders the `ListShows` component, passing the `shows` state as a prop.
 *
 * Error Handling:
 * - This implementation does not currently handle API errors (e.g., network issues or non-200 responses).
 *   Consider adding error handling to improve robustness.
 */
function AllShows() {
  const [shows, setShows] = useState([]); // State to store the list of shows

  useEffect(() => {
    const callGetAllShows = async () => {
      console.log(import.meta.env.VITE_BACKEND_URL);
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/shows/all`,
        {
          method: "GET", // HTTP GET request to fetch all shows
        }
      );
      const result = await response.json(); // Parse the JSON response
      setShows(result); // Update the state with the fetched shows
    };

    callGetAllShows(); // Fetch shows on component mount
  }, []); // Empty dependency array ensures this runs only once

  return (
    <>
      {/* Pass the fetched shows to the ListShows component */}
      <ListShows shows={shows} />
    </>
  );
}

export default AllShows;
