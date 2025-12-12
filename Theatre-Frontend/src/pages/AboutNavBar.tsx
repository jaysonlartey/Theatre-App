import React from "react";
import "../styles/AboutNavBar.css";


const AboutNavBar: React.FC = () => {
  return (
    <div className="about-container">
      <h1>About JAC Theatre</h1>
      <p>
        The JAC Theatre Website was made from a desire to modernize and simplify
        the theatre experience — for both administrators and attendees. We saw
        the limitations of the system and wanted to create something better: a 
        centralized, user-friendly platform that manages everything from ticket 
        sales and seat selection to show listings and admin controls.
      </p>

      <h2>Our Motivation</h2>
      <p>
        Our team came together to work on this theatre project :
        Inspired by platforms like Ticketmaster and Cineplex, our goal was to
        build a theatre platform tailored specifically for the John Abbott College
        community — clean, responsive, and built with real users in mind.
      </p>

      <h2>Our Intention</h2>
      <p>
        We aimed to create a full-stack application that prioritizes accessibility,
        security, and convenience. From seamless seat reservations to robust
        admin dashboards, our platform empowers both sides of the theatre
        experience. For admins, it means full control over shows, users, and seating.
        For users, it means a stress-free way to discover events, reserve seats,
        and manage their own profiles — all from one place.
      </p>

      <p>
        This project also gave us the opportunity to apply our technical skills
        meaningfully: from designing secure authentication systems to handling
        real-time seat data and crafting smooth UI interactions. Ultimately,
        we wanted to create something usable, scalable, and helpful — and we hope
        it serves our theatre community well.
      </p>

      <p><strong>— Team JAC Theatre (Alaa, Antonina, Jayson)</strong></p>
    </div>
  );
};

export default AboutNavBar;
