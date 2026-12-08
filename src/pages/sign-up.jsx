"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Input,
  Link,
  Divider,
  Checkbox,
  Spinner,
  addToast,
} from "@heroui/react";
import { Icon } from "@iconify/react";
import { Logo } from "../components/icons"; // or remove if not needed
import { api } from "../api/client";

export default function Signup({ user, setUser }) {
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const toggleVisibility = () => setIsVisible(!isVisible);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // backend call
      const res = await api.post("/auth/signup/", {
        name: formData.firstName.trim() + " " + formData.lastName.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      addToast({
        title: "Account created",
        description: "You’ve signed up successfully.",
        color: "success",
        variant: "solid",
        shouldShowTimeoutProgress: true,
      });

      const { access_token, user: userData } = res.data;

      if (!access_token) {
        throw new Error("No access token found in response");
      }

      localStorage.setItem("token", access_token);

      if (setUser) {
        setUser(userData || null);
      }

      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error("Signup error:", err);

      const backendMessage =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        "Something went wrong. Please try again.";

      addToast({
        title: "Sign up failed",
        description: backendMessage,
        color: "danger",
        variant: "flat",
      });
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

      <div className="relative flex h-full min-h-[48rem] w-full">
        <div className="flex w-full items-center justify-center bg-background lg:w-1/2">
          <div className="flex w-full max-w-sm flex-col items-center gap-4 p-4">
            <Logo />

            <div className="w-full text-left">
              <p className="pb-2 text-xl font-medium">Create Account</p>
              <p className="text-small text-default-500">
                Sign up for a new account to get started
              </p>
            </div>

            <form
              className="flex w-full flex-col gap-3"
              onSubmit={handleSubmit}
            >
              <Input
                isRequired
                label="Email Address"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                type="email"
                variant="underlined"
              />
              <div className="flex w-full flex-row gap-3">
                <Input
                  isRequired
                  label="First name"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="Enter your first name"
                  variant="underlined"
                />
                <Input
                  isRequired
                  label="Last name"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Enter your last name"
                  variant="underlined"
                />
              </div>

              <Input
                isRequired
                endContent={
                  <button type="button" onClick={toggleVisibility}>
                    {isVisible ? (
                      <Icon
                        className="text-2xl text-default-400"
                        icon="solar:eye-closed-linear"
                      />
                    ) : (
                      <Icon
                        className="text-2xl text-default-400"
                        icon="solar:eye-bold"
                      />
                    )}
                  </button>
                }
                label="Password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a password"
                type={isVisible ? "text" : "password"}
                variant="underlined"
              />

              <Input
                isRequired
                label="Confirm Password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                type={isVisible ? "text" : "password"}
                variant="underlined"
              />

              <Checkbox isRequired className="py-4" size="sm">
                I agree with the&nbsp;
                <Link href="#" size="sm">
                  Terms
                </Link>
                &nbsp;and&nbsp;
                <Link href="#" size="sm">
                  Privacy Policy
                </Link>
              </Checkbox>

              <Button className="text-black" color="primary" type="submit">
                Sign Up
              </Button>
            </form>

            <p className="text-center text-small">
              Already have an account?&nbsp;
              <Link href="/" size="sm">
                Log In
              </Link>
            </p>
          </div>
        </div>

        {/* Optional right side background */}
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
