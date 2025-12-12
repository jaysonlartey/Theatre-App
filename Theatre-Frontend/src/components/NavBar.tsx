import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaShoppingCart, FaUser, FaSignInAlt } from "react-icons/fa";
import "./NavBar.css";

interface NavBarProps {
  token: string;
  handleLogout: () => void;
  userRole: string | null;
  openLoginModal: () => void;
  openRegisterModal: () => void;
}

const NavBar: React.FC<NavBarProps> = ({
  token,
  userRole,
  handleLogout,
  openLoginModal,
  openRegisterModal,
}) => {
  const [showAccountModal, setShowAccountModal] = useState(false);
  return (
    <>
      <nav className="navbar">
        <div className="nav-container">
          <div className="logo">
            <Link to="/">
              <img
                src="/src/assets/JAC_BW_BLANK_lighter.png"
                alt="JAC Theatre Logo"
                style={{ height: "40px", width: "auto", display: "block" }}
              />
            </Link>
          </div>
          <ul className="nav-links">
            <li>
              <Link to="/">Shows</Link>
            </li>
{!token ? (
  <li
    onClick={() => setShowAccountModal(true)}
    className="icon-link"
    style={{ cursor: "pointer" }}
  >
    <FaUser size={20} color="white" />
  </li>
) : (
  <>
    {userRole === "admin" && (
      <li>
        <Link to="/admin/dashboard">Admin Panel</Link>
      </li>
    )}
    {userRole === "ticket_person" ? (
      <>
        <li>
          <Link to="/ticket-person-profile">Ticket Person Profile</Link>
        </li>
        <li>
          <Link to="/scan-ticket">Scan Ticket</Link>
        </li>
      </>
    ) : (
      <li className="icon-link">
        <Link to="/profile">
          <FaUser size={20} color="white" />
        </Link>
      </li>
    )}
    <li>
      <Link to="/aboutUs">About Us</Link>
    </li>
    <li>
      <button className="logout-btn" onClick={handleLogout}>
        Logout
      </button>
    </li>
    <li className="cart-icon">
      <Link to="/cart">
        <FaShoppingCart size={24} color="white" />
      </Link>
    </li>
  </>
)}
          </ul>
        </div>
      </nav>

      {/* Account Modal */}
      {showAccountModal && (
        <div className="modal-overlay">
          <div className="modal-content-two" style={{ background: "white" }}>
            <button
              className="close-button"
              onClick={() => setShowAccountModal(false)}
            >
              ×
            </button>
            {/* <h2 style={{ color: "#004899" }}>Welcome</h2> */}
            <button
              className="modal-action-btn"
              onClick={() => {
                openLoginModal();
                setShowAccountModal(false);
              }}
            >
              Login
            </button>
            <p style={{ marginTop: "15px", color: "#004899" }}>
              Don't have an account?{" "}
              <span
                style={{
                  textDecoration: "underline",
                  cursor: "pointer",
                  color: "#004899",
                }}
                onClick={() => {
                  openRegisterModal();
                  setShowAccountModal(false);
                }}
              >
                Sign up
              </span>
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default NavBar;