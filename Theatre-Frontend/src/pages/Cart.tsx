import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Cart.css";
import { useLocation } from "react-router-dom";
import Cookies from "js-cookie";


const Cart: React.FC = () => {
  const [show1Quantity, setShow1Quantity] = useState(1);
  const [show2Quantity, setShow2Quantity] = useState(1);
  const [donation, setDonation] = useState<number>(0);
  const location = useLocation();
  const selectedSeats = location.state?.selectedSeats || [];
  const [seats, setSeats] = useState<string[]>(selectedSeats);
  const navigate = useNavigate();

  const ticketPrice = 15.9;
  const subtotal = ticketPrice * seats.length + donation;
  const salesTax = subtotal * 0.1;
  const total = subtotal + salesTax;

  const removeSeat = (seatToRemove: string) => {
    const updatedSeats = seats.filter((seat) => seat !== seatToRemove);
    setSeats(updatedSeats);

    Cookies.set("selectedSeats", JSON.stringify(updatedSeats), { expires: 1 });
  };
const handleCheckout = () => {
    if (seats.length === 0) {
      alert("Please select at least one seat.");
      return;
    }
    navigate("/payment", { state: { selectedSeats: seats, donation, total } });
  };
  return (
    <div className="cart-container">
      <h2>Your Cart</h2>
      <table className="cart-table">
        <thead>
          <tr>
            <th>Shows</th>
            <th>Seats</th>
            <th>Price</th>
            <th></th>
          </tr>
        </thead>
                <tbody>
          <tr>
            <td rowSpan={seats.length + 1}>Show 1</td>
          </tr>
          {seats.map((seat, idx) => (
            <tr key={seat}>
              <td colSpan={1}>{seat}</td>
              <td colSpan={1}>${ticketPrice.toFixed(2)}</td>
              <td>
                <button onClick={() => removeSeat(seat)}>-</button>
              </td>
            </tr>
          ))}
          <tr>
            <td colSpan={2}>Add Donation</td>
            <td>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={donation.toString()}
              onChange={(e) => {
                const numeric = e.target.value.replace(/\D/g, "");
                setDonation(Number(numeric));
              }}
            />
            </td>
            <td>${donation.toFixed(2)}</td>
          </tr>
        </tbody>

      </table>
      
      <div className="summary">
        <p>Subtotal: ${subtotal.toFixed(2)}</p>
        <p>Sales Tax: ${salesTax.toFixed(2)}</p>
        <p className="total">Total: ${total.toFixed(2)}</p>
      </div>
      <button onClick={() => navigate(-1)} className="back-button">← Back to Seats</button>
      <button className="pay-button" onClick={handleCheckout}>Proceed to Checkout</button>
    </div>
  );
};

export default Cart;