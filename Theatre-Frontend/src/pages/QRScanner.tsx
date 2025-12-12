import React, { useEffect, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

const QRScanner: React.FC = () => {
    const [scannedData, setScannedData] = useState<string | null>(null);

    useEffect(() => {
         // Initialize the QR code scanner
        const scanner = new Html5QrcodeScanner(
            "reader", 
            { fps: 10, qrbox: 250 }, 
            false 
        );
        // Render the scanner and handle the result
        scanner.render(
            (decodedText) => {
                // Set the scanned data
                setScannedData(decodedText);
                 // Verify the scanned ticket
                verifyTicket(decodedText);
                // Clear the scanner after successful scan
                scanner.clear(); 
            },
            (error) => {
                 // Log any scanning errors
                console.error("QR Code scanning error:", error);
            }
        );
        // Cleanup the scanner on component unmount
        return () => {
            scanner.clear();
        };
    }, []);
    // Function to verify the scanned ticket
    //NEED TO ADD PRICE TO THIS METHOD
    const verifyTicket = async (ticketId: string) => {
        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/verify-ticket`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ticketId }),
            });

            const data = await response.json();
             // Alert the verification result
            alert(data.message);
        } catch (error) {
            // Log any verification errors
            console.error("Verification failed:", error);
        }
    };

    return (
        <div>
            <h2>Scan Ticket QR Code</h2>
            <div id="reader"></div> {/* QR Code Scanner */}
            {scannedData && <p>Scanned Ticket ID: {scannedData}</p>}
        </div>
    );
};

export default QRScanner;
