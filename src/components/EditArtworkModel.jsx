import React, { useState } from "react";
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

const EditArtworkModal = ({
  isOpen,
  onOpenChange,
  formData,
  handleInputChange,
  handleSave,
  isLoading,
}) => {
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  const isEdit = !!formData.artwork_id;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Only allow images for now (you can expand to video later if you want)
    if (!file.type.startsWith("image/")) {
      console.warn("Only image uploads are supported for now.");
      return;
    }

    setUploading(true);

    try {
      // 1) Get signed payload from FastAPI
      const sigRes = await api.get("/cloudinary/sign-upload");
      const { timestamp, signature, api_key, cloud_name, folder } = sigRes.data;

      // 2) Build form data for Cloudinary
      const uploadForm = new FormData();
      uploadForm.append("file", file);
      uploadForm.append("timestamp", timestamp);
      uploadForm.append("api_key", api_key);
      uploadForm.append("signature", signature);
      if (folder) uploadForm.append("folder", folder);

      // 3) Upload directly to Cloudinary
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
        // You can also show a toast here
        return;
      }

      // 4) Update artwork form with Cloudinary URL
      handleInputChange("file_url", data.secure_url);
      handleInputChange("file_type", "image");
      // If you later add cloudinary_public_id to schema:
      // handleInputChange("cloudinary_public_id", data.public_id);

      setImagePreview(data.secure_url);
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    handleInputChange("file_url", "");
    // Reset file input
    const fileInput = document.getElementById("image-upload");
    if (fileInput) fileInput.value = "";
  };

  const currentImageSrc = imagePreview || formData.file_url || "";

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
                {isEdit ? "Edit Artwork" : "Create Artwork"}
              </h3>
              <p className="text-small text-default-500">
                {isEdit
                  ? "Update your artwork details"
                  : "Add a new artwork to your portfolio"}
              </p>
            </ModalHeader>

            <ModalBody>
              <Tabs
                aria-label="Edit artwork tabs"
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
                        placeholder="Enter artwork title"
                        value={formData.title || ""}
                        onValueChange={(value) =>
                          handleInputChange("title", value)
                        }
                        isRequired
                        variant="bordered"
                      />

                      <Input
                        label="Year"
                        placeholder="2024"
                        type="number"
                        value={formData.year || ""}
                        onValueChange={(value) =>
                          handleInputChange("year", value)
                        }
                        isRequired
                        variant="bordered"
                      />

                      <Select
                        label="Category"
                        selectedKeys={
                          formData.category ? [formData.category] : []
                        }
                        onSelectionChange={(keys) =>
                          handleInputChange("category", Array.from(keys)[0])
                        }
                        variant="bordered"
                      >
                        <SelectItem key="Abstract Art">Abstract Art</SelectItem>
                        <SelectItem key="Portraits">Portraits</SelectItem>
                        <SelectItem key="Landscapes">Landscapes</SelectItem>
                        <SelectItem key="Digital Art">Digital Art</SelectItem>
                        <SelectItem key="Others">Others</SelectItem>
                      </Select>

                      <Select
                        label="Status"
                        selectedKeys={
                          formData.status ? [formData.status] : ["draft"]
                        }
                        onSelectionChange={(keys) =>
                          handleInputChange("status", Array.from(keys)[0])
                        }
                        variant="bordered"
                      >
                        <SelectItem key="draft">Draft</SelectItem>
                        <SelectItem key="published">Published</SelectItem>
                        <SelectItem key="archived">Archived</SelectItem>
                      </Select>
                    </div>

                    {/* Dimensions Section */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">
                        Dimensions
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Input
                          label="Height"
                          placeholder="100"
                          type="number"
                          value={formData.height || ""}
                          onValueChange={(value) =>
                            handleInputChange("height", value)
                          }
                          endContent={
                            <span className="text-default-400 text-sm">cm</span>
                          }
                          variant="bordered"
                        />
                        <Input
                          label="Width"
                          placeholder="80"
                          type="number"
                          value={formData.width || ""}
                          onValueChange={(value) =>
                            handleInputChange("width", value)
                          }
                          endContent={
                            <span className="text-default-400 text-sm">cm</span>
                          }
                          variant="bordered"
                        />
                        <Input
                          label="Length"
                          placeholder="50"
                          type="number"
                          value={formData.length || ""}
                          onValueChange={(value) =>
                            handleInputChange("length", value)
                          }
                          endContent={
                            <span className="text-default-400 text-sm">cm</span>
                          }
                          variant="bordered"
                          description="Optional (for 3D works)"
                        />
                      </div>
                    </div>

                    <Textarea
                      label="Description"
                      placeholder="Describe your artwork..."
                      value={formData.description || ""}
                      onValueChange={(value) =>
                        handleInputChange("description", value)
                      }
                      minRows={4}
                      variant="bordered"
                    />
                  </div>
                </Tab>

                {/* PRICING TAB */}
                <Tab
                  key="pricing"
                  title={
                    <div className="flex items-center gap-2">
                      <Icon icon="lucide:dollar-sign" className="w-4 h-4" />
                      Pricing & Details
                    </div>
                  }
                >
                  <div className="flex flex-col gap-6 py-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="Price"
                        placeholder="450"
                        type="number"
                        value={formData.price || ""}
                        onValueChange={(value) =>
                          handleInputChange("price", value)
                        }
                        isRequired
                        startContent="$"
                        variant="bordered"
                      />
                      <Select
                        label="Availability"
                        selectedKeys={
                          formData.availability
                            ? [formData.availability]
                            : ["Available"]
                        }
                        onSelectionChange={(keys) =>
                          handleInputChange("availability", Array.from(keys)[0])
                        }
                        variant="bordered"
                      >
                        <SelectItem key="Available">Available</SelectItem>
                        <SelectItem key="Sold">Sold</SelectItem>
                        <SelectItem key="Reserved">Reserved</SelectItem>
                        <SelectItem key="Not for Sale">Not for Sale</SelectItem>
                      </Select>
                    </div>

                    {/* Edition Information */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">
                        Edition Information
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                          label="Current Edition"
                          placeholder="1"
                          type="number"
                          value={formData.edition_current || ""}
                          onValueChange={(value) =>
                            handleInputChange("edition_current", value)
                          }
                          variant="bordered"
                          min="1"
                        />
                        <Input
                          label="Total Editions"
                          placeholder="1"
                          type="number"
                          value={formData.edition_total || ""}
                          onValueChange={(value) =>
                            handleInputChange("edition_total", value)
                          }
                          variant="bordered"
                          min="1"
                          description="1 for unique works"
                        />
                      </div>
                    </div>

                    <Input
                      label="Tags"
                      placeholder="abstract, digital, colorful, modern"
                      value={formData.tags || ""}
                      onValueChange={(value) =>
                        handleInputChange("tags", value)
                      }
                      description="Separate tags with commas"
                      variant="bordered"
                    />
                  </div>
                </Tab>

                {/* IMAGE TAB */}
                <Tab
                  key="image"
                  title={
                    <div className="flex items-center gap-2">
                      <Icon icon="lucide:image" className="w-4 h-4" />
                      Image
                    </div>
                  }
                >
                  <div className="flex flex-col gap-6 py-4">
                    {/* Current Image Preview */}
                    {currentImageSrc && (
                      <div className="flex flex-col gap-3">
                        <label className="text-sm font-medium">
                          Current Image
                        </label>
                        <div className="relative w-full max-w-md mx-auto">
                          <Image
                            alt="Artwork preview"
                            className="w-full h-64 object-cover rounded-lg border-2 border-default-200"
                            src={currentImageSrc}
                          />
                          <Button
                            isIconOnly
                            color="danger"
                            variant="flat"
                            size="sm"
                            className="absolute top-2 right-2 backdrop-blur-sm"
                            onPress={clearImage}
                          >
                            <Icon icon="lucide:x" className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Upload Options */}
                    <div className="space-y-6">
                      {/* File Upload */}
                      <div className="border-2 border-dashed border-default-300 rounded-lg p-6 text-center hover:border-primary-300 transition-colors">
                        <Icon
                          icon="lucide:upload"
                          className="w-12 h-12 mx-auto mb-4 text-default-400"
                        />
                        <h4 className="text-lg font-medium mb-2">
                          Upload Image
                        </h4>
                        <p className="text-sm text-default-500 mb-4">
                          Drag and drop or click to browse
                        </p>
                        <input
                          id="image-upload"
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                        <Button
                          color="primary"
                          variant="bordered"
                          onPress={() =>
                            document.getElementById("image-upload")?.click()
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
                          Supported: JPG, PNG (Max 10MB)
                        </p>
                      </div>

                      <Divider />

                      {/* URL Input */}
                      <div>
                        <Input
                          label="Or paste Image URL"
                          placeholder="https://example.com/image.jpg"
                          value={!imagePreview ? formData.file_url || "" : ""}
                          onValueChange={(value) => {
                            if (!imagePreview) {
                              handleInputChange("file_url", value);
                            }
                          }}
                          variant="bordered"
                          disabled={!!imagePreview}
                          description={
                            imagePreview
                              ? "Clear uploaded image to use URL"
                              : "Enter a direct link to your image"
                          }
                        />
                      </div>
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
                disabled={uploading || isLoading}
              >
                Cancel
              </Button>
              <Button
                color="primary"
                onPress={handleSave}
                startContent={
                  isLoading ? (
                    <Spinner size="sm" color="white" />
                  ) : (
                    <Icon icon="lucide:save" className="w-4 h-4" />
                  )
                }
                disabled={uploading || isLoading}
              >
                {isLoading
                  ? "Saving..."
                  : isEdit
                    ? "Save Changes"
                    : "Create Artwork"}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default EditArtworkModal;
