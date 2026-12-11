import { useState, useEffect } from "react";
import { Save, Plus, Trash2, Upload, Eye, EyeOff, Pencil, ArrowUp, ArrowDown, Film, Image as ImageIcon, Video } from "lucide-react";
import { useSeafood } from "../../../context/SeafoodContext";
import { resolveMediaUrl } from "../../../utils/resolveMedia";
import ProductFormModal from "./ProductFormModal";

function VisibilityToggle({ checked, onChange, label = "Visible on Storefront" }) {
  const isVisible = Boolean(checked);
  return (
    <label
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold cursor-pointer transition-colors ${
        isVisible
          ? "bg-[#F0F5FC] border-[#063B8D]/30 text-[#063B8D]"
          : "bg-rose-50 border-rose-200 text-rose-700"
      }`}
    >
      {isVisible ? <Eye className="w-3.5 h-3.5 text-[#063B8D]" /> : <EyeOff className="w-3.5 h-3.5 text-rose-500" />}
      <input
        type="checkbox"
        checked={isVisible}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 accent-[#063B8D] cursor-pointer"
      />
      <span>{label}: {isVisible ? "ON" : "OFF (Hidden)"}</span>
    </label>
  );
}

function CreatureAssetControl({
  title,
  description,
  enabled,
  onToggle,
  toggleLabel,
  imageUrl,
  onUpload,
  onRemove,
  emptyLabel = "No PNG Uploaded",
  uploadLabel = "Creature PNG",
}) {
  return (
    <div className="p-3.5 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-bold text-[#0F172A]">{title}</p>
          <p className="text-[11px] text-[#475569]">{description}</p>
        </div>
        <VisibilityToggle checked={enabled} onChange={onToggle} label={toggleLabel} />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {imageUrl ? (
          <div className="relative w-28 h-20 rounded-xl bg-white border border-[#063B8D]/15 p-2 flex items-center justify-center overflow-hidden">
            <img src={resolveMediaUrl(imageUrl)} alt={title} className="w-full h-full object-contain" />
          </div>
        ) : (
          <div className="w-28 h-20 rounded-xl bg-white border border-dashed border-[#063B8D]/30 flex items-center justify-center text-[11px] font-semibold text-[#063B8D]">
            {emptyLabel}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#063B8D] hover:bg-[#042A66] text-white font-bold cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{imageUrl ? `Replace ${uploadLabel}` : `Upload ${uploadLabel}`}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) onUpload(f);
              }}
            />
          </label>
          {imageUrl && (
            <button
              type="button"
              onClick={onRemove}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-rose-200 text-rose-600 font-bold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CmsStudioView({ showToast }) {
  const {
    cmsData,
    categories,
    products,
    saveCmsSection,
    uploadAdminMedia,
    adminRequest,
    fetchAdminAll,
  } = useSeafood();

  const [sectionTab, setSectionTab] = useState("announcement");

  // CMS section drafts
  const [announcement, setAnnouncement] = useState({ enabled: true, bannerText: "" });
  const [navbar, setNavbar] = useState({ enabled: true, brandName: "", logoUrl: "", links: [] });
  const [hero, setHero] = useState({
    enabled: true,
    oceanHeroEnabled: true,
    oceanBgUrl: "",
    fishermanUrl: "",
    eyebrow: "",
    trustPills: [],
    catches: [],
    transitionDelaySeconds: 5,
    slide1: { enabled: true, imageUrl: "", headline: "", subtext: "", ctaLabel: "", ctaLink: "/shop" },
    slide2: { enabled: true, videoUrl: "", headline: "", subtext: "", ctaLabel: "", ctaLink: "/shop" },
  });
  const [entrance, setEntrance] = useState({ enabled: true, netImageUrl: "" });
  const [categoriesSection, setCategoriesSection] = useState({
    enabled: true,
    heading: "",
    subtext: "",
    crabEnabled: true,
    crabUrl: "",
  });
  const [benefits, setBenefits] = useState({
    enabled: true,
    heading: "",
    subtitle: "",
    lobsterEnabled: true,
    lobsterUrl: "",
    groups: [0, 1, 2].map((i) => ({
      id: `benefit_slot_${i + 1}`,
      isActive: true,
      badgeImage: "",
      title: "",
      subtitle: "",
      benefitTags: [],
      productIds: [],
    })),
  });
  const [reels, setReels] = useState({
    enabled: true,
    eyebrow: "",
    heading: "",
    subtext: "",
    ctaLabel: "",
    ctaLink: "/shop",
    squidEnabled: true,
    squidUrl: "",
    items: [],
  });
  const [about, setAbout] = useState({
    enabled: true,
    subheading: "",
    heading: "",
    description: "",
    imageUrl: "",
    roadmapEnabled: true,
    roadmapFishUrl: "",
    cards: [0, 1, 2, 3].map((i) => ({
      id: `about_slot_${i + 1}`,
      isActive: true,
      badge: `0${i + 1}`,
      title: "",
      description: "",
      imageUrl: "",
    })),
    highlights: [],
  });
  const [testimonials, setTestimonials] = useState({
    enabled: true,
    heading: "",
    subtext: "",
    sideImageUrl: "",
    sideImageEnabled: true,
    items: [],
  });
  const [footer, setFooter] = useState({
    enabled: true,
    brandName: "",
    brandDescription: "",
    columns: [],
    whatsappUrl: "",
    instagramUrl: "",
    facebookUrl: "",
    phone: "",
    email: "",
    socialLinks: [],
    copyright: "",
  });

  // Category creation & editing inside Shop by Category Editor
  const [newCatForm, setNewCatForm] = useState({ name: "", description: "", image_url: "" });
  const [catEdits, setCatEdits] = useState({});

  // Inline Home Page Product Merchandising modal
  const [prodModalState, setProdModalState] = useState({
    open: false,
    editingProduct: null,
    defaultCategoryId: "",
    benefitGroupIndex: null,
  });

  useEffect(() => {
    if (cmsData?.announcement) setAnnouncement((p) => ({ ...p, ...cmsData.announcement }));
    if (cmsData?.navbar) setNavbar((p) => ({ ...p, ...cmsData.navbar }));
    if (cmsData?.hero) {
      setHero((p) => ({
        ...p,
        ...cmsData.hero,
        slide1: { ...p.slide1, ...(cmsData.hero.slide1 || {}) },
        slide2: { ...p.slide2, ...(cmsData.hero.slide2 || {}) },
      }));
    }
    if (cmsData?.entrance) setEntrance((p) => ({ ...p, ...cmsData.entrance }));
    if (cmsData?.categoriesSection) setCategoriesSection((p) => ({ ...p, ...cmsData.categoriesSection }));
    if (cmsData?.benefits) {
      const existingGroups = Array.isArray(cmsData.benefits.groups)
        ? cmsData.benefits.groups
        : Array.isArray(cmsData.benefits.items)
        ? cmsData.benefits.items
        : [];
      setBenefits((p) => ({
        ...p,
        ...cmsData.benefits,
        groups:
          existingGroups.length > 0
            ? existingGroups
            : [0, 1, 2].map((i) => ({
                id: `benefit_slot_${i + 1}`,
                isActive: true,
                badgeImage: "",
                title: "",
                subtitle: "",
                benefitTags: [],
                productIds: [],
              })),
      }));
    }
    if (cmsData?.reels) {
      setReels((p) => ({
        ...p,
        ...cmsData.reels,
        items:
          Array.isArray(cmsData.reels.items) && cmsData.reels.items.length > 0
            ? cmsData.reels.items
            : [0, 1, 2, 3].map((i) => ({
                id: `slot_${i + 1}`,
                mediaType: "image",
                isActive: true,
                stageLabel: `STAGE 0${i + 1}`,
                title: "",
                tag: "",
                description: "",
                imageUrl: "",
                thumbnailUrl: "",
                videoUrl: "",
                reelUrl: "",
              })),
      }));
    } else {
      setReels((p) =>
        p.items && p.items.length > 0
          ? p
          : {
              ...p,
              items: [0, 1, 2, 3].map((i) => ({
                id: `slot_${i + 1}`,
                mediaType: "image",
                isActive: true,
                stageLabel: `STAGE 0${i + 1}`,
                title: "",
                tag: "",
                description: "",
                imageUrl: "",
                thumbnailUrl: "",
                videoUrl: "",
                reelUrl: "",
              })),
            }
      );
    }
    if (cmsData?.about) {
      const existingCards = Array.isArray(cmsData.about.cards)
        ? cmsData.about.cards
        : Array.isArray(cmsData.about.features)
        ? cmsData.about.features
        : [];
      setAbout((p) => ({
        ...p,
        ...cmsData.about,
        cards:
          existingCards.length > 0
            ? existingCards
            : [0, 1, 2, 3].map((i) => ({
                id: `about_slot_${i + 1}`,
                isActive: true,
                badge: `0${i + 1}`,
                title: "",
                description: "",
                imageUrl: "",
              })),
      }));
    }
    if (cmsData?.testimonials) setTestimonials((p) => ({ ...p, ...cmsData.testimonials }));
    if (cmsData?.footer) setFooter((p) => ({ ...p, ...cmsData.footer }));
  }, [cmsData]);

  const handleFileUpload = (file, prefix, onDone) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const url = await uploadAdminMedia(String(reader.result || ""), prefix);
        onDone(url);
      } catch {
        onDone(String(reader.result || ""));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSection = async (key, payload) => {
    try {
      await saveCmsSection(key, payload);
      showToast?.(`Saved ${key} section`);
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCatForm.name.trim()) return;
    try {
      await adminRequest("/categories", {
        method: "POST",
        body: JSON.stringify(newCatForm),
      });
      setNewCatForm({ name: "", description: "", image_url: "" });
      await fetchAdminAll();
      showToast?.("Category created");
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  const handleUpdateCategory = async (cat) => {
    const draft = catEdits[cat.id] || cat;
    try {
      await adminRequest(`/categories/${cat.id}`, {
        method: "PUT",
        body: JSON.stringify(draft),
      });
      await fetchAdminAll();
      showToast?.(`Updated ${draft.name}`);
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  const handleDeleteCategory = async (catId) => {
    try {
      await adminRequest(`/categories/${catId}`, { method: "DELETE" });
      await fetchAdminAll();
      showToast?.("Category deleted");
    } catch (err) {
      showToast?.(err.message, "error");
    }
  };

  const TABS = [
    { id: "announcement", label: "Announcement Bar" },
    { id: "navbar", label: "Navigation Bar" },
    { id: "hero", label: "Hero Image & Video" },
    { id: "categories", label: "Categories & Inline Products" },
    { id: "benefits", label: "Benefits Quick-Shop" },
    { id: "reels", label: "Reels Showcase" },
    { id: "about", label: "About Section" },
    { id: "testimonials", label: "Testimonials" },
    { id: "footer", label: "Footer" },
  ];

  return (
    <div className="space-y-5">
      {/* Sub-navigation pills */}
      <div className="bg-white p-3 rounded-3xl border border-[#063B8D]/15 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSectionTab(t.id)}
            className={`px-3.5 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
              sectionTab === t.id
                ? "bg-[#063B8D] text-white"
                : "bg-[#F0F5FC] text-[#0F172A] hover:bg-[#063B8D]/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. ANNOUNCEMENT BAR */}
      {sectionTab === "announcement" && (
        <div className="bg-white p-6 rounded-3xl border border-[#063B8D]/15 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-heading font-bold text-lg text-[#0F172A]">Announcement Bar Editor</h3>
            <VisibilityToggle
              checked={announcement.enabled !== false}
              onChange={(val) => setAnnouncement((p) => ({ ...p, enabled: val }))}
            />
          </div>
          <div className="text-xs space-y-2">
            <label className="block font-bold text-[#0F172A]">Announcement Banner Text</label>
            <input
              type="text"
              value={announcement.bannerText || ""}
              onChange={(e) => setAnnouncement((p) => ({ ...p, bannerText: e.target.value }))}
              placeholder="Enter top strip announcement text..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
          </div>
          <button
            type="button"
            onClick={() => handleSaveSection("announcement", announcement)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#063B8D] hover:bg-[#042A66] text-white text-xs font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Announcement Bar</span>
          </button>
        </div>
      )}

      {/* 2. NAVIGATION BAR */}
      {sectionTab === "navbar" && (
        <div className="bg-white p-6 rounded-3xl border border-[#063B8D]/15 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-heading font-bold text-lg text-[#0F172A]">Navigation Bar Editor</h3>
            <VisibilityToggle
              checked={navbar.enabled !== false}
              onChange={(val) => setNavbar((p) => ({ ...p, enabled: val }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold mb-1">Brand Name</label>
              <input
                type="text"
                value={navbar.brandName || ""}
                onChange={(e) => setNavbar((p) => ({ ...p, brandName: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Brand Logo</label>
              <div className="flex items-center gap-2">
                {navbar.logoUrl && (
                  <img src={resolveMediaUrl(navbar.logoUrl)} alt="Logo" className="h-10 w-auto rounded-lg border" />
                )}
                <label className="px-3.5 py-2 rounded-xl bg-[#063B8D] text-white font-bold cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Logo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleFileUpload(e.target.files?.[0], "logo", (url) =>
                        setNavbar((p) => ({ ...p, logoUrl: url }))
                      )
                    }
                    className="hidden"
                  />
                </label>
                {navbar.logoUrl && (
                  <button
                    type="button"
                    onClick={() => setNavbar((p) => ({ ...p, logoUrl: "" }))}
                    className="p-2 rounded-xl bg-rose-50 text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold">Custom Navigation Links</span>
              <button
                type="button"
                onClick={() =>
                  setNavbar((p) => ({ ...p, links: [...(p.links || []), { label: "", url: "/shop" }] }))
                }
                className="px-3 py-1 rounded-full bg-[#F0F5FC] text-[#063B8D] font-bold cursor-pointer"
              >
                + Add Link
              </button>
            </div>
            {(navbar.links || []).map((lnk, idx) => (
              <div key={idx} className="grid grid-cols-5 gap-2">
                <input
                  type="text"
                  placeholder="Label"
                  value={lnk.label || ""}
                  onChange={(e) =>
                    setNavbar((p) => ({
                      ...p,
                      links: p.links.map((l, i) => (i === idx ? { ...l, label: e.target.value } : l)),
                    }))
                  }
                  className="col-span-2 px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
                />
                <input
                  type="text"
                  placeholder="URL (e.g. /shop)"
                  value={lnk.url || ""}
                  onChange={(e) =>
                    setNavbar((p) => ({
                      ...p,
                      links: p.links.map((l, i) => (i === idx ? { ...l, url: e.target.value } : l)),
                    }))
                  }
                  className="col-span-2 px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
                />
                <button
                  type="button"
                  onClick={() =>
                    setNavbar((p) => ({ ...p, links: p.links.filter((_, i) => i !== idx) }))
                  }
                  className="text-rose-600 font-bold cursor-pointer"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleSaveSection("navbar", navbar)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#063B8D] hover:bg-[#042A66] text-white font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Navigation Bar</span>
          </button>
        </div>
      )}

      {/* 3. HERO SECTION EDITOR */}
      {sectionTab === "hero" && (
        <div className="bg-white p-6 rounded-3xl border border-[#063B8D]/15 space-y-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-heading font-bold text-lg text-[#0F172A]">
              Hero Section (Slide 1 Photo &rarr; Slide 2 Video)
            </h3>
            <VisibilityToggle
              checked={hero.enabled !== false}
              onChange={(val) => setHero((p) => ({ ...p, enabled: val }))}
              label="Master Hero Visible"
            />
          </div>

          <div className="max-w-xs">
            <label className="block font-bold mb-1">Slide 1 &rarr; Slide 2 Auto-Swipe Delay (Seconds)</label>
            <input
              type="number"
              min="2"
              value={hero.transitionDelaySeconds ?? 4}
              onChange={(e) => setHero((p) => ({ ...p, transitionDelaySeconds: Number(e.target.value || 4) }))}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15 font-mono font-bold"
            />
          </div>

          {/* Underwater Ocean Catch Stage */}
          <div className="p-4 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-heading font-bold text-sm text-[#063B8D]">
                  Interactive Underwater Ocean Hero (Boat + Catch Pills)
                </span>
                <p className="text-[11px] text-[#475569] mt-0.5">
                  Replaces Slide 1 when enabled: ocean rays backdrop, fisherman casting net, and 5 switchable seafood catches.
                </p>
              </div>
              <VisibilityToggle
                checked={hero.oceanHeroEnabled !== false}
                onChange={(val) => setHero((p) => ({ ...p, oceanHeroEnabled: val }))}
                label="Ocean Hero"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Top Eyebrow Badge (e.g. Fresh Morning Boat Landing)"
                value={hero.eyebrow || ""}
                onChange={(e) => setHero((p) => ({ ...p, eyebrow: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
              />
              <input
                type="text"
                placeholder="Trust Pills (comma-separated, e.g. Dawn Boat Catch, Zero Chemicals)"
                value={Array.isArray(hero.trustPills) ? hero.trustPills.join(", ") : ""}
                onChange={(e) =>
                  setHero((p) => ({
                    ...p,
                    trustPills: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  }))
                }
                className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CreatureAssetControl
                title="Underwater Sunlight Backdrop"
                description="Top surface ripples blending into deep ocean navy."
                enabled={Boolean(hero.oceanBgUrl)}
                onToggle={(val) => {
                  if (!val) setHero((p) => ({ ...p, oceanBgUrl: "" }));
                }}
                toggleLabel="Backdrop Active"
                imageUrl={hero.oceanBgUrl}
                uploadLabel="Ocean BG"
                emptyLabel="No Ocean BG"
                onUpload={(f) =>
                  handleFileUpload(f, "hero_ocean_bg", (url) =>
                    setHero((p) => ({ ...p, oceanBgUrl: url }))
                  )
                }
                onRemove={() => setHero((p) => ({ ...p, oceanBgUrl: "" }))}
              />
              <CreatureAssetControl
                title="Fisherman & Cast-Net Boat PNG"
                description="Cutout rocking gently on swells casting net toward catch."
                enabled={Boolean(hero.fishermanUrl)}
                onToggle={(val) => {
                  if (!val) setHero((p) => ({ ...p, fishermanUrl: "" }));
                }}
                toggleLabel="Boat Active"
                imageUrl={hero.fishermanUrl}
                uploadLabel="Boat PNG"
                emptyLabel="No Boat PNG"
                onUpload={(f) =>
                  handleFileUpload(f, "hero_fisherman_boat", (url) =>
                    setHero((p) => ({ ...p, fishermanUrl: url }))
                  )
                }
                onRemove={() => setHero((p) => ({ ...p, fishermanUrl: "" }))}
              />
            </div>

            {/* Interactive Catch Selector Items */}
            <div className="space-y-2.5 pt-2 border-t border-[#063B8D]/10">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#0F172A]">
                  Interactive Catch Selector ({(hero.catches || []).length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setHero((p) => ({
                      ...p,
                      catches: [
                        ...(p.catches || []),
                        { id: `catch_${Date.now()}`, label: "", tag: "", imageUrl: "", link: "/shop" },
                      ],
                    }))
                  }
                  className="px-3 py-1 rounded-full bg-[#063B8D] text-white font-bold cursor-pointer inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Catch Item</span>
                </button>
              </div>

              {(hero.catches || []).map((c, idx) => (
                <div
                  key={c.id || idx}
                  className="p-3 rounded-xl bg-white border border-[#063B8D]/15 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                >
                  <div className="sm:col-span-2 flex items-center gap-2">
                    {c.imageUrl ? (
                      <img
                        src={resolveMediaUrl(c.imageUrl)}
                        alt={c.label || "Catch"}
                        className="w-12 h-12 rounded-lg object-contain bg-[#03101a] p-1 border"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-[#F0F5FC] border flex items-center justify-center text-[10px] text-[#063B8D]">
                        PNG
                      </div>
                    )}
                    <label className="px-2 py-1 rounded-lg bg-[#F0F5FC] text-[#063B8D] font-bold cursor-pointer text-[11px]">
                      {c.imageUrl ? "Swap" : "Upload"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = "";
                          if (!f) return;
                          handleFileUpload(f, `hero_catch_${idx}`, (url) =>
                            setHero((p) => ({
                              ...p,
                              catches: p.catches.map((x, i) => (i === idx ? { ...x, imageUrl: url } : x)),
                            }))
                          );
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="Pill Label (e.g. Pomfret)"
                    value={c.label || ""}
                    onChange={(e) =>
                      setHero((p) => ({
                        ...p,
                        catches: p.catches.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)),
                      }))
                    }
                    className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-[#F0F5FC] border border-[#063B8D]/15 font-bold"
                  />
                  <input
                    type="text"
                    placeholder="Stage Tag (e.g. Silver White Pomfret)"
                    value={c.tag || ""}
                    onChange={(e) =>
                      setHero((p) => ({
                        ...p,
                        catches: p.catches.map((x, i) => (i === idx ? { ...x, tag: e.target.value } : x)),
                      }))
                    }
                    className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-[#F0F5FC] border border-[#063B8D]/15"
                  />
                  <input
                    type="text"
                    placeholder="Cut / Prep Note (e.g. Steaks • Whole Cleaned)"
                    value={c.prepNote || ""}
                    onChange={(e) =>
                      setHero((p) => ({
                        ...p,
                        catches: p.catches.map((x, i) => (i === idx ? { ...x, prepNote: e.target.value } : x)),
                      }))
                    }
                    className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-[#F0F5FC] border border-[#063B8D]/15"
                  />
                  <input
                    type="text"
                    placeholder="/shop"
                    value={c.link || "/shop"}
                    onChange={(e) =>
                      setHero((p) => ({
                        ...p,
                        catches: p.catches.map((x, i) => (i === idx ? { ...x, link: e.target.value } : x)),
                      }))
                    }
                    className="sm:col-span-1 px-2 py-1.5 rounded-lg bg-[#F0F5FC] border border-[#063B8D]/15"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setHero((p) => ({ ...p, catches: p.catches.filter((_, i) => i !== idx) }))
                    }
                    className="sm:col-span-1 text-rose-600 font-bold cursor-pointer text-right"
                  >
                    Del
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Slide 1 (Photo) */}
          <div className="p-4 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-heading font-bold text-sm text-[#063B8D]">Slide 1 (Photo + Overlay)</span>
              <VisibilityToggle
                checked={hero.slide1?.enabled !== false}
                onChange={(val) => setHero((p) => ({ ...p, slide1: { ...p.slide1, enabled: val } }))}
                label="Slide 1 Visible"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {hero.slide1?.imageUrl && (
                <img
                  src={resolveMediaUrl(hero.slide1.imageUrl)}
                  alt="Hero Slide 1"
                  className="h-20 w-36 object-cover rounded-xl border"
                />
              )}
              <label className="px-3.5 py-2 rounded-xl bg-[#063B8D] text-white font-bold cursor-pointer inline-flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Hero Image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleFileUpload(e.target.files?.[0], "hero_img", (url) =>
                      setHero((p) => ({ ...p, slide1: { ...p.slide1, imageUrl: url } }))
                    )
                  }
                  className="hidden"
                />
              </label>
              {hero.slide1?.imageUrl && (
                <button
                  type="button"
                  onClick={() => setHero((p) => ({ ...p, slide1: { ...p.slide1, imageUrl: "" } }))}
                  className="px-3 py-2 rounded-xl bg-rose-50 text-rose-600 font-bold cursor-pointer"
                >
                  Delete Image
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Overlay Headline"
                value={hero.slide1?.headline || ""}
                onChange={(e) => setHero((p) => ({ ...p, slide1: { ...p.slide1, headline: e.target.value } }))}
                className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
              />
              <input
                type="text"
                placeholder="Overlay Subtext"
                value={hero.slide1?.subtext || ""}
                onChange={(e) => setHero((p) => ({ ...p, slide1: { ...p.slide1, subtext: e.target.value } }))}
                className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
              />
              <input
                type="text"
                placeholder="CTA Button Label"
                value={hero.slide1?.ctaLabel || ""}
                onChange={(e) => setHero((p) => ({ ...p, slide1: { ...p.slide1, ctaLabel: e.target.value } }))}
                className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
              />
              <input
                type="text"
                placeholder="CTA Link (e.g. /shop)"
                value={hero.slide1?.ctaLink || "/shop"}
                onChange={(e) => setHero((p) => ({ ...p, slide1: { ...p.slide1, ctaLink: e.target.value } }))}
                className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
              />
            </div>
          </div>

          {/* Slide 2 (Video) */}
          <div className="p-4 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-heading font-bold text-sm text-[#063B8D]">Slide 2 (Auto-Playing Hero Video)</span>
              <VisibilityToggle
                checked={hero.slide2?.enabled !== false}
                onChange={(val) => setHero((p) => ({ ...p, slide2: { ...p.slide2, enabled: val } }))}
                label="Slide 2 Visible"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                placeholder="Video URL (.mp4) or upload video file"
                value={hero.slide2?.videoUrl || ""}
                onChange={(e) => setHero((p) => ({ ...p, slide2: { ...p.slide2, videoUrl: e.target.value } }))}
                className="flex-1 min-w-[220px] px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
              />
              <label className="px-3.5 py-2 rounded-xl bg-[#063B8D] text-white font-bold cursor-pointer inline-flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Video</span>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) =>
                    handleFileUpload(e.target.files?.[0], "hero_vid", (url) =>
                      setHero((p) => ({ ...p, slide2: { ...p.slide2, videoUrl: url } }))
                    )
                  }
                  className="hidden"
                />
              </label>
              {hero.slide2?.videoUrl && (
                <button
                  type="button"
                  onClick={() => setHero((p) => ({ ...p, slide2: { ...p.slide2, videoUrl: "" } }))}
                  className="px-3 py-2 rounded-xl bg-rose-50 text-rose-600 font-bold cursor-pointer"
                >
                  Delete Video
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleSaveSection("hero", hero)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#063B8D] hover:bg-[#042A66] text-white font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Hero Section</span>
          </button>

          {/* Harbour Net Page-Open Entrance Animation Control */}
          <div className="p-4 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-heading font-bold text-sm text-[#063B8D]">
                  Harbour Net Page-Open Entrance Animation (2.2s Splash)
                </span>
                <p className="text-[11px] text-[#475569]">
                  Drops the fishing net from the top with swimming fish when opening the Home Page. Turn OFF anytime to remove.
                </p>
              </div>
              <VisibilityToggle
                checked={entrance.enabled !== false}
                onChange={(val) => setEntrance((p) => ({ ...p, enabled: val }))}
                label="Entrance Active"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {entrance.netImageUrl && (
                <img
                  src={resolveMediaUrl(entrance.netImageUrl)}
                  alt="Net Splash"
                  className="h-16 w-16 rounded-full object-cover border-2 border-white shadow"
                />
              )}
              <input
                type="text"
                placeholder="Fishing Net Image URL"
                value={entrance.netImageUrl || ""}
                onChange={(e) => setEntrance((p) => ({ ...p, netImageUrl: e.target.value }))}
                className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
              />
              <label className="px-3.5 py-2 rounded-xl bg-[#063B8D] text-white font-bold cursor-pointer inline-flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                <span>{entrance.netImageUrl ? "Replace Net Image" : "Upload Net Image"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleFileUpload(e.target.files?.[0], "entrance_net", (url) =>
                      setEntrance((p) => ({ ...p, netImageUrl: url }))
                    )
                  }
                  className="hidden"
                />
              </label>
              {entrance.netImageUrl && (
                <button
                  type="button"
                  onClick={() => setEntrance((p) => ({ ...p, netImageUrl: "", enabled: false }))}
                  className="px-3 py-2 rounded-xl bg-rose-50 text-rose-600 font-bold cursor-pointer"
                >
                  Delete Net
                </button>
              )}
              <button
                type="button"
                onClick={() => handleSaveSection("entrance", entrance)}
                className="px-4 py-2 rounded-full bg-[#063B8D] hover:bg-[#042A66] text-white font-bold cursor-pointer inline-flex items-center gap-1"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Entrance</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. SHOP BY CATEGORY + INLINE PRODUCT MERCHANDISING */}
      {sectionTab === "categories" && (
        <div className="space-y-6 text-xs">
          <div className="bg-white p-6 rounded-3xl border border-[#063B8D]/15 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-heading font-bold text-lg text-[#0F172A]">
                Shop by Category (4 to 6 Circles)
              </h3>
              <VisibilityToggle
                checked={categoriesSection.enabled !== false}
                onChange={(val) => setCategoriesSection((p) => ({ ...p, enabled: val }))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Category Section Heading"
                value={categoriesSection.heading || ""}
                onChange={(e) => setCategoriesSection((p) => ({ ...p, heading: e.target.value }))}
                className="px-3.5 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
              />
              <input
                type="text"
                placeholder="Category Section Subtext"
                value={categoriesSection.subtext || ""}
                onChange={(e) => setCategoriesSection((p) => ({ ...p, subtext: e.target.value }))}
                className="px-3.5 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
              />
            </div>

            <CreatureAssetControl
              title="Roaming Blue Crab (Shop by Category → Next Section)"
              description="Scuttles across the full Shop by Category background and walks down into the next section on scroll."
              enabled={categoriesSection.crabEnabled !== false}
              onToggle={(val) => setCategoriesSection((p) => ({ ...p, crabEnabled: val }))}
              toggleLabel="Keep Crab Walking"
              imageUrl={categoriesSection.crabUrl}
              uploadLabel="Crab PNG"
              emptyLabel="No Crab PNG"
              onUpload={(f) =>
                handleFileUpload(f, "crab_roamer", (url) =>
                  setCategoriesSection((p) => ({ ...p, crabUrl: url }))
                )
              }
              onRemove={() => setCategoriesSection((p) => ({ ...p, crabUrl: "" }))}
            />

            <button
              type="button"
              onClick={() => handleSaveSection("categoriesSection", categoriesSection)}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#063B8D] text-white font-bold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Category Heading &amp; Visibility</span>
            </button>

            {/* Add New Category */}
            <form
              onSubmit={handleCreateCategory}
              className="p-4 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 grid grid-cols-1 sm:grid-cols-4 gap-3 items-center"
            >
              <input
                type="text"
                required
                placeholder="New Category Name *"
                value={newCatForm.name}
                onChange={(e) => setNewCatForm((p) => ({ ...p, name: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15 font-bold"
              />
              <input
                type="text"
                placeholder="Short Description"
                value={newCatForm.description}
                onChange={(e) => setNewCatForm((p) => ({ ...p, description: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
              />
              <label className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/20 text-[#063B8D] font-bold text-center cursor-pointer">
                {newCatForm.image_url ? "Image Attached ✓" : "Upload Circle Image"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleFileUpload(e.target.files?.[0], "cat_new", (url) =>
                      setNewCatForm((p) => ({ ...p, image_url: url }))
                    )
                  }
                  className="hidden"
                />
              </label>
              <button
                type="submit"
                className="py-2 px-4 rounded-full bg-[#063B8D] hover:bg-[#042A66] text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Category</span>
              </button>
            </form>

            {/* Edit Existing Categories + Inline Product Merchandising */}
            <div className="space-y-4 pt-2">
              {categories.map((cat) => {
                const draft = catEdits[cat.id] || cat;
                const catProducts = products.filter((p) => Number(p.category_id) === Number(cat.id));

                return (
                  <div
                    key={cat.id}
                    className="p-4 rounded-2xl border border-[#063B8D]/15 bg-white space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 flex-1 min-w-[240px]">
                        {draft.image_url ? (
                          <img
                            src={resolveMediaUrl(draft.image_url)}
                            alt={draft.name}
                            className="w-12 h-12 rounded-full object-cover border-2 border-[#063B8D]/30"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-[#F0F5FC] border border-[#063B8D]/20 flex items-center justify-center text-[10px] font-bold text-[#063B8D]">
                            No Img
                          </div>
                        )}
                        <input
                          type="text"
                          value={draft.name || ""}
                          onChange={(e) =>
                            setCatEdits((p) => ({ ...p, [cat.id]: { ...draft, name: e.target.value } }))
                          }
                          className="px-3 py-1.5 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15 font-bold"
                        />
                        <label className="px-3 py-1.5 rounded-xl bg-[#F0F5FC] text-[#063B8D] font-bold cursor-pointer">
                          Change Image
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleFileUpload(e.target.files?.[0], `cat_${cat.id}`, (url) =>
                                setCatEdits((p) => ({ ...p, [cat.id]: { ...draft, image_url: url } }))
                              )
                            }
                            className="hidden"
                          />
                        </label>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleUpdateCategory(cat)}
                          className="px-3.5 py-1.5 rounded-full bg-[#063B8D] text-white font-bold cursor-pointer"
                        >
                          Save Category
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="px-3 py-1.5 rounded-full bg-rose-50 text-rose-600 font-bold cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* Inline Home Page Product Merchandising */}
                    <div className="pt-3 border-t border-[#F0F5FC] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#475569]">
                          Inline Category Row Products ({catProducts.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setProdModalState({
                              open: true,
                              editingProduct: null,
                              defaultCategoryId: cat.id,
                            })
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#063B8D] text-white font-bold cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Another Product (+)</span>
                        </button>
                      </div>

                      {catProducts.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {catProducts.map((prod) => (
                            <div
                              key={prod.id}
                              className="p-2.5 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/10 flex items-center justify-between gap-2"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {prod.photo_url && (
                                  <img
                                    src={resolveMediaUrl(prod.photo_url)}
                                    alt={prod.name}
                                    className="w-9 h-9 rounded-lg object-cover shrink-0"
                                  />
                                )}
                                <div className="min-w-0">
                                  <p className="font-bold text-[#0F172A] truncate">{prod.name}</p>
                                  <p className="text-[10px] text-[#475569]">₹{prod.price}</p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setProdModalState({
                                    open: true,
                                    editingProduct: prod,
                                    defaultCategoryId: cat.id,
                                  })
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white text-[#063B8D] font-bold border border-[#063B8D]/20 cursor-pointer shrink-0"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>Edit Product</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4b. SEAFOOD BENEFITS & QUICK-SHOP CARDS EDITOR */}
      {sectionTab === "benefits" && (
        <div className="bg-white p-6 rounded-3xl border border-[#063B8D]/15 space-y-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-heading font-bold text-lg text-[#0F172A]">
                Seafood Benefits &amp; Quick-Shop Editor (3 Notched Audience Cards)
              </h3>
              <p className="text-[11px] text-[#475569] mt-0.5">
                Placed after Category Product Rows. Upload circle images (empty by default), enter benefit copy, and pick 2–4 curated products per card.
              </p>
            </div>
            <VisibilityToggle
              checked={benefits.enabled !== false}
              onChange={(val) => setBenefits((p) => ({ ...p, enabled: val }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Section Heading (e.g. Seafood Benefits for Every Table)"
              value={benefits.heading || ""}
              onChange={(e) => setBenefits((p) => ({ ...p, heading: e.target.value }))}
              className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
            <input
              type="text"
              placeholder="Italic Subtitle (e.g. Tailored Cuts & Nutrient-Rich Picks)"
              value={benefits.subtitle || ""}
              onChange={(e) => setBenefits((p) => ({ ...p, subtitle: e.target.value }))}
              className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#063B8D]/10">
            <span className="font-bold text-[#0F172A]">
              Audience Cards ({(benefits.groups || []).length} / 3 recommended)
            </span>
            <div className="flex items-center gap-2">
              {(benefits.groups || []).length < 3 && (
                <button
                  type="button"
                  onClick={() =>
                    setBenefits((p) => {
                      const arr = Array.isArray(p.groups) ? [...p.groups] : [];
                      while (arr.length < 3) {
                        arr.push({
                          id: `benefit_slot_${Date.now()}_${arr.length + 1}`,
                          isActive: true,
                          badgeImage: "",
                          title: "",
                          subtitle: "",
                          benefitTags: [],
                          productIds: [],
                        });
                      }
                      return { ...p, groups: arr };
                    })
                  }
                  className="px-3.5 py-1.5 rounded-full bg-[#F0F5FC] border border-[#063B8D]/25 text-[#063B8D] font-bold cursor-pointer inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Fill 3 Cards</span>
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  setBenefits((p) => ({
                    ...p,
                    groups: [
                      ...(p.groups || []),
                      {
                        id: `benefit_slot_${Date.now()}`,
                        isActive: true,
                        badgeImage: "",
                        title: "",
                        subtitle: "",
                        benefitTags: [],
                        productIds: [],
                      },
                    ],
                  }))
                }
                className="px-3.5 py-1.5 rounded-full bg-[#063B8D] text-white font-bold cursor-pointer inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Benefit Card</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {(benefits.groups || []).map((g, idx) => {
              const updateGroup = (patch) =>
                setBenefits((p) => ({
                  ...p,
                  groups: (p.groups || []).map((x, i) => (i === idx ? { ...x, ...patch } : x)),
                }));
              const tagsStr = Array.isArray(g.benefitTags) ? g.benefitTags.join(", ") : g.benefitTags || "";
              const selectedIds = Array.isArray(g.productIds) ? g.productIds.map(String) : [];

              return (
                <div key={g.id || idx} className="p-4 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#063B8D] text-sm">Audience Card #{idx + 1}</span>
                      <label className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#063B8D]/15 text-[11px] font-bold text-[#063B8D] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={g.isActive !== false}
                          onChange={(e) => updateGroup({ isActive: e.target.checked })}
                          className="accent-[#063B8D]"
                        />
                        <span>{g.isActive !== false ? "Active" : "Hidden"}</span>
                      </label>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          setBenefits((p) => {
                            const arr = [...p.groups];
                            [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                            return { ...p, groups: arr };
                          })
                        }
                        className="p-1.5 rounded-lg bg-white text-[#063B8D] border border-[#063B8D]/15 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === (benefits.groups || []).length - 1}
                        onClick={() =>
                          setBenefits((p) => {
                            const arr = [...p.groups];
                            [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
                            return { ...p, groups: arr };
                          })
                        }
                        className="p-1.5 rounded-lg bg-white text-[#063B8D] border border-[#063B8D]/15 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setBenefits((p) => ({ ...p, groups: p.groups.filter((_, i) => i !== idx) }))
                        }
                        className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 font-bold cursor-pointer inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>

                  {/* Top Circular Badge Upload / Delete + Card Copy */}
                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    <div className="w-20 h-20 rounded-full bg-white border-2 border-[#063B8D]/20 overflow-hidden shrink-0 flex items-center justify-center shadow-xs">
                      {g.badgeImage ? (
                        <img
                          src={resolveMediaUrl(g.badgeImage)}
                          alt={g.title || ""}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="w-6 h-6 text-[#063B8D]/40" />
                      )}
                    </div>

                    <div className="flex-1 w-full space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          placeholder="Top Circle Badge Image URL (optional)"
                          value={g.badgeImage || ""}
                          onChange={(e) => updateGroup({ badgeImage: e.target.value })}
                          className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-white border border-[#063B8D]/15"
                        />
                        <label className="px-3 py-1.5 rounded-xl bg-[#063B8D] text-white font-bold cursor-pointer inline-flex items-center gap-1">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{g.badgeImage ? "Replace Circle Image" : "Upload Circle Image"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleFileUpload(e.target.files?.[0], `benefit_circle_${idx}`, (url) =>
                                updateGroup({ badgeImage: url })
                              )
                            }
                            className="hidden"
                          />
                        </label>
                        {g.badgeImage && (
                          <button
                            type="button"
                            onClick={() => updateGroup({ badgeImage: "" })}
                            className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 font-bold cursor-pointer inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete Image</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Audience Title (e.g. For Mothers)"
                          value={g.title || ""}
                          onChange={(e) => updateGroup({ title: e.target.value })}
                          className="px-3 py-1.5 rounded-xl bg-white border border-[#063B8D]/15 font-bold"
                        />
                        <input
                          type="text"
                          placeholder="Benefit Tags (comma separated: Rich in DHA, Boneless Fillets)"
                          value={tagsStr}
                          onChange={(e) =>
                            updateGroup({
                              benefitTags: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className="px-3 py-1.5 rounded-xl bg-white border border-[#063B8D]/15"
                        />
                      </div>

                      <textarea
                        rows={2}
                        placeholder="2-line benefit summary (e.g. Gentle boneless cuts rich in natural Omega-3 DHA...)"
                        value={g.subtitle || ""}
                        onChange={(e) => updateGroup({ subtitle: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#063B8D]/15"
                      />
                    </div>
                  </div>

                  {/* Embedded Mini Product Grid Manager (Add New, Add Existing, Edit, Remove — Auto-Saves) */}
                  <div className="p-3.5 rounded-xl bg-white border border-[#063B8D]/15 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-[#063B8D]">
                          Products in Card Grid ({selectedIds.length})
                        </span>
                        <p className="text-[10px] text-[#475569]">
                          Changes to card products auto-save immediately to the storefront.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setProdModalState({
                              open: true,
                              editingProduct: null,
                              defaultCategoryId: "",
                              benefitGroupIndex: idx,
                            })
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#063B8D] hover:bg-[#042A66] text-white font-bold cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add New Product to Grid</span>
                        </button>
                        {selectedIds.length > 0 && (
                          <button
                            type="button"
                            onClick={async () => {
                              const nextBenefits = {
                                ...benefits,
                                groups: (benefits.groups || []).map((x, i) =>
                                  i === idx ? { ...x, productIds: [] } : x
                                ),
                              };
                              setBenefits(nextBenefits);
                              await handleSaveSection("benefits", nextBenefits);
                            }}
                            className="px-2.5 py-1.5 rounded-full bg-rose-50 text-rose-600 font-bold cursor-pointer"
                          >
                            Clear All
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Selected Products List with Edit / Reorder / Remove */}
                    {selectedIds.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {selectedIds.map((pid, pPos) => {
                          const prod = products.find((pr) => String(pr.id) === String(pid));
                          if (!prod) return null;
                          return (
                            <div
                              key={`${pid}-${pPos}`}
                              className="p-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/25 flex items-center justify-between gap-2"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {prod.photo_url && (
                                  <img
                                    src={resolveMediaUrl(prod.photo_url)}
                                    alt={prod.name}
                                    className="w-9 h-9 rounded-lg object-cover shrink-0 bg-white"
                                  />
                                )}
                                <div className="min-w-0">
                                  <p className="font-bold text-[#0F172A] truncate text-[11px]">{prod.name}</p>
                                  <p className="text-[10px] text-[#063B8D] font-bold">₹{prod.price}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setProdModalState({
                                      open: true,
                                      editingProduct: prod,
                                      defaultCategoryId: prod.category_id || "",
                                      benefitGroupIndex: null,
                                    })
                                  }
                                  className="p-1.5 rounded-lg bg-white text-[#063B8D] border border-[#063B8D]/20 cursor-pointer"
                                  title="Edit Product"
                                >
                                  <Pencil className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const nextIds = selectedIds.filter((id) => id !== pid);
                                    const nextBenefits = {
                                      ...benefits,
                                      groups: (benefits.groups || []).map((x, i) =>
                                        i === idx ? { ...x, productIds: nextIds } : x
                                      ),
                                    };
                                    setBenefits(nextBenefits);
                                    await handleSaveSection("benefits", nextBenefits);
                                  }}
                                  className="px-2 py-1 rounded-lg bg-rose-50 text-rose-600 font-bold cursor-pointer inline-flex items-center gap-1"
                                  title="Remove from Grid"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Remove</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Pick Existing Catalog Products */}
                    <div className="pt-2 border-t border-[#063B8D]/10 space-y-1.5">
                      <span className="text-[11px] font-bold text-[#475569]">
                        Add / Toggle Existing Catalog Products:
                      </span>
                      {products.length === 0 ? (
                        <p className="text-[11px] text-[#475569]">
                          No Seafood products found yet. Click &quot;Add New Product to Grid&quot; above to create one.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-44 overflow-y-auto pr-1">
                          {products.map((prod) => {
                            const pid = String(prod.id);
                            const isSelected = selectedIds.includes(pid);
                            return (
                              <button
                                key={prod.id}
                                type="button"
                                onClick={async () => {
                                  const nextIds = isSelected
                                    ? selectedIds.filter((id) => id !== pid)
                                    : [...selectedIds, pid];
                                  const nextBenefits = {
                                    ...benefits,
                                    groups: (benefits.groups || []).map((x, i) =>
                                      i === idx ? { ...x, productIds: nextIds } : x
                                    ),
                                  };
                                  setBenefits(nextBenefits);
                                  await handleSaveSection("benefits", nextBenefits);
                                }}
                                className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-colors cursor-pointer ${
                                  isSelected
                                    ? "bg-[#063B8D] text-white border-[#063B8D]"
                                    : "bg-[#F0F5FC] text-[#0F172A] border-[#063B8D]/15 hover:border-[#063B8D]/40"
                                }`}
                              >
                                {prod.photo_url && (
                                  <img
                                    src={resolveMediaUrl(prod.photo_url)}
                                    alt={prod.name}
                                    className="w-8 h-8 rounded-lg object-cover shrink-0 bg-white"
                                  />
                                )}
                                <div className="min-w-0 flex-1">
                                  <p className="font-bold truncate text-[11px]">{prod.name}</p>
                                  <p className={`text-[10px] ${isSelected ? "text-[#BFDBFE]" : "text-[#475569]"}`}>
                                    ₹{prod.price} • {isSelected ? "In Grid ✓" : "+ Add"}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <CreatureAssetControl
            title="Patrolling Blue Lobster / Prawn"
            description="Crawls smoothly along the open white margin behind the Signature Fresh Catch audience cards."
            enabled={benefits.lobsterEnabled !== false}
            onToggle={(val) => setBenefits((p) => ({ ...p, lobsterEnabled: val }))}
            toggleLabel="Keep Lobster"
            imageUrl={benefits.lobsterUrl}
            uploadLabel="Lobster PNG"
            emptyLabel="No Lobster PNG"
            onUpload={(f) =>
              handleFileUpload(f, "lobster_patrol", (url) =>
                setBenefits((p) => ({ ...p, lobsterUrl: url }))
              )
            }
            onRemove={() => setBenefits((p) => ({ ...p, lobsterUrl: "" }))}
          />

          <button
            type="button"
            onClick={() => handleSaveSection("benefits", benefits)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#063B8D] hover:bg-[#042A66] text-white font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Benefits Quick-Shop</span>
          </button>
        </div>
      )}

      {/* 5. REELS LAYOUT EDITOR (9:16 4-Card Arched Grid + 3 Media Modes) */}
      {sectionTab === "reels" && (
        <div className="bg-white p-6 rounded-3xl border border-[#063B8D]/15 space-y-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-heading font-bold text-lg text-[#0F172A]">
                9:16 Reels Showcase Editor (4-Card Arched Grid)
              </h3>
              <p className="text-[11px] text-[#475569] mt-0.5">
                Each grid card displays in vertical 9:16 format with 3 media options: Image, Video, or Direct Reel.
              </p>
            </div>
            <VisibilityToggle
              checked={reels.enabled !== false}
              onChange={(val) => setReels((p) => ({ ...p, enabled: val }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Eyebrow Badge"
              value={reels.eyebrow || ""}
              onChange={(e) => setReels((p) => ({ ...p, eyebrow: e.target.value }))}
              className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
            <input
              type="text"
              placeholder="Section Heading"
              value={reels.heading || ""}
              onChange={(e) => setReels((p) => ({ ...p, heading: e.target.value }))}
              className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
            <input
              type="text"
              placeholder="Section Subtext"
              value={reels.subtext || ""}
              onChange={(e) => setReels((p) => ({ ...p, subtext: e.target.value }))}
              className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
            <input
              type="text"
              placeholder="CTA Button Label (below grid)"
              value={reels.ctaLabel || ""}
              onChange={(e) => setReels((p) => ({ ...p, ctaLabel: e.target.value }))}
              className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
            <input
              type="text"
              placeholder="CTA Button Link (e.g. /shop)"
              value={reels.ctaLink || "/shop"}
              onChange={(e) => setReels((p) => ({ ...p, ctaLink: e.target.value }))}
              className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
          </div>

          <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-[#063B8D]/10">
            <span className="font-bold text-[#0F172A]">
              Grid Cards ({(reels.items || []).length} / 4 recommended for arch layout)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {(reels.items || []).length < 4 && (
                <button
                  type="button"
                  onClick={() =>
                    setReels((p) => {
                      const current = Array.isArray(p.items) ? [...p.items] : [];
                      while (current.length < 4) {
                        current.push({
                          id: `slot_${Date.now()}_${current.length + 1}`,
                          mediaType: "image",
                          isActive: true,
                          stageLabel: `STAGE 0${current.length + 1}`,
                          title: "",
                          tag: "",
                          description: "",
                          imageUrl: "",
                          thumbnailUrl: "",
                          videoUrl: "",
                          reelUrl: "",
                        });
                      }
                      return { ...p, items: current };
                    })
                  }
                  className="px-3.5 py-1.5 rounded-full bg-[#F0F5FC] border border-[#063B8D]/25 text-[#063B8D] font-bold cursor-pointer inline-flex items-center gap-1 hover:bg-[#E0ECFF]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Fill 4 Arch Slots</span>
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  setReels((p) => ({
                    ...p,
                    items: [
                      ...(p.items || []),
                      {
                        id: `slot_${Date.now()}`,
                        mediaType: "image",
                        isActive: true,
                        stageLabel: `STAGE 0${(p.items || []).length + 1}`,
                        title: "",
                        tag: "",
                        description: "",
                        imageUrl: "",
                        thumbnailUrl: "",
                        videoUrl: "",
                        reelUrl: "",
                      },
                    ],
                  }))
                }
                className="px-3.5 py-1.5 rounded-full bg-[#063B8D] text-white font-bold cursor-pointer inline-flex items-center gap-1 hover:bg-[#042A66]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add 9:16 Card</span>
              </button>
            </div>
          </div>

          {(reels.items || []).length === 0 && (
            <div className="p-6 rounded-2xl bg-[#F0F5FC] border border-dashed border-[#063B8D]/25 text-center space-y-2">
              <p className="text-xs font-bold text-[#0F172A]">No 9:16 grid cards configured yet.</p>
              <p className="text-[11px] text-[#475569]">
                Click &quot;Fill 4 Arch Slots&quot; above to add the 4-card arched grid and choose Image, Video, or Direct Reel for each slot.
              </p>
            </div>
          )}

          <div className="space-y-4">
            {(reels.items || []).map((r, idx) => {
              const mode =
                r.mediaType ||
                (r.reelUrl || r.instagramUrl ? "reel" : r.videoUrl ? "video" : "image");
              const updateItem = (patch) =>
                setReels((p) => ({
                  ...p,
                  items: (p.items || []).map((x, i) => (i === idx ? { ...x, ...patch } : x)),
                }));

              const imgPreview = resolveMediaUrl(r.imageUrl || r.thumbnailUrl || "");
              const vidPreview = resolveMediaUrl(r.videoUrl || "");

              return (
                <div key={r.id || idx} className="p-4 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 space-y-3">
                  {/* Card Header Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-[#063B8D] text-sm">Grid Card #{idx + 1} (9:16)</span>
                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#063B8D]/15 text-[11px] font-bold text-[#063B8D] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={r.isActive !== false}
                          onChange={(e) => updateItem({ isActive: e.target.checked })}
                          className="accent-[#063B8D]"
                        />
                        <span>{r.isActive !== false ? "Active" : "Hidden"}</span>
                      </label>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          setReels((p) => {
                            const arr = [...p.items];
                            [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                            return { ...p, items: arr };
                          })
                        }
                        className="p-1.5 rounded-lg bg-white text-[#063B8D] border border-[#063B8D]/15 disabled:opacity-40 cursor-pointer"
                        title="Move left / up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === reels.items.length - 1}
                        onClick={() =>
                          setReels((p) => {
                            const arr = [...p.items];
                            [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
                            return { ...p, items: arr };
                          })
                        }
                        className="p-1.5 rounded-lg bg-white text-[#063B8D] border border-[#063B8D]/15 disabled:opacity-40 cursor-pointer"
                        title="Move right / down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setReels((p) => ({ ...p, items: p.items.filter((_, i) => i !== idx) }))
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 font-bold cursor-pointer inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Card</span>
                      </button>
                    </div>
                  </div>

                  {/* Card Body: 9:16 Preview + 3-Option Media Tabs & Text Editor */}
                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    {/* 9:16 Mini Preview */}
                    <div className="w-24 aspect-[9/16] rounded-xl overflow-hidden bg-white border border-[#063B8D]/20 shrink-0 relative flex items-center justify-center">
                      {mode === "video" && vidPreview ? (
                        <video src={vidPreview} muted loop autoPlay playsInline className="w-full h-full object-cover" />
                      ) : mode === "reel" && (r.reelUrl || r.instagramUrl) ? (
                        <div className="w-full h-full bg-[#063B8D] text-white flex flex-col items-center justify-center p-2 text-center">
                          <Film className="w-5 h-5 mb-1" />
                          <span className="text-[9px] font-bold uppercase tracking-wider">Direct Reel</span>
                        </div>
                      ) : imgPreview ? (
                        <img src={imgPreview} alt={r.title || ""} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[10px] font-bold text-[#063B8D]/50">9:16</span>
                      )}
                    </div>

                    <div className="flex-1 w-full space-y-3">
                      {/* 3 Media Mode Buttons */}
                      <div className="flex flex-wrap gap-2">
                        {[
                          { id: "image", label: "1. Image Upload / Delete", icon: ImageIcon },
                          { id: "video", label: "2. Video Upload + Popup Text", icon: Video },
                          { id: "reel", label: "3. Direct Reel Link + Text", icon: Film },
                        ].map((opt) => {
                          const Icon = opt.icon;
                          const selected = mode === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateItem({ mediaType: opt.id })}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold border transition-colors cursor-pointer ${
                                selected
                                  ? "bg-[#063B8D] text-white border-[#063B8D]"
                                  : "bg-white text-[#063B8D] border-[#063B8D]/20 hover:bg-[#E0ECFF]/50"
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Option 1: Image Upload + Delete Option Alone */}
                      {mode === "image" && (
                        <div className="p-3 rounded-xl bg-white border border-[#063B8D]/15 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              placeholder="Image URL or upload a 9:16 image"
                              value={r.imageUrl || r.thumbnailUrl || ""}
                              onChange={(e) => updateItem({ imageUrl: e.target.value, thumbnailUrl: e.target.value })}
                              className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
                            />
                            <label className="px-3 py-1.5 rounded-xl bg-[#063B8D] text-white font-bold cursor-pointer inline-flex items-center gap-1">
                              <Upload className="w-3.5 h-3.5" />
                              <span>{r.imageUrl || r.thumbnailUrl ? "Replace Image" : "Upload Image"}</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                  handleFileUpload(e.target.files?.[0], `reel_img_${idx}`, (url) =>
                                    updateItem({ imageUrl: url, thumbnailUrl: url })
                                  )
                                }
                                className="hidden"
                              />
                            </label>
                            {(r.imageUrl || r.thumbnailUrl) && (
                              <button
                                type="button"
                                onClick={() => updateItem({ imageUrl: "", thumbnailUrl: "" })}
                                className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 font-bold cursor-pointer inline-flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete Image</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Option 2: Video Upload + Delete */}
                      {mode === "video" && (
                        <div className="p-3 rounded-xl bg-white border border-[#063B8D]/15 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              placeholder="MP4/WebM Video URL or upload video"
                              value={r.videoUrl || ""}
                              onChange={(e) => updateItem({ videoUrl: e.target.value })}
                              className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
                            />
                            <label className="px-3 py-1.5 rounded-xl bg-[#063B8D] text-white font-bold cursor-pointer inline-flex items-center gap-1">
                              <Upload className="w-3.5 h-3.5" />
                              <span>{r.videoUrl ? "Replace Video" : "Upload Video"}</span>
                              <input
                                type="file"
                                accept="video/*"
                                onChange={(e) =>
                                  handleFileUpload(e.target.files?.[0], `reel_vid_${idx}`, (url) =>
                                    updateItem({ videoUrl: url })
                                  )
                                }
                                className="hidden"
                              />
                            </label>
                            {r.videoUrl && (
                              <button
                                type="button"
                                onClick={() => updateItem({ videoUrl: "" })}
                                className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 font-bold cursor-pointer inline-flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete Video</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Option 3: Direct Reel URL + Clear + Fallback Thumbnail */}
                      {mode === "reel" && (
                        <div className="p-3 rounded-xl bg-white border border-[#063B8D]/15 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              placeholder="Paste Instagram Reel URL (e.g. https://www.instagram.com/reel/...)"
                              value={r.reelUrl || r.instagramUrl || ""}
                              onChange={(e) => updateItem({ reelUrl: e.target.value, instagramUrl: e.target.value })}
                              className="flex-1 min-w-[200px] px-3 py-1.5 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
                            />
                            {(r.reelUrl || r.instagramUrl) && (
                              <button
                                type="button"
                                onClick={() => updateItem({ reelUrl: "", instagramUrl: "" })}
                                className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 font-bold cursor-pointer inline-flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete Reel</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Card & Popup Text Edit Fields (always editable for all 3 modes) */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="Stage Label (e.g. STAGE 01)"
                          value={r.stageLabel || ""}
                          onChange={(e) => updateItem({ stageLabel: e.target.value })}
                          className="px-3 py-1.5 rounded-xl bg-white border border-[#063B8D]/15"
                        />
                        <input
                          type="text"
                          placeholder="Tag / Badge"
                          value={r.tag || ""}
                          onChange={(e) => updateItem({ tag: e.target.value })}
                          className="px-3 py-1.5 rounded-xl bg-white border border-[#063B8D]/15"
                        />
                        <input
                          type="text"
                          placeholder="Card & Popup Title"
                          value={r.title || ""}
                          onChange={(e) => updateItem({ title: e.target.value })}
                          className="px-3 py-1.5 rounded-xl bg-white border border-[#063B8D]/15 font-bold"
                        />
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Popup details / story description shown when user clicks this 9:16 card..."
                        value={r.description || ""}
                        onChange={(e) => updateItem({ description: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#063B8D]/15"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <CreatureAssetControl
            title="Jet-Swimming Blue Squid (Reels Backdrop)"
            description="Propels diagonally mantle-first across the background behind the 4 arched portrait reels on scroll."
            enabled={reels.squidEnabled !== false}
            onToggle={(val) => setReels((p) => ({ ...p, squidEnabled: val }))}
            toggleLabel="Keep Squid Swim"
            imageUrl={reels.squidUrl}
            uploadLabel="Squid PNG"
            emptyLabel="No Squid PNG"
            onUpload={(f) =>
              handleFileUpload(f, "squid_jet", (url) =>
                setReels((p) => ({ ...p, squidUrl: url }))
              )
            }
            onRemove={() => setReels((p) => ({ ...p, squidUrl: "" }))}
          />

          <button
            type="button"
            onClick={() => handleSaveSection("reels", reels)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#063B8D] hover:bg-[#042A66] text-white font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Reels Showcase</span>
          </button>
        </div>
      )}

      {/* 6. ABOUT / WHY BUY WITH US SECTION */}
      {sectionTab === "about" && (
        <div className="bg-white p-6 rounded-3xl border border-[#063B8D]/15 space-y-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-heading font-bold text-lg text-[#0F172A]">
                About / Why Buy With Us Editor (4 Alternating Animated Rows)
              </h3>
              <p className="text-[11px] text-[#475569] mt-0.5">
                Row 1: Text Left / Card Right • Row 2: Card Left / Text Right • Row 3: Text Left / Card Right • Row 4: Card Left / Text Right.
              </p>
            </div>
            <VisibilityToggle
              checked={about.enabled !== false}
              onChange={(val) => setAbout((p) => ({ ...p, enabled: val }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Section Eyebrow / Subheading"
              value={about.subheading || ""}
              onChange={(e) => setAbout((p) => ({ ...p, subheading: e.target.value }))}
              className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
            <input
              type="text"
              placeholder="Section Main Heading"
              value={about.heading || ""}
              onChange={(e) => setAbout((p) => ({ ...p, heading: e.target.value }))}
              className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
          </div>

          <textarea
            rows={2}
            placeholder="Optional intro description above the 4 rows..."
            value={about.description || ""}
            onChange={(e) => setAbout((p) => ({ ...p, description: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
          />

          {/* 4 Alternating Feature Card Rows */}
          <div className="pt-2 border-t border-[#063B8D]/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[#0F172A]">
                Alternating Feature Cards ({(about.cards || []).length})
              </span>
              <div className="flex items-center gap-2">
                {(about.cards || []).length < 4 && (
                  <button
                    type="button"
                    onClick={() =>
                      setAbout((p) => {
                        const arr = Array.isArray(p.cards) ? [...p.cards] : [];
                        while (arr.length < 4) {
                          arr.push({
                            id: `about_slot_${Date.now()}_${arr.length + 1}`,
                            isActive: true,
                            badge: `0${arr.length + 1}`,
                            title: "",
                            description: "",
                            imageUrl: "",
                          });
                        }
                        return { ...p, cards: arr };
                      })
                    }
                    className="px-3.5 py-1.5 rounded-full bg-[#F0F5FC] border border-[#063B8D]/25 text-[#063B8D] font-bold cursor-pointer inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Fill 4 Rows</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setAbout((p) => ({
                      ...p,
                      cards: [
                        ...(p.cards || []),
                        {
                          id: `about_slot_${Date.now()}`,
                          isActive: true,
                          badge: `0${(p.cards || []).length + 1}`,
                          title: "",
                          description: "",
                          imageUrl: "",
                        },
                      ],
                    }))
                  }
                  className="px-3.5 py-1.5 rounded-full bg-[#063B8D] text-white font-bold cursor-pointer inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Row</span>
                </button>
              </div>
            </div>

            {(about.cards || []).map((card, idx) => {
              const cardOnRight = idx % 2 === 0;
              const updateCard = (patch) =>
                setAbout((p) => ({
                  ...p,
                  cards: (p.cards || []).map((c, i) => (i === idx ? { ...c, ...patch } : c)),
                }));

              return (
                <div key={card.id || idx} className="p-4 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#063B8D] text-sm">Row #{idx + 1}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#063B8D]/20 text-[10px] font-bold text-[#063B8D]">
                        {cardOnRight ? "Text Left • Card Right" : "Card Left • Text Right"}
                      </span>
                      <label className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#063B8D]/15 text-[11px] font-bold text-[#063B8D] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={card.isActive !== false}
                          onChange={(e) => updateCard({ isActive: e.target.checked })}
                          className="accent-[#063B8D]"
                        />
                        <span>{card.isActive !== false ? "Active" : "Hidden"}</span>
                      </label>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          setAbout((p) => {
                            const arr = [...p.cards];
                            [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                            return { ...p, cards: arr };
                          })
                        }
                        className="p-1.5 rounded-lg bg-white text-[#063B8D] border border-[#063B8D]/15 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === (about.cards || []).length - 1}
                        onClick={() =>
                          setAbout((p) => {
                            const arr = [...p.cards];
                            [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
                            return { ...p, cards: arr };
                          })
                        }
                        className="p-1.5 rounded-lg bg-white text-[#063B8D] border border-[#063B8D]/15 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAbout((p) => ({ ...p, cards: p.cards.filter((_, i) => i !== idx) }))
                        }
                        className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 font-bold cursor-pointer inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 items-start">
                    <div className="w-20 h-24 rounded-xl bg-white border border-[#063B8D]/20 overflow-hidden shrink-0 flex items-center justify-center">
                      {card.imageUrl ? (
                        <img
                          src={resolveMediaUrl(card.imageUrl)}
                          alt={card.title || ""}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="w-6 h-6 text-[#063B8D]/40" />
                      )}
                    </div>

                    <div className="flex-1 w-full space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          placeholder="Card Image URL or upload"
                          value={card.imageUrl || ""}
                          onChange={(e) => updateCard({ imageUrl: e.target.value })}
                          className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-white border border-[#063B8D]/15"
                        />
                        <label className="px-3 py-1.5 rounded-xl bg-[#063B8D] text-white font-bold cursor-pointer inline-flex items-center gap-1">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{card.imageUrl ? "Replace Image" : "Upload Image"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleFileUpload(e.target.files?.[0], `about_card_${idx}`, (url) =>
                                updateCard({ imageUrl: url })
                              )
                            }
                            className="hidden"
                          />
                        </label>
                        {card.imageUrl && (
                          <button
                            type="button"
                            onClick={() => updateCard({ imageUrl: "" })}
                            className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 font-bold cursor-pointer inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete Image</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="Badge (e.g. 01)"
                          value={card.badge || ""}
                          onChange={(e) => updateCard({ badge: e.target.value })}
                          className="px-3 py-1.5 rounded-xl bg-white border border-[#063B8D]/15"
                        />
                        <input
                          type="text"
                          placeholder="Parallel Title"
                          value={card.title || ""}
                          onChange={(e) => updateCard({ title: e.target.value })}
                          className="sm:col-span-2 px-3 py-1.5 rounded-xl bg-white border border-[#063B8D]/15 font-bold"
                        />
                      </div>

                      <textarea
                        rows={2}
                        placeholder="Parallel description text..."
                        value={card.description || ""}
                        onChange={(e) => updateCard({ description: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#063B8D]/15"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sea Roadmap Path & Swimming Fish Controls */}
          <CreatureAssetControl
            title="Sea Roadmap Line & Swimming Fish"
            description="Continuous Royal-Blue ocean line connecting Text 01 → 02 → 03 → 04 with scroll-animated fish."
            enabled={about.roadmapEnabled !== false}
            onToggle={(val) => setAbout((p) => ({ ...p, roadmapEnabled: val }))}
            toggleLabel="Keep Roadmap & Fish"
            imageUrl={about.roadmapFishUrl}
            uploadLabel="Fish PNG"
            emptyLabel="No Fish PNG"
            onUpload={(f) =>
              handleFileUpload(f, "about_roadmap_fish", (url) =>
                setAbout((p) => ({ ...p, roadmapFishUrl: url }))
              )
            }
            onRemove={() => setAbout((p) => ({ ...p, roadmapFishUrl: "" }))}
          />

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#063B8D]/10">
            <button
              type="button"
              onClick={() =>
                setAbout((p) => ({
                  ...p,
                  highlights: [...(p.highlights || []), { value: "", label: "" }],
                }))
              }
              className="px-3.5 py-2 rounded-xl bg-[#F0F5FC] text-[#063B8D] font-bold cursor-pointer"
            >
              + Add Stat Highlight
            </button>
          </div>

          {(about.highlights || []).map((h, i) => (
            <div key={i} className="grid grid-cols-5 gap-2">
              <input
                type="text"
                placeholder="Value (e.g. 0°C)"
                value={h.value || ""}
                onChange={(e) =>
                  setAbout((p) => ({
                    ...p,
                    highlights: p.highlights.map((x, idx) => (idx === i ? { ...x, value: e.target.value } : x)),
                  }))
                }
                className="col-span-2 px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
              />
              <input
                type="text"
                placeholder="Label"
                value={h.label || ""}
                onChange={(e) =>
                  setAbout((p) => ({
                    ...p,
                    highlights: p.highlights.map((x, idx) => (idx === i ? { ...x, label: e.target.value } : x)),
                  }))
                }
                className="col-span-2 px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
              />
              <button
                type="button"
                onClick={() =>
                  setAbout((p) => ({ ...p, highlights: p.highlights.filter((_, idx) => idx !== i) }))
                }
                className="text-rose-600 font-bold cursor-pointer"
              >
                Delete
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={() => handleSaveSection("about", about)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#063B8D] hover:bg-[#042A66] text-white font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save About Section</span>
          </button>
        </div>
      )}

      {/* 7. TESTIMONIALS */}
      {sectionTab === "testimonials" && (
        <div className="bg-white p-6 rounded-3xl border border-[#063B8D]/15 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-heading font-bold text-lg text-[#0F172A]">Customer Testimonials Editor</h3>
            <VisibilityToggle
              checked={testimonials.enabled !== false}
              onChange={(val) => setTestimonials((p) => ({ ...p, enabled: val }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Section Heading"
              value={testimonials.heading || ""}
              onChange={(e) => setTestimonials((p) => ({ ...p, heading: e.target.value }))}
              className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
            <input
              type="text"
              placeholder="Section Subtext"
              value={testimonials.subtext || ""}
              onChange={(e) => setTestimonials((p) => ({ ...p, subtext: e.target.value }))}
              className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
          </div>

          {/* Left Mascot / Feature Image Option (Keep / Upload / Delete) */}
          <div className="p-4 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold text-[#063B8D] text-xs">Left Side Mascot / Feature Image</p>
                <p className="text-[11px] text-[#475569]">
                  Displayed on the left beside the pinned sticky-note stack. Keep, replace, or delete anytime.
                </p>
              </div>
              <VisibilityToggle
                checked={testimonials.sideImageEnabled !== false}
                onChange={(val) => setTestimonials((p) => ({ ...p, sideImageEnabled: val }))}
                label="Keep Left Image"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {testimonials.sideImageUrl && (
                <div className="w-16 h-16 rounded-2xl bg-[#063B8D] p-1.5 flex items-center justify-center shrink-0">
                  <img
                    src={resolveMediaUrl(testimonials.sideImageUrl)}
                    alt="Testimonial Mascot"
                    className="w-full h-full object-contain"
                  />
                </div>
              )}
              <input
                type="text"
                placeholder="Left image URL or upload image"
                value={testimonials.sideImageUrl || ""}
                onChange={(e) =>
                  setTestimonials((p) => ({ ...p, sideImageUrl: e.target.value, sideImageEnabled: true }))
                }
                className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
              />
              <label className="px-3.5 py-2 rounded-xl bg-[#063B8D] text-white font-bold cursor-pointer inline-flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                <span>{testimonials.sideImageUrl ? "Replace Image" : "Upload Image"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleFileUpload(e.target.files?.[0], "testi_mascot", (url) =>
                      setTestimonials((p) => ({ ...p, sideImageUrl: url, sideImageEnabled: true }))
                    )
                  }
                  className="hidden"
                />
              </label>
              {testimonials.sideImageUrl && (
                <button
                  type="button"
                  onClick={() =>
                    setTestimonials((p) => ({ ...p, sideImageUrl: "", sideImageEnabled: false }))
                  }
                  className="px-3 py-2 rounded-xl bg-rose-50 text-rose-600 font-bold cursor-pointer inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Image</span>
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setTestimonials((p) => ({
                ...p,
                items: [...(p.items || []), { name: "", location: "", rating: 5, reviewText: "", photoUrl: "" }],
              }))
            }
            className="px-4 py-2 rounded-full bg-[#F0F5FC] text-[#063B8D] font-bold cursor-pointer"
          >
            + Add Testimonial
          </button>

          <div className="space-y-3">
            {(testimonials.items || []).map((t, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Customer Name"
                    value={t.name || ""}
                    onChange={(e) =>
                      setTestimonials((p) => ({
                        ...p,
                        items: p.items.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)),
                      }))
                    }
                    className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
                  />
                  <input
                    type="text"
                    placeholder="Location / Role (e.g. Chennai / Customer)"
                    value={t.role || t.location || ""}
                    onChange={(e) =>
                      setTestimonials((p) => ({
                        ...p,
                        items: p.items.map((x, i) =>
                          i === idx ? { ...x, role: e.target.value, location: e.target.value } : x
                        ),
                      }))
                    }
                    className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
                  />
                  <input
                    type="number"
                    min="1"
                    max="5"
                    placeholder="Rating (1-5)"
                    value={t.rating ?? 5}
                    onChange={(e) =>
                      setTestimonials((p) => ({
                        ...p,
                        items: p.items.map((x, i) => (i === idx ? { ...x, rating: Number(e.target.value) } : x)),
                      }))
                    }
                    className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Review comment..."
                  value={t.comment || t.reviewText || ""}
                  onChange={(e) =>
                    setTestimonials((p) => ({
                      ...p,
                      items: p.items.map((x, i) =>
                        i === idx ? { ...x, comment: e.target.value, reviewText: e.target.value } : x
                      ),
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
                />
                <div className="flex items-center justify-between">
                  <label className="px-3 py-1.5 rounded-xl bg-white text-[#063B8D] font-bold cursor-pointer">
                    {t.photoUrl ? "Photo ✓" : "Upload Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        handleFileUpload(e.target.files?.[0], `testi_${idx}`, (url) =>
                          setTestimonials((p) => ({
                            ...p,
                            items: p.items.map((x, i) => (i === idx ? { ...x, photoUrl: url } : x)),
                          }))
                        )
                      }
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setTestimonials((p) => ({ ...p, items: p.items.filter((_, i) => i !== idx) }))
                    }
                    className="text-rose-600 font-bold cursor-pointer"
                  >
                    Delete Review
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleSaveSection("testimonials", testimonials)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#063B8D] text-white font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Testimonials</span>
          </button>
        </div>
      )}

      {/* 8. FOOTER EDITOR */}
      {sectionTab === "footer" && (
        <div className="bg-white p-6 rounded-3xl border border-[#063B8D]/15 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-heading font-bold text-lg text-[#0F172A]">Footer Editor</h3>
            <VisibilityToggle
              checked={footer.enabled !== false}
              onChange={(val) => setFooter((p) => ({ ...p, enabled: val }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Footer Brand Name"
              value={footer.brandName || ""}
              onChange={(e) => setFooter((p) => ({ ...p, brandName: e.target.value }))}
              className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
            <input
              type="text"
              placeholder="Copyright Text"
              value={footer.copyright || ""}
              onChange={(e) => setFooter((p) => ({ ...p, copyright: e.target.value }))}
              className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
            <input
              type="text"
              placeholder="Contact Phone"
              value={footer.phone || ""}
              onChange={(e) => setFooter((p) => ({ ...p, phone: e.target.value }))}
              className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
            <input
              type="email"
              placeholder="Contact Email"
              value={footer.email || ""}
              onChange={(e) => setFooter((p) => ({ ...p, email: e.target.value }))}
              className="px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
            />
          </div>

          {/* WhatsApp, Instagram, Facebook Integration */}
          <div className="p-4 rounded-2xl bg-[#F0F5FC] border border-[#063B8D]/15 space-y-2.5">
            <p className="font-bold text-[#063B8D] text-xs">
              Social Integrations (WhatsApp, Instagram, Facebook) — No Address Displayed
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                placeholder="WhatsApp Number or https://wa.me/..."
                value={footer.whatsappUrl || ""}
                onChange={(e) => setFooter((p) => ({ ...p, whatsappUrl: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
              />
              <input
                type="text"
                placeholder="Instagram URL or @handle"
                value={footer.instagramUrl || ""}
                onChange={(e) => setFooter((p) => ({ ...p, instagramUrl: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
              />
              <input
                type="text"
                placeholder="Facebook Page URL or handle"
                value={footer.facebookUrl || ""}
                onChange={(e) => setFooter((p) => ({ ...p, facebookUrl: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-white border border-[#063B8D]/15"
              />
            </div>
          </div>

          <textarea
            rows={2}
            placeholder="Brand Description in Footer"
            value={footer.brandDescription || ""}
            onChange={(e) => setFooter((p) => ({ ...p, brandDescription: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl bg-[#F0F5FC] border border-[#063B8D]/15"
          />

          {/* Footer Columns */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold">Footer Columns</span>
              <button
                type="button"
                onClick={() =>
                  setFooter((p) => ({
                    ...p,
                    columns: [...(p.columns || []), { title: "Quick Links", links: [] }],
                  }))
                }
                className="px-3 py-1 rounded-full bg-[#F0F5FC] text-[#063B8D] font-bold cursor-pointer"
              >
                + Add Column
              </button>
            </div>
            {(footer.columns || []).map((col, cIdx) => (
              <div key={cIdx} className="p-3 rounded-2xl bg-[#F0F5FC] space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Column Title"
                    value={col.title || ""}
                    onChange={(e) =>
                      setFooter((p) => ({
                        ...p,
                        columns: p.columns.map((c, i) => (i === cIdx ? { ...c, title: e.target.value } : c)),
                      }))
                    }
                    className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-[#063B8D]/15 font-bold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setFooter((p) => ({
                        ...p,
                        columns: p.columns.map((c, i) =>
                          i === cIdx ? { ...c, links: [...(c.links || []), { label: "", url: "/shop" }] } : c
                        ),
                      }))
                    }
                    className="px-2.5 py-1 rounded-lg bg-[#063B8D] text-white font-bold cursor-pointer"
                  >
                    + Link
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFooter((p) => ({ ...p, columns: p.columns.filter((_, i) => i !== cIdx) }))
                    }
                    className="text-rose-600 font-bold cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
                {(col.links || []).map((lnk, lIdx) => (
                  <div key={lIdx} className="grid grid-cols-5 gap-2">
                    <input
                      type="text"
                      placeholder="Link Label"
                      value={lnk.label || ""}
                      onChange={(e) =>
                        setFooter((p) => ({
                          ...p,
                          columns: p.columns.map((c, i) =>
                            i === cIdx
                              ? {
                                  ...c,
                                  links: c.links.map((l, j) => (j === lIdx ? { ...l, label: e.target.value } : l)),
                                }
                              : c
                          ),
                        }))
                      }
                      className="col-span-2 px-2.5 py-1.5 rounded-lg bg-white border border-[#063B8D]/15"
                    />
                    <input
                      type="text"
                      placeholder="URL"
                      value={lnk.url || ""}
                      onChange={(e) =>
                        setFooter((p) => ({
                          ...p,
                          columns: p.columns.map((c, i) =>
                            i === cIdx
                              ? {
                                  ...c,
                                  links: c.links.map((l, j) => (j === lIdx ? { ...l, url: e.target.value } : l)),
                                }
                              : c
                          ),
                        }))
                      }
                      className="col-span-2 px-2.5 py-1.5 rounded-lg bg-white border border-[#063B8D]/15"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setFooter((p) => ({
                          ...p,
                          columns: p.columns.map((c, i) =>
                            i === cIdx ? { ...c, links: c.links.filter((_, j) => j !== lIdx) } : c
                          ),
                        }))
                      }
                      className="text-rose-600 font-bold cursor-pointer"
                    >
                      Del
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleSaveSection("footer", footer)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#063B8D] text-white font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Footer</span>
          </button>
        </div>
      )}

      {/* Inline Product Merchandising Modal */}
      <ProductFormModal
        isOpen={prodModalState.open}
        editingProduct={prodModalState.editingProduct}
        defaultCategoryId={prodModalState.defaultCategoryId}
        onClose={() =>
          setProdModalState({
            open: false,
            editingProduct: null,
            defaultCategoryId: "",
            benefitGroupIndex: null,
          })
        }
        onSaved={async (savedMeta) => {
          const targetIdx = prodModalState.benefitGroupIndex;
          await fetchAdminAll();
          if (targetIdx !== null && targetIdx !== undefined && savedMeta?.id) {
            const newId = String(savedMeta.id);
            const nextBenefits = {
              ...benefits,
              groups: (benefits.groups || []).map((x, i) => {
                if (i !== targetIdx) return x;
                const existing = Array.isArray(x.productIds) ? x.productIds.map(String) : [];
                return existing.includes(newId)
                  ? x
                  : { ...x, productIds: [...existing, newId] };
              }),
            };
            setBenefits(nextBenefits);
            await handleSaveSection("benefits", nextBenefits);
          }
        }}
        showToast={showToast}
      />
    </div>
  );
}
