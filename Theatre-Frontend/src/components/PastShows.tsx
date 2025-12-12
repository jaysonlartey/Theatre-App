import React from "react";
import { JSX } from "react";
import "../styles/PastShows.css";


/**
 * `PastShows` Component
 *
 * Displays a styled card section titled "Past Shows" with a placeholder message.
 * Intended to be shown in user or admin profiles when no past show data exists yet.
 *
 * @returns {JSX.Element} The rendered PastShows UI component.
 */
export function PastShows(): JSX.Element {
  return (
    <div className="past-shows-card">
      <h2 className="past-shows-title">Past Shows</h2>
      <p className="no-shows">Nothing Yet!</p>
    </div>
  );
}
