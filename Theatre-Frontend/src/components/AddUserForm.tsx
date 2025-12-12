import React from "react";
import {FormEvent, JSX, useState} from "react";
import {User} from "./User.tsx";
import "../styles/AddUserForm.css";

/**
 * AddUserForm component
 *
 * Renders a form that allows admin users to input and submit new user data to the backend.
 *
 * @component
 * @param {Object} props - Component props
 * @param {(user: User) => void} props.setAdded - Callback to update the parent with the newly added user
 * @returns {JSX.Element} The rendered form component
 */
export function AddUserForm({ setAdded }: { setAdded: (user: User) => void }): JSX.Element
{
   /** State to hold form input data for a new user */
    const [formData, setFormData] = useState<User>({
        firstName: "",
        lastName: "",
        username: "",
        phoneNumber: "",
        password: "",
        email: ""
      });
    
      /**
   * Handles changes to form input fields.
   *
   * @param {React.ChangeEvent<HTMLInputElement>} event - Input change event
   */
      const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;
        setFormData(prev => ({ ...prev, [name]: value }));
      };
    
       /**
       * Handles form submission.
       * Sends POST request to backend and calls setAdded on success.
       *
       * @param {FormEvent} event - Form submit event
       */
      const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        alert("Submitting form...");
    
        try {
          const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/users/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData)
          });
    
          if (!res.ok) throw new Error("Failed to add user");
    
          const newUser = await res.json();
          setAdded(newUser);
          alert("User successfully added!");
        } catch (err) {
          console.error(err);
          alert("Failed to add user.");
        }
      };
    
      return (
        <form onSubmit={handleSubmit} className="add-user-form">
          {["firstName", "lastName", "username", "phoneNumber", "email", "password"].map(field => (
            <div key={field} className="form-group">
              <label>{field.replace(/([A-Z])/g, ' $1')}: </label>
              <input
                type={field === "password" ? "password" : "text"}
                name={field}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                value={(formData as any)[field]}
                onChange={handleChange}
                required
              />
            </div>
          ))}
    
          <button type="submit" className="submit-btn">Add User</button>
        </form>
      );
    }