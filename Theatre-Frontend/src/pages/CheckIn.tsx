import React, { useState, useEffect } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import "./CheckIn.css";

const CheckIn: React.FC = () => {
    const [scannedTicket, setScannedTicket] = useState<string | null>(null);
    const [ticketDetails, setTicketDetails] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const scanner = new Html5QrcodeScanner(
            "reader", 
            {
                fps: 10,
                qrbox: { width: 250, height: 250 },
            },
            false 
        );

        scanner.render(
            (decodedText: string) => handleScan(decodedText), 
            (error: any) => handleError(error) 
        );

        return () => {
            scanner.clear();
        };
    }, []);

    const handleScan = (ticketId: string) => {
        if (ticketId) {
            setScannedTicket(ticketId);
            verifyTicket(ticketId);
        }
    };

    const handleError = (err: any) => {
        setError("Error scanning QR code: " + err);
    };

    const verifyTicket = async (ticketId: string) => {
        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/check-in`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ticketId }),
            });

            const data = await response.json();

            if (response.ok) {
                setTicketDetails(data);
                setError(null);
            } else {
                setError(data.message);
            }
        } catch (error) {
            setError("Verification failed.");
        }
    };

    return (
        <div className="checkin-container">
            <h2>Scan Ticket QR Code</h2>
            <div id="reader"></div> {/* Scanner will render inside this div */}

            {error && <p className="error-message">{error}</p>}

            {ticketDetails && (
                <div className="ticket-info">
                    <h3>Ticket Details</h3>
                    <p><strong>Seat:</strong> {ticketDetails.seatMapId}</p>
                    <p><strong>Purchaser:</strong> {ticketDetails.email}</p>
                    <p><strong>Show ID:</strong> {ticketDetails.showId}</p>
                    <p className="success-message">Check-in successful!</p>
                </div>
            )}
        </div>
    );
};

export default CheckIn;
