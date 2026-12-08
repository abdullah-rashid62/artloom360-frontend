import React, { useState } from "react";
import {
  Card,
  Button,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Image,
  CardBody,
  CardFooter,
  Spinner,
  useDisclosure,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Input,
  Textarea,
  Spacer,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  Divider,
  Chip,
  Select,
  SelectItem,
  Checkbox,
  Tabs,
  Tab,
} from "@heroui/react";
import { Icon } from "@iconify/react";
import { Edit3Icon } from "lucide-react";
import EditArtworkModal from "./EditArtworkModel";
import {
  formatWatchTime,
  formatAvgDuration,
  formatCurrency,
  formatFullDate,
  timeAgo,
  formatPercentage,
} from "./formatUtility";

const anonymousIcons = [
  "lucide:user",
  "lucide:smile",
  "lucide:circle-user",
  "lucide:ghost",
  "lucide:squirrel",
];

const getRandomIcon = () => {
  return anonymousIcons[Math.floor(Math.random() * anonymousIcons.length)];
};

// Default data fallbacks
const defaultArtworkData = {
  title: "Digital Harmony",
  artist: "Alex Thompson",
  year: "2024",
  medium: "Digital Art",
  dimensions: "1920 x 1080 px",
  description:
    "A mesmerizing blend of digital textures and vibrant colors that explores the intersection of technology and human emotion.",
  price: "450",
  currency: "USD",
  availability: "Available",
  category: "Digital Art",
  tags: "abstract, digital, colorful, modern",
  file_url:
    "https://nextuipro.nyc3.cdn.digitaloceanspaces.com/components-images/airpods.png",
  edition_current: "1",
  edition_total: "1",
  location: "New York, USA",
};

const defaultAnalyticsData = {
  total_watch_seconds: "0 hours",
  total_views: 0,
  total_likes: 0,
  sold: 0,
  revenue: "$0",
  avg_rating: 0,
  created_at: new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }),
  last_viewed: "Never",
  conversion_rate: "0%",
  avg_view_duration_seconds: "0m 0s",
};

const defaultReviewsData = [];

export default function ArtCard({
  artworkData = {},
  analyticsData = {},
  reviewsData = [],
  onSave,
}) {
  // Merge provided data with defaults
  const artwork = { ...defaultArtworkData, ...artworkData };
  const analytics = { ...defaultAnalyticsData, ...analyticsData };
  const reviews = reviewsData.length > 0 ? reviewsData : defaultReviewsData;

  // Safe numeric fallbacks
  const safeTotalViews =
    typeof analytics.total_views === "number" ? analytics.total_views : 0;

  const safeTotalLikes =
    typeof analytics.total_likes === "number" ? analytics.total_likes : 0;

  const safeAvgRating =
    typeof analytics.avg_rating === "number" ? analytics.avg_rating : 0;

  const safeConversionRate =
    typeof analytics.conversion_rate === "number"
      ? analytics.conversion_rate
      : 0;

  const safeAvgViewDuration =
    typeof analytics.avg_view_duration_seconds === "number"
      ? analytics.avg_view_duration_seconds
      : 0;

  const safeTotalWatchSeconds =
    typeof analytics.total_watch_seconds === "number"
      ? analytics.total_watch_seconds
      : 0;

  const safeCreatedAt = analytics.created_at || null;
  const safeLastViewed = analytics.last_viewed || null;

  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const {
    isOpen: isDrawerOpen,
    onOpen: onDrawerOpen,
    onOpenChange: onDrawerOpenChange,
  } = useDisclosure();
  const {
    isOpen: isReviewsOpen,
    onOpen: onReviewsOpen,
    onOpenChange: onReviewsOpenChange,
  } = useDisclosure();

  const [formData, setFormData] = useState(artwork);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = () => {
    // Call parent's onSave function if provided
    if (onSave) {
      onSave(artwork.artwork_id, formData);
    } else {
      console.log("Saving data (no onSave handler):", formData);
    }
    onOpenChange();
  };

  return (
    <>
      <Card className="w-full hover:shadow-lg transition-shadow">
        <CardBody className="p-0">
          <div className="relative overflow-hidden group">
            <Image
              alt="Card image"
              className="aspect-video w-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
              src={artwork.file_url}
            />
            <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full">
              <p className="text-xs font-semibold text-white">{artwork.year}</p>
            </div>
          </div>
          <div className="flex flex-col gap-3 p-4">
            <h3 className="text-xl font-semibold line-clamp-2">
              {artwork.title}
            </h3>
            <div className="flex items-center gap-3 text-small">
              <span className="text-lg font-bold text-primary">
                ${artwork.price}
              </span>
              <span className="text-default-400">•</span>
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  artwork.availability === "Available"
                    ? "bg-success-100 text-success-700"
                    : "bg-warning-100 text-warning-700"
                }`}
              >
                {artwork.availability}
              </span>
            </div>
          </div>
        </CardBody>
        <CardFooter className="flex-wrap gap-2 pt-0 pb-4 px-4">
          <Button
            className="flex-1 min-w-0"
            variant="flat"
            color="default"
            startContent={
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            }
            onPress={onDrawerOpen}
          >
            Analytics
          </Button>

          <Button
            className="flex-1 min-w-0"
            variant="flat"
            color="default"
            startContent={
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                />
              </svg>
            }
            onPress={onReviewsOpen}
          >
            Reviews
          </Button>

          <Button
            className="flex-1 min-w-0"
            color="primary"
            startContent={
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            }
            onPress={onOpen}
          >
            Edit
          </Button>
        </CardFooter>
      </Card>
      <EditArtworkModal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        formData={formData}
        handleInputChange={handleInputChange}
        handleSave={handleSave}
      />

      {/* Analytics Drawer */}

      <Drawer
        isOpen={isDrawerOpen}
        onOpenChange={onDrawerOpenChange}
        placement="right"
        size="md"
      >
        <DrawerContent>
          {(onClose) => (
            <>
              <DrawerHeader className="flex flex-col gap-1">
                <div className="flex items-center gap-3">
                  <Image
                    alt="Card image"
                    className="w-16 h-16 object-cover rounded-lg"
                    src={artwork.file_url}
                  />
                  <div>
                    <h4 className="text-large font-semibold">
                      {artwork.title}
                    </h4>
                    <p className="text-small text-default-500">
                      by {artwork.artist}
                    </p>
                  </div>
                </div>
              </DrawerHeader>

              <DrawerBody>
                <div className="flex flex-col gap-6">
                  {/* Performance Metrics */}
                  <div>
                    <h5 className="text-medium font-semibold mb-3 text-default-700">
                      Performance
                    </h5>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-default-100 p-3 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <Icon
                            icon="lucide:eye"
                            className="w-4 h-4 text-blue-500"
                          />
                          <span className="text-small text-default-600">
                            Total Views
                          </span>
                        </div>
                        <p className="text-large font-semibold">
                          {safeTotalViews.toLocaleString()}
                        </p>
                      </div>

                      <div className="bg-default-100 p-3 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <Icon
                            icon="lucide:clock"
                            className="w-4 h-4 text-green-500"
                          />
                          <span className="text-small text-default-600">
                            Watch Time
                          </span>
                        </div>
                        <p className="text-large font-semibold">
                          {formatWatchTime(safeTotalWatchSeconds)}
                        </p>
                      </div>

                      <div className="bg-default-100 p-3 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <Icon
                            icon="lucide:heart"
                            className="w-4 h-4 text-red-500"
                          />
                          <span className="text-small text-default-600">
                            total_likes
                          </span>
                        </div>
                        <p className="text-large font-semibold">
                          {safeTotalLikes}
                        </p>
                      </div>

                      <div className="bg-default-100 p-3 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <Icon
                            icon="lucide:star"
                            className="w-4 h-4 text-yellow-500"
                          />
                          <span className="text-small text-default-600">
                            Rating
                          </span>
                        </div>
                        <p className="text-large font-semibold">
                          {safeAvgRating.toFixed(1)}/5
                        </p>
                      </div>
                    </div>
                  </div>

                  <Divider />

                  {/* Sales Metrics */}
                  <div>
                    <h5 className="text-medium font-semibold mb-3 text-default-700">
                      Sales
                    </h5>
                    <div className="grid grid-cols-1 gap-4">
                      <div className="bg-success-50 p-4 rounded-lg border border-success-200">
                        <div className="flex items-center gap-2 mb-1">
                          <Icon
                            icon="lucide:dollar-sign"
                            className="w-5 h-5 text-success-600"
                          />
                          <span className="text-small text-success-700">
                            Revenue
                          </span>
                        </div>
                        <p className="text-xl font-bold text-success-700">
                          {analytics.revenue}
                        </p>
                      </div>

                      <div className="flex gap-4">
                        <div className="bg-default-100 p-3 rounded-lg flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Icon
                              icon="lucide:shopping-cart"
                              className="w-4 h-4 text-purple-500"
                            />
                            <span className="text-small text-default-600">
                              Units Sold
                            </span>
                          </div>
                          <p className="text-large font-semibold">
                            {analytics.sold}
                          </p>
                        </div>

                        <div className="bg-default-100 p-3 rounded-lg flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Icon
                              icon="lucide:trending-up"
                              className="w-4 h-4 text-orange-500"
                            />
                            <span className="text-small text-default-600">
                              Conversion
                            </span>
                          </div>
                          <p className="text-large font-semibold">
                            {formatPercentage(safeConversionRate)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Divider />

                  {/* Additional Info */}
                  <div>
                    <h5 className="text-medium font-semibold mb-3 text-default-700">
                      Details
                    </h5>
                    <div className="flex flex-col gap-3">
                      <div className="flex justify-between items-center">
                        <span className="text-small text-default-600">
                          Created Date
                        </span>
                        <Chip size="sm" variant="flat">
                          {safeCreatedAt
                            ? formatFullDate(safeCreatedAt)
                            : "N/A"}
                        </Chip>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-small text-default-600">
                          Last Viewed
                        </span>
                        <Chip size="sm" variant="flat" color="success">
                          {safeLastViewed ? timeAgo(safeLastViewed) : "Never"}
                        </Chip>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-small text-default-600">
                          Avg. View Duration
                        </span>
                        <Chip size="sm" variant="flat" color="primary">
                          {formatAvgDuration(safeAvgViewDuration)}
                        </Chip>
                      </div>
                    </div>
                  </div>
                </div>
              </DrawerBody>

              <DrawerFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  Close
                </Button>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>

      {/* Reviews Drawer */}

      <Drawer
        isOpen={isReviewsOpen}
        onOpenChange={onReviewsOpenChange}
        placement="right"
        size="lg"
      >
        <DrawerContent>
          {(onClose) => (
            <>
              <DrawerHeader className="flex flex-col gap-1">
                <div className="flex items-center gap-3">
                  <Image
                    alt="Card image"
                    className="w-16 h-16 object-cover rounded-lg"
                    src={artwork.file_url}
                  />
                  <div>
                    <h4 className="text-large font-semibold">
                      {artwork.title}
                    </h4>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Icon
                            key={i}
                            icon="lucide:star"
                            className={`w-4 h-4 ${i < Math.floor(safeAvgRating) ? "text-yellow-500" : "text-gray-300"}`}
                          />
                        ))}
                      </div>
                      <span className="text-small text-default-500">
                        {safeAvgRating.toFixed(1)} ({reviews.length} reviews)
                      </span>
                    </div>
                  </div>
                </div>
              </DrawerHeader>

              <DrawerBody>
                <div className="flex flex-col gap-4">
                  {reviews.length === 0 ? (
                    <div className="text-center py-8">
                      <Icon
                        icon="lucide:message-circle"
                        className="w-12 h-12 mx-auto mb-4 text-default-300"
                      />
                      <p className="text-default-500">No reviews yet</p>
                    </div>
                  ) : (
                    reviews.map((review) => (
                      <div
                        key={review.review_id}
                        className="bg-default-50 p-4 rounded-lg"
                      >
                        {/* Review Header */}
                        <div className="flex items-start gap-3 mb-3">
                          <div className="w-10 h-10 bg-default-200 rounded-full flex items-center justify-center">
                            <Icon
                              icon={getRandomIcon()}
                              className="w-5 h-5 text-default-500"
                            />
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-small font-medium text-default-600">
                                Anonymous User
                              </span>
                            </div>

                            {/* Rating Stars */}
                            <div className="flex items-center gap-1 mt-1">
                              {[...Array(5)].map((_, i) => (
                                <Icon
                                  key={i}
                                  icon="lucide:star"
                                  className={`w-5 h-5 ${
                                    i < review.rating
                                      ? "text-yellow-500"
                                      : "text-gray-300"
                                  }`}
                                />
                              ))}
                              <span className="text-sm text-default-400 ml-1">
                                {timeAgo(review.created_at)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Review Comment */}
                        <p className="text-small text-default-700 leading-relaxed">
                          {review.comment}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </DrawerBody>

              <DrawerFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  Close
                </Button>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
