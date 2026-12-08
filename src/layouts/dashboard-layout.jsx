"use client";

import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import {
  Button,
  ScrollShadow,
  Spacer,
  Avatar,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  useDisclosure,
} from "@heroui/react";
import { Icon } from "@iconify/react";
import { useMediaQuery } from "usehooks-ts";
import { cn } from "@heroui/react";

import Sidebar from "../components/compact-sidebar";
import { CompactedLogo, Logo } from "../components/icons";
import UserProfileModal from "../components/UserProfileModel";

import { useNavigate, useLocation } from "react-router-dom";
import { SectionNestedItems } from "../config/sidebar-items/SectionNestedItems";

export default function DashboardLayout({
  activeItem,
  setActiveItem,
  setUser,
  user,
}) {
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const isTablet = useMediaQuery("(max-width: 1024px)");
  const isMobile = useMediaQuery("(max-width: 768px)");
  const isCompact = isCollapsed || isTablet;
  const isCompactTopNavBar = isCollapsed || isMobile;

  const navigate = useNavigate();
  const location = useLocation();

  // Modal control for user profile
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  console.log("Dashboard:", user);
  const routeMap = {
    dashboard: "/dashboard",
    artworks: "/dashboard/artworks",
    experiences: "/dashboard/experiences",
    orders: "/dashboard/orders",
    portfolio: "/dashboard/portfolio",
  };

  useEffect(() => {
    const path = location.pathname;

    if (path.startsWith("/dashboard/artworks")) {
      setActiveItem("artworks");
    } else if (path.startsWith("/dashboard/experiences")) {
      setActiveItem("experiences");
    } else if (path.startsWith("/dashboard/orders")) {
      setActiveItem("orders");
    } else if (path.startsWith("/dashboard/portfolio")) {
      setActiveItem("portfolio");
    } else {
      setActiveItem("dashboard");
    }
  }, [location.pathname, setActiveItem]);

  const handleSidebarSelect = (key) => {
    const path = routeMap[key];
    if (path) {
      navigate(path);
    }
  };

  const onToggle = React.useCallback(() => {
    setIsCollapsed((prev) => !prev);
  }, []);

  useEffect(() => {
    console.log("Active item:", activeItem);
  }, [activeItem]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    if (setUser) setUser(null);
    navigate("/login", { replace: true });
  };

  const displayName = user?.name || user?.email || "User";

  return (
    <div className="flex h-full min-h-[48rem] w-full data-[focus-visible=true]:outline-none[data-focus-visible='true']">
      {/* SIDEBAR */}
      <div
        className={cn(
          "relative flex h-full flex-col bg-[#181818] transition-all duration-300 ease-in-out data-[focus-visible=true]:outline-none[data-focus-visible='true']",
          {
            "w-fit items-center": isCompact,
            "w-72 p-6": !isCompact,
          }
        )}
      >
        <div
          className={cn(
            "flex items-center gap-3 justify-center data-[focus-visible=true]:outline-none[data-focus-visible='true']",
            {
              "justify-center gap-0": isCompact,
            }
          )}
        >
          {isCompact ? (
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex justify-start items-center mt-7 data-[focus-visible=true]:outline-none[data-focus-visible='true']"
            >
              <CompactedLogo />
            </a>
          ) : (
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex justify-start items-center mt-7 data-[focus-visible=true]:outline-none[data-focus-visible='true']"
            >
              <Logo />
            </a>
          )}
        </div>

        <ScrollShadow
          className={cn(
            "-mr-6 h-full max-h-full py-6 z-50 custom-scrollbar data-[focus-visible=true]:outline-none[data-focus-visible='true']",
            { "mr-0": isCompact },
            { "-mr-6": !isCompact }
          )}
        >
          <Sidebar
            selected={activeItem}
            defaultSelectedKey={activeItem}
            isCompact={isCompact}
            items={SectionNestedItems}
            onSelect={handleSidebarSelect}
            setSelected={setActiveItem}
          />
        </ScrollShadow>
        <Spacer y={2} />
      </div>

      {/* MAIN AREA */}
      <div className="flex w-full flex-1 flex-col pt-4 overflow-auto custom-scrollbar bg-[#222121] ">
        <div className="flex w-full flex-1 flex-col pt-4 overflow-auto custom-scrollbar bg-[#222121] md:pl-16">
          {/* HEADER */}
          <header className="flex items-center justify-between rounded-medium border-small border-divider mr-10 p-2 mx-2">
            <div className="flex items-center gap-3">
              <Button isIconOnly size="sm" variant="light" onPress={onToggle}>
                <Icon
                  className="text-slate-50"
                  height={36}
                  icon="solar:sidebar-minimalistic-outline"
                  width={36}
                />
              </Button>
              <h2 className="text-[clamp(1.25rem,2vw,1.5rem)] font-bold text-slate-50">
                {activeItem}
              </h2>
            </div>

            {/* USER PROFILE + LOGOUT DROPDOWN */}
            <div className="flex items-center gap-3 pr-2">
              <span className="text-sm text-default-500 hidden sm:inline">
                {displayName}
              </span>

              <Dropdown placement="bottom-end">
                <DropdownTrigger>
                  <Avatar
                    isBordered
                    as="button"
                    className="transition-transform hover:scale-110"
                    color="primary"
                    name={displayName}
                    size="sm"
                    src={user?.profile_pic}
                  />
                </DropdownTrigger>
                <DropdownMenu
                  aria-label="Profile Actions"
                  variant="flat"
                  classNames={{
                    base: "bg-[#181818]",
                  }}
                  onAction={(key) => {
                    if (key === "view_profile") {
                      onOpen();
                    } else if (key === "logout") {
                      handleLogout();
                    }
                  }}
                >
                  <DropdownItem
                    key="profile"
                    className="h-14 gap-2"
                    textValue="Profile info"
                  >
                    <p className="font-semibold">Signed in as</p>
                    <p className="font-semibold text-default-500">
                      {user?.email}
                    </p>
                  </DropdownItem>
                  <DropdownItem
                    key="view_profile"
                    startContent={
                      <Icon icon="lucide:user" className="w-4 h-4" />
                    }
                  >
                    View Profile
                  </DropdownItem>
                  <DropdownItem
                    key="logout"
                    color="danger"
                    startContent={
                      <Icon icon="lucide:log-out" className="w-4 h-4" />
                    }
                  >
                    Log Out
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
            </div>
          </header>

          {/* CONTENT */}
          <main className="flex-1 custom-scrollbar overflow-auto mt-3 bg-[#222121] w-full p-2 gap-7 h-full">
            <Outlet context={{ user, setUser }} />
          </main>
        </div>
      </div>

      {/* USER PROFILE MODAL */}
      <UserProfileModal
        user={user}
        setUser={setUser}
        isOpen={isOpen}
        onOpenChange={onOpenChange}
      />
    </div>
  );
}
