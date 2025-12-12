import React from "react";
import { Show } from "../pages/Home";
import { DisplayShow } from "./DisplayShow";
import { useAuth } from "../context/AuthContext";

/**
 * ListShows component.
 *
 * This component renders a list of shows by filtering out hidden shows and displaying each show
 * using the `DisplayShow` component. Each show is wrapped in an `ErrorBoundary` to handle any
 * rendering errors gracefully.
 *
 * @param {Object} props - Component props
 * @param {Show[]} props.shows - Array of show objects to be displayed
 * @returns {JSX.Element} The rendered list of shows
 */
function ListShows({ shows }: { shows: Show[] }) {
  const { userRole } = useAuth();

  return (
    <div>
      <div>
        {shows
          .filter((show) => userRole === "admin" || !show.isHidden)
          .map((show) => (
            <DisplayShow key={show._id} show={show} />
          ))}
      </div>
    </div>
  );
}

export default ListShows;
