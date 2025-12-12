// App.tsx
import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import toast from "react-hot-toast";
import { requestNotificationPermission } from "./notifications";
import { onMessage } from "firebase/messaging";
import { messaging } from "./firebase";

//import NavBar from "./components/NavBar";
import Modal from "./components/Modal";

import { MainLayout } from "./layouts/MainLayout";
import Home from "./pages/Home";
import AllShows from "./pages/AllShows";
import ListShows from "./pages/ListShows";
import SingleShow from "./pages/SingleShow";

import AddShow from "./pages/AddShow";
import UpdateShow from "./pages/UpdateShow";
import DeleteShow from "./pages/DeleteShow";

import { AddSeatForm } from "./pages/AddSeatForm";
import { UpdateSeatForm } from "./pages/UpdateSeatForm";
import { DeleteSeatForm } from "./pages/DeleteSeatForm";

import SeatSelection from "./pages/SeatSelection";
import Cart from "./pages/Cart";
import Payment from "./pages/Payment";
import Confirmation from "./pages/Confirmation";

import Register from "./pages/Register";
import Login from "./pages/Login";
import VerifyEmail from "./pages/VerifyEmail";
import VerifyNotice from "./pages/VerifyNotice";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import CompleteProfile from "./pages/CompleteProfile";

import QRScanner from "./pages/QRScanner";
import TicketPersonProfile from "./pages/TicketPersonProfile";
import AdminAddSeat from "./pages/AdminAddSeat";
import AdminUpdateSeat from "./pages/AdminUpdateSeat";
import AdminDeleteSeat from "./pages/AdminDeleteSeat";
import { DisplayShow } from "./pages/DisplayShow";
import SeatMapView from "./pages/SeatMapView";
import SeatDetailPage from "./pages/SeatDetailPage";
import UserProfile2 from "./pages/UserProfile2";
import UserList from "./pages/UserListPage";
import UserDetailsPage from "./pages/UserDetailsPage";
import { PastShows } from "./components/PastShows";
import AdminProfile2 from "./pages/AdminProfile2";
import { AddUserForm } from "./components/AddUserForm";
import { DeleteButton } from "./components/DeleteButton";
import { UserUpdateForm } from "./components/UserUpdateForm";
import AboutNavBar from "./pages/AboutNavBar";

// import AdminUpdateUser from "./pages/AdminUpdateUser";
// import AdminDeleteUser from "./pages/AdminDeleteUser";
import "./App.css";
import { UpdateUser } from "./components/UpdateUser";
import { User } from "./components/User";

import AdminUpdateUser from "./pages/AdminUpdateUser";
import AdminDeleteUser from "./pages/AdminDeleteUser";
import {AddUser} from "./components/AddUser";

import { LocationCookie } from "./components/LocationCookie";
import AdminSeatMapView from "./pages/AdminSeatMapView";
import AdminSeatMapList from "./pages/AdminSeatMapList";
import "./App.css";

const ProtectedRoute: React.FC<{
  element: JSX.Element;
  allowedRoles?: string[];
}> = ({ element, allowedRoles }) => {
  const { token, userRole } = useAuth();
  if (!token) return <Navigate to="/" />;
  if (allowedRoles && !allowedRoles.includes(userRole!))
    return <Navigate to="/" />;
  return element;
};

export default function App() {
  const { token, userRole, logout } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [ ,setUser] = useState<User | null>(null);
    useEffect(() => {
      requestNotificationPermission();
      onMessage(messaging, (payload) => {
        toast(`${payload.notification?.title}: ${payload.notification?.body}`);
      });
    }, []);
  
    // dummy data for profile pages
    const mockUser = {
      name: "Rita Youssef",
      email: "rita@example.com",
      password: "",   
      phone: "123-456-7890",
      role: userRole || "user",
      scannedTickets: ["#1", "#2", "#3"],
    };
  
    return (
      <Router>
              <LocationCookie />

        {/* login/register modals */}
        {showLogin && (
          <Modal isOpen onClose={() => setShowLogin(false)}>
            <Login
              onClose={() => setShowLogin(false)}
              openRegisterModal={() => {
                setShowLogin(false);
                setShowRegister(true);
              }}
            />
          </Modal>
        )}
        {showRegister && (
          <Modal isOpen onClose={() => setShowRegister(false)}>
            <Register
              onClose={() => setShowRegister(false)}
              openLoginModal={() => {
                setShowRegister(false);
                setShowLogin(true);
              }}
            />
          </Modal>
        )}
  
        <Routes>
          {/* wrap everything in MainLayout */}
          <Route
            element={
              <MainLayout
                token={token || ""}
                userRole={userRole}
                handleLogout={logout}
                openLoginModal={() => setShowLogin(true)}
                openRegisterModal={() => setShowRegister(true)}
              />
            }
          >
            {/* public */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<DisplayShow />} />
            <Route path="/shows"  element={<ListShows
                             shows={[]}             
                           />}
            />
            <Route path="/shows/:id" element={<SingleShow />} />
  
            <Route
              path="/verify-notice"
              element={
                <VerifyNotice
                  onClose={() => setShowRegister(false)}
                  openLoginModal={() => {
                    setShowLogin(true);
                    setShowRegister(false);
                  }}
                />
              }
            />
            <Route
              path="/verify"
              element={<VerifyEmail openLoginModal={() => setShowLogin(true)} logout={logout} />}
            />
          
        
          
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/complete-profile" element={<CompleteProfile />} />

         {/* authenticated */}
          <Route
            path="/seats"
            element={
              <ProtectedRoute
                element={<SeatMapView setSelectedSeat={setSelectedSeats} />}
                allowedRoles={["user"]}
              />
            }
          />
          <Route
            path="/seatMap"
            element={
              <ProtectedRoute
                allowedRoles={["admin"]}
                element={<AdminSeatMapList />}
              />
            }
          />
          <Route path="/seatMap/:id" element={<AdminSeatMapView />} />

          <Route path="/cart" element={<ProtectedRoute element={<Cart />} />} />
          <Route
            path="/payment"
            element={<ProtectedRoute element={<Payment />} />}
          />
          <Route
            path="/confirmation"
            element={<ProtectedRoute element={<Confirmation />} />}
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute
                element={<UserProfile2 />}
                allowedRoles={["user"]}
              />
            }
          />
          <Route
            path="/update-profile"
            element={
              <ProtectedRoute
                element={<UpdateUser user={user} setUser={setUser} />}
                allowedRoles={["user"]}
              />
            }
          />

          <Route
            path="/scan-ticket"
            element={
              <ProtectedRoute
                element={<QRScanner />}
                allowedRoles={["ticket_person"]}
              />
            }
          />

          {/* admin only */}
          {/* <Route
            path="/admin"
           
            element={
              <ProtectedRoute
                element={<UserProfile2 />}
                allowedRoles={["user"]}
              />
            }
          /> */}
          <Route
            path="/scan-ticket"
            element={
              <ProtectedRoute
                element={<QRScanner />}
                allowedRoles={["ticket_person"]}
              />
            }
          />

          {/* admin only */}
          <Route
            path="/admin/dashboard"
            element={
               <ProtectedRoute

                element={<AdminProfile2 user={user}/>}
                allowedRoles={["admin"]}
              />
            }
          />

          {/* user-management under admin */}
          {/* admin only */}
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute element={<UserList user={user}/>} allowedRoles={["admin"]} />
            }
          />
          <Route
            path="/admin/users/add"
            element={

              <ProtectedRoute element={<AddUser user={user}/>} allowedRoles={["admin"]} />
            }
          />
          
          <Route
            path="/admin/user/:username"

            element={
              <ProtectedRoute
                element={<UserDetailsPage user={user}/>}
                allowedRoles={["admin"]}
              />
            }
          />

          <Route
            path="/admin/users/:username/update"
            element={
              <ProtectedRoute
                element={<AdminUpdateUser />}
                allowedRoles={["admin"]}
              />
            }
          />
          <Route
            path="/admin/users/:id/delete"
            element={
              <ProtectedRoute
                element={<AdminDeleteUser />}
                allowedRoles={["admin"]}
              />
            }
          />


          <Route
            path="/admin/users/:username/update"
            element={
              <ProtectedRoute
                element={<AdminUpdateUser />}
                allowedRoles={["admin"]}
              />
            }
          />
          <Route
            path="/admin/users/:id/delete"
            element={
              <ProtectedRoute
                element={<AdminDeleteUser />}
                allowedRoles={["admin"]}
              />
            }
          />
        
          {/* extra standalone pages */}
          <Route
            path="/past-shows"
            element={
              <ProtectedRoute
                element={<PastShows />}
                allowedRoles={["user", "admin"]}
              />
            }
          />
          <Route
            path="/admin/shows"
            element={
              <ProtectedRoute element={<AllShows />} allowedRoles={["admin"]} />
            }
          />
          <Route
            path="/admin/shows/add"
            element={
              <ProtectedRoute element={<AddShow />} allowedRoles={["admin"]} />
            }
          />
          <Route
            path="/admin/shows/update/:id"
            element={
              <ProtectedRoute
                element={<UpdateShow />}
                allowedRoles={["admin"]}
              />
            }
          />
          <Route
            path="/admin/shows/delete/:id"
            element={
              <ProtectedRoute
                element={<DeleteShow />}
                allowedRoles={["admin"]}
              />
            }
          />
          <Route
            path="/seatMap/:seatNum"
            element={
              <ProtectedRoute
                element={<SeatDetailPage />}
                allowedRoles={["user", "admin"]}
              />
            }
          />
          <Route
            path="/admin/seatMap/"
            element={
              <ProtectedRoute
                element={<AdminAddSeat />}
                allowedRoles={["admin"]}
              />
            }
          />
          <Route
            path="/admin/seatMap/:seatNum/update"
            element={
              <ProtectedRoute
                element={<AdminUpdateSeat />}
                allowedRoles={["admin"]}
              />
            }
          />
          <Route
            path="/admin/seatMap/:seatNum/delete"
            element={
              <ProtectedRoute
                element={<AdminDeleteSeat />}
                allowedRoles={["admin"]}
              />
            }
          />

          {/* ticket-person only */}
          <Route
            path="/ticket-person/profile"
            element={
              <ProtectedRoute
                element={<TicketPersonProfile user={mockUser} />}
                allowedRoles={["ticket_person"]}
              />
            }
          />

          {/* Project */}
          <Route path="/aboutUs" element={<AboutNavBar />} />

          {/* fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}
            
