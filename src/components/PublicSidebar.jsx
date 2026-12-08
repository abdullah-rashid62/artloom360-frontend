import React, { useEffect, useState, useMemo } from "react";
import {
  Button,
  User,
  ScrollShadow,
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Divider,
  Input,
  Textarea,
  Slider,
  Spinner,
  Avatar,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@heroui/react";
import { Icon } from "@iconify/react";
import { api } from "../api/client";
import ArtworkOrderModal from "./ArtworkOrderModal";
import { API_BASE_URL } from "../services/api";

export default function PublicSidebar({
  exhibition,
  selectedPlacement,
  allPlacements,
  onSelectPlacementId,
}) {
  const [reviews, setReviews] = useState([]);
  const [reviewerName, setReviewerName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const handleOpenOrder = () => {
    if (!selectedPlacement) return;
    setIsOrderOpen(true);
  };

  const [likeCounts, setLikeCounts] = useState({});
  const [liking, setLiking] = useState(false);

  const artistName = exhibition.artist?.name ?? "Artist";
  const artTitle = selectedPlacement?.artworkTitle ?? "Select an artwork";
  const artImage = selectedPlacement?.imageUrl;
  const artworkId = selectedPlacement?.artworkId;

  const price = selectedPlacement?.artworkPrice;
  const currency = selectedPlacement?.artworkCurrency || "PKR";
  const availability = selectedPlacement?.artworkAvailability;
  const year = selectedPlacement?.artworkYear;
  const artworkDescription = selectedPlacement?.artworkDescription;

  // // Seed like counts from placement
  // useEffect(() => {
  //   if (!selectedPlacement?.artworkId) return;
  //   setLikeCounts((prev) => {
  //     if (
  //       Object.prototype.hasOwnProperty.call(prev, selectedPlacement.artworkId)
  //     ) {
  //       return prev;
  //     }
  //     return {
  //       ...prev,
  //       [selectedPlacement.artworkId]: selectedPlacement.artworkLikes ?? 0,
  //     };
  //   });
  // }, [selectedPlacement?.artworkId, selectedPlacement?.artworkLikes]);

  const artworkLikes = useMemo(() => {
    if (!selectedPlacement?.artworkId) return 0;
    const base = selectedPlacement.artworkLikes ?? 0;
    const override = likeCounts[selectedPlacement.artworkId];
    return typeof override === "number" ? override : base;
  }, [selectedPlacement, likeCounts]);

  // Load reviews when artwork changes
  useEffect(() => {
    if (!artworkId) {
      setReviews([]);
      return;
    }

    const loadReviews = async () => {
      setLoadingReviews(true);
      try {
        const { data } = await api.get(`/public/artworks/${artworkId}/reviews`);
        setReviews(data.reviews ?? []);
      } catch (err) {
        console.error("Failed to load reviews", err);
        setReviews([]);
      } finally {
        setLoadingReviews(false);
      }
    };

    loadReviews();
  }, [artworkId]);

  const avgRating = useMemo(() => {
    if (!reviews.length) return null;
    const sum = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
    return sum / reviews.length;
  }, [reviews]);

  const handleSubmitReview = async () => {
    if (!selectedPlacement || !reviewText.trim()) return;
    setSubmitting(true);

    try {
      await api.post(`/public/artworks/${artworkId}/reviews`, {
        name: reviewerName || "Anonymous",
        rating,
        comment: reviewText.trim(),
      });

      setReviewText("");
      setReviewerName("");

      const { data } = await api.get(`/public/artworks/${artworkId}/reviews`);
      setReviews(data.reviews ?? []);
      setIsReviewModalOpen(false);
    } catch (err) {
      console.error("Failed to submit review", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async () => {
    if (!artworkId || !selectedPlacement) return;
    setLiking(true);
    try {
      const { data } = await api.post(
        `/public/artworks/${artworkId}/events/like`
      );
      const newLikes = data?.likes ?? artworkLikes + 1;
      setLikeCounts((prev) => ({
        ...prev,
        [artworkId]: newLikes,
      }));
    } catch (err) {
      console.error("Failed to like artwork", err);
    } finally {
      setLiking(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#020617]">
      {/* HEADER: artist & exhibition */}
      <div className="px-4 pt-4 pb-3 border-b border-slate-800/80 bg-gradient-to-r from-slate-950/90 via-slate-900/80 to-slate-950/90">
        <User
          name={artistName}
          description={exhibition.title ?? "Untitled Exhibition"}
          avatarProps={{
            src: exhibition.artist?.avatar_url,
            name: artistName[0] ?? "A",
            radius: "full",
            className: "bg-slate-700 text-xs",
            size: "sm",
          }}
          classNames={{
            name: "text-[11px] uppercase tracking-[0.16em] text-slate-300",
            description: "text-sm font-semibold truncate text-slate-50",
          }}
        />
        <p className="mt-2 text-[11px] text-slate-500">
          Walk the space and click an artwork to see its details, likes, and
          reviews.
        </p>
      </div>

      <ScrollShadow className="flex-1 px-4 py-3 gap-3 flex flex-col">
        {/* CARD 1: ARTWORK SUMMARY */}
        <Card
          radius="lg"
          className="border border-slate-800/80 bg-slate-950/80 shadow-lg"
        >
          <CardHeader className="flex items-start gap-3 pb-2">
            {/* Small artwork icon */}
            <Avatar
              radius="lg"
              size="md"
              src={artImage}
              name={artTitle[0] ?? "A"}
              className="bg-slate-800 shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] uppercase tracking-[0.18em] text-slate-400">
                {selectedPlacement ? "Artwork" : "No artwork selected"}
              </span>
              <span className="text-sm font-semibold text-slate-50 line-clamp-2">
                {artTitle}
              </span>
              {selectedPlacement && (
                <>
                  <span className="text-[11px] text-slate-400">
                    {artistName}
                    {year ? ` • ${year}` : ""}
                  </span>
                  {selectedPlacement.width && selectedPlacement.height && (
                    <span className="text-[11px] text-slate-500">
                      {selectedPlacement.width.toFixed(2)} ×{" "}
                      {selectedPlacement.height.toFixed(2)} m
                    </span>
                  )}
                </>
              )}
            </div>
          </CardHeader>

          <CardBody className="pt-0 space-y-2">
            {/* Rating + likes row */}
            {selectedPlacement && (
              <div className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2">
                  {avgRating != null && (
                    <span className="flex items-center gap-1 text-yellow-300">
                      <Icon icon="solar:star-bold-duotone" />
                      {avgRating.toFixed(1)}
                      <span className="text-slate-500">({reviews.length})</span>
                    </span>
                  )}
                  {artworkLikes != null && (
                    <span className="flex items-center gap-1 text-slate-400">
                      <Icon icon="solar:heart-bold-duotone" />
                      {artworkLikes} like{artworkLikes === 1 ? "" : "s"}
                    </span>
                  )}
                </div>
                {availability && (
                  <span
                    className={`px-2 py-1 rounded-full text-[11px] border ${
                      availability.toLowerCase() === "available"
                        ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-300"
                        : "border-slate-600 bg-slate-900 text-slate-300"
                    }`}
                  >
                    {availability}
                  </span>
                )}
              </div>
            )}

            {/* Description */}
            {selectedPlacement ? (
              <p className="text-[12px] text-slate-300 leading-relaxed line-clamp-4 whitespace-pre-line">
                {artworkDescription ||
                  "No description provided for this artwork."}
              </p>
            ) : (
              <p className="text-[12px] text-slate-500">
                Click an artwork in the gallery to see its details here.
              </p>
            )}

            {/* Price row */}
            {selectedPlacement && price != null && (
              <div className="mt-1 text-[12px] text-slate-100 font-semibold">
                {currency} {price.toLocaleString?.() ?? price}
              </div>
            )}
          </CardBody>

          <CardFooter className="pt-1 flex gap-2">
            <Button
              size="sm"
              variant="flat"
              radius="full"
              startContent={
                liking ? (
                  <Spinner size="sm" />
                ) : (
                  <Icon icon="solar:heart-bold-duotone" />
                )
              }
              className="bg-slate-900 text-slate-100 flex-1"
              isDisabled={!selectedPlacement || liking}
              onPress={handleLike}
            >
              Like
            </Button>

            <Button
              size="sm"
              radius="full"
              className="bg-emerald-500 text-black font-medium flex-[1.4]"
              startContent={<Icon icon="solar:bag-3-bold-duotone" />}
              isDisabled={!selectedPlacement}
              onPress={handleOpenOrder} // or onClick if not HeroUI
            >
              Enquire / Order
            </Button>

            {selectedPlacement && (
              <ArtworkOrderModal
                isOpen={isOrderOpen}
                onClose={() => setIsOrderOpen(false)}
                artistId={selectedPlacement.artist_id}
                artworkId={selectedPlacement.artworkId}
                sourceType="exhibition"
                sourceId={exhibition.exhibition_id}
                apiBaseUrl={API_BASE_URL}
              />
            )}
          </CardFooter>
        </Card>

        {/* CARD 2: EXHIBITION DETAILS */}
        <Card
          radius="lg"
          className="border border-slate-800/80 bg-slate-950/70"
        >
          <CardHeader className="flex items-center gap-2 pb-2">
            <Icon
              icon="solar:gallery-bold-duotone"
              className="text-slate-200"
            />
            <div className="flex flex-col">
              <span className="text-[11px] uppercase tracking-[0.16em] text-slate-400">
                Exhibition
              </span>
              <span className="text-sm font-semibold text-slate-50 truncate">
                {exhibition.title ?? "Untitled Exhibition"}
              </span>
            </div>
          </CardHeader>
          <CardBody className="pt-0">
            <p className="text-[12px] text-slate-400 leading-relaxed whitespace-pre-line">
              {exhibition.description ??
                "Explore this curated digital exhibition at your own pace."}
            </p>
          </CardBody>
        </Card>

        {/* CARD 3: REVIEWS */}
        <Card
          radius="lg"
          className="border border-slate-800/80 bg-slate-950/80"
        >
          <CardHeader className="flex items-center justify-between pb-2">
            <div className="flex items-center gap-2">
              <Icon
                icon="solar:star-bold-duotone"
                className="text-yellow-300"
              />
              <div className="flex flex-col">
                <span className="text-[11px] uppercase tracking-[0.16em] text-slate-400">
                  Reviews
                </span>
                <span className="text-[12px] text-slate-200">
                  {selectedPlacement
                    ? `${reviews.length} review${
                        reviews.length === 1 ? "" : "s"
                      }`
                    : "Select an artwork"}
                </span>
              </div>
            </div>

            <Button
              size="sm"
              radius="full"
              className="bg-emerald-500 text-black font-medium"
              isDisabled={!selectedPlacement}
              onPress={() => setIsReviewModalOpen(true)}
            >
              Add review
            </Button>
          </CardHeader>

          <CardBody className="pt-0">
            {loadingReviews ? (
              <div className="flex items-center gap-2 text-[12px] text-slate-400">
                <Spinner size="sm" />
                Loading reviews…
              </div>
            ) : !selectedPlacement ? (
              <div className="text-[12px] text-slate-500">
                Select an artwork to see its reviews.
              </div>
            ) : reviews.length === 0 ? (
              <div className="text-[12px] text-slate-500">
                No reviews yet. Be the first to review this artwork.
              </div>
            ) : (
              <div className="space-y-2 max-h-40 overflow-auto custom-scrollbar pr-1">
                {reviews.map((r) => (
                  <Card
                    key={r.review_id}
                    radius="lg"
                    className="border border-slate-800 bg-slate-950"
                  >
                    <CardBody className="px-3 py-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-medium text-slate-200">
                          Visitor
                        </span>
                        <span className="text-[11px] text-yellow-300 flex items-center gap-1">
                          {"★".repeat(r.rating)}
                          <span className="text-slate-500 ml-0.5">
                            {r.rating.toFixed(1)}
                          </span>
                        </span>
                      </div>
                      <div className="text-[12px] text-slate-300">
                        {r.comment}
                      </div>
                    </CardBody>
                  </Card>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </ScrollShadow>

      {/* REVIEW MODAL */}
      <Modal
        isOpen={isReviewModalOpen}
        onOpenChange={setIsReviewModalOpen}
        backdrop="blur"
      >
        <ModalContent>
          {() => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                <span className="text-sm font-semibold">
                  Review {artTitle !== "Select an artwork" ? artTitle : ""}
                </span>
                {selectedPlacement && (
                  <span className="text-[11px] text-slate-500">
                    by {artistName}
                  </span>
                )}
              </ModalHeader>
              <ModalBody className="space-y-3">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 uppercase tracking-[0.16em]">
                      Rating
                    </span>
                    <span className="text-[11px] text-yellow-300">
                      {"★".repeat(rating)}
                      <span className="text-slate-500 ml-1">
                        {rating.toFixed(1)}
                      </span>
                    </span>
                  </div>
                  <Slider
                    size="sm"
                    step={1}
                    minValue={1}
                    maxValue={5}
                    value={rating}
                    onChange={(value) =>
                      setRating(Array.isArray(value) ? value[0] : value)
                    }
                    className="max-w-full"
                  />
                </div>
                <Textarea
                  size="sm"
                  variant="bordered"
                  label="Your thoughts"
                  labelPlacement="outside"
                  minRows={3}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                />
              </ModalBody>
              <ModalFooter>
                <Button
                  variant="flat"
                  radius="full"
                  onPress={() => setIsReviewModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  color="success"
                  radius="full"
                  className="bg-emerald-500 text-black font-medium"
                  isDisabled={!reviewText.trim() || submitting}
                  onPress={handleSubmitReview}
                >
                  {submitting ? "Submitting…" : "Submit review"}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}
