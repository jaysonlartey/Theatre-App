import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import PayPalButton from "../components/PayPalButton";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { jwtDecode } from "jwt-decode";
import "./payment.css";


const Payment: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = useAuth();

  const { selectedSeats = [], donation, total } = location.state || { selectedSeats: [], donation: 0, total: 0 };
  const [stripeUrl, setStripeUrl] = useState<string>("");
  const [reminderOptIn, setReminderOptIn] = useState(true);
  const [announcementOptIn, setAnnouncementOptIn] = useState(true);
  const salesTax = selectedSeats.length * 15.9 * 0.1;

  const totalAmount = total;


  useEffect(() => {
    const fetchStripeLink = async () => {
      try {
        const email = getUserEmail();
  
        const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/stripe/payment-link`, {
          email,
          seats: selectedSeats.map((seat: string) => ({
            seatMapId: seat,
            price: 15.9,
          })),
          donation,
          salesTax,
          
        });
        console.log("Stripe URL:", response.data.url);
  
        setStripeUrl(response.data.url);
      } catch (err) {
        console.error("Error fetching Stripe link:", err);
      }
    };
  
    fetchStripeLink();
  }, [totalAmount]);
  
  const getUserEmail = () => {
    if (!token) return "unknown@example.com";
    try {
      const decoded: any = jwtDecode(token);
      return decoded.email || "unknown@example.com";
    } catch (error) {
      console.error("Error decoding token:", error);
      return "unknown@example.com";
    }
  };

  const handlePaymentSuccess = () => {
    const email = getUserEmail();
    const ticketId = `TICKET-${Math.floor(Math.random() * 10000)}`;

    axios
      .post(`${import.meta.env.VITE_BACKEND_URL}/confirm-ticket`, {
        email,
        ticketId,
      })
      .then((response) => {
        console.log(response.data.message);

        // Save notification preferences
        axios.post(`${import.meta.env.VITE_BACKEND_URL}/save-preferences`, {
          email,
          reminderOptIn,
          announcementOptIn,
        });

        navigate("/confirmation");
      })
      .catch((error) => console.error("Error confirming ticket:", error));
  };

  return (
    <div className="payment-container">
      <div className="payment-box">
        <h2 className="payment-title">Payment Options</h2>
                
        <div className="checkbox-group">
          <label style={{ marginBottom: "5px" }}>
            Receive a reminder 1 day before the show
          </label>
          <input style={{ alignContent: "center" }}
            type="checkbox"
            checked={reminderOptIn}
            onChange={() => setReminderOptIn(!reminderOptIn)}
          />

       
          <label style={{ marginBottom: "5px" }}>
            Receive announcements or updates related to this show
          </label>
          <input style={{ alignContent: "center" }}
            type="checkbox"
            checked={announcementOptIn}
            onChange={() => setAnnouncementOptIn(!announcementOptIn)}
          />
        </div>

        <p><strong>Donation Amount:</strong> ${donation}</p>
        <p><strong>Total Amount:</strong> ${totalAmount.toFixed(2)}</p>
        <div className="payment-summary">
        <PayPalButton amount={totalAmount} onSuccess={handlePaymentSuccess} />

        <button
          className="stripe-button"
          onClick={() => {
            if (stripeUrl) {
              window.open(stripeUrl, "_blank");
            } else {
              alert("Stripe URL not ready yet.");
            }
          }}
        >
          Pay with Stripe
        </button>  
         </div>
      </div>
    </div>
  );
};

export default Payment;
