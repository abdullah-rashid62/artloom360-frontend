import React, { useState, useCallback, useEffect } from "react";
import {
  Input,
  Button,
  Textarea,
  Select,
  SelectItem,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Switch,
} from "@heroui/react";
import {
  Eye,
  Edit,
  Plus,
  Trash2,
  Upload,
  ExternalLink,
  Save,
  Globe,
  Image,
  Video,
  User,
  Briefcase,
  MessageSquare,
  FileText,
} from "lucide-react";

import { api } from "../api/client";
import ImageUploadField from "./ImageUploadField";
import { useNavigate } from "react-router-dom";

function handleLiveLink() {
  const navigator = useNavigate();
  navigator(`w/${websiteMeta.domain}`);
}

const configToFormData = (config, artistNameFallback = "") => {
  const hero = config?.hero || {};
  const about = config?.about || {};
  const artworksSection = config?.artworks_section || {};
  const footer = config?.footer || {};
  const testimonials = config?.testimonials || [];

  return {
    domain: config?.domain || "",
    title: config?.title || "",
    status: config?.status || "",
    heroBackground: hero.background || "",
    heroBackgroundType: hero.backgroundType || "image",
    artistName: hero.artistName || artistNameFallback || "",
    tagline: hero.tagline || "",
    profilePicture: about.profilePicture || "",
    artistStatement: about.artistStatement || "",
    socialLinks: {
      instagram: about.socialLinks?.instagram || "",
      twitter: about.socialLinks?.twitter || "",
      website: about.socialLinks?.website || "",
      linkedin: about.socialLinks?.linkedin || "",
    },
    featuredArtworks: artworksSection.artwork_ids || [],
    testimonials: testimonials.map((t, idx) => ({
      id: idx + 1,
      quote: t.quote || "",
      author: t.author || "",
      role: t.role || "",
    })),
    copyrightText: footer.copyrightText || "",
  };
};

const formDataToConfig = (formData) => ({
  hero: {
    background: formData.heroBackground,
    backgroundType: formData.heroBackgroundType,
    artistName: formData.artistName,
    tagline: formData.tagline,
  },
  about: {
    profilePicture: formData.profilePicture,
    artistStatement: formData.artistStatement,
    socialLinks: formData.socialLinks,
  },
  artworks_section: {
    artwork_ids: formData.featuredArtworks,
  },
  testimonials: formData.testimonials.map((t) => ({
    quote: t.quote,
    author: t.author,
    role: t.role,
  })),
  footer: {
    copyrightText: formData.copyrightText,
  },
});

const PortfolioBuilderPage = () => {
  const [mode, setMode] = useState("edit");
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [websiteMeta, setWebsiteMeta] = useState(null);
  const [artworks, setArtworks] = useState([]);
  const [artist, setArtist] = useState(null);
  const [expandedSections, setExpandedSections] = useState({
    settings: true,
    hero: true,
    bio: false,
    artworks: false,
    testimonials: false,
    footer: false,
  });

  const [formData, setFormData] = useState({
    domain: "",
    title: "",
    status: "",
    heroBackground: "",
    heroBackgroundType: "image",
    artistName: "",
    tagline: "",
    profilePicture: "",
    artistStatement: "",
    socialLinks: {
      instagram: "",
      twitter: "",
      website: "",
      linkedin: "",
    },
    featuredArtworks: [],
    testimonials: [],
    copyrightText: "",
  });

  // Load website data using your actual API
  useEffect(() => {
    const fetchInitial = async () => {
      try {
        setLoading(true);
        // Using your actual API endpoint
        const { data } = await api.get("/websites/me");
        const { website, artworks: artistArtworks, artist: artistData } = data;

        setWebsiteMeta(website);
        setArtworks(artistArtworks || []);
        setArtist(artistData || null);

        const cfg = website.config || {};
        const fd = configToFormData(
          cfg,
          artistData?.name || website.title || ""
        );
        fd.domain = website.domain || "";
        fd.title = website.title || "";
        fd.status = website.status || "draft";
        setFormData(fd);
      } catch (err) {
        console.error("Failed to load website:", err);
        alert("Failed to load your website. Please check your connection.");
      } finally {
        setLoading(false);
      }
    };

    fetchInitial();
  }, []);

  const updateFormData = useCallback((section, field, value) => {
    if (section) {
      setFormData((prev) => ({
        ...prev,
        [section]: { ...prev[section], [field]: value },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  }, []);

  const addTestimonial = useCallback(() => {
    setFormData((prev) => ({
      ...prev,
      testimonials: [
        ...prev.testimonials,
        {
          id: Date.now(),
          quote: "",
          author: "",
          role: "",
        },
      ],
    }));
  }, []);

  const updateTestimonial = useCallback((id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      testimonials: prev.testimonials.map((t) =>
        t.id === id ? { ...t, [field]: value } : t
      ),
    }));
  }, []);

  const removeTestimonial = useCallback((id) => {
    setFormData((prev) => ({
      ...prev,
      testimonials: prev.testimonials.filter((t) => t.id !== id),
    }));
  }, []);

  const toggleFeaturedArtwork = useCallback((artworkId) => {
    setFormData((prev) => ({
      ...prev,
      featuredArtworks: prev.featuredArtworks.includes(artworkId)
        ? prev.featuredArtworks.filter((id) => id !== artworkId)
        : [...prev.featuredArtworks, artworkId],
    }));
  }, []);

  const handlePublish = async () => {
    if (!formData.domain || !formData.title) {
      alert("Please provide both domain and title.");
      return;
    }

    try {
      setIsSaving(true);
      const config = formDataToConfig(formData);

      const payload = {
        domain: formData.domain,
        title: formData.title,
        theme: websiteMeta?.theme || "default",
        status: formData.status,
        config,
      };

      // Using your actual API endpoint
      const { data: updated } = await api.patch("/websites/me", payload);
      setWebsiteMeta(updated);

      alert(
        `Website published successfully at ${updated.published_url || `/w/${formData.domain}`}`
      );
    } catch (err) {
      console.error("Failed to publish:", err);
      alert("Failed to publish website. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const renderEditMode = () => (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Website Settings */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader
          className="flex justify-between items-center cursor-pointer"
          onClick={() => toggleSection("settings")}
        >
          <div className="flex items-center gap-3">
            <Globe className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Website Settings</h2>
          </div>
          <Chip color="primary" size="sm">
            Required
          </Chip>
        </CardHeader>
        {expandedSections.settings && (
          <CardBody className="gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Domain (URL slug)"
                description="Will be used as /w/your-domain"
                placeholder="e.g. john-doe-art"
                value={formData.domain}
                onChange={(e) => updateFormData(null, "domain", e.target.value)}
                startContent={<Globe className="w-4 h-4 text-gray-400" />}
              />
              <Select
                label="Status"
                placeholder="Select status"
                selectedKeys={new Set([formData.status || "draft"])}
                onSelectionChange={(keys) => {
                  const [value] = Array.from(keys);
                  updateFormData(null, "status", value);
                }}
                className="max-w-xs"
              >
                <SelectItem key="draft">Draft</SelectItem>
                <SelectItem key="published">Published</SelectItem>
              </Select>
            </div>
            <Input
              label="Website Title"
              placeholder="e.g. John Doe — Digital Artist"
              value={formData.title}
              onChange={(e) => updateFormData(null, "title", e.target.value)}
              startContent={<FileText className="w-4 h-4 text-gray-400" />}
            />
          </CardBody>
        )}
      </Card>

      {/* Hero Banner */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader
          className="flex justify-between items-center cursor-pointer"
          onClick={() => toggleSection("hero")}
        >
          <div className="flex items-center gap-3">
            <Image className="w-5 h-5 text-purple-400" />

            <h2 className="text-xl font-bold text-white">Hero Banner</h2>
          </div>
          {formData.heroBackground && (
            <Chip color="success" size="sm" variant="flat">
              Configured
            </Chip>
          )}
        </CardHeader>
        {expandedSections.hero && (
          <CardBody className="gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Artist Name"
                placeholder="Your name"
                value={formData.artistName}
                onChange={(e) =>
                  updateFormData(null, "artistName", e.target.value)
                }
                startContent={<User className="w-4 h-4 text-gray-400" />}
              />

              <Input
                label="Tagline"
                placeholder="Your artistic vision in one line"
                value={formData.tagline}
                onChange={(e) =>
                  updateFormData(null, "tagline", e.target.value)
                }
              />
            </div>
            <ImageUploadField
              id="hero-background-upload"
              label="Hero Background"
              value={formData.heroBackground}
              onChange={(url) => updateFormData(null, "heroBackground", url)}
              placeholder="https://example.com/background.jpg"
              helperText="Large landscape image works best (16:9)."
              recommendedText="Recommended: 16:9 image, at least 1920×1080."
            />
          </CardBody>
        )}
      </Card>

      {/* Artist Bio */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader
          className="flex justify-between items-center cursor-pointer"
          onClick={() => toggleSection("bio")}
        >
          <div className="flex items-center gap-3">
            <User className="w-5 h-5 text-green-400" />
            <h2 className="text-xl font-bold text-white">Artist Bio</h2>
          </div>
          {formData.artistStatement && (
            <Chip color="success" size="sm" variant="flat">
              Configured
            </Chip>
          )}
        </CardHeader>
        {expandedSections.bio && (
          <CardBody className="gap-4">
            <Textarea
              label="Artist Statement"
              placeholder="Share your artistic vision, background, and what drives your work..."
              rows={6}
              value={formData.artistStatement}
              onChange={(e) =>
                updateFormData(null, "artistStatement", e.target.value)
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Instagram"
                placeholder="https://instagram.com/username"
                value={formData.socialLinks.instagram}
                onChange={(e) =>
                  updateFormData("socialLinks", "instagram", e.target.value)
                }
              />
              <Input
                label="Twitter"
                placeholder="https://twitter.com/username"
                value={formData.socialLinks.twitter}
                onChange={(e) =>
                  updateFormData("socialLinks", "twitter", e.target.value)
                }
              />
              <Input
                label="Website"
                placeholder="https://yourwebsite.com"
                value={formData.socialLinks.website}
                onChange={(e) =>
                  updateFormData("socialLinks", "website", e.target.value)
                }
              />
              <Input
                label="LinkedIn"
                placeholder="https://linkedin.com/in/username"
                value={formData.socialLinks.linkedin}
                onChange={(e) =>
                  updateFormData("socialLinks", "linkedin", e.target.value)
                }
              />
            </div>
            <ImageUploadField
              id="artist-profile-picture-upload"
              label="Profile Picture"
              value={formData.profilePicture}
              onChange={(url) => updateFormData(null, "profilePicture", url)}
              placeholder="https://example.com/profile.jpg"
              helperText="Use a clear portrait photo."
              recommendedText="Recommended: square image, at least 512×512."
              squarePreview
            />
          </CardBody>
        )}
      </Card>

      {/* Featured Artworks */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader
          className="flex justify-between items-center cursor-pointer"
          onClick={() => toggleSection("artworks")}
        >
          <div className="flex items-center gap-3">
            <Briefcase className="w-5 h-5 text-orange-400" />
            <h2 className="text-xl font-bold text-white">Featured Artworks</h2>
          </div>
          <Chip color="primary" size="sm">
            {formData.featuredArtworks.length} selected
          </Chip>
        </CardHeader>
        {expandedSections.artworks && (
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {artworks.map((artwork) => {
                const isSelected = formData.featuredArtworks.includes(
                  artwork.artwork_id
                );
                return (
                  <div
                    key={artwork.artwork_id}
                    className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${
                      isSelected
                        ? "border-blue-500 ring-2 ring-blue-500/50"
                        : "border-zinc-700 hover:border-zinc-600"
                    }`}
                    onClick={() => toggleFeaturedArtwork(artwork.artwork_id)}
                  >
                    <img
                      src={artwork.thumbnail_url || artwork.file_url}
                      alt={artwork.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-2 right-2">
                      <Switch
                        isSelected={isSelected}
                        size="sm"
                        color="primary"
                      />
                    </div>
                    <div className="p-3 bg-zinc-800/90 backdrop-blur">
                      <h4 className="font-semibold text-white text-sm">
                        {artwork.title}
                      </h4>
                      <p className="text-xs text-gray-400">
                        {artwork.price != null
                          ? `${artwork.price} ${artwork.currency || ""}`
                          : "Price not set"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            {artworks.length === 0 && (
              <p className="text-center text-gray-500 py-8">
                No artworks available. Upload some artworks first!
              </p>
            )}
          </CardBody>
        )}
      </Card>

      {/* Testimonials */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader
          className="flex justify-between items-center cursor-pointer"
          onClick={() => toggleSection("testimonials")}
        >
          <div className="flex items-center gap-3">
            <MessageSquare className="w-5 h-5 text-pink-400" />
            <h2 className="text-xl font-bold text-white">Testimonials</h2>
          </div>
          <Button
            size="sm"
            color="primary"
            startContent={<Plus className="w-4 h-4" />}
            onPress={(e) => {
              e.stopPropagation();
              addTestimonial();
            }}
          >
            Add
          </Button>
        </CardHeader>
        {expandedSections.testimonials && (
          <CardBody className="gap-4">
            {formData.testimonials.map((testimonial) => (
              <Card
                key={testimonial.id}
                className="bg-zinc-800 border-zinc-700"
              >
                <CardBody className="gap-3 relative">
                  <Button
                    isIconOnly
                    size="sm"
                    color="danger"
                    variant="flat"
                    className="absolute top-2 right-2 z-10"
                    onClick={() => removeTestimonial(testimonial.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <Textarea
                    label="Quote"
                    placeholder="What did they say?"
                    value={testimonial.quote}
                    onChange={(e) =>
                      updateTestimonial(testimonial.id, "quote", e.target.value)
                    }
                    rows={3}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Author"
                      placeholder="Name"
                      value={testimonial.author}
                      onChange={(e) =>
                        updateTestimonial(
                          testimonial.id,
                          "author",
                          e.target.value
                        )
                      }
                    />
                    <Input
                      label="Role"
                      placeholder="Title/Position"
                      value={testimonial.role}
                      onChange={(e) =>
                        updateTestimonial(
                          testimonial.id,
                          "role",
                          e.target.value
                        )
                      }
                    />
                  </div>
                </CardBody>
              </Card>
            ))}
            {formData.testimonials.length === 0 && (
              <p className="text-center text-gray-500 py-8">
                No testimonials yet. Click "Add" to create one.
              </p>
            )}
          </CardBody>
        )}
      </Card>

      {/* Footer */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader
          className="cursor-pointer"
          onClick={() => toggleSection("footer")}
        >
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-gray-400" />
            <h2 className="text-xl font-bold text-white">Footer</h2>
          </div>
        </CardHeader>
        {expandedSections.footer && (
          <CardBody>
            <Input
              label="Copyright Text"
              placeholder="© 2024 Your Name. All rights reserved."
              value={formData.copyrightText}
              onChange={(e) =>
                updateFormData(null, "copyrightText", e.target.value)
              }
            />
          </CardBody>
        )}
      </Card>
    </div>
  );

  const renderPreviewMode = () => (
    <div className="min-h-screen bg-gradient-to-b from-zinc-900 to-black">
      {/* Hero */}
      <section className="relative h-screen flex items-center justify-center">
        {formData.heroBackground && (
          <>
            {formData.heroBackgroundType === "video" ? (
              <video
                src={formData.heroBackground}
                autoPlay
                muted
                loop
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <img
                src={formData.heroBackground}
                alt="Hero"
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80" />
          </>
        )}
        <div className="relative text-center z-10 px-4">
          <h1 className="text-6xl md:text-8xl font-bold mb-6 text-white tracking-tight">
            {formData.artistName || "Artist Name"}
          </h1>
          <p className="text-2xl md:text-3xl mb-8 text-gray-200 font-light">
            {formData.tagline || "Your tagline here"}
          </p>
          {websiteMeta?.published_url && (
            <Button
              size="lg"
              color="primary"
              endContent={<ExternalLink className="w-5 h-5" />}
              onClick={() => window.open(websiteMeta.published_url, "_blank")}
            >
              View Live Site
            </Button>
          )}
        </div>
      </section>

      {/* Bio */}
      <section className="py-24 px-6 bg-zinc-900/50">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-center">
            <div className="lg:col-span-1 flex justify-center">
              {formData.profilePicture ? (
                <img
                  src={formData.profilePicture}
                  alt="Profile"
                  className="w-72 h-72 rounded-full object-cover shadow-2xl ring-4 ring-blue-500/20"
                />
              ) : (
                <div className="w-72 h-72 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center shadow-2xl">
                  <User className="w-24 h-24 text-gray-600" />
                </div>
              )}
            </div>
            <div className="lg:col-span-2">
              <h2 className="text-4xl font-bold mb-6 text-white">About Me</h2>
              <p className="text-lg text-gray-300 mb-8 leading-relaxed">
                {formData.artistStatement ||
                  "Your artist statement will appear here..."}
              </p>
              <div className="flex flex-wrap gap-4">
                {Object.entries(formData.socialLinks).map(([platform, url]) =>
                  url ? (
                    <Button
                      key={platform}
                      variant="bordered"
                      color="primary"
                      size="sm"
                    >
                      {platform.charAt(0).toUpperCase() + platform.slice(1)}
                    </Button>
                  ) : null
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Artworks */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold mb-16 text-center text-white">
            Featured Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {formData.featuredArtworks.map((artworkId) => {
              const artwork = artworks.find((a) => a.artwork_id === artworkId);
              return artwork ? (
                <div key={artworkId} className="group cursor-pointer">
                  <div className="relative overflow-hidden rounded-2xl shadow-2xl">
                    <img
                      src={artwork.file_url}
                      alt={artwork.title}
                      className="w-full h-80 object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                      <div className="text-white">
                        <h3 className="text-xl font-bold mb-1">
                          {artwork.title}
                        </h3>
                        <p className="text-gray-300">
                          {artwork.price} {artwork.currency}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null;
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {formData.testimonials.length > 0 && (
        <section className="py-24 px-6 bg-zinc-900/50">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold mb-16 text-center text-white">
              What People Say
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {formData.testimonials.map((t) => (
                <Card key={t.id} className="bg-zinc-800/50 border-zinc-700">
                  <CardBody className="gap-4">
                    <MessageSquare className="w-8 h-8 text-blue-400" />
                    <p className="text-gray-300 italic">{t.quote}</p>
                    <div>
                      <p className="font-semibold text-white">{t.author}</p>
                      <p className="text-sm text-gray-400">{t.role}</p>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-12 px-6 bg-black border-t border-zinc-800">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-gray-400">
            {formData.copyrightText ||
              `© ${new Date().getFullYear()} ${formData.artistName || "Artist"}. All rights reserved.`}
          </p>
        </div>
      </footer>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">Loading your website...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-zinc-900/95 backdrop-blur-lg border-b border-zinc-800 rounded-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Globe className="w-6 h-6 text-blue-500" />
            <h1 className="text-xl font-bold text-white">Portfolio Builder</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button
              color={mode === "edit" ? "primary" : "default"}
              variant={mode === "edit" ? "solid" : "bordered"}
              startContent={<Edit className="w-4 h-4" />}
              onPress={() => setMode("edit")}
              size="sm"
            >
              Edit
            </Button>
            <Button
              color={mode === "preview" ? "primary" : "default"}
              variant={mode === "preview" ? "solid" : "bordered"}
              startContent={<Eye className="w-4 h-4" />}
              onPress={() => setMode("preview")}
              size="sm"
            >
              Preview
            </Button>
            {mode === "edit" && (
              <Button
                size="sm"
                color="success"
                startContent={<Save className="w-4 h-4" />}
                isLoading={isSaving}
                onPress={handlePublish}
              >
                Save
              </Button>
            )}
            {websiteMeta.status === "published" && (
              <Button
                size="sm"
                color="primary"
                endContent={<ExternalLink className="w-5 h-5" />}
                onPress={() =>
                  window.open(`/w/${websiteMeta.domain}`, "_blank")
                }
              >
                View Live Site
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      {mode === "edit" ? renderEditMode() : renderPreviewMode()}
    </div>
  );
};

export default PortfolioBuilderPage;
