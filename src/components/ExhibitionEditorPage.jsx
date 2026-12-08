// ExhibitionEditorPage.jsx
import React, { useEffect, useState, useCallback } from "react";
import {
  Button,
  ButtonGroup,
  Chip,
  Divider,
  Tooltip,
  Spinner,
  Badge,
} from "@heroui/react";
import { Save, Eye, MousePointer, Image, Settings, Info } from "lucide-react";
import * as THREE from "three";
import GalleryExperience from "./GalleryExperience";
import ArtworkSidebar from "./ArtworkSidebar";
import PlacementInspector from "./PlacementInspector";
import { api } from "../api/client";
import { useParams } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";

export default function ExhibitionEditorPage() {
  const { exhibitionId } = useParams();

  const [artworks, setArtworks] = useState([]);
  const [selectedArtwork, setSelectedArtwork] = useState(null);
  const [placements, setPlacements] = useState([]);
  const [selectedPlacementId, setSelectedPlacementId] = useState(null);
  const [mode, setMode] = useState("navigate");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);

  const navigate = useNavigate();
  // Load artworks from API
  const loadArtworks = async () => {
    try {
      const res = await api.get("/artworks/me/list");
      const mapped = res.data.map((a) => ({
        id: a.artwork_id,
        title: a.title,
        imageUrl: a.file_url,
        width: a.width_m ?? 1.5,
        height: a.height_m ?? 1.0,
      }));
      setArtworks(mapped);
    } catch (err) {
      console.error("Failed to load artworks:", err);
    }
  };

  // Load exhibition configuration
  const loadExhibition = async () => {
    try {
      const { data } = await api.get(`/exhibitions/${exhibitionId}`);
      const config = data.config ?? {};
      const configPlacements =
        config.layout?.placements && Array.isArray(config.layout.placements)
          ? config.layout.placements
          : [];

      const mapped = configPlacements.map((p) => ({
        id: p.placement_id,
        artworkId: p.artwork_id,
        artworkTitle: p.artwork_title,
        imageUrl: p.image_url,
        width: p.width,
        height: p.height,
        rotation: p.rotation,
        normal: p.normal,
        position: p.position,
        frameBorder: p.frame_border ?? 0.05,
        frameDepth: p.frame_depth ?? 0.03,
        frameColor: p.frame_color ?? "#ffffff",
      }));
      setPlacements(mapped);
    } catch (err) {
      console.error("Failed to load exhibition:", err);
    }
  };

  // Initial load
  useEffect(() => {
    const loadAll = async () => {
      await Promise.all([loadArtworks(), loadExhibition()]);
      setLoading(false);
    };
    loadAll();
  }, [exhibitionId]);

  // Arrow key controls for nudging selected artwork
  useEffect(() => {
    const STEP = 0.1;

    const handleKeyDown = (e) => {
      if (!selectedPlacementId) return;

      if (
        e.code !== "ArrowUp" &&
        e.code !== "ArrowDown" &&
        e.code !== "ArrowLeft" &&
        e.code !== "ArrowRight"
      ) {
        return;
      }

      e.preventDefault();

      setPlacements((prev) =>
        prev.map((p) => {
          if (p.id !== selectedPlacementId) return p;

          const pos = new THREE.Vector3(...p.position);
          const normal = new THREE.Vector3(...(p.normal || [0, 0, 1]));

          const worldUp = new THREE.Vector3(0, 1, 0);
          let horizontal = new THREE.Vector3()
            .crossVectors(worldUp, normal)
            .normalize();

          if (!isFinite(horizontal.length()) || horizontal.length() === 0) {
            horizontal.set(1, 0, 0);
          }

          if (e.code === "ArrowUp") {
            pos.y += STEP;
          } else if (e.code === "ArrowDown") {
            pos.y -= STEP;
          }

          if (e.code === "ArrowRight") {
            pos.add(horizontal.clone().multiplyScalar(STEP));
          } else if (e.code === "ArrowLeft") {
            pos.add(horizontal.clone().multiplyScalar(-STEP));
          }

          return {
            ...p,
            position: [pos.x, pos.y, pos.z],
          };
        })
      );
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPlacementId]);

  // Auto-open inspector when artwork is selected
  useEffect(() => {
    if (selectedPlacementId) {
      setInspectorOpen(true);
    }
  }, [selectedPlacementId]);

  const handleSelectArtwork = useCallback((art) => {
    setSelectedArtwork(art);
  }, []);

  const handleSelectPlacement = useCallback((id) => {
    setSelectedPlacementId(id);
  }, []);

  const selectedPlacement =
    placements.find((p) => p.id === selectedPlacementId) || null;

  // Save exhibition to API
  const handleSaveExhibition = async () => {
    if (!exhibitionId) {
      alert("No exhibitionId in route");
      return;
    }

    setSaving(true);

    const placementsPayload = placements.map((p) => ({
      placement_id: p.id,
      artwork_id: p.artworkId,
      artwork_title: p.artworkTitle,
      position: p.position,
      rotation: p.rotation,
      normal: p.normal,
      width: p.width,
      height: p.height,
      frame_border: p.frameBorder,
      frame_depth: p.frameDepth,
      frame_color: p.frameColor,
      image_url: p.imageUrl,
    }));
    console.log(placementsPayload);
    console.log(selectedArtwork);
    try {
      await api.put(`/exhibitions/${exhibitionId}`, {
        config: {
          layout: {
            placements: placementsPayload,
          },
          version: 1,
        },
      });
      alert("Exhibition saved!");
    } catch (err) {
      console.error("Error saving exhibition:", err);
      alert("Failed to save exhibition");
    } finally {
      setSaving(false);
    }
  };

  const handleInspectorClose = () => {
    setInspectorOpen(false);
    // Optionally deselect the placement when closing
    // setSelectedPlacementId(null);
  };

  const handleDeletePlacement = () => {
    if (!selectedPlacement) return;
    setPlacements((prev) => prev.filter((p) => p.id !== selectedPlacement.id));
    setSelectedPlacementId(null);
    setInspectorOpen(false);
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center w-full h-screen bg-background">
        <div className="text-center">
          <Spinner size="lg" color="primary" className="mb-4" />
          <p className="text-lg font-semibold text-foreground">
            Loading Exhibition...
          </p>
          <p className="text-sm text-default-500 mt-2">
            Please wait while we prepare your gallery
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full h-screen bg-background text-foreground">
      {/* LEFT SIDEBAR: Artwork Library */}
      <div className="w-80 border-r border-divider flex flex-col bg-default-50/50">
        <div className="p-4 flex justify-start">
          <Button
            color="primary"
            variant="flat"
            radius="full"
            startContent={
              <Icon icon="lucide:layout-dashboard" className="w-4 h-4" />
            }
            onPress={() => navigate("/dashboard/experiences")}
          >
            Back to Dashboard
          </Button>
        </div>
        <div className="p-4 border-b border-divider bg-background/80 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-2">
            <Image className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">
              Artwork Library
            </h2>
          </div>
          <p className="text-xs text-default-500">
            Select an artwork to place in your gallery
          </p>
        </div>

        <div className="flex-1 overflow-hidden p-4">
          <ArtworkSidebar
            artworks={artworks}
            selectedArtworkId={selectedArtwork?.id}
            onSelectArtwork={handleSelectArtwork}
          />
        </div>
      </div>

      {/* CENTER: 3D Gallery View */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Control Bar */}
        <div className="border-b border-divider bg-background/95 backdrop-blur-md shadow-sm">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-foreground">
                Gallery Editor
              </h1>
              <Chip
                size="sm"
                color="primary"
                variant="flat"
                startContent={
                  <div className="w-2 h-2 rounded-full bg-primary" />
                }
              >
                {placements.length} artworks placed
              </Chip>
            </div>

            <div className="flex items-center gap-3">
              <ButtonGroup>
                <Tooltip content="Navigate mode - explore your gallery">
                  <Button
                    onPress={() => setMode("navigate")}
                    color={mode === "navigate" ? "primary" : "default"}
                    variant={mode === "navigate" ? "solid" : "flat"}
                    startContent={<Eye className="w-4 h-4" />}
                    size="sm"
                  >
                    Navigate
                  </Button>
                </Tooltip>
                <Tooltip
                  content={
                    !selectedArtwork
                      ? "Select an artwork first"
                      : "Place artwork mode - click walls to hang art"
                  }
                >
                  <Button
                    onPress={() => selectedArtwork && setMode("place")}
                    color={mode === "place" ? "success" : "default"}
                    variant={mode === "place" ? "solid" : "flat"}
                    isDisabled={!selectedArtwork}
                    startContent={<MousePointer className="w-4 h-4" />}
                    size="sm"
                  >
                    Place Art
                  </Button>
                </Tooltip>
              </ButtonGroup>

              <Divider orientation="vertical" className="h-8" />

              <Tooltip
                content={
                  selectedPlacement
                    ? "View selected artwork details"
                    : "Select an artwork to view details"
                }
              >
                <Badge
                  content=""
                  color="primary"
                  isInvisible={!selectedPlacement}
                  placement="top-right"
                  shape="circle"
                >
                  <Button
                    onPress={() => setInspectorOpen(true)}
                    color="default"
                    variant="flat"
                    startContent={<Settings className="w-4 h-4" />}
                    size="sm"
                    isDisabled={!selectedPlacement}
                  >
                    Inspector
                  </Button>
                </Badge>
              </Tooltip>

              <Button
                onPress={handleSaveExhibition}
                color="primary"
                isLoading={saving}
                startContent={!saving && <Save className="w-4 h-4" />}
                size="sm"
              >
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        </div>

        {/* 3D Canvas Area */}
        <div className="flex-1 relative">
          <GalleryExperience
            mode={mode}
            selectedArtwork={selectedArtwork}
            placements={placements}
            selectedPlacementId={selectedPlacementId}
            onPlacementsChange={setPlacements}
            onSelectPlacement={setSelectedPlacementId}
          />
        </div>
      </div>

      {/* Inspector Drawer */}
      <PlacementInspector
        isOpen={inspectorOpen}
        onClose={handleInspectorClose}
        placement={selectedPlacement}
        onChange={(updated) => {
          setPlacements((prev) =>
            prev.map((p) => (p.id === updated.id ? { ...p, ...updated } : p))
          );
        }}
        onDelete={handleDeletePlacement}
      />
    </div>
  );
}
