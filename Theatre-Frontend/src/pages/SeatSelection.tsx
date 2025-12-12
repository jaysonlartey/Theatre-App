import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./style.css";
import seatMap from "../assets/seat-map.jpg";

interface SeatSelectionProps {
  setSelectedSeat: React.Dispatch<React.SetStateAction<string>>;
}

const SeatSelection: React.FC<SeatSelectionProps> = ({ setSelectedSeat }) => {
  const navigate = useNavigate();
  const [selectedSeat, setSeat] = useState<string>("");
  const [timeLeft, setTimeLeft] = useState<number>(15 * 60); // 15 minutes
  const timerStarted = useRef(false); // prevent restarting the timer on every render
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  useEffect(() => {
    if (!timerStarted.current) {
      timerStarted.current = true;

      const interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            alert("Reservation session timed out!");
            navigate("/");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [navigate]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const secs = (seconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const handleSeatSelect = (seat: string) => {
    setSeat(seat);
    setSelectedSeat(seat);
  };
  const handleSeatToggle = (seat: string) => {
    setSelectedSeats(
      (prev) =>
        prev.includes(seat)
          ? prev.filter((s) => s !== seat) // Deselect seat
          : [...prev, seat] // Select seat
    );
  };

  const handleGoToCart = () => {
    if (selectedSeats.length > 0) {
      navigate("/cart", { state: { selectedSeats } });
    } else {
      alert("Please select at least one seat.");
    }
  };

  const seats: string[] = [];
  for (let row of "ABCDEFGH") {
    for (let num = 1; num <= 10; num++) {
      seats.push(`${row}${num}`);
    }
  }

  return (
    <div className="seat-selection-container">
      <h2>Select Your Seat</h2>
      <p>
        Reservation time left: <strong>{formatTime(timeLeft)}</strong>
      </p>
      <div className="seat-map-container">
        <img src={seatMap} alt="Seat Map" className="seat-map" />
        <div className="seats-overlay">
          {seats.map((seat) => (
            <button
              key={seat}
              className={`seat-button ${
                selectedSeats.includes(seat) ? "selected" : ""
              }`}
              onClick={() => handleSeatToggle(seat)}
            >
              {seat}
            </button>
          ))}
        </div>
      </div>
      <button className="cart-button" onClick={handleGoToCart}>
        Go to Cart
      </button>
    </div>
  );
};

export default SeatSelection;
