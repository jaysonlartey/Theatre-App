// import React from "react";
// import { JSX, useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { User } from "../components/User";
// import "../styles/UserListPage.css";

// const PAGE_SIZE = 6;

// /**
//  * `UserList` Component
//  *
//  * Displays a list of all users in the system for the admin panel.
//  * Includes:
//  * - Search functionality to locate a user by username
//  * - Pagination for easier browsing
//  * - Navigation to detailed user views
//  *
//  * Data is fetched from the backend (`/users`) on component mount.
//  *
//  * @component
//  * @returns {JSX.Element} The rendered list of users with interaction controls.
//  */
// export function UserList(): JSX.Element {
//   /** All users fetched from the server */
//   const [allUsers, setAllUsers] = useState<User[]>([]);

//   /** Indicates whether data is currently being fetched */
//   const [loading, setLoading] = useState(false);

//   /** Stores error messages from failed fetches */
//   const [error, setError] = useState<string | null>(null);

//   /** Stores the value typed into the search input field */
//   const [searchInput, setSearchInput] = useState("");

//   /** Tracks the currently active pagination page */
//   const [page, setPage] = useState(1);

//   /** React Router hook to navigate programmatically */
//   const navigate = useNavigate();

//   /** Total number of pages based on page size */
//   const totalPages = Math.max(1, Math.ceil(allUsers.length / PAGE_SIZE));

//   /**
//    * Loads all users from the backend when the component mounts.
//    */
//   useEffect(() => {
//     setLoading(true);
//     fetch(`${import.meta.env.VITE_BACKEND_URL}/users/"`)
//       .then(res => {
//         if (!res.ok) throw new Error(`Server responded ${res.status}`);
//         return res.json();
//       })
//       .then((data: User[]) => {
//         setAllUsers(data);
//         setError(null);
//       })
//       .catch(err => setError(err.message))
//       .finally(() => setLoading(false));
//   }, []);

//   /**
//    * Searches for a user by exact username and navigates to their profile if found.
//    * If not found, displays an alert.
//    */
//   const handleSearch = () => {
//     const found = allUsers.find(u => u.username === searchInput.trim());
//     if (!found) {
//       alert(`User '${searchInput}' does not exist.`);
//     } else {
//       navigate(`/admin/user/${searchInput.trim()}`);
//     }
//   };

//   return (
//     <section className="user-list-section">
//       <h2>All Users</h2>

//       {/* Search Bar */}
//       <div className="search-bar">
//         <input
//           type="text"
//           placeholder="Search by username..."
//           value={searchInput}
//           onChange={e => setSearchInput(e.target.value)}
//         />
//         <button onClick={handleSearch}>Search</button>
//       </div>

//       {/* Loading, Error, or User List */}
//       {loading && <div className="loading-message">Loading...</div>}

//       {error && <p style={{ color: "red" }}>{error}</p>}

//       <ul className="username-list">
//         {allUsers
//           .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
//           .map(u => (
//             <li key={u.username}>
//               <span>{u.username}</span>
//               <button
//                 className="show-btn"
//                 onClick={() => navigate(`/admin/user/${u.username}`)}
//               >
//                 Show
//               </button>
//             </li>
//           ))}
//       </ul>

//       {/* Pagination */}
//       {allUsers.length > PAGE_SIZE && (
//         <div className="pager">
//           <input
//             type="range"
//             min={1}
//             max={totalPages}
//             value={page}
//             step={1}
//             onChange={e => setPage(Number(e.target.value))}
//           />
//           <div className="page-numbers">
//             {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
//               <button
//                 key={n}
//                 className={n === page ? "page-num current" : "page-num"}
//                 onClick={() => setPage(n)}
//               >
//                 {n}
//               </button>
//             ))}
//           </div>
//         </div>
//       )}
//     </section>
//   );
// }
// export default UserList;

// src/pages/UserListPage.tsx
import React from "react";
import { JSX, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User } from "../components/User";
import "../styles/UserListPage.css";
import { AdminSidebar } from "../components/AdminSidebar";

const PAGE_SIZE = 6;
interface Props{
  user: User
}
/**
 * `UserList` Component
 *
 * Displays a list of all users in the system for the admin panel.
 * Includes:
 * - Search functionality to locate a user by username
 * - Pagination for easier browsing
 * - Navigation to detailed user views
 */
export function UserList({ user }: Props): JSX.Element {
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [currentPage, setCurrentPage] = useState<"info" | "users">("users");

  const navigate = useNavigate();
  const totalPages = Math.max(1, Math.ceil(allUsers.length / PAGE_SIZE));

  // helper that picks the right endpoint
  async function loadUsers(term: string): Promise<User[]> {
    const endpoint = term.trim()
      ? `${import.meta.env.VITE_BACKEND_URL}/users/${encodeURIComponent(term.trim())}`
      : `${import.meta.env.VITE_BACKEND_URL}/users`;

    const res = await fetch(endpoint);
    if (!res.ok) {
      throw new Error(`Server responded ${res.status}`);
    }
    const payload = await res.json();
    // GET /users/:username returns a single object; normalize to array
    return Array.isArray(payload) ? payload : [payload];
  }

  // on mount load all users
  useEffect(() => {
    setLoading(true);
    loadUsers("")
      .then(users => {
        setAllUsers(users);
        setError(null);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setAllUsers([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const results = await loadUsers(searchInput);
      if (results.length === 0) {
        alert(`User '${searchInput}' does not exist.`);
      } else if (results.length === 1 && searchInput.trim()) {
        // go straight to the detail view
        navigate(`/admin/user/${results[0].username}`);
      } else { 
        // if blank search or multiple matches, show them in the list
        setAllUsers(results);
        setPage(1);
      }
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
      setAllUsers([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-wrapper">
      <AdminSidebar currentPage={currentPage} setCurrentPage={setCurrentPage} user={user}/>

      <main className="admin-main">
        <section className="user-list-section">
          <h2>All Users</h2>

          <div className="search-bar">
            <input
              type="text"
              placeholder="Search by username..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
            />
            <button onClick={handleSearch}>Search</button>
          </div>

          {loading && <div className="loading-message">Loading...</div>}
          {error && <p style={{ color: "red" }}>{error}</p>}

          <ul className="username-list">
            {allUsers
              .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
              .map(u => (
                <li key={u.username}>
                  <span>{u.username}</span>
                  <button
                    className="show-btn"
                    onClick={() => navigate(`/admin/user/${u.username}`)}
                  >
                    Show
                  </button>
                </li>
              ))}
          </ul>

          {allUsers.length > PAGE_SIZE && (
            <div className="pager">
              <input
                type="range"
                min={1}
                max={totalPages}
                value={page}
                step={1}
                onChange={e => setPage(Number(e.target.value))}
              />
              <div className="page-numbers">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                  <button
                    key={n}
                    className={n === page ? "page-num current" : "page-num"}
                    onClick={() => setPage(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default UserList;
