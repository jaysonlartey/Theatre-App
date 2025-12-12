import React from "react";
import "./Header.css";
import { useDarkMode } from "@rbnd/react-dark-mode";
import Cookies from "js-cookie";

/**
 * Header component.
 *
 * This component renders the header section of the application, which includes:
 * - A logo linking to the college homepage.
 * - Links to the Theatre Department page and the FAQ page.
 *
 * @returns {JSX.Element} The rendered header component
 */
export function Header() {
  const { mode, setMode } = useDarkMode();

  const toggleMode = () => {
    const newMode = mode === "dark" ? "light" : "dark";
    setMode(newMode);
    Cookies.set("personalization_theme", newMode, { expires: 365 });
  };

  return (
    <header className="header-container">
      <div className="header-logo">
        {/* Logo linking to the college homepage */}
        <a href="https://johnabbott.qc.ca/">
          <img
            src="https://johnabbott.qc.ca/wp-content/uploads/2020/07/logo-1.png"
            alt="JacLogo"
          />
        </a>
      </div>
      {/* Link to the Theatre Department page */}
      <nav className="header-nav">
        <a href="https://johnabbott.qc.ca/the-college/jac-theatre/">
          Theatre Department
        </a>
        {/* Link to the FAQ page */}
        <a href="https://johnabbott.qc.ca/faq-and-one-stop-shop/">FAQ</a>
        <button className="nav-link-button" onClick={toggleMode}>
          {mode === "dark" ? "Light" : "Dark"}
        </button>
      </nav>
    </header>
  );
}
