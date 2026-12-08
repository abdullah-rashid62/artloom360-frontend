// App.js
import React, { useEffect, useState } from "react";
import { Navigate, useRoutes } from "react-router-dom";

import DashboardLayout from "./layouts/dashboard-layout";
import Login from "./pages/login";
import Signup from "./pages/sign-up";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicWebsitePage from "./pages/PublicWebsitePage";

import { api } from "./api/client";

import ExhibitionEditorPage from "./components/ExhibitionEditorPage"; // the 3D editor
import ArtworkPage from "./components/ArtworkPage";
import ExhibitionPage from "./components/ExhibitionPage";
import OrdersManagementPage from "./components/OrdersManagementPage";
import PortfolioBuilderPage from "./components/PortfolioPage";
import DashboardPage from "./components/DashboardPage";
import PublicExhibitionViewer from "./pages/PublicExhibitionViewer";

export default function App() {
  const [activeItem, setActiveItem] = React.useState("dashboard");
  const [user, setUser] = React.useState(undefined);
  const [authChecked, setAuthChecked] = React.useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setUser(null);
      setAuthChecked(true);
      return;
    }

    (async () => {
      try {
        const res = await api.get("/auth/me");
        setUser(res.data);
      } catch (err) {
        console.error("Failed to fetch /auth/me", err);
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setAuthChecked(true);
      }
    })();
  }, []);

  if (!authChecked) {
    return (
      <div className="w-screen h-screen flex items-center justify-center">
        <span className="text-default-500">Checking session...</span>
      </div>
    );
  }

  const routing = useRoutes([
    {
      path: "/dashboard",
      element: (
        <ProtectedRoute>
          <DashboardLayout
            user={user}
            setUser={setUser}
            activeItem={activeItem}
            setActiveItem={setActiveItem}
          />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <DashboardPage /> },
        { path: "artworks", element: <ArtworkPage /> },
        { path: "experiences", element: <ExhibitionPage /> },

        { path: "orders", element: <OrdersManagementPage /> },
        { path: "portfolio", element: <PortfolioBuilderPage /> },
      ],
    },
    {
      path: "/",
      element: <Navigate to="/dashboard" replace />,
    },
    {
      path: "/experiences/:exhibitionId/editor",
      element: (
        <ProtectedRoute>
          <ExhibitionEditorPage />
        </ProtectedRoute>
      ),
    },
    {
      path: "/login",
      element: <Login user={user} setUser={setUser} />,
    },
    {
      path: "/sign-up",
      element: <Signup user={user} setUser={setUser} />,
    },
    {
      path: "/w/:domain",
      element: <PublicWebsitePage />,
    },
    {
      path: "/experiences/:exhibitionId/public",
      element: <PublicExhibitionViewer />,
    },
  ]);

  return routing;
}
