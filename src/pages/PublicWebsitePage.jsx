import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import {
  ShoppingCart,
  Instagram,
  Twitter,
  Linkedin,
  Globe,
  Check,
  AlertCircle,
  Mail,
  Phone,
  MapPin,
  Star,
  ArrowRight,
  X,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { API_BASE_URL } from "../services/api";

const PublicWebsitePage = () => {
  const { domain } = useParams();
  const [loading, setLoading] = useState(true);
  const [website, setWebsite] = useState(null);
  const [artist, setArtist] = useState(null);
  const [artworks, setArtworks] = useState([]);
  const [selectedArtwork, setSelectedArtwork] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [buyerInfo, setBuyerInfo] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [hoveredArtwork, setHoveredArtwork] = useState(null);

  useEffect(() => {
    const fetchWebsite = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE_URL}/websites/public/${domain}`);
        if (!res.ok) throw new Error("Website not found");
        const data = await res.json();

        setWebsite(data.website);
        setArtist(data.artist);
        setArtworks(data.artworks || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (domain) {
      fetchWebsite();
    }
  }, [domain]);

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

  const handleBuyClick = useCallback((artwork) => {
    setSelectedArtwork(artwork);
    setOrderSuccess(false);
    setBuyerInfo({ name: "", email: "", phone: "", address: "" });
    setFormErrors({});
    setOrderError(null);
    setIsModalOpen(true);
    document.body.style.overflow = "hidden";
  }, []);

  const closeModal = () => {
    setIsModalOpen(false);
    document.body.style.overflow = "unset";
  };

  const handleSubmitOrder = async () => {
    if (!selectedArtwork || !website || !validateForm()) return;

    try {
      setSubmittingOrder(true);
      setOrderError(null);

      const body = {
        artist_id: website.artist_id,
        buyer_name: buyerInfo.name.trim(),
        buyer_email: buyerInfo.email.trim() || null,
        buyer_phone: buyerInfo.phone.trim() || null,
        buyer_address: buyerInfo.address.trim(),
        currency: selectedArtwork.currency || "PKR",
        items: [
          {
            target_type: "artwork",
            target_id: selectedArtwork.artwork_id,
            source_type: "website",
            source_id: website.website_id,
            quantity: 1,
          },
        ],
      };

      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const message = data?.detail || "Failed to place order";
        setOrderError(message);
        return;
      }

      setOrderSuccess(true);
      setTimeout(() => closeModal(), 2500);
    } catch (err) {
      setOrderError("Network error. Please try again.");
    } finally {
      setSubmittingOrder(false);
    }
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 border-4 border-purple-500/30 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-white text-xl font-light">Loading portfolio...</p>
        </div>
      </div>
    );
  }

  if (!website) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-4">
        <div className="text-center max-w-md">
          <AlertCircle className="w-20 h-20 text-red-400 mx-auto mb-6" />
          <h2 className="text-4xl font-bold text-white mb-4">Not Found</h2>
          <p className="text-gray-400 text-lg">This portfolio doesn't exist</p>
        </div>
      </div>
    );
  }

  const cfg = website.config || {};
  const hero = cfg.hero || {};
  const about = cfg.about || {};
  const artworksSection = cfg.artworks_section || {};
  const testimonials = cfg.testimonials || [];
  const footer = cfg.footer || {};

  const featuredIds = artworksSection.artwork_ids || [];
  const featuredArtworks = artworks.filter((a) =>
    featuredIds.includes(a.artwork_id)
  );

  const socialIcons = {
    instagram: Instagram,
    twitter: Twitter,
    linkedin: Linkedin,
    website: Globe,
  };

  return (
    <main className="w-full  bg-slate-950 text-white">
      {/* Hero Section - Redesigned */}
      <section className="relative min-h-screen flex items-center justify-center custom-scrollbar">
        {/* Animated Background */}
        <div className="absolute inset-0">
          {hero.background && hero.backgroundType === "video" ? (
            <video
              src={hero.background}
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover opacity-40"
            />
          ) : hero.background ? (
            <img
              src={hero.background}
              alt="Hero"
              className="absolute inset-0 w-full h-full object-cover opacity-40"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 via-slate-950/80 to-slate-950"></div>

          {/* Animated gradient orbs */}
          <div className="absolute top-20 left-10 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse delay-700"></div>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/30 rounded-full mb-8 backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-purple-300">Artist Portfolio</span>
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black mb-6 bg-gradient-to-r from-white via-purple-200 to-blue-200 bg-clip-text text-transparent leading-tight">
            {hero.artistName || artist?.name || "Creative Artist"}
          </h1>

          <p className="text-xl sm:text-2xl md:text-3xl mb-12 text-gray-300 font-light max-w-3xl mx-auto">
            {hero.tagline || "Bringing visions to life through art"}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={() =>
                document
                  .getElementById("artworks")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="group relative px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full font-semibold text-lg overflow-hidden transition-all hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50"
            >
              <span className="relative z-10 flex items-center gap-2">
                Explore Gallery
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </button>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronDown className="w-8 h-8 text-purple-400" />
        </div>
      </section>

      {/* About Section - Redesigned */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-purple-950/20 to-slate-950"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="relative group">
              <div className="absolute -inset-4 bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl blur-2xl opacity-20 group-hover:opacity-30 transition-opacity"></div>

              {about.profilePicture ? (
                <img
                  src={about.profilePicture}
                  alt="Artist"
                  className="relative w-full aspect-square rounded-3xl object-cover shadow-2xl ring-1 ring-white/10"
                />
              ) : (
                <div className="relative w-full aspect-square rounded-3xl bg-gradient-to-br from-purple-900/50 to-blue-900/50 flex items-center justify-center backdrop-blur-xl">
                  <Sparkles className="w-20 h-20 text-purple-400/50" />
                </div>
              )}
            </div>

            <div className="space-y-8">
              <div>
                <div className="inline-block px-4 py-2 bg-purple-500/10 border border-purple-500/30 rounded-full mb-4">
                  <span className="text-sm text-purple-300 font-medium">
                    About the Artist
                  </span>
                </div>
                <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                  Creating Art That Speaks
                </h2>
              </div>

              <p className="text-lg md:text-xl text-gray-300 leading-relaxed">
                {about.artistStatement ||
                  "Passionate about creating meaningful art that resonates with the soul and inspires the imagination."}
              </p>

              {about.socialLinks &&
                Object.keys(about.socialLinks).some(
                  (k) => about.socialLinks[k]
                ) && (
                  <div className="flex flex-wrap gap-3 pt-4">
                    {Object.entries(about.socialLinks).map(
                      ([platform, url]) => {
                        if (!url) return null;
                        const Icon = socialIcons[platform];
                        return (
                          <a
                            key={platform}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="group flex items-center gap-2 px-5 py-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-purple-500/50 rounded-full transition-all"
                          >
                            {Icon && (
                              <Icon className="w-4 h-4 text-purple-400" />
                            )}
                            <span className="text-sm font-medium">
                              {platform.charAt(0).toUpperCase() +
                                platform.slice(1)}
                            </span>
                          </a>
                        );
                      }
                    )}
                  </div>
                )}
            </div>
          </div>
        </div>
      </section>

      {/* Artworks Section - Redesigned */}
      <section id="artworks" className="relative py-24 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <div className="inline-block px-4 py-2 bg-purple-500/10 border border-purple-500/30 rounded-full mb-4">
              <span className="text-sm text-purple-300 font-medium">
                Featured Collection
              </span>
            </div>
            <h2 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              My Artworks
            </h2>
          </div>

          {featuredArtworks.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredArtworks.map((art) => (
                <div
                  key={art.artwork_id}
                  className="group relative bg-gradient-to-b from-white/5 to-transparent rounded-3xl overflow-hidden border border-white/10 hover:border-purple-500/50 transition-all duration-500 hover:scale-[1.02]"
                  onMouseEnter={() => setHoveredArtwork(art.artwork_id)}
                  onMouseLeave={() => setHoveredArtwork(null)}
                >
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <img
                      src={art.file_url}
                      alt={art.title || "Artwork"}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />

                    <div
                      className={`absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent transition-opacity duration-300 ${hoveredArtwork === art.artwork_id ? "opacity-100" : "opacity-0"}`}
                    >
                      <div className="absolute bottom-0 left-0 right-0 p-6 space-y-4">
                        <div>
                          <h3 className="text-2xl font-bold mb-2 text-white truncate">
                            {art.title || "Untitled"}
                          </h3>
                          <p className="text-lg text-purple-300 font-semibold">
                            {art.price != null
                              ? `${art.price.toLocaleString()} ${art.currency || "PKR"}`
                              : "Contact for price"}
                          </p>
                        </div>

                        {art.availability === "Available" && (
                          <button
                            onClick={() => handleBuyClick(art)}
                            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all"
                          >
                            <ShoppingCart className="w-4 h-4" />
                            Purchase Now
                          </button>
                        )}

                        {art.availability === "Sold" && (
                          <div className="w-full px-6 py-3 bg-red-500/20 backdrop-blur-sm border border-red-500/50 rounded-full text-center text-red-300 font-semibold">
                            Sold Out
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <Sparkles className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-xl text-gray-500">No artworks featured yet</p>
            </div>
          )}
        </div>
      </section>

      {/* Testimonials Section - Redesigned */}
      {testimonials.length > 0 && (
        <section className="relative py-24 md:py-32">
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-purple-950/20 to-slate-950"></div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-20">
              <div className="inline-block px-4 py-2 bg-purple-500/10 border border-purple-500/30 rounded-full mb-4">
                <span className="text-sm text-purple-300 font-medium">
                  Testimonials
                </span>
              </div>
              <h2 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                Client Love
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {testimonials.map((t, idx) => (
                <div
                  key={idx}
                  className="relative bg-gradient-to-b from-white/5 to-transparent rounded-3xl p-8 border border-white/10 hover:border-purple-500/50 transition-all"
                >
                  <div className="flex gap-1 mb-6">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className="w-5 h-5 fill-yellow-500 text-yellow-500"
                      />
                    ))}
                  </div>

                  <p className="text-gray-300 text-lg leading-relaxed mb-8 italic">
                    "{t.quote?.substring(0, 150)}
                    {t.quote?.length > 150 ? "..." : ""}"
                  </p>

                  <div className="flex items-center gap-4 pt-6 border-t border-white/10">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-xl font-bold">
                      {t.author?.charAt(0) || "A"}
                    </div>
                    <div>
                      <p className="font-bold text-white">
                        {t.author || "Anonymous"}
                      </p>
                      <p className="text-sm text-gray-400">
                        {t.role || "Client"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer - Redesigned */}
      <footer className="relative py-16 border-t border-white/10">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950 to-black"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-6">
            <p className="text-gray-400">
              {footer.copyrightText ||
                `© ${new Date().getFullYear()} ${hero.artistName || artist?.name || "Artist"}. All rights reserved.`}
            </p>

            {about.socialLinks &&
              Object.keys(about.socialLinks).some(
                (k) => about.socialLinks[k]
              ) && (
                <div className="flex justify-center gap-4">
                  {Object.entries(about.socialLinks).map(([platform, url]) => {
                    if (!url) return null;
                    const Icon = socialIcons[platform];
                    return (
                      <a
                        key={platform}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="w-12 h-12 flex items-center justify-center bg-white/5 hover:bg-purple-600 border border-white/10 hover:border-purple-500 rounded-full transition-all"
                      >
                        {Icon && <Icon className="w-5 h-5" />}
                      </a>
                    );
                  })}
                </div>
              )}
          </div>
        </div>
      </footer>

      {/* Purchase Modal - Redesigned */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-gradient-to-b from-slate-900 to-slate-950 rounded-3xl border border-white/10 shadow-2xl">
            <button
              onClick={closeModal}
              className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-all z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {orderSuccess ? (
              <div className="p-12 text-center">
                <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                  <Check className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-4xl font-bold mb-4">Order Placed!</h3>
                <p className="text-xl text-gray-400">
                  The artist will contact you soon
                </p>
              </div>
            ) : (
              <>
                <div className="p-8 border-b border-white/10">
                  <h3 className="text-3xl font-bold mb-2">Purchase Artwork</h3>
                  {selectedArtwork && (
                    <p className="text-gray-400">
                      {selectedArtwork.title} •{" "}
                      {selectedArtwork.price?.toLocaleString()}{" "}
                      {selectedArtwork.currency}
                    </p>
                  )}
                </div>

                <div className="p-8 space-y-6">
                  {orderError && (
                    <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-300">
                      <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <span>{orderError}</span>
                    </div>
                  )}

                  {formErrors.contact && (
                    <div className="flex items-start gap-3 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-2xl text-yellow-300">
                      <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <span>{formErrors.contact}</span>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-300">
                        Your Name <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={buyerInfo.name}
                        onChange={(e) =>
                          handleInputChange("name", e.target.value)
                        }
                        placeholder="Enter your full name"
                        maxLength={100}
                        className={`w-full px-4 py-3 bg-white/5 border ${formErrors.name ? "border-red-500" : "border-white/10"} rounded-xl focus:border-purple-500 focus:outline-none transition-colors text-white placeholder-gray-500`}
                      />
                      {formErrors.name && (
                        <p className="mt-1 text-sm text-red-400">
                          {formErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-300">
                        <Mail className="inline w-4 h-4 mr-1" />
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={buyerInfo.email}
                        onChange={(e) =>
                          handleInputChange("email", e.target.value)
                        }
                        placeholder="your@email.com"
                        maxLength={100}
                        className={`w-full px-4 py-3 bg-white/5 border ${formErrors.email ? "border-red-500" : "border-white/10"} rounded-xl focus:border-purple-500 focus:outline-none transition-colors text-white placeholder-gray-500`}
                      />
                      {formErrors.email && (
                        <p className="mt-1 text-sm text-red-400">
                          {formErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-300">
                        <Phone className="inline w-4 h-4 mr-1" />
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={buyerInfo.phone}
                        onChange={(e) =>
                          handleInputChange("phone", e.target.value)
                        }
                        placeholder="+92 300 1234567"
                        maxLength={20}
                        className={`w-full px-4 py-3 bg-white/5 border ${formErrors.phone ? "border-red-500" : "border-white/10"} rounded-xl focus:border-purple-500 focus:outline-none transition-colors text-white placeholder-gray-500`}
                      />
                      {formErrors.phone && (
                        <p className="mt-1 text-sm text-red-400">
                          {formErrors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-300">
                        <MapPin className="inline w-4 h-4 mr-1" />
                        Delivery Address <span className="text-red-400">*</span>
                      </label>
                      <textarea
                        value={buyerInfo.address}
                        onChange={(e) =>
                          handleInputChange("address", e.target.value)
                        }
                        placeholder="Enter your complete delivery address"
                        maxLength={500}
                        rows={4}
                        className={`w-full px-4 py-3 bg-white/5 border ${formErrors.address ? "border-red-500" : "border-white/10"} rounded-xl focus:border-purple-500 focus:outline-none transition-colors text-white placeholder-gray-500 resize-none`}
                      />
                      {formErrors.address && (
                        <p className="mt-1 text-sm text-red-400">
                          {formErrors.address}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-8 border-t border-white/10 flex gap-4">
                  <button
                    onClick={closeModal}
                    disabled={submittingOrder}
                    className="flex-1 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-semibold transition-all disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitOrder}
                    disabled={submittingOrder}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all disabled:opacity-50"
                  >
                    {submittingOrder ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-5 h-5" />
                        Place Order
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
};

export default PublicWebsitePage;
