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
  CardHeader,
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
import {
  formatWatchTime,
  formatAvgDuration,
  formatCurrency,
  formatFullDate,
  timeAgo,
  formatPercentage,
} from "./formatUtility";
import { Globe2 } from "lucide-react";
// Mock analytics data
const defaultAnalyticsData = {
  total_views: 0,
  total_likes: 0,
  total_watch_seconds: 0,
  sold: 0,
  revenue: "0.00", // matches backend Decimal -> string
  avg_rating: "0  ",
  last_viewed: null,
  conversion_rate: 0, // 0 → 0%, format in UI
  avg_view_duration_seconds: null,
  created_at: "", // or null if you prefer
};

const defaultExhibitionData = {
  exhibition_id: "",
  artist_id: "",
  title: "",
  description: "",
  background_music_url: null, // optional, your payload just didn't include it
  config: {}, // same as your payload
  published_url: null,
  thumbnail_url: "",
  status: "draft", // same as payload
  is_deleted: false,
  created_at: "",
  updated_at: "",
};

import EditExhibitionModal from "./EditExhbitionModel";
import { useNavigate } from "react-router-dom";

const anonymousIcons = [
  "lucide:user",
  "lucide:smile",
  "lucide:circle-user",
  "lucide:ghost",
  "lucide:squirrel",
];

export default function ExhibitionCard({
  exhibitionData = {},
  analyticsData = {},
  reviewsData = [],
  onSave,
  isEditable = true,
  showAnalytics = true,
  showReviews = true,
  onEdit,
}) {
  const navigate = useNavigate();

  // Merge provided data with defaults
  const exhibition = { ...defaultExhibitionData, ...exhibitionData };
  const analytics = { ...defaultAnalyticsData, ...analyticsData };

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

  const [formData, setFormData] = useState(exhibition);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = () => {
    // Call parent's onSave function if provided
    if (onSave) {
      onSave(formData);
    } else {
      console.log("Saving data:", formData);
    }
    onOpenChange();
  };

  const handlePublishLink = () => {
    navigate(`/experiences/${formData.exhibition_id}/public`);
  };

  return (
    <>
      <Card className="w-full hover:shadow-lg transition-shadow">
        <CardBody className="p-0">
          <div className="relative overflow-hidden">
            <Image
              alt="Card image"
              className="aspect-video w-full object-cover object-top hover:scale-105 transition-transform duration-300"
              src={formData.thumbnail_url}
            />
          </div>
          <div className="flex flex-col gap-3 p-4">
            <h3 className="text-xl font-semibold line-clamp-2">
              {formData.title}
            </h3>
            <p className="text-small text-default-500 line-clamp-3">
              {formData.description}
            </p>
          </div>
        </CardBody>
        <CardFooter className="flex-col gap-2 pt-0 pb-4 px-4">
          <div className="flex w-full gap-2">
            <Button
              fullWidth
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
            {formData.status === "published" && (
              <Button
                fullWidth
                variant="flat"
                color="default"
                startContent={Globe2}
                onPress={handlePublishLink}
              >
                Published Link
              </Button>
            )}
          </div>
          <div className="flex w-full gap-2">
            <Button
              fullWidth
              color="primary"
              variant="bordered"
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
            <Button
              fullWidth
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
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              }
              onPress={onEdit(exhibition.exhibition_id)}
            >
              Curate
            </Button>
          </div>
        </CardFooter>
      </Card>
      <EditExhibitionModal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        formData={formData}
        handleInputChange={handleInputChange}
        handleSave={handleSave}
      />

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
                    src={exhibition.thumbnail_url}
                  />
                  <div>
                    <h4 className="text-large font-semibold">
                      {exhibition.title}
                    </h4>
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
    </>
  );
}
