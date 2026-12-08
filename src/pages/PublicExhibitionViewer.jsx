// src/pages/PublicExhibitionViewer.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import PublicSidebar from "../components/PublicSidebar";
import GalleryExperience from "../components/GalleryExperience";
import { Drawer, DrawerContent, DrawerBody, Button } from "@heroui/react";
import { Icon } from "@iconify/react";
import { API_BASE_URL } from "../services/api";

export default function PublicExhibitionViewer() {
  const { exhibitionId } = useParams();
  const [loading, setLoading] = useState(true);
  const [exhibition, setExhibition] = useState(null);
  const [placements, setPlacements] = useState([]);
  const [selectedPlacementId, setSelectedPlacementId] = useState(null);

  // 🔥 Drawer open/close state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        // const { data } = await api.get(`/public/exhibitions/${exhibitionId}`);
        // const { data } = await api.get(``);

        const res = await fetch(
          `${API_BASE_URL}/public/exhibitions/${exhibitionId}`
        );
        if (!res.ok) throw new Error("Exhibition not found");
        const data = await res.json();
        console.log(data);

        setExhibition(data);

        const mappedPlacements =
          data.config?.layout?.placements?.map((p) => ({
            id: p.placement_id,
            artworkId: p.artwork_id,
            artworkTitle: p.artwork_title,
            imageUrl: p.image_url,
            width: p.width,
            height: p.height,
            position: p.position,
            rotation: p.rotation,
            normal: p.normal,
            frameBorder: p.frame_border ?? 0.05,
            frameDepth: p.frame_depth ?? 0.03,
            frameColor: p.frame_color ?? "#ffffff",
          })) ?? [];

        setPlacements(mappedPlacements);

        // basic view analytics
        api
          .post(`/public/exhibitions/${exhibitionId}/events/view`)
          .catch(() => {});
      } catch (err) {
        console.error("Failed to load public exhibition", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [exhibitionId]);

  const selectedPlacement =
    placements.find((p) => p.id === selectedPlacementId) ?? null;

  // 🔗 This is what GalleryExperience will call when you click an artwork
  const handleSelectPlacement = (id) => {
    setSelectedPlacementId(id);
  };

  if (loading || !exhibition) {
    return (
      <div className="w-screen h-screen flex items-center justify-center bg-black text-slate-200">
        Loading exhibition…
      </div>
    );
  }

  return (
    <div className="w-screen h-screen flex bg-gradient-to-br from-[#020617] via-[#020617] to-[#020617] text-white">
      {/* LEFT – 3D viewer */}
      <div className="relative flex-1 min-w-0">
        {/* Top overlay header */}

        {/* small bottom-left hint overlay */}
        <div className="absolute bottom-4 left-4 z-20">
          <div className="backdrop-blur bg-black/40 border border-white/10 rounded-full px-3 py-1.5 flex items-center gap-2 text-[11px] text-slate-200">
            <span className="px-2 py-0.5 rounded bg-slate-800/80 font-mono">
              ← ↑ ↓ →
            </span>
            <span>Move around • Drag to look</span>
          </div>
        </div>

        {/* 3D scene */}
        <GalleryExperience
          mode="public"
          placements={placements}
          selectedPlacementId={selectedPlacementId}
          onSelectPlacement={handleSelectPlacement}
        />
      </div>
      {selectedPlacement && (
        <div className="absolute top-4 right-4 z-30 flex flex-col items-end gap-2">
          <Button
            radius="full"
            color="primary"
            size="sm"
            variant="shadow"
            className="bg-emerald-500 text-black font-semibold shadow-lg shadow-emerald-500/40"
            startContent={<Icon icon="solar:star-bold-duotone" />}
            onPress={() => setIsDrawerOpen(true)}
          >
            Artwork details
          </Button>
          <span className="text-[10px] text-slate-400">
            Click any frame to walk up and inspect it.
          </span>
        </div>
      )}

      {/* RIGHT – HeroUI Drawer with PublicSidebar */}
      <Drawer
        isOpen={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        placement="right"
        size="lg"
        backdrop="blur"
        classNames={{
          base: "z-30",
          body: "p-0",
        }}
      >
        <DrawerContent>
          <DrawerBody className="p-0 bg-[#020617] border-l border-slate-800">
            <PublicSidebar
              exhibition={exhibition}
              selectedPlacement={selectedPlacement}
              allPlacements={placements}
              onSelectPlacementId={(id) => {
                setSelectedPlacementId(id);
                if (id) setIsDrawerOpen(true);
              }}
            />
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
