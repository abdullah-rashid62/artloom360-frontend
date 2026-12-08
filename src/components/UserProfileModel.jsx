import React, { useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Avatar,
} from "@heroui/react";
import { Icon } from "@iconify/react";
import ImageUploadField from "./ImageUploadField";
import { api } from "../api/client";

export default function UserProfileModal({
  user,
  setUser,
  isOpen,
  onOpenChange,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Local state for editing
  const [editedName, setEditedName] = useState(user?.name || "");
  const [editedImage, setEditedImage] = useState(user?.image || "");

  // Reset local state when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setEditedName(user?.name || "");
      setEditedImage(user?.image || "");
      setIsEditing(false);
    }
  }, [isOpen, user]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload = {
        name: editedName,
        profile_pic: editedImage,
      };
      const { data: updatedUser } = await api.put("/auth/me", payload);
      console.log(payload);

      setUser(updatedUser);
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to update profile:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditedName(user?.name || "");
    setEditedImage(user?.image || "");
    setIsEditing(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="2xl"
      classNames={{
        base: "bg-[#181818]",
        header: "border-b border-divider",
        body: "py-6",
        footer: "border-t border-divider",
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex items-center justify-between">
              <span className="text-xl font-semibold text-slate-50">
                User Profile
              </span>
              {!isEditing && (
                <Button
                  size="sm"
                  variant="flat"
                  color="primary"
                  onPress={() => setIsEditing(true)}
                  startContent={<Icon icon="lucide:edit" className="w-4 h-4" />}
                >
                  Edit Profile
                </Button>
              )}
            </ModalHeader>

            <ModalBody>
              {!isEditing ? (
                // View Mode
                <div className="flex flex-col items-center gap-6">
                  <Avatar
                    src={user?.profile_pic}
                    name={user?.name || user?.email}
                    className="w-32 h-32 text-large"
                    isBordered
                    color="primary"
                  />
                  <div className="text-center space-y-2">
                    <h3 className="text-2xl font-bold text-slate-50">
                      {user?.name || "No name set"}
                    </h3>
                    <p className="text-default-500">{user?.email}</p>
                  </div>
                </div>
              ) : (
                // Edit Mode
                <div className="space-y-6">
                  <ImageUploadField
                    id="profile-image"
                    label="Profile Picture"
                    value={editedImage}
                    onChange={setEditedImage}
                    placeholder="https://example.com/profile.jpg"
                    helperText="Upload or paste a URL for your profile picture"
                    recommendedText="Recommended: Square image, at least 400x400px"
                    squarePreview={true}
                  />

                  <Input
                    label="Display Name"
                    placeholder="Enter your name"
                    value={editedName}
                    onValueChange={setEditedName}
                    variant="bordered"
                    startContent={
                      <Icon
                        icon="lucide:user"
                        className="w-4 h-4 text-gray-400"
                      />
                    }
                  />

                  <Input
                    label="Email"
                    value={user?.email || ""}
                    variant="bordered"
                    isReadOnly
                    description="Email cannot be changed"
                    startContent={
                      <Icon
                        icon="lucide:mail"
                        className="w-4 h-4 text-gray-400"
                      />
                    }
                  />
                </div>
              )}
            </ModalBody>

            <ModalFooter>
              {isEditing ? (
                <div className="flex gap-2 w-full justify-end">
                  <Button
                    variant="light"
                    onPress={handleCancel}
                    isDisabled={isSaving}
                  >
                    Cancel
                  </Button>
                  <Button
                    color="primary"
                    onPress={handleSave}
                    isLoading={isSaving}
                    startContent={
                      !isSaving && (
                        <Icon icon="lucide:save" className="w-4 h-4" />
                      )
                    }
                  >
                    Save Changes
                  </Button>
                </div>
              ) : (
                <Button variant="light" onPress={onClose}>
                  Close
                </Button>
              )}
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
