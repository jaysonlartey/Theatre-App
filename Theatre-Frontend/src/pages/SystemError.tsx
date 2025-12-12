import { Link } from "react-router-dom";
import "./SystemError.css";

interface SystemErrorProps {
  errorMessage: string; // Error message to display
}

/**
 * SystemError component.
 *
 * This component displays a system error page with a provided error message.
 * It also includes a link to navigate back to the home page.
 *
 * @param {SystemErrorProps} props - Component props
 * @param {string} props.errorMessage - The error message to display
 * @returns {JSX.Element} The rendered system error page
 */
function SystemError({ errorMessage }: SystemErrorProps) {
  return (
    <div className="error-container">
      <h1 className="error-title">Oops! Something went wrong</h1>{" "}
      {/* Error title */}
      <p className="error-message">{errorMessage}</p>{" "}
      {/* Display the error message */}
      <Link to="/" className="home-link-button">
        Go Back Home {/* Link to navigate back to the home page */}
      </Link>
    </div>
  );
}

export default SystemError;
