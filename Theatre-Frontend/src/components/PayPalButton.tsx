import React, { useEffect, useState } from "react";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";

interface PayPalButtonProps {
  amount: number;  
  onSuccess: (details: any) => void; 
}

const PayPalButton: React.FC<PayPalButtonProps> = ({ amount, onSuccess }) => {
  const [clientId, setClientId] = useState<string>("");

  useEffect(() => {
    fetch(`${import.meta.env.VITE_BACKEND_URL}/paypal-config`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch");
        }
        return res.json();
      })
      .then((data) => setClientId(data.clientId))
      .catch((err) => console.error("Failed to load PayPal Client ID", err));
  }, []);

  if (!clientId) return <p>Loading PayPal...</p>;

  return (
    
    <PayPalScriptProvider
    options={{
      clientId: clientId,
      components: "buttons",
      currency: "CAD" 
    }}
  >
    <div style={{ background: "transparent", border: "none", padding: 0 }}>
    <PayPalButtons
      style={{
        layout: "horizontal",
        color: "white",     
        shape: "rect",       
        label: "paypal",
        tagline: false
      }}
      createOrder={(data, actions) => {
        return actions.order?.create({
          intent: "CAPTURE",
          purchase_units: [
            {
              amount: {
                currency_code: "CAD",
                value: amount.toFixed(2),
              },
            },
          ],
        });
      }}
      onApprove={(data, actions) => {
        return new Promise<void>((resolve, reject) => {
          if (!actions.order) {
            console.error("Order not available");
            reject("Order not available");
            return;
          }
  
          actions.order
            .capture()
            .then((details) => {
              const payerName = details.payer?.name?.given_name || "Guest";
              console.log(`Transaction completed by ${payerName}`);
              onSuccess(details);
              resolve();
            })
            .catch((error) => {
              console.error("Error capturing order:", error);
              reject(error);
            });
        });
      }}
    />
      </div>
  </PayPalScriptProvider>  
  );
};

export default PayPalButton;
