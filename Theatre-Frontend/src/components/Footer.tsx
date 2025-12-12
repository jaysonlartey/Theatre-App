import React from "react";
import { JSX } from "react";
import "./Footer.css";
import JacLogo from "../assets/JAC_BW_BLANK_lighter.png";

/**
 * Footer component.
 *
 * This component renders the footer section of the application, which includes:
 * - Social media icons for platforms like Facebook, Twitter, Instagram, LinkedIn, and YouTube.
 * - Contact information for various departments such as Security, Human Resources, Admissions, and Continuing Education.
 * - A bottom bar with branding (logo), copyright information, and legal links.
 *
 * @returns {JSX.Element} The rendered footer component
 */
export function Footer(): JSX.Element {
  return (
    <div className="footer-wrapper">
      <footer className="custom-footer">
        {/* Top - Social Media Icons */}
        <div className="footer-socials">
          <img
            src="https://johnabbott.qc.ca/wp-content/uploads/2020/06/facebook.png"
            alt="Facebook"
          />{" "}
          {/* Facebook icon */}
          <img
            src="https://johnabbott.qc.ca/wp-content/uploads/2024/01/twitter-x.png"
            alt="Twitter / X"
          />{" "}
          {/* Twitter/X icon */}
          <img src="../../instagram.svg" alt="Instagram" />{" "}
          {/* Instagram icon */}
          <img
            src="https://johnabbott.qc.ca/wp-content/uploads/2020/06/linkedin.png"
            alt="LinkedIn"
          />{" "}
          {/* LinkedIn icon */}
          <img
            src="https://johnabbott.qc.ca/wp-content/uploads/2020/06/youtube.png"
            alt="YouTube"
          />{" "}
          {/* YouTube icon */}
        </div>

        {/* Middle - Contact Info in a Single Row */}
        <div className="footer-contact-row">
          <div>
            <h4>Security - Inquiries</h4>
            <p>T: 514.457.6610 x 6912</p> {/* Security inquiries phone */}
            <p>security@johnabbott.qc.ca</p> {/* Security inquiries email */}
            <br />
            <br />
            <h4>Security - Emergency</h4>
            <p>T: 514.457.6610 x 6911</p> {/* Security emergency phone */}
            <p>security@johnabbott.qc.ca</p> {/* Security emergency email */}
          </div>
          <div>
            <h4>Human Resources</h4>
            <p>T: 514.457.6610 x 5000</p> {/* HR phone */}
            <p>hrs@johnabbott.qc.ca</p> {/* HR email */}
          </div>
          <div>
            <h4>Admissions</h4>
            <p>T: 514.457.6610 x 5358</p> {/* Admissions phone */}
            <p>Fax: 514.457.6812</p> {/* Admissions fax */}
            <p>admissions@johnabbott.qc.ca</p> {/* Admissions email */}
          </div>
          <div>
            <h4>Continuing Education</h4>
            <p>T: 514.457.5036</p> {/* Continuing education phone */}
            <p>Fax: 514.457.6878</p> {/* Continuing education fax */}
            <p>conted@johnabbott.qc.ca</p> {/* Continuing education email */}
            <br />
            <h4>Communications</h4>
            <p>T: 514.457.6610 x 5098</p> {/* Communications phone */}
            <p>communications@johnabbott.qc.ca</p> {/* Communications email */}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <div className="footer-bottom-left">
            <img src={JacLogo} alt="John Abbott Logo" /> {/* College logo */}
          </div>
          <div className="footer-bottom-center">
            <p>© 2025 John Abbott College</p> {/* Copyright information */}
          </div>
          <div className="footer-bottom-right">
            <p>Accessibility | Online Privacy Statement</p> {/* Legal links */}
          </div>
        </div>
      </footer>
    </div>
  );
}
