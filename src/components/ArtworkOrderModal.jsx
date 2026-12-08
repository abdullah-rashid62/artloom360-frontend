import React, { useEffect, useState, useCallback } from "react";
import {
  X,
  Mail,
  Phone,
  MapPin,
  ShoppingCart,
  AlertCircle,
  Check,
} from "lucide-react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Input,
  Textarea,
  Button,
  Spinner,
} from "@heroui/react";

export default function ArtworkOrderModal({
  isOpen,
  onClose,
  artistId,
  artworkId,
  sourceType = "exhibition", // or "website"
  sourceId,
  apiBaseUrl, // e.g. API_BASE_URL
}) {
  const [artwork, setArtwork] = useState(null);
  const [loadingArtwork, setLoadingArtwork] = useState(false);
  const [artworkError, setArtworkError] = useState(null);

  const [buyerInfo, setBuyerInfo] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [orderError, setOrderError] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Fetch artwork details on mount / when opened
  useEffect(() => {
    if (!isOpen || !artworkId || !apiBaseUrl) return;

    const fetchArtwork = async () => {
      try {
        setLoadingArtwork(true);
        setArtworkError(null);

        const res = await fetch(`${apiBaseUrl}/public/artworks/${artworkId}`);

        if (!res.ok) {
          throw new Error(`Failed to load artwork (${res.status})`);
        }

        const data = await res.json();
        setArtwork(data);
      } catch (err) {
        console.error("Failed to load artwork:", err);
        setArtworkError(
          err.message || "Failed to load artwork. Please try again."
        );
      } finally {
        setLoadingArtwork(false);
      }
    };

    fetchArtwork();
  }, [isOpen, artworkId, apiBaseUrl]);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validatePhone = (phone) => {
    const cleaned = phone.replace(/[\s\-()]/g, "");
    return cleaned.length >= 10 && /^\+?[0-9]+$/.test(cleaned);
  };

  const validateForm = () => {
    const errors = {};
    if (!buyerInfo.name.trim() || buyerInfo.name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters";
    }
    if (buyerInfo.email && !validateEmail(buyerInfo.email)) {
      errors.email = "Please enter a valid email";
    }
    if (buyerInfo.phone && !validatePhone(buyerInfo.phone)) {
      errors.phone = "Please enter a valid phone number";
    }
    if (!buyerInfo.phone && !buyerInfo.email) {
      errors.contact = "Provide either email or phone";
    }
    if (!buyerInfo.address.trim() || buyerInfo.address.trim().length < 10) {
      errors.address = "Please provide a complete address";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (field, value) => {
    setBuyerInfo((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        if (field === "email" || field === "phone") delete newErrors.contact;
        return newErrors;
      });
    }
  };

  const handleClose = useCallback(() => {
    // reset state for a fresh modal
    setBuyerInfo({ name: "", email: "", phone: "", address: "" });
    setFormErrors({});
    setOrderError(null);
    setOrderSuccess(false);
    onClose?.();
  }, [onClose]);

  const handleSubmitOrder = async () => {
    if (!validateForm()) return;

    try {
      setSubmittingOrder(true);
      setOrderError(null);

      const body = {
        artist_id: artwork.artist_id,
        buyer_name: buyerInfo.name.trim(),
        buyer_email: buyerInfo.email.trim() || null,
        buyer_phone: buyerInfo.phone.trim() || null,
        buyer_address: buyerInfo.address.trim(),
        currency: artwork?.currency || "PKR",
        items: [
          {
            target_type: "artwork",
            target_id: artworkId,
            source_type: sourceType,
            source_id: sourceId,
            quantity: 1,
          },
        ],
      };

      // Debug log to see what's being sent
      console.log("Order request body:", JSON.stringify(body, null, 2));

      const res = await fetch(`${apiBaseUrl}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);

        // Handle different error formats from the API
        let message;
        if (typeof data?.detail === "string") {
          message = data.detail;
        } else if (Array.isArray(data?.detail)) {
          // Pydantic validation errors are arrays
          message = data.detail
            .map((err) => err.msg || JSON.stringify(err))
            .join(", ");
        } else if (data?.detail) {
          // If detail is an object, try to stringify it
          message = JSON.stringify(data.detail);
        } else {
          message = `Failed to place order (${res.status})`;
        }

        throw new Error(message);
      }

      setOrderSuccess(true);
      setTimeout(() => handleClose(), 2500);
    } catch (err) {
      console.error("Order submission error:", err);
      setOrderError(err.message || "Network error. Please try again.");
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
      size="lg"
      backdrop="blur"
      scrollBehavior="inside"
      classNames={{
        base: "bg-gradient-to-b from-slate-900 to-slate-950 border border-white/10 rounded-3xl",
        header: "border-b border-white/10 px-8 pt-8 pb-4",
        body: "px-8 pb-4 pt-4",
        footer: "border-t border-white/10 px-8 py-6",
      }}
    >
      <ModalContent>
        {() => (
          <>
            {orderSuccess ? (
              <>
                <ModalBody className="p-12 text-center">
                  <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                    <Check className="w-12 h-12 text-white" />
                  </div>
                  <h3 className="text-4xl font-bold mb-4 text-white">
                    Order Placed!
                  </h3>
                  <p className="text-xl text-gray-400">
                    The artist will contact you soon
                  </p>
                </ModalBody>
              </>
            ) : (
              <>
                <ModalHeader className="flex flex-col gap-4 items-stretch border-b border-white/5 pb-6">
                  {/* Title section */}
                  <div className="flex flex-col gap-1">
                    <p className="text-[10px] uppercase tracking-[0.25em] text-purple-400/70 font-medium">
                      Artwork Enquiry
                    </p>
                    <h3 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-200 to-blue-200">
                      Purchase Artwork
                    </h3>
                  </div>

                  {/* Loading state */}
                  {loadingArtwork && (
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 backdrop-blur-sm">
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-blue-500/5 to-purple-500/5 animate-pulse" />
                      <div className="relative p-4 flex gap-4 items-center">
                        <div className="w-20 h-20 rounded-xl bg-white/5 animate-pulse flex items-center justify-center">
                          <Spinner size="sm" className="text-purple-400" />
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 w-3/4 bg-white/10 rounded-lg animate-pulse" />
                          <div className="h-3 w-1/2 bg-white/5 rounded-lg animate-pulse" />
                          <div className="flex items-center gap-2 mt-3">
                            <Spinner size="sm" className="text-purple-400" />
                            <span className="text-xs text-gray-400">
                              Loading artwork details…
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Error state */}
                  {artworkError && !loadingArtwork && (
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-500/10 to-red-500/5 border border-red-500/30 backdrop-blur-sm">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                      <div className="relative p-4 flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                          <AlertCircle className="w-5 h-5 text-red-300" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-red-200 font-semibold mb-1">
                            Failed to load artwork
                          </p>
                          <p className="text-xs text-red-200/70 leading-relaxed">
                            {artworkError}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Artwork summary - Beautiful card */}
                  {artwork && !loadingArtwork && !artworkError && (
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.07] to-white/[0.02] border border-white/10 backdrop-blur-sm group hover:border-white/20 transition-all duration-300">
                      {/* Ambient glow effect */}
                      <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-transparent rounded-full blur-3xl opacity-50 group-hover:opacity-70 transition-opacity duration-500" />
                      <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-emerald-500/10 to-transparent rounded-full blur-2xl opacity-40" />

                      <div className="relative p-5 flex gap-5 items-start">
                        {/* Artwork image with enhanced styling */}
                        <div className="relative w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 ring-2 ring-white/10 ring-offset-2 ring-offset-slate-900/50 group-hover:ring-purple-400/30 transition-all duration-300">
                          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 mix-blend-overlay" />
                          {artwork.thumbnail_url || artwork.file_url ? (
                            <img
                              src={artwork.thumbnail_url || artwork.file_url}
                              alt={artwork.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                              <ShoppingCart className="w-8 h-8 text-slate-600" />
                            </div>
                          )}
                        </div>

                        {/* Artwork details */}
                        <div className="flex-1 flex flex-col gap-2 min-w-0">
                          {/* Title */}
                          <h4 className="text-base font-semibold text-white truncate leading-tight">
                            {artwork.title}
                          </h4>

                          {/* Medium */}
                          {artwork.medium && (
                            <p className="text-xs text-gray-400 truncate flex items-center gap-1.5">
                              <span className="w-1 h-1 rounded-full bg-purple-400/50" />
                              {artwork.medium}
                            </p>
                          )}

                          {/* Price section - Enhanced */}
                          <div className="mt-2 flex items-end gap-3 flex-wrap">
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-emerald-300 to-emerald-400 leading-none">
                                {artwork.price?.toLocaleString()}
                              </span>
                              <span className="text-sm font-medium text-emerald-400/70 leading-none">
                                {artwork.currency || "PKR"}
                              </span>
                            </div>

                            {/* Badge */}
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 leading-none">
                              Original Price
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </ModalHeader>

                <ModalBody className="space-y-5">
                  {/* Order error */}
                  {orderError && (
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-500/10 to-red-500/5 border border-red-500/30 backdrop-blur-sm animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/10 rounded-full blur-2xl" />
                      <div className="relative p-4 flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                          <AlertCircle className="w-4 h-4 text-red-300" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-red-200 font-medium">
                            {orderError}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Contact requirement notice */}
                  {formErrors.contact && (
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-yellow-500/10 to-yellow-500/5 border border-yellow-500/30 backdrop-blur-sm animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/10 rounded-full blur-2xl" />
                      <div className="relative p-4 flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
                          <AlertCircle className="w-4 h-4 text-yellow-300" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-yellow-200 font-medium">
                            {formErrors.contact}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Form fields with enhanced styling */}
                  <div className="space-y-4">
                    <Input
                      label={
                        <span className="text-gray-300 font-medium text-sm">
                          Your Name <span className="text-red-400">*</span>
                        </span>
                      }
                      placeholder="Enter your full name"
                      value={buyerInfo.name}
                      onChange={(e) =>
                        handleInputChange("name", e.target.value)
                      }
                      maxLength={100}
                      variant="bordered"
                      size="lg"
                      isInvalid={!!formErrors.name}
                      errorMessage={formErrors.name}
                      classNames={{
                        input: "text-white placeholder:text-gray-500",
                        inputWrapper:
                          "bg-white/[0.03] border-white/10 hover:border-white/20 group-data-[focus=true]:border-purple-400/50 data-[invalid=true]:border-red-500/50 backdrop-blur-sm transition-colors duration-200",
                      }}
                    />

                    <Input
                      label={
                        <span className="flex items-center gap-2 text-gray-300 font-medium text-sm">
                          <Mail className="w-4 h-4 text-purple-400" />
                          Email Address
                        </span>
                      }
                      type="email"
                      placeholder="your@email.com"
                      value={buyerInfo.email}
                      onChange={(e) =>
                        handleInputChange("email", e.target.value)
                      }
                      maxLength={100}
                      variant="bordered"
                      size="lg"
                      isInvalid={!!formErrors.email}
                      errorMessage={formErrors.email}
                      classNames={{
                        input: "text-white placeholder:text-gray-500",
                        inputWrapper:
                          "bg-white/[0.03] border-white/10 hover:border-white/20 group-data-[focus=true]:border-purple-400/50 data-[invalid=true]:border-red-500/50 backdrop-blur-sm transition-colors duration-200",
                      }}
                    />

                    <Input
                      label={
                        <span className="flex items-center gap-2 text-gray-300 font-medium text-sm">
                          <Phone className="w-4 h-4 text-blue-400" />
                          Phone Number
                        </span>
                      }
                      type="tel"
                      placeholder="+92 300 1234567"
                      value={buyerInfo.phone}
                      onChange={(e) =>
                        handleInputChange("phone", e.target.value)
                      }
                      maxLength={20}
                      variant="bordered"
                      size="lg"
                      isInvalid={!!formErrors.phone}
                      errorMessage={formErrors.phone}
                      classNames={{
                        input: "text-white placeholder:text-gray-500",
                        inputWrapper:
                          "bg-white/[0.03] border-white/10 hover:border-white/20 group-data-[focus=true]:border-purple-400/50 data-[invalid=true]:border-red-500/50 backdrop-blur-sm transition-colors duration-200",
                      }}
                    />

                    <Textarea
                      label={
                        <span className="flex items-center gap-2 text-gray-300 font-medium text-sm">
                          <MapPin className="w-4 h-4 text-emerald-400" />
                          Delivery Address{" "}
                          <span className="text-red-400">*</span>
                        </span>
                      }
                      placeholder="Enter your complete delivery address including street, city, and postal code"
                      value={buyerInfo.address}
                      onChange={(e) =>
                        handleInputChange("address", e.target.value)
                      }
                      maxLength={500}
                      minRows={4}
                      variant="bordered"
                      isInvalid={!!formErrors.address}
                      errorMessage={formErrors.address}
                      classNames={{
                        input: "text-white placeholder:text-gray-500",
                        innerWrapper: "bg-transparent",
                        inputWrapper:
                          "bg-white/[0.03] border-white/10 hover:border-white/20 group-data-[focus=true]:border-purple-400/50 data-[invalid=true]:border-red-500/50 backdrop-blur-sm transition-colors duration-200",
                      }}
                    />
                  </div>

                  {/* Info note */}
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-500/5 border border-blue-500/20">
                    <div className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-blue-400 text-xs">ℹ</span>
                    </div>
                    <p className="text-xs text-blue-200/80 leading-relaxed">
                      The artist will review your order and contact you directly
                      to arrange payment and delivery details.
                    </p>
                  </div>
                </ModalBody>

                <ModalFooter className="flex gap-4">
                  <Button
                    fullWidth
                    variant="bordered"
                    className="border-white/10 bg-white/5 text-white hover:bg-white/10"
                    onPress={handleClose}
                    isDisabled={submittingOrder}
                  >
                    Cancel
                  </Button>
                  <Button
                    fullWidth
                    color="primary"
                    className="bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/50"
                    onPress={handleSubmitOrder}
                    isDisabled={submittingOrder || !artwork || loadingArtwork}
                    startContent={
                      !submittingOrder ? (
                        <ShoppingCart className="w-5 h-5" />
                      ) : undefined
                    }
                  >
                    {submittingOrder ? (
                      <div className="flex items-center gap-2">
                        <Spinner size="sm" color="white" />
                        Processing...
                      </div>
                    ) : (
                      "Place Order"
                    )}
                  </Button>
                </ModalFooter>
              </>
            )}
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
