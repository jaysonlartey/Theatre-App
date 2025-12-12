import React from "react";
import { Link, useLocation } from "react-router-dom";

/**
 * UserError component.
 *
 * This component displays a user error page with a provided error message related to user input.
 * It also includes a link to navigate back to the homepage.
 *
 * @returns {JSX.Element} The rendered user error page
 */
function UserError() {
  const { state } = useLocation(); // Access state passed via navigation

  return (
    <div className="error-container">
      <h1>Sorry, there was an input error</h1> {/* Error title */}
      <p>{state?.errorMessage}</p>{" "}
      {/* Display the error message if available */}
      <Link to="/">Go back to the homepage</Link>{" "}
      {/* Link to navigate back to the homepage */}
    </div>
  );
}

export default UserError;
