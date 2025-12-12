// src/pages/Confirmation.tsx
import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

const Confirmation: React.FC = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }
  
    axios
      .get(`${import.meta.env.VITE_BACKEND_URL}/stripe/session?session_id=${sessionId}`)
      .then((res) => {
        setSession(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching session:", err);
        setError("Failed to fetch session info.");
        setLoading(false);
      });
  }, [sessionId]);
  

  if (loading) return <p>Loading your ticket details...</p>;
if (error) return <p>{error}</p>;

if (!session) {
  return (
    <div className="confirmation-container">
      <h2>🎉 Payment Successful via PayPal!</h2>
      <p>Your ticket has been confirmed and emailed to you.</p>
    </div>
  );
}

return (
  <div className="confirmation-container">
    <h2>🎉 Payment Successful!</h2>
    <p>Thank you, <strong>{session.customer_details?.email}</strong>!</p>
    <p>Your payment of <strong>${(session.amount_total / 100).toFixed(2)}</strong> was received.</p>
    <p>A confirmation email has been sent to you.</p>
    <p>Your ticket will be available at check-in.</p>
  </div>
);
};
export default Confirmation;
