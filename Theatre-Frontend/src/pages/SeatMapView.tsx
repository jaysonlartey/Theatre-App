// /**
//  * SeatMapView.tsx
//  * Renders and manages the interactive seat map, including CRUD operations for seats.
//  */
import React, { useEffect, useRef, useState } from "react";
import { Seat, SeatMapArray, SeatVisual } from "../types/Seat";
import { Seatmap } from "@alisaitteke/seatmap-canvas-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import Cookies from "js-cookie";
import "./style.css";

type SeatClickEvent = {
  isSelected: () => boolean;
  item: { salable: boolean };
  select: () => void;
  unSelect: () => void;
};
interface SeatMapViewProps {
  setSelectedSeat?: React.Dispatch<React.SetStateAction<string[]>>;
}
/**
 * SeatMapView component:
 * Fetches, displays, and updates an interactive seat map.
 * Supports adding, updating, and deleting seats visually and in the database.
 *
 * @component
 * @example
 * return (
 *   <SeatMapView />
 * );
 */
const SeatMapView: React.FC<SeatMapViewProps> = ({ setSelectedSeat }) => {
  const navigate = useNavigate();
  const seatmapRef = useRef<InstanceType<typeof Seatmap> | null>(null);
  const [blocks, setBlocks] = useState<SeatMapArray[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSeat, setSeat] = useState<SeatVisual | null>(null);
  const location = useLocation();
  let selectedSeats = location.state?.selectedSeats || [];
  const [seats, setSelectedSeats] = useState<string[]>([]);
  const [showSeatModal, setShowSeatModal] = useState(false);
  const [, setClickCount] = useState(0);
  const [clickTimeout, setClickTimeout] = useState<ReturnType<
    typeof setTimeout
  > | null>(null);
  const { userRole } = useAuth();

  // Visual style and interaction config for the seat map( from a npm package)
  const config = {
    legend: false,
    style: {
      seat: {
        hover: "#8fe100",
        color: "#f0f7fa",
        selected: "#8fe100",
        check_icon_color: "#fff",
        not_salable: "#0088d3",
        focus: "#f0f7fa",
      },
      legend: {
        font_color: "#3b3b3b",
        show: true,
      },
      block: {
        title_color: "#fff",
      },
    },
  };

  /**
   * Fetches seats from backend on mount and populates the visual blocks.
   * @async
   */
  useEffect(() => {
    const fetchSeats = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL}/seatMap`,
          {
            method: "GET",
          }
        );
        const data: Seat[] = await response.json();
        const saved = JSON.parse(Cookies.get("selectedSeats") || "[]");

        const seatVisuals: SeatVisual[] = data.map((seat, index) => ({
          id: seat.seatNum,
          x: (index % 10) * 40,
          y: Math.floor(index / 10) * 40,
          salable: seat.availability,
          note: "General",
          title: `${seat.seatNum}`,
          price: seat.price,
          selected: saved.includes(seat.seatNum.toString()),
        }));

        setBlocks([
          {
            seatMapId: 1,
            seats: seatVisuals,
          },
        ]);
        setSelectedSeats(saved);
        if (setSelectedSeat) setSelectedSeat(saved);
      } catch (error) {
        console.error("Failed to fetch seats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSeats();
  }, []);
  /**
   * Handles when a user clicks on a seat.
   * @param seat - The clicked seat's event data.
   */
  const seatClick = (
    seat: SeatClickEvent & { item: { id: number; salable: boolean } }
  ) => {
    const seatId = seat.item.id.toString(); // Convert ID to string format to match cart logic
    // Track click count for double-click detection
    setClickCount((prev) => {
      const newCount = prev + 1;

      if (newCount === 2) {
        if (clickTimeout) clearTimeout(clickTimeout);
        setClickCount(0);
        openSeatModal(seat.item.id); // Open modal on double-click
      } else {
        const timeout = setTimeout(() => {
          setClickCount(0);
        }, 300); // resets after 300ms if no second click
        setClickTimeout(timeout);
      }

      return newCount;
    });

    // Selection logic for salable seats
    if (seat.item.salable) {
      if (!seat.isSelected()) {
        seat.select();
        setSelectedSeats((prev) => {
          const updated = [...prev, seatId];
          Cookies.set("selectedSeats", JSON.stringify(updated));
          if (setSelectedSeat) setSelectedSeat(updated);
          return updated;
        });
        // trying to save seats in cart
        selectedSeats = seats;
      } else {
        seat.unSelect();
        setSelectedSeats((prev) => {
          const updated = prev.filter((s) => s !== seatId);
          Cookies.set("selectedSeats", JSON.stringify(updated));
          if (setSelectedSeat) setSelectedSeat(updated);
          return updated;
        });
      }
    }
  };
  /**
   * Opens a modal for seat details upon a double-click.
   * @param seatId - The ID of the seat to open in the modal.
   */
  const openSeatModal = async (seatId: number) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/seatMap/${seatId}`
      );
      if (!response.ok) throw new Error("Failed to fetch seat info");

      const seatData: Seat = await response.json();

      const seatVisual: SeatVisual = {
        id: seatData.seatNum,
        x: 0,
        y: 0,
        salable: seatData.availability,
        note: "General",
        title: `${seatData.seatNum}`,
        price: seatData.price,
      };

      setSeat(seatVisual);
      setShowSeatModal(true);
    } catch (err) {
      console.error("Error fetching seat:", err);
    }
  };

  /**
   * Renders the seat map view and its interactive features.
   *
   * This component renders a dynamic interface based on the current state of the seat map,
   * providing feedback during loading and displaying the seat map and associated controls when ready.
   * It includes functionalities for adding a seat, viewing seat details, updating and deleting seats.
   *
   * @returns {JSX.Element} The SeatMapView component JSX.
   */
  return (
    <div className="seat-selection-container">
      <h2>Select Your Seat</h2>
      {!loading && (
        <p style={{ color: "#222", fontWeight: "bold", marginBottom: "20px" }}>
          Click on a seat to select it
        </p>
      )}

      {loading ? (
        <p style={{ color: "white", padding: "1rem" }}>Loading seats...</p>
      ) : blocks.length === 0 || blocks[0].seats.length === 0 ? (
        <p style={{ color: "#222", padding: "2rem" }}>No seats available.</p>
      ) : (
        <div className="seatmap-container">
          {blocks.length > 0 && blocks[0].seats.length > 0 && (
            <Seatmap
              className="seatmap-container"
              ref={seatmapRef}
              seatClick={seatClick}
              blocks={[
                {
                  id: blocks[0].seatMapId,
                  title: "John Abbott Theatre",
                  color: "grey",
                  labels: [],
                  seats: blocks[0].seats,
                },
              ]}
              config={config}
            />
          )}

          <button
            className="cart-button"
            onClick={() => {
              const current =
                selectedSeats.length > 0
                  ? selectedSeats
                  : JSON.parse(Cookies.get("selectedSeats") || "[]");

              if (current.length > 0) {
                const expirationTime = new Date();

                expirationTime.setMinutes(expirationTime.getMinutes() + 15);
                Cookies.set("selectedSeats", JSON.stringify(current), {
                  expires: expirationTime,
                });
                navigate("/cart", { state: { selectedSeats: current } });
              } else {
                alert("Please select at least one seat.");
              }
            }}
          >
            Go to Cart
          </button>
        </div>
      )}
    </div>
  );
};

export default SeatMapView;
