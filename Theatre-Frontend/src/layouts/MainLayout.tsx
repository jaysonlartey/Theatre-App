// src/layouts/MainLayout.tsx
import React from "react";
import { Outlet } from "react-router-dom";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import NavBar from "../components/NavBar";

export interface MainLayoutProps {
  token: string;
  userRole: string | null;
  handleLogout: () => void;
  openLoginModal: () => void;
  openRegisterModal: () => void;
}

export function MainLayout({
  token,
  userRole,
  handleLogout,
  openLoginModal,
  openRegisterModal,
}: MainLayoutProps) {
  return (
    <div className="main-layout">
      <Header />
      <NavBar
        token={token}
        userRole={userRole}
        handleLogout={handleLogout}
        openLoginModal={openLoginModal}
        openRegisterModal={openRegisterModal}
      />
      {/* whatever spacing / wrapper you need */}
      <main style={{ padding: "1rem" }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
