import React from "react";
import { useState, JSX } from "react";
import { useLocation } from "react-router-dom";
import { AdminSidebar } from "../components/AdminSidebar";
import { AdminInfo } from "../components/AdminInfo";
import { UserList } from "./UserListPage";
import "../styles/AdminProfile2.css";
import { User } from "../components/User";
interface Props{
  user: User
}
/**
 * `AdminProfile` component
 *
 * Main admin dashboard page that conditionally displays either:
 * - Personal information about the admin
 * - A list of all users
 *
 * The sidebar remains fixed and lets the admin switch between views.
 * It also handles navigation state to determine which section to show on load.
 *
 * @component
 * @returns {JSX.Element} The admin profile layout with toggling content.
 */
export function AdminProfile({ user }: Props): JSX.Element {
  const location = useLocation();
  const defaultPage = location.state?.page === "users" ? "users" : "info";

  const [currentPage, setCurrentPage] = useState<"info" | "users">(defaultPage);

  return (
    <div className="admin-wrapper">
      <AdminSidebar currentPage={currentPage} setCurrentPage={setCurrentPage} user={user} />

      <div className="admin-main">
        {currentPage === "info" && <AdminInfo />}
        {currentPage === "users" && <UserList />}
      </div>
    </div>
  );
}
export default AdminProfile;