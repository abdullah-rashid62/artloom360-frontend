import React, { useState, useEffect } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Textarea,
  Tabs,
  Tab,
  Select,
  SelectItem,
  Image,
  Divider,
  Spinner,
} from "@heroui/react";
import { Icon } from "@iconify/react";
import { api } from "../api/client";

/**
 * Props:
 * - isOpen
 * - onOpenChange
 * - formData        // exhibition object
 * - handleInputChange(field, value)
 * - handleSave()    // parent does API call
 */
const EditExhibitionModal = ({
  isOpen,
  onOpenChange,
  formData,
  handleInputChange,
  handleSave,
}) => {
  const [uploading, setUploading] = useState(false);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);

  const isEdit = !!formData.exhibition_id;

  // reflect external thumbnail changes into local preview
  useEffect(() => {
    if (formData.thumbnail_url && !thumbnailPreview) {
      setThumbnailPreview(formData.thumbnail_url);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.thumbnail_url]);

  const handleThumbnailFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      console.warn(
        "Only image uploads are supported for exhibition thumbnail."
      );
      return;
    }

    setUploading(true);
    try {
      const sigRes = await api.get("/cloudinary/sign-upload");
      const { timestamp, signature, api_key, cloud_name, folder } = sigRes.data;

      const uploadForm = new FormData();
      uploadForm.append("file", file);
      uploadForm.append("timestamp", timestamp);
      uploadForm.append("api_key", api_key);
      uploadForm.append("signature", signature);
      if (folder) uploadForm.append("folder", folder);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloud_name}/image/upload`,
        {
          method: "POST",
          body: uploadForm,
        }
      );

      const data = await uploadRes.json();
      if (data.error) {
        console.error("Cloudinary upload error:", data.error);
        return;
      }

      // Update exhibition form
      handleInputChange("thumbnail_url", data.secure_url);
      setThumbnailPreview(data.secure_url);
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
    }
  };

  const clearThumbnail = () => {
    setThumbnailPreview(null);
    handleInputChange("thumbnail_url", "");
    const input = document.getElementById("exhibition-thumbnail-upload");
    if (input) input.value = "";
  };

  const currentThumbnailSrc = thumbnailPreview || formData.thumbnail_url || "";

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      placement="center"
      size="4xl"
      scrollBehavior="inside"
      classNames={{
        body: "py-6",
        backdrop: "bg-black/50 backdrop-blur-sm",
        base: "border-default-200",
        header: "border-b-[1px] border-default-200",
        footer: "border-t-[1px] border-default-200",
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              <h3 className="text-xl font-semibold">
                {isEdit ? "Edit Exhibition" : "Create Exhibition"}
              </h3>
              <p className="text-small text-default-500">
                {isEdit
                  ? "Update your exhibition details"
                  : "Create a new virtual exhibition experience"}
              </p>
            </ModalHeader>

            <ModalBody>
              <Tabs
                aria-label="Edit exhibition tabs"
                color="primary"
                variant="underlined"
                classNames={{
                  tabList:
                    "gap-6 w-full relative rounded-none p-0 border-b border-divider",
                  cursor: "w-full bg-primary",
                  tab: "max-w-fit px-0 h-12",
                  tabContent: "group-data-[selected=true]:text-primary",
                }}
              >
                {/* BASIC INFO TAB */}
                <Tab
                  key="basic"
                  title={
                    <div className="flex items-center gap-2">
                      <Icon icon="lucide:info" className="w-4 h-4" />
                      Basic Info
                    </div>
                  }
                >
                  <div className="flex flex-col gap-6 py-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="Title"
                        placeholder="Enter exhibition title"
                        value={formData.title || ""}
                        onValueChange={(value) =>
                          handleInputChange("title", value)
                        }
                        isRequired
                        variant="bordered"
                      />

                      <Select
                        label="Status"
                        selectedKeys={formData.status ? [formData.status] : []}
                        onSelectionChange={(keys) =>
                          handleInputChange(
                            "status",
                            Array.from(keys)[0] || "draft"
                          )
                        }
                        variant="bordered"
                      >
                        <SelectItem key="draft">Draft</SelectItem>
                        <SelectItem key="published">Published</SelectItem>
                        <SelectItem key="archived">Archived</SelectItem>
                      </Select>
                    </div>

                    <Textarea
                      label="Description"
                      placeholder="Describe your exhibition, its theme, or the story behind it..."
                      value={formData.description || ""}
                      onValueChange={(value) =>
                        handleInputChange("description", value)
                      }
                      minRows={4}
                      isRequired
                      variant="bordered"
                    />
                  </div>
                </Tab>

                {/* PRESENTATION TAB */}
                <Tab
                  key="presentation"
                  title={
                    <div className="flex items-center gap-2">
                      <Icon icon="lucide:image" className="w-4 h-4" />
                      Presentation
                    </div>
                  }
                >
                  <div className="flex flex-col gap-6 py-4">
                    {/* Thumbnail preview */}
                    {currentThumbnailSrc && (
                      <div className="flex flex-col gap-3">
                        <label className="text-sm font-medium">
                          Exhibition Thumbnail
                        </label>
                        <div className="relative w-full max-w-md mx-auto">
                          <Image
                            alt="Exhibition thumbnail"
                            className="w-full h-48 object-cover rounded-lg border-2 border-default-200"
                            src={currentThumbnailSrc}
                          />
                          <Button
                            isIconOnly
                            color="danger"
                            variant="flat"
                            size="sm"
                            className="absolute top-2 right-2 backdrop-blur-sm"
                            onPress={clearThumbnail}
                          >
                            <Icon icon="lucide:x" className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Upload / URL */}
                    <div className="space-y-6">
                      <div className="border-2 border-dashed border-default-300 rounded-lg p-6 text-center hover:border-primary-300 transition-colors">
                        <Icon
                          icon="lucide:upload"
                          className="w-12 h-12 mx-auto mb-4 text-default-400"
                        />
                        <h4 className="text-lg font-medium mb-2">
                          Upload Thumbnail
                        </h4>
                        <p className="text-sm text-default-500 mb-4">
                          Drag and drop or click to browse
                        </p>
                        <input
                          id="exhibition-thumbnail-upload"
                          type="file"
                          accept="image/*"
                          onChange={handleThumbnailFileChange}
                          className="hidden"
                        />
                        <Button
                          color="primary"
                          variant="bordered"
                          onPress={() =>
                            document
                              .getElementById("exhibition-thumbnail-upload")
                              ?.click()
                          }
                          startContent={
                            uploading ? (
                              <Spinner size="sm" />
                            ) : (
                              <Icon icon="lucide:folder" className="w-4 h-4" />
                            )
                          }
                          disabled={uploading}
                        >
                          {uploading ? "Uploading..." : "Browse Files"}
                        </Button>
                        <p className="text-xs text-default-400 mt-2">
                          Recommended: 16:9 image, at least 1280×720.
                        </p>
                      </div>

                      <Divider />

                      <Input
                        label="Or paste thumbnail URL"
                        placeholder="https://example.com/thumbnail.jpg"
                        value={
                          !thumbnailPreview ? formData.thumbnail_url || "" : ""
                        }
                        onValueChange={(value) => {
                          if (!thumbnailPreview) {
                            handleInputChange("thumbnail_url", value);
                          }
                        }}
                        variant="bordered"
                        disabled={!!thumbnailPreview}
                        description={
                          thumbnailPreview
                            ? "Clear uploaded image to edit the URL"
                            : "Enter a direct link to your exhibition thumbnail"
                        }
                      />
                    </div>
                  </div>
                </Tab>
              </Tabs>
            </ModalBody>

            <ModalFooter>
              <Button
                color="danger"
                variant="light"
                onPress={onClose}
                startContent={<Icon icon="lucide:x" className="w-4 h-4" />}
              >
                Cancel
              </Button>
              <Button
                color="primary"
                onPress={handleSave}
                startContent={<Icon icon="lucide:save" className="w-4 h-4" />}
                disabled={uploading}
              >
                {isEdit ? "Save Changes" : "Create Exhibition"}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default EditExhibitionModal;
