import React, { JSX, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./DisplayShow.css";
import { Show } from "../pages/Home";
import UpdateShowForm from "./UpdateShowForm";
import DeleteShowForm from "./DeleteShowForm";
import { useAuth } from "../context/AuthContext";
import orphanPng from "../assets/orphan.png";
import editSvg from "../assets/edit.svg";
import garbageSvg from "../assets/garbage.svg";

// ** New imports for auth modals **
import Modal from "../components/Modal";
import Register from "./Register";
import Login from "./Login";

interface DisplayShowProps {
  show?: Show;
}

export function DisplayShow({ show }: DisplayShowProps): JSX.Element {
  const navigate = useNavigate();
  const { userRole } = useAuth();

  // ** New state for auth modals **
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  const [showModal, setShowModal] = useState(false); // edit‐show modal
  const [deleteModal, setDeleteModal] = useState(false); // delete‐show modal
  const [successPopup, setSuccessPopup] = useState<string | null>(null);
  const [errorPopup, setErrorPopup] = useState<string | null>(null);
  const [, setUpdated] = useState<Show | undefined>(undefined);
  const [, setDeleted] = useState<string>("");

  useEffect(() => {
    if (successPopup || errorPopup) {
      const timer = setTimeout(() => {
        setSuccessPopup(null);
        setErrorPopup(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successPopup, errorPopup]);

  return (
    <>
      <div className="under-construction-banner">
        🚧 This site is under construction. 🚧
      </div>
      <div className="display-show-container">
        {successPopup && (
          <div className="success-popup">
            <p>{successPopup}</p>
          </div>
        )}
        {errorPopup && (
          <div className="fail-popup">
            <p>{errorPopup}</p>
          </div>
        )}

        {show ? (
          <div className="show-card">
            <div className="show-info-box">
              <h1>{show.showName}</h1>
              <p>{show.description}</p>
              <p>
                <strong>Dates:</strong>{" "}
                {new Date(show.startDate).toLocaleString()} –{" "}
                {new Date(show.endDate).toLocaleString()}
              </p>
              <p>
                <strong>Cast:</strong> {show.cast.join(", ")}
              </p>
              <p>
                <strong>Director:</strong> {show.directorName}
              </p>
              <p>
                <strong>Location:</strong> {show.location}
              </p>

              <div className="show-buttons">
                <div className="left-buttons">
                  {/* BUY TICKETS now checks auth */}
                  <button
                    onClick={() => {
                      const token = localStorage.getItem("token");
                      if (token) {
                        navigate("/seats");
                      } else {
                        setIsRegisterOpen(true);
                      }
                    }}
                  >
                    BUY TICKETS
                  </button>
                </div>
                {/* only admins see Edit/Delete */}
                {userRole === "admin" && (
                  <div className="right-buttons">
                    <button onClick={() => setShowModal(true)}>
                      <img src={editSvg} alt="Edit" />
                      Edit
                    </button>
                    <button onClick={() => setDeleteModal(true)}>
                      <img src={garbageSvg} alt="Delete" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="show-media">
              {show.media.map((path, i) => (
                <img key={i} src={path} alt={`Media ${i + 1}`} />
              ))}
            </div>

            {/* ————— Edit Show Modal ————— */}
            {showModal && show && (
              <div
                className="modal-overlay"
                onClick={() => setShowModal(false)}
              >
                <div
                  className="modal-content"
                  onClick={(e) => e.stopPropagation()}
                >
                  <UpdateShowForm
                    show={show}
                    setUpdated={(s) => {
                      setShowModal(false);
                      setSuccessPopup("Show updated successfully!");
                    }}
                    setError={(msg) => {
                      setShowModal(false);
                      setErrorPopup(msg || "Failed to update show.");
                    }}
                  />
                  <button
                    className="close-button"
                    onClick={() => setShowModal(false)}
                  >
                    🗙
                  </button>
                </div>
              </div>
            )}

            {/* ————— Delete Show Modal ————— */}
            {deleteModal && (
              <div
                className="modal-overlay"
                onClick={() => setDeleteModal(false)}
              >
                <div
                  className="modal-content"
                  onClick={(e) => e.stopPropagation()}
                >
                  <DeleteShowForm
                    setDeleted={(msg) => {
                      setDeleteModal(false);
                      setSuccessPopup("Show deleted successfully!");
                    }}
                    setError={(msg) => {
                      setDeleteModal(false);
                      setErrorPopup(msg || "Failed to delete show.");
                    }}
                  />
                  <button
                    className="close-button"
                    onClick={() => setDeleteModal(false)}
                  >
                    🗙
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <h1>No show found</h1>
        )}
      </div>
      {/* ————— REGISTER Modal ————— */}
      <Modal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        className="modal-content-two"
      >
        <Register
          onClose={() => setIsRegisterOpen(false)}
          openLoginModal={() => {
            setIsRegisterOpen(false);
            setIsLoginOpen(true);
          }}
        />
      </Modal>

      {/* ————— LOGIN Modal ————— */}
      <Modal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        className="modal-content-two"
      >
        <Login
          onClose={() => setIsLoginOpen(false)}
          openRegisterModal={() => {
            setIsLoginOpen(false);
            setIsRegisterOpen(true);
          }}
        />
      </Modal>
    </>
  );
}
