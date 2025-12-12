import React from "react";
import { JSX } from "react";

interface DeleteButtonProps {
   /** Function to execute after confirming deletion */
  onConfirmDelete: () => void;
  label?: string;
}
  
/**
 * DeleteButton Component
 *
 * A reusable and safe delete button that prompts the user for confirmation
 * before calling the provided deletion handler function.
 *
 * @component
 * @param {DeleteButtonProps} props - Props to control deletion behavior
 * @param {() => void} props.onConfirmDelete - Callback function executed after confirmation
 * @param {string} [props.label="Delete"] - Optional custom label for the delete button
 * @returns {JSX.Element} The rendered delete button
 */
export function DeleteButton({ onConfirmDelete, label = "Delete" }: DeleteButtonProps): JSX.Element {
  /**
   * Handles the click event and prompts the user for confirmation.
   * Calls the delete function only if the user confirms.
   */  
  function handleClick() {
      if (window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
        onConfirmDelete();
      }
    }
  
    return (
      <button className="delete-btn" onClick={handleClick}>
        {label}
      </button>
    );
}