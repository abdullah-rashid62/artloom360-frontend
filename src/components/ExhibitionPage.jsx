import React, { useEffect, useState, useCallback } from "react";
import { Button, useDisclosure } from "@heroui/react";
import { Icon } from "@iconify/react";
import ExhibitionCard from "./ExhibtionCard";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";

import EditExhibitionModal from "../components/EditExhbitionModel";
const EMPTY_EXHIBITION_FORM = {
  exhibition_id: null,
  title: "",
  description: "",
  status: "draft",
  thumbnail_url: "",
  config: {},
};

export default function ExhibitionPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);

  const {
    isOpen: isCreateModalOpen,
    onOpen: openCreateModal,
    onOpenChange: onCreateModalChange,
  } = useDisclosure();

  const [createForm, setCreateForm] = useState(EMPTY_EXHIBITION_FORM);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const fetchExhibitions = async () => {
      try {
        const res = await api.get("/exhibitions");
        console.log(res);
        // Backend gives the shape:
        // { exhibitions: [ { id, exhibition, analytics, reviews } ] }
        const list = res.data ?? [];

        setItems(list);
      } catch (err) {
        console.error("Failed to fetch exhibitions:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchExhibitions();
  }, []);

  const handleOpenEditor = (exhibitionId) => () => {
    navigate(`/experiences/${exhibitionId}/editor`);
  };

  const handleOpenCreateExhibition = () => {
    setCreateForm(EMPTY_EXHIBITION_FORM);
    openCreateModal();
  };

  const handleCreateInputChange = (field, value) => {
    setCreateForm((prev) => {
      if (field === "config") {
        return { ...prev, config: value };
      }
      return { ...prev, [field]: value };
    });
  };

  const handleCreateSave = async () => {
    setCreating(true);
    try {
      // adjust endpoint if yours is slightly different
      const { data } = await api.post("/exhibitions", {
        title: createForm.title,
        description: createForm.description,
        status: createForm.status,
        background_music_url: createForm.background_music_url || null,
        thumbnail_url: createForm.thumbnail_url || null,
        config: createForm.config || { scenes: ["main_hall"] },
      });

      // Add new exhibition to list
      setItems((prev) => [
        ...prev,
        {
          id: data.exhibition_id,
          exhibition: data,
          analytics: {},
          reviews: [],
        },
      ]);

      onCreateModalChange(false);
      navigate(`/experiences/${data.exhibition_id}/editor`);
    } catch (err) {
      console.error("Failed to create exhibition", err);
    } finally {
      setCreating(false);
    }
  };

  const handleSaveExistingExhibition = useCallback(
    async (updatedExhibition) => {
      try {
        const { data } = await api.put(
          `/exhibitions/${updatedExhibition.exhibition_id}`,
          {
            title: updatedExhibition.title,
            description: updatedExhibition.description,
            status: updatedExhibition.status,
            background_music_url:
              updatedExhibition.background_music_url || null,
            thumbnail_url: updatedExhibition.thumbnail_url || null,
            config: updatedExhibition.config,
          }
        );

        setItems((prev) =>
          prev.map((item) =>
            item.exhibition.exhibition_id === updatedExhibition.exhibition_id
              ? { ...item, exhibition: data }
              : item
          )
        );
      } catch (err) {
        console.error("Failed to update exhibition", err);
      }
    },
    []
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full text-white">
        Loading exhibitions...
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Page header */}
      <div className="flex items-center justify-between px-4 pt-4">
        <div>
          <h1 className="text-lg font-semibold">Your Exhibitions</h1>
          <p className="text-xs text-slate-500">
            Manage and curate immersive gallery experiences.
          </p>
        </div>

        <Button
          color="primary"
          radius="full"
          startContent={<Icon icon="lucide:plus" />}
          onPress={handleOpenCreateExhibition}
        >
          New exhibition
        </Button>
      </div>

      {/* Cards grid */}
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
        ) : items.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center text-slate-300">
            You haven't added any exhibitions yet. Create one to begin.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 px-4 pb-4">
            {items.map((item) => (
              <ExhibitionCard
                key={item.id}
                exhibitionData={item.exhibition}
                analyticsData={item.analytics}
                reviewsData={item.reviews}
                isEditable={true}
                showAnalytics={true}
                showReviews={true}
                onSave={handleSaveExistingExhibition}
                onEdit={handleOpenEditor}
              />
            ))}
          </div>
        )}
      </div>

      {/* CREATE EXHIBITION MODAL (same component, create mode) */}
      <EditExhibitionModal
        isOpen={isCreateModalOpen}
        onOpenChange={onCreateModalChange}
        formData={createForm}
        handleInputChange={handleCreateInputChange}
        handleSave={handleCreateSave}
      />
    </div>
  );
}
