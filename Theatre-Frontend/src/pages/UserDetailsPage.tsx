import React from "react";
import { JSX, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PastShows } from "../components/PastShows";
import { UserDetailsCard } from "../components/UserDetailsCard";
import { AdminSidebar } from "../components/AdminSidebar";
import "../styles/UserDetailsPage.css";

interface User {
  firstName?: string;
  lastName?: string;
  username: string;
  phoneNumber?: string;
  email?: string;
  password?: string;
}
interface Props{
  user: User
}
/**
 * `UserDetailsPage` Component
 *
 * Admin view for a detailed user profile page. Fetches and displays all 
 * available user data for a specific username. Provides options to delete 
 * the user or return to the user list. Also includes a consistent sidebar
 * and past shows component for layout continuity.
 *
 * @component
 * @returns {JSX.Element} The user details admin view page.
 */
export function UserDetailsPage({ user }: Props): JSX.Element {
  const { username } = useParams();
  const navigate = useNavigate();

  const [userVar, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  
  /**
   * Fetches user data based on the `username` from URL parameters.
   * Redirects to the admin user list if fetching fails.
   */
  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/users/${username}`);
        if (response.ok) {
          const data = await response.json();
          console.log(data);
          setUser(data);
        } else {
          console.error("Failed to fetch user details");
          navigate("/admin/users", { state: { page: "users" } });
        }
      } catch (error) {
        console.error("Error fetching user:", error);
        navigate("/admin/users", { state: { page: "users" } });
      } finally {
        setLoading(false);
      }
    }

    if (username) {
      fetchUser();
    }
  }, [username, navigate]);

  
  /**
   * Deletes the current user from the backend and redirects on success.
   * @returns {Promise<Response>} The response from the delete request.
   */
  async function handleDelete(): Promise<Response> {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/users/${username}`, {
      method: "DELETE",
    });

    if (response.ok) {
      alert("User account has been successfully deleted!");
      navigate("/admin/users", { state: { page: "users" } });
    } else {
      alert("Failed to delete user. Please try again.");
    }

    return response;
  }

  /**
   * Navigates back to the All Users view 
   */
  function handleBack() {
    navigate("/admin/users", { state: { page: "users" } });
  }

  if (loading) {
    return <p>Loading...</p>;
  }

  if (!userVar) {
    return <p>User not found.</p>;
  }

  return (
    <div className="admin-panel-wrapper">
      <AdminSidebar currentPage="users" setCurrentPage={() => {}} user={user} />
      <div className="admin-panel-main">
        <UserDetailsCard
          user={userVar}
          onDelete={handleDelete}
          onBack={handleBack}
        />
        <PastShows />
      </div>
    </div>
  );
  
}
export default UserDetailsPage;