"use client";

import React, { useState } from "react";
import { Button, Input, Link, Checkbox, Spinner } from "@heroui/react";
import { Icon } from "@iconify/react";
import { Logo } from "../components/icons"; // optional
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";

// Accept props so App.js can pass setUser
export default function Login({ user, setUser }) {
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const toggleVisibility = () => setIsVisible(!isVisible);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await api.post("/auth/login", {
        email,
        password,
      });

      const { access_token, user: userData } = res.data;
      console.log(res.data);

      if (!access_token) {
        throw new Error("No access token found in response");
      }

      localStorage.setItem("token", access_token);

      if (setUser) {
        setUser(userData || null);
      }

      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error(err);

      const backendMsg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message;

      setError(backendMsg || "Login failed. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {isLoading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center rounded-lg bg-white/30 backdrop-blur-sm">
          <Spinner size="lg" color="primary" />
        </div>
      )}

      <div className="relative flex h-full min-h-screen w-full">
        {/* Left side: login form */}
        <div className="flex w-full items-center justify-center bg-background lg:w-1/2">
          <div className="flex w-full max-w-sm flex-col items-center gap-4 p-4">
            <Logo />
            <div className="w-full text-left">
              <p className="pb-2 text-xl font-medium">Welcome Back</p>
              <p className="text-small text-default-500">
                Log in to your account to continue
              </p>
            </div>

            {/* Login form */}
            <form
              className="flex w-full flex-col gap-3"
              onSubmit={handleSubmit}
            >
              <Input
                isRequired
                label="Email Address"
                name="email"
                placeholder="Enter your email"
                type="email"
                variant="underlined"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <Input
                isRequired
                endContent={
                  <button type="button" onClick={toggleVisibility}>
                    {isVisible ? (
                      <Icon
                        className="pointer-events-none text-2xl text-default-400"
                        icon="solar:eye-closed-linear"
                      />
                    ) : (
                      <Icon
                        className="pointer-events-none text-2xl text-default-400"
                        icon="solar:eye-bold"
                      />
                    )}
                  </button>
                }
                label="Password"
                name="password"
                placeholder="Enter your password"
                type={isVisible ? "text" : "password"}
                variant="underlined"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <div className="flex w-full items-center justify-between px-1 py-2">
                <Checkbox name="remember" size="sm">
                  Remember for 15 days
                </Checkbox>
                <Link
                  className="text-default-500"
                  href="#"
                  size="sm"
                  onPress={() => alert("Forgot password flow coming soon")}
                >
                  Forgot password?
                </Link>
              </div>

              {error && (
                <p className="text-small text-red-500 px-1 -mt-1">{error}</p>
              )}

              <Button
                className="w-full text-black"
                color="primary"
                type="submit"
                isDisabled={isLoading}
              >
                {isLoading ? "Logging in..." : "Log In"}
              </Button>
            </form>

            <p className="text-center text-small">
              Need to create an account?&nbsp;
              <Link href="/sign-up" size="sm">
                Sign Up
              </Link>
            </p>
          </div>
        </div>

        {/* Right side image (optional) */}
        <div
          className="relative hidden w-1/2 flex-col-reverse p-10 shadow-small lg:flex rounded-none"
          style={{
            backgroundImage: `url(/assets/studio-banner.jpg)`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        ></div>
      </div>
    </>
  );
}
