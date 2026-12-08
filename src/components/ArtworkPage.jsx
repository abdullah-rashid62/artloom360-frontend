import React, { useEffect, useState } from "react";
import ArtCard from "./ArtCard";
import { Button, Spinner, addToast, useDisclosure } from "@heroui/react";
import { Icon } from "@iconify/react";
import { api } from "../api/client";
import { useNavigate } from "react-router-dom";
import EditArtworkModal from "./EditArtworkModel";

export default function ArtworkPage({ user }) {
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  const navigate = useNavigate();

  // 🔹 Create modal state
  const {
    isOpen: isCreateOpen,
    onOpen: onCreateOpen,
    onOpenChange: onCreateOpenChange,
  } = useDisclosure();

  const [createFormData, setCreateFormData] = useState({
    title: "",
    description: "",
    year: new Date().getFullYear(),
    file_url: "",
    file_type: "image",
    price: "",
    availability: "Available",
    category: "",
    tags: "",
    edition_current: 1,
    edition_total: 1,
    status: "draft",
    height: "",
    width: "",
    length: "",
  });

  // ✅ FETCH: /artworks/me/all
  const fetchArtworks = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await api.get("/artworks/me/all");
      setArtworks(res.data || []);
      console.log("ALL DATA:", res.data);
    } catch (err) {
      console.error("Error fetching artworks:", err);
      const status = err?.response?.status;

      if (status === 401 || status === 403) {
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
      } else {
        const message =
          err?.response?.data?.detail ||
          err?.response?.data?.message ||
          "Failed to load artworks.";
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArtworks();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ✅ UPDATE: called from ArtCard (edit)
  const handleSave = async (artworkId, updatedData) => {
    if (!artworkId) {
      console.warn("No artworkId provided to handleSave");
      return;
    }

    try {
      setSavingId(artworkId);

      const payload = {
        title: updatedData.title,
        description: updatedData.description,
        year: Number(updatedData.year) || new Date().getFullYear(),
        price: updatedData.price || null,
        availability: updatedData.availability,
        category: updatedData.category,
        tags: updatedData.tags,
        edition_current: Number(updatedData.edition_current) || 1,
        edition_total: Number(updatedData.edition_total) || 1,
        status: updatedData.status,
        file_url: updatedData.file_url,
        file_type: updatedData.file_type,
        height: updatedData.height ? Number(updatedData.height) : null,
        width: updatedData.width ? Number(updatedData.width) : null,
        length: updatedData.length ? Number(updatedData.length) : null,
      };

      const res = await api.patch(`/artworks/${artworkId}`, payload);
      const updatedArtworkFromBackend = res.data;

      // Update in local state
      setArtworks((prev) =>
        prev.map((item) =>
          item.artwork.artwork_id === artworkId
            ? {
                ...item,
                artwork: {
                  ...item.artwork,
                  ...updatedArtworkFromBackend,
                },
              }
            : item
        )
      );

      addToast({
        title: "Artwork updated",
        description: `"${payload.title}" has been saved successfully.`,
        color: "success",
        variant: "flat",
      });
    } catch (err) {
      console.error("Error updating artwork:", err);

      let msg = "Failed to update artwork.";

      if (err?.response?.data?.detail) {
        if (Array.isArray(err.response.data.detail)) {
          msg = err.response.data.detail
            .map((e) => {
              const field = Array.isArray(e.loc) ? e.loc.join(".") : "field";
              const message = e.msg || "validation error";
              return `${field}: ${message}`;
            })
            .join("; ");
        } else if (typeof err.response.data.detail === "string") {
          msg = err.response.data.detail;
        }
      } else if (err?.response?.data?.message) {
        msg = err.response.data.message;
      }

      addToast({
        title: "Update failed",
        description: msg,
        color: "danger",
        variant: "flat",
      });

      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
      }
    } finally {
      setSavingId(null);
    }
  };

  // 🔹 CREATE: open modal with fresh defaults
  const handleOpenCreate = () => {
    setCreateFormData({
      title: "",
      description: "",
      year: new Date().getFullYear(),
      file_url: "",
      file_type: "image",
      price: "",
      availability: "Available",
      category: "",
      tags: "",
      edition_current: 1,
      edition_total: 1,
      status: "draft",
      height: "",
      width: "",
      length: "",
    });
    onCreateOpen();
  };

  const handleCreateInputChange = (field, value) => {
    setCreateFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // ✅ VALIDATION before creating
  const validateCreateForm = () => {
    const errors = [];

    if (!createFormData.title?.trim()) {
      errors.push("Title is required");
    }

    if (!createFormData.file_url?.trim()) {
      errors.push("File URL is required");
    }

    if (createFormData.price && isNaN(parseFloat(createFormData.price))) {
      errors.push("Price must be a valid number");
    }

    const year = Number(createFormData.year);
    if (!year || year < 1000 || year > 9999) {
      errors.push("Year must be a valid 4-digit number");
    }

    const editionCurrent = Number(createFormData.edition_current);
    const editionTotal = Number(createFormData.edition_total);

    if (editionCurrent < 1 || editionTotal < 1) {
      errors.push("Edition numbers must be at least 1");
    }

    if (editionCurrent > editionTotal) {
      errors.push("Current edition cannot exceed total editions");
    }

    return errors;
  };

  const handleCreateSave = async () => {
    // ✅ Validate form
    const validationErrors = validateCreateForm();
    if (validationErrors.length > 0) {
      addToast({
        title: "Validation Error",
        description: validationErrors.join(". "),
        color: "danger",
        variant: "flat",
      });
      return;
    }

    try {
      setIsCreating(true);

      const payload = {
        title: createFormData.title.trim(),
        description: createFormData.description?.trim() || "",
        year: Number(createFormData.year) || new Date().getFullYear(),
        file_url: createFormData.file_url.trim(),
        file_type: createFormData.file_type || "image",
        availability: createFormData.availability || "Available",
        category: createFormData.category?.trim() || "",
        tags: createFormData.tags?.trim() || "",
        edition_current: Number(createFormData.edition_current) || 1,
        edition_total: Number(createFormData.edition_total) || 1,
        status: createFormData.status || "draft",
      };

      // ✅ Only include price if it has a value
      if (createFormData.price && createFormData.price.trim() !== "") {
        payload.price = parseFloat(createFormData.price);
      }

      // ✅ Include dimensions if provided
      if (createFormData.height && createFormData.height.trim() !== "") {
        payload.height = parseFloat(createFormData.height);
      }
      if (createFormData.width && createFormData.width.trim() !== "") {
        payload.width = parseFloat(createFormData.width);
      }
      if (createFormData.length && createFormData.length.trim() !== "") {
        payload.length = parseFloat(createFormData.length);
      }

      console.log("Creating artwork with payload:", payload);

      const res = await api.post("/artworks/", payload);
      const newArtwork = res.data;

      addToast({
        title: "Artwork created",
        description: `"${payload.title}" has been created successfully.`,
        color: "success",
        variant: "flat",
      });

      // Refetch to get the complete data with analytics
      await fetchArtworks();

      // Close modal
      onCreateOpenChange();
    } catch (err) {
      console.error("Error creating artwork:", err);
      console.error("Error response:", err?.response?.data);

      let msg = "Failed to create artwork.";

      if (err?.response?.data?.detail) {
        // Handle both string and array formats
        if (Array.isArray(err.response.data.detail)) {
          // Convert validation error objects to strings
          msg = err.response.data.detail
            .map((e) => {
              const field = Array.isArray(e.loc) ? e.loc.join(".") : "field";
              const message = e.msg || "validation error";
              return `${field}: ${message}`;
            })
            .join("; ");
        } else if (typeof err.response.data.detail === "string") {
          msg = err.response.data.detail;
        } else {
          // If detail is an object, convert it to string
          msg = JSON.stringify(err.response.data.detail);
        }
      } else if (err?.response?.data?.message) {
        msg = err.response.data.message;
      }

      addToast({
        title: "Creation failed",
        description: msg,
        color: "danger",
        variant: "flat",
      });

      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
      }
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-[97%]">
      {/* Header Section */}
      <div className="flex items-center justify-between px-4 pt-4 pb-4">
        <div>
          <h1 className="text-lg font-semibold">Your Artworks</h1>
          <p className="text-xs text-slate-500">
            Upload, manage, and organize your creative pieces.
          </p>
        </div>

        <Button
          color="primary"
          radius="full"
          startContent={<Icon icon="lucide:plus" />}
          onPress={handleOpenCreate}
        >
          New artwork
        </Button>
      </div>

      {/* Content Section */}
      <div className="flex-1 overflow-auto custom-scrollbar">
        {loading ? (
          <div className="w-full h-full flex items-center justify-center">
            <Spinner size="lg" color="primary" />
          </div>
        ) : error ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-center text-red-400 gap-2">
            <p>{error}</p>
            <Button
              size="sm"
              variant="flat"
              onPress={() => window.location.reload()}
            >
              Retry
            </Button>
          </div>
        ) : artworks.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center text-slate-300">
            No artworks here yet — upload your first piece.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-6">
            {artworks.map((item) => (
              <ArtCard
                key={item.id}
                artworkData={item.artwork}
                analyticsData={item.analytics}
                reviewsData={item.reviews}
                onSave={handleSave}
              />
            ))}
          </div>
        )}
      </div>

      {/* 🔹 Create Artwork Modal */}
      <EditArtworkModal
        isOpen={isCreateOpen}
        onOpenChange={onCreateOpenChange}
        formData={createFormData}
        handleInputChange={handleCreateInputChange}
        handleSave={handleCreateSave}
        isLoading={isCreating}
      />
    </div>
  );
}
