// ArtworkSidebar.jsx
import React from "react";
import { Card, CardBody, ScrollShadow } from "@heroui/react";
import { Image } from "lucide-react";

export default function ArtworkSidebar({
  artworks,
  selectedArtworkId,
  onSelectArtwork,
}) {
  if (!artworks?.length) {
    return (
      <div className="flex flex-col items-center justify-center h-32 text-center py-8">
        <Image className="w-12 h-12 text-default-300 mb-2" />
        <p className="text-sm text-default-400">No artworks yet</p>
        <p className="text-xs text-default-300 mt-1">
          Upload artworks to get started
        </p>
      </div>
    );
  }

  return (
    <ScrollShadow className="flex flex-col gap-2 max-h-[calc(100vh-200px)] custom-scrollbar">
      <div>
        {artworks.map((art) => {
          const isSelected = art.id === selectedArtworkId;
          return (
            <Card
              key={art.id}
              isPressable
              isHoverable
              onPress={() => onSelectArtwork(art)}
              className={`transition-all duration-200 w-full mb-2 ${
                isSelected
                  ? "border-2 border-primary bg-primary-50/10 shadow-lg"
                  : "border-1 border-default-200 hover:border-default-300"
              }`}
            >
              <CardBody className="p-2">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-12 bg-default-100 overflow-hidden rounded-md flex-shrink-0 ring-1 ring-default-200">
                    <img
                      src={art.imageUrl}
                      alt={art.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <p className="text-sm font-semibold truncate text-foreground">
                      {art.title}
                    </p>
                  </div>
                  {isSelected && (
                    <div className="flex-shrink-0">
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>
    </ScrollShadow>
  );
}
