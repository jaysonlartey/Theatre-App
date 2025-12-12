import React from "react";
import "./Modal.css"; 

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;              
  overlayClassName?: string;       
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content-two">
        <button className="modal-close" onClick={onClose}>×</button>
        {children}
      </div>
    </div>
  );
};

export default Modal;
