// components/ImageUploadField.jsx
import { useEffect, useState, useRef } from "react";
import { Input, Button, Spinner } from "@heroui/react";
import { Icon } from "@iconify/react";
import { uploadToCloudinary } from "../api/uploadToCloudinary";

export default function ImageUploadField({
  id,
  label = "Image",
  value,
  onChange, // (url: string) => void
  placeholder = "https://example.com/image.jpg",
  helperText = "",
  recommendedText = "",
  squarePreview = false, // for profile pictures, etc.
}) {
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Reflect external changes into local preview (like your thumbnail logic)
  useEffect(() => {
    if (value && !preview) {
      setPreview(value);
    }
  }, [value, preview]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      console.warn("Only image uploads are supported.");
      return;
    }

    setUploading(true);
    try {
      const data = await uploadToCloudinary(file);
      const url = data.secure_url;

      onChange(url);
      setPreview(url);
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleClear = () => {
    setPreview(null);
    onChange("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const showUrlInputDisabled = !!preview;

  return (
    <div className="space-y-4">
      {/* Upload / Preview area */}
      <div
        className={`border-2 border-dashed rounded-lg p-4 md:p-6 text-center hover:border-primary-300 transition-colors bg-zinc-900/40 border-default-300`}
      >
        {preview ? (
          <div className="flex flex-col items-center gap-3">
            <div
              className={`overflow-hidden rounded-lg bg-black ${
                squarePreview ? "w-32 h-32" : "w-full max-w-md aspect-video"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt={`${label} preview`}
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs text-default-500 break-all">{preview}</p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="bordered"
                onPress={handleBrowseClick}
                isDisabled={uploading}
                startContent={
                  uploading ? (
                    <Spinner size="sm" />
                  ) : (
                    <Icon icon="lucide:upload" className="w-4 h-4" />
                  )
                }
              >
                {uploading ? "Uploading..." : "Replace Image"}
              </Button>
              <Button
                size="sm"
                variant="light"
                color="danger"
                onPress={handleClear}
              >
                Clear
              </Button>
            </div>
          </div>
        ) : (
          <>
            <Icon
              icon="lucide:upload"
              className="w-10 h-10 mx-auto mb-3 text-default-400"
            />
            <h4 className="text-base font-medium mb-1">Upload {label}</h4>
            <p className="text-xs text-default-500 mb-3">
              Drag and drop (coming later) or click below to browse
            </p>
            <Button
              color="primary"
              variant="bordered"
              onPress={handleBrowseClick}
              startContent={
                uploading ? (
                  <Spinner size="sm" />
                ) : (
                  <Icon icon="lucide:folder" className="w-4 h-4" />
                )
              }
              isDisabled={uploading}
            >
              {uploading ? "Uploading..." : "Browse Files"}
            </Button>
            {recommendedText && (
              <p className="text-xs text-default-400 mt-2">{recommendedText}</p>
            )}
          </>
        )}

        <input
          id={id}
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* URL input */}
      <Input
        label={`Or paste ${label} URL`}
        placeholder={placeholder}
        value={showUrlInputDisabled ? "" : value || ""}
        onValueChange={(val) => {
          if (!showUrlInputDisabled) {
            onChange(val);
          }
        }}
        variant="bordered"
        isDisabled={showUrlInputDisabled}
        description={
          showUrlInputDisabled
            ? "Clear the uploaded image to edit the URL"
            : helperText || `Enter a direct link to your ${label.toLowerCase()}`
        }
        endContent={
          <Icon icon="lucide:link" className="w-4 h-4 text-gray-400" />
        }
      />
    </div>
  );
}
