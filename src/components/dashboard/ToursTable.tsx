"use client";

import { useState } from "react";
import { Eye, EyeOff, Pencil, Plus, X, CalendarDays, Loader2, ChevronRight, ChevronLeft, Check } from "lucide-react";

export type SupabaseTour = {
  id: string;
  slug: string;
  bokun_product_id: string;
  title: { en?: string; hr?: string; de?: string; it?: string; nl?: string };
  price_per_person: number; // cents
  duration_hours: number;
  difficulty: string;
  max_guests: number;
  is_active: boolean;
  tagline?: string;
  is_featured?: boolean;
  description?: string;
  bokun_synced_at?: string | null;
  channels?: {
    getyourguide?: boolean;
    viator?: boolean;
    expedia?: boolean;
    airbnb?: boolean;
    klook?: boolean;
  };
  created_at: string;
  updated_at?: string;
};

type TimeSlot = { id: string; time: string; remainingCapacity: number; totalCapacity: number; bokunSessionId?: string };
type AvailabilityDay = { date: string; slots: TimeSlot[] };

// ---------------------------------------------------------------------------
// Edit form (single-page, existing tours — no Bókun call)
// ---------------------------------------------------------------------------

type TourEditFormData = {
  slug: string;
  bokun_product_id: string;
  title_en: string;
  tagline: string;
  description: string;
  price_per_person: string;
  duration_hours: string;
  difficulty: string;
  max_guests: string;
  channels: SupabaseTour["channels"];
};

const EMPTY_EDIT_FORM: TourEditFormData = {
  slug: "",
  bokun_product_id: "",
  title_en: "",
  tagline: "",
  description: "",
  price_per_person: "",
  duration_hours: "",
  difficulty: "Beginner",
  max_guests: "",
  channels: { getyourguide: false, viator: false, expedia: false, airbnb: false, klook: false },
};

function tourToEditForm(tour: SupabaseTour): TourEditFormData {
  return {
    slug: tour.slug,
    bokun_product_id: tour.bokun_product_id,
    title_en: tour.title.en ?? "",
    tagline: tour.tagline ?? "",
    description: tour.description ?? "",
    price_per_person: String(Math.round(tour.price_per_person / 100)),
    duration_hours: String(tour.duration_hours),
    difficulty: tour.difficulty,
    max_guests: String(tour.max_guests),
    channels: tour.channels ?? { getyourguide: false, viator: false, expedia: false, airbnb: false, klook: false },
  };
}

// Relative time helper for sync badge
function relativeTime(isoStr: string): string {
  const diff = Date.now() - new Date(isoStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced", "Any"];

// Valid Bókun REST v2 ExperienceCategoryDto enum values
// Full list: docs/api-docs.bokun.dev/rest-v2.yaml line 4792
const BOKUN_CATEGORIES = [
  { value: "ATV_OR_QUAD_TOUR", label: "ATV / Quad Tour" },
  { value: "ADVENTURE", label: "Adventure" },
  { value: "HIKING", label: "Hiking" },
  { value: "WATER", label: "Water Activity" },
  { value: "KAYAKING", label: "Kayaking" },
  { value: "ARTS_AND_CULTURE", label: "Cultural" },
  { value: "SIGHTSEEING", label: "Sightseeing" },
  { value: "CULINARY", label: "Food & Drink" },
  { value: "WALKING_TOUR", label: "Walking Tour" },
  { value: "NATURE", label: "Nature" },
  { value: "BIKE_TOUR", label: "Bike Tour" },
  { value: "HORSEBACK_RIDING", label: "Horseback Riding" },
  { value: "SAFARI_AND_WILDLIFE", label: "Safari & Wildlife" },
  { value: "SAILING_OR_BOAT_TOUR", label: "Sailing / Boat Tour" },
  { value: "CLASSES_AND_WORKSHOPS", label: "Classes & Workshops" },
];

const OTA_CHANNELS = [
  { key: "getyourguide" as const, label: "GetYourGuide", color: "text-orange-400" },
  { key: "viator" as const, label: "Viator", color: "text-green-400" },
  { key: "expedia" as const, label: "Expedia", color: "text-yellow-400" },
  { key: "airbnb" as const, label: "Airbnb", color: "text-rose-400" },
  { key: "klook" as const, label: "Klook", color: "text-red-400" },
];

// ---------------------------------------------------------------------------
// Create wizard (3-step, calls Bókun API)
// ---------------------------------------------------------------------------

type WizardStep1 = {
  titleEn: string;
  slug: string;
  tagline: string;
  durationHours: string;
  difficulty: string;
  maxGuests: string;
  isFeatured: boolean;
};

type WizardStep2 = {
  descriptionEn: string;
  includedItems: string; // newline-separated
  category: string;
};

type WizardStep3 = {
  pricePerPerson: string;
};

const EMPTY_W1: WizardStep1 = {
  titleEn: "",
  slug: "",
  tagline: "",
  durationHours: "",
  difficulty: "Beginner",
  maxGuests: "",
  isFeatured: false,
};

const EMPTY_W2: WizardStep2 = {
  descriptionEn: "",
  includedItems: "",
  category: "OUTDOOR_ACTIVITY",
};

const EMPTY_W3: WizardStep3 = { pricePerPerson: "" };

type BokunActivityDetails = {
  id: string;
  titleEn: string;
  description: string;
  durationHours: number;
  maxGuests: number;
  difficulty: string;
  category: string;
  pricePerPerson: number | null;
  isActive: boolean;
};

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function ToursTable({ initialTours }: { initialTours: SupabaseTour[] }) {
  const [tours, setTours] = useState<SupabaseTour[]>(initialTours);

  // Edit modal state
  const [editingTour, setEditingTour] = useState<SupabaseTour | null>(null);
  const [editForm, setEditForm] = useState<TourEditFormData>(EMPTY_EDIT_FORM);
  const [editError, setEditError] = useState<string | null>(null);
  const [editSaving, setEditSaving] = useState(false);

  // Create wizard state
  const [showWizard, setShowWizard] = useState(false);
  const [wizardMode, setWizardMode] = useState<"create" | "link">("create");
  const [wizardStep, setWizardStep] = useState(1);
  const [w1, setW1] = useState<WizardStep1>(EMPTY_W1);
  const [w2, setW2] = useState<WizardStep2>(EMPTY_W2);
  const [w3, setW3] = useState<WizardStep3>(EMPTY_W3);
  const [wizardBokunId, setWizardBokunId] = useState(""); // for "link" mode
  const [wizardFetching, setWizardFetching] = useState(false);
  const [wizardFetched, setWizardFetched] = useState<BokunActivityDetails | null>(null);
  const [wizardError, setWizardError] = useState<string | null>(null);
  const [wizardSaving, setWizardSaving] = useState(false);

  // Availability modal state
  const [availabilityTour, setAvailabilityTour] = useState<SupabaseTour | null>(null);
  const [availability, setAvailability] = useState<AvailabilityDay[]>([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [newSlotDate, setNewSlotDate] = useState("");
  const [newSlotTime, setNewSlotTime] = useState("");
  const [newSlotCapacity, setNewSlotCapacity] = useState("");
  const [isAddingSlot, setIsAddingSlot] = useState(false);
  const [deletingSlotId, setDeletingSlotId] = useState<string | null>(null);
  const [deletingTourId, setDeletingTourId] = useState<string | null>(null);

  // Bókun sync warning banner (shown when local save succeeds but Bókun push fails)
  const [syncWarning, setSyncWarning] = useState<string | null>(null);

  // Toggle active
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // ---- Edit handlers ----

  function openEdit(tour: SupabaseTour) {
    setEditingTour(tour);
    setEditForm(tourToEditForm(tour));
    setEditError(null);
  }

  function closeEdit() {
    setEditingTour(null);
    setEditForm(EMPTY_EDIT_FORM);
    setEditError(null);
  }

  async function handleEditSave() {
    if (!editForm.slug || !editForm.bokun_product_id || !editForm.title_en || !editForm.price_per_person || !editForm.duration_hours || !editForm.max_guests) {
      setEditError("All fields are required.");
      return;
    }
    setEditSaving(true);
    setEditError(null);
    try {
      const res = await fetch(`/api/operator/tours/${editingTour!.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: editForm.slug,
          bokun_product_id: editForm.bokun_product_id,
          title: { en: editForm.title_en },
          tagline: editForm.tagline,
          description: editForm.description,
          price_per_person: Number(editForm.price_per_person),
          duration_hours: Number(editForm.duration_hours),
          difficulty: editForm.difficulty,
          max_guests: Number(editForm.max_guests),
          channels: editForm.channels,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Save failed");
      if (data.bokunSyncError) {
        setSyncWarning(`Tour saved locally. Bókun sync failed: ${data.bokunSyncError}`);
        setTimeout(() => setSyncWarning(null), 8000);
      }
      setTours((prev) => prev.map((t) => (t.id === editingTour!.id ? data.tour : t)));
      closeEdit();
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setEditSaving(false);
    }
  }

  // ---- Wizard handlers ----

  function openWizard() {
    setW1(EMPTY_W1);
    setW2(EMPTY_W2);
    setW3(EMPTY_W3);
    setWizardBokunId("");
    setWizardFetched(null);
    setWizardFetching(false);
    setWizardMode("create");
    setWizardStep(1);
    setWizardError(null);
    setShowWizard(true);
  }

  function closeWizard() {
    setShowWizard(false);
    setWizardFetched(null);
    setWizardFetching(false);
    setWizardError(null);
  }

  function autoSlug(title: string) {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
  }

  function wizardNext() {
    setWizardError(null);
    if (wizardStep === 1) {
      if (!w1.titleEn || !w1.slug || !w1.durationHours || !w1.maxGuests) {
        setWizardError("Please fill in all required fields.");
        return;
      }
      if (!/^[a-z0-9-]+$/.test(w1.slug)) {
        setWizardError("Slug must be lowercase letters, numbers, and hyphens only.");
        return;
      }
    } else if (wizardStep === 2) {
      if (!w2.descriptionEn || !w2.category) {
        setWizardError("Please fill in description and category.");
        return;
      }
    }
    setWizardStep((s) => s + 1);
  }

  function wizardBack() {
    setWizardError(null);
    setWizardStep((s) => s - 1);
  }

  async function fetchFromBokun() {
    if (!wizardBokunId) { setWizardError("Enter a Bókun Product ID first."); return; }
    setWizardFetching(true);
    setWizardError(null);
    setWizardFetched(null);
    try {
      const res = await fetch(`/api/operator/bokun/activity?id=${wizardBokunId}`);
      const data = await res.json() as { activity?: BokunActivityDetails; error?: string };
      if (!res.ok || !data.activity) {
        setWizardError(data.error ?? "Activity not found in Bókun. Check the ID.");
        return;
      }
      const act = data.activity;
      setWizardFetched(act);
      setW1({
        titleEn: act.titleEn,
        slug: autoSlug(act.titleEn),
        tagline: "",
        durationHours: String(act.durationHours),
        difficulty: act.difficulty,
        maxGuests: String(act.maxGuests),
        isFeatured: false,
      });
      setW2((f) => ({ ...f, category: act.category || "OUTDOOR_ACTIVITY", descriptionEn: act.description }));
      setW3({ pricePerPerson: act.pricePerPerson ? String(act.pricePerPerson) : "" });
    } catch {
      setWizardError("Failed to connect to Bókun. Check your API credentials.");
    } finally {
      setWizardFetching(false);
    }
  }

  async function handleWizardCreate() {
    if (!w3.pricePerPerson) {
      setWizardError("Price per person is required.");
      return;
    }
    if (wizardMode === "link" && !wizardBokunId.trim()) {
      setWizardError("Bókun product ID is required.");
      return;
    }
    if (wizardMode === "link" && (!w1.slug || !/^[a-z0-9-]+$/.test(w1.slug))) {
      setWizardError("Slug must be lowercase letters, numbers, and hyphens only.");
      return;
    }
    setWizardSaving(true);
    setWizardError(null);
    try {
      let res: Response;

      if (wizardMode === "link") {
        // Save to Supabase only — link to existing Bókun product
        res = await fetch("/api/operator/tours", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: w1.slug,
            bokun_product_id: wizardBokunId.trim(),
            title: { en: w1.titleEn },
            tagline: w1.tagline,
            price_per_person: Number(w3.pricePerPerson),
            duration_hours: Number(w1.durationHours),
            difficulty: w1.difficulty,
            max_guests: Number(w1.maxGuests),
            is_featured: w1.isFeatured,
          }),
        });
      } else {
        // Create new experience in Bókun + save to Supabase
        const includedItems = w2.includedItems
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
        res = await fetch("/api/operator/bokun/activity", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: w1.slug,
            titleEn: w1.titleEn,
            tagline: w1.tagline,
            descriptionEn: w2.descriptionEn,
            includedItems,
            category: w2.category,
            durationHours: Number(w1.durationHours),
            difficulty: w1.difficulty,
            maxGuests: Number(w1.maxGuests),
            pricePerPerson: Number(w3.pricePerPerson),
            isFeatured: w1.isFeatured,
          }),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Create failed");
      setTours((prev) => [...prev, data.tour]);
      closeWizard();
    } catch (err) {
      setWizardError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setWizardSaving(false);
    }
  }

  // ---- Availability handler ----

  async function handleViewAvailability(tour: SupabaseTour) {
    setAvailabilityTour(tour);
    setAvailability([]);
    setAvailabilityError(null);
    setAvailabilityLoading(true);
    try {
      const res = await fetch(`/api/operator/tours/${tour.id}/availability`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to fetch availability");
      setAvailability(data.availability ?? []);
    } catch (err) {
      setAvailabilityError(err instanceof Error ? err.message : "Error");
    } finally {
      setAvailabilityLoading(false);
    }
  }

  async function handleToggleActive(tour: SupabaseTour) {
    setTogglingId(tour.id);
    try {
      const res = await fetch(`/api/operator/tours/${tour.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !tour.is_active }),
      });
      const data = await res.json();
      if (res.ok) {
        setTours((prev) => prev.map((t) => (t.id === tour.id ? data.tour : t)));
      }
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDeleteTour(tourId: string) {
    if (!confirm("Are you sure you want to delete this experience completely?")) return;
    setDeletingTourId(tourId);
    try {
      const res = await fetch(`/api/operator/tours/${tourId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to delete");
      }
      setTours((prev) => prev.filter((t) => t.id !== tourId));
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setDeletingTourId(null);
    }
  }

  async function handleAddSlot(e: React.FormEvent) {
    e.preventDefault();
    if (!availabilityTour || !newSlotDate || !newSlotTime || !newSlotCapacity) return;
    setIsAddingSlot(true);
    setAvailabilityError(null);
    try {
      const res = await fetch(`/api/operator/tours/${availabilityTour.id}/availability`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: newSlotDate,
          time: newSlotTime,
          capacity: Number(newSlotCapacity)
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add slot");
      
      // Refresh availability
      handleViewAvailability(availabilityTour);
      setNewSlotTime("");
      setNewSlotCapacity("");
    } catch (err) {
      setAvailabilityError((err as Error).message);
    } finally {
      setIsAddingSlot(false);
    }
  }

  async function handleDeleteSlot(slotId: string, tourId: string) {
    setDeletingSlotId(slotId);
    setAvailabilityError(null);
    try {
      const res = await fetch(`/api/operator/tours/${tourId}/availability?slotId=${slotId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to delete slot");
      }
      // Optimistically update
      setAvailability((prev) => 
        prev.map(day => ({
          ...day,
          slots: day.slots.filter(s => s.id !== slotId)
        })).filter(day => day.slots.length > 0)
      );
    } catch (err) {
      setAvailabilityError((err as Error).message);
    } finally {
      setDeletingSlotId(null);
    }
  }

  // ---- Render ----

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-muted-foreground text-sm">
          {tours.length} tour{tours.length !== 1 ? "s" : ""} configured
        </p>
        <button
          onClick={openWizard}
          className="flex items-center gap-2 bg-primary text-background px-4 py-2 text-sm font-bold uppercase tracking-widest hover:bg-primary/90 transition-colors"
        >
          <Plus size={15} />
          Add Tour
        </button>
      </div>

      {/* Bókun sync warning */}
      {syncWarning && (
        <div className="mb-4 bg-amber-900/20 border border-amber-700 text-amber-300 px-4 py-3 text-sm flex items-center justify-between">
          <span>{syncWarning}</span>
          <button onClick={() => setSyncWarning(null)} className="ml-4 text-amber-400 hover:text-amber-200 font-bold">×</button>
        </div>
      )}

      {/* Table */}
      <div className="border border-border overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary">
              <th className="text-left px-4 py-3 text-muted-foreground font-medium uppercase tracking-widest text-xs">Title</th>
              <th className="text-left px-4 py-3 text-muted-foreground font-medium uppercase tracking-widest text-xs">Slug</th>
              <th className="text-left px-4 py-3 text-muted-foreground font-medium uppercase tracking-widest text-xs">Bókun ID</th>
              <th className="text-left px-4 py-3 text-muted-foreground font-medium uppercase tracking-widest text-xs">Price</th>
              <th className="text-left px-4 py-3 text-muted-foreground font-medium uppercase tracking-widest text-xs">Duration</th>
              <th className="text-left px-4 py-3 text-muted-foreground font-medium uppercase tracking-widest text-xs">Difficulty</th>
              <th className="text-left px-4 py-3 text-muted-foreground font-medium uppercase tracking-widest text-xs">Max</th>
              <th className="text-left px-4 py-3 text-muted-foreground font-medium uppercase tracking-widest text-xs">Status</th>
              <th className="text-left px-4 py-3 text-muted-foreground font-medium uppercase tracking-widest text-xs">Channels</th>
              <th className="text-left px-4 py-3 text-muted-foreground font-medium uppercase tracking-widest text-xs">Actions</th>
            </tr>
          </thead>
          <tbody>
            {tours.length === 0 && (
              <tr>
                <td colSpan={11} className="text-center py-12 text-muted-foreground">
                  No tours yet. Click &ldquo;Add Tour&rdquo; to create one.
                </td>
              </tr>
            )}
            {tours.map((tour) => (
              <tr key={tour.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-medium text-foreground">{tour.title.en ?? tour.slug}</div>
                  {/* Bókun sync badge */}
                  {tour.bokun_synced_at && tour.updated_at && tour.bokun_synced_at >= tour.updated_at ? (
                    <div className="text-xs text-green-500/70 mt-0.5">Synced {relativeTime(tour.bokun_synced_at)}</div>
                  ) : tour.bokun_product_id ? (
                    <div className="text-xs text-amber-500/70 mt-0.5">Out of sync</div>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{tour.slug}</td>
                <td className="px-4 py-3 text-muted-foreground font-mono text-xs max-w-[120px] truncate" title={tour.bokun_product_id}>
                  {tour.bokun_product_id || <span className="text-amber-500/60 italic">not linked</span>}
                </td>
                <td className="px-4 py-3 text-foreground">€{Math.round(tour.price_per_person / 100)}</td>
                <td className="px-4 py-3 text-muted-foreground">{tour.duration_hours}h</td>
                <td className="px-4 py-3 text-muted-foreground">{tour.difficulty}</td>
                <td className="px-4 py-3 text-muted-foreground">{tour.max_guests}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block text-xs font-bold uppercase tracking-widest px-2 py-0.5 ${tour.is_active ? "bg-green-900/30 text-green-400" : "bg-red-900/30 text-red-400"}`}>
                    {tour.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {OTA_CHANNELS.filter(ch => tour.channels?.[ch.key]).map(ch => (
                      <span key={ch.key} className={`text-xs font-bold ${ch.color} bg-background/50 px-1.5 py-0.5`}>{ch.label.replace("GetYourGuide", "GYG")}</span>
                    ))}
                    {!OTA_CHANNELS.some(ch => tour.channels?.[ch.key]) && (
                      <span className="text-xs text-muted-foreground/50">Direct only</span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(tour)} className="text-muted-foreground hover:text-foreground transition-colors p-1" title="Edit">
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => handleToggleActive(tour)}
                      disabled={togglingId === tour.id}
                      className="text-muted-foreground hover:text-foreground transition-colors p-1 disabled:opacity-50"
                      title={tour.is_active ? "Deactivate" : "Activate"}
                    >
                      {togglingId === tour.id ? <Loader2 size={14} className="animate-spin" /> : tour.is_active ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button
                      onClick={() => handleViewAvailability(tour)}
                      className="text-muted-foreground hover:text-primary transition-colors p-1"
                      title="Manage availability"
                    >
                      <CalendarDays size={14} />
                    </button>
                    <button
                      onClick={() => handleDeleteTour(tour.id)}
                      disabled={deletingTourId === tour.id}
                      className="text-muted-foreground hover:text-red-400 transition-colors p-1"
                      title="Delete tour"
                    >
                      {deletingTourId === tour.id ? <Loader2 size={14} className="animate-spin" /> : <X size={14} />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Edit Modal (existing tours — no Bókun call)                        */}
      {/* ------------------------------------------------------------------ */}
      {editingTour && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-secondary border border-border w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="font-display font-bold text-lg uppercase tracking-widest text-foreground">Edit Tour</h2>
              <button onClick={closeEdit} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
            </div>

            <div className="px-6 py-6 space-y-4">
              {editError && (
                <div className="bg-red-900/20 border border-red-800 text-red-300 px-4 py-2 text-sm">{editError}</div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Slug *</label>
                  <input type="text" value={editForm.slug}
                    onChange={(e) => setEditForm((f) => ({ ...f, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") }))}
                    className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Title (English) *</label>
                  <input type="text" value={editForm.title_en}
                    onChange={(e) => setEditForm((f) => ({ ...f, title_en: e.target.value }))}
                    className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Bókun Product ID *</label>
                <input type="text" value={editForm.bokun_product_id}
                  onChange={(e) => setEditForm((f) => ({ ...f, bokun_product_id: e.target.value.trim() }))}
                  className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Tagline</label>
                <input type="text" value={editForm.tagline}
                  onChange={(e) => setEditForm((f) => ({ ...f, tagline: e.target.value }))}
                  placeholder="e.g. Coastal trails & cliff views"
                  className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Price per Person (€) *</label>
                  <input type="number" min="1" value={editForm.price_per_person}
                    onChange={(e) => setEditForm((f) => ({ ...f, price_per_person: e.target.value }))}
                    className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Duration (hours) *</label>
                  <input type="number" min="0.5" step="0.5" value={editForm.duration_hours}
                    onChange={(e) => setEditForm((f) => ({ ...f, duration_hours: e.target.value }))}
                    className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Difficulty *</label>
                  <select value={editForm.difficulty}
                    onChange={(e) => setEditForm((f) => ({ ...f, difficulty: e.target.value }))}
                    className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50"
                  >
                    {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Max Guests *</label>
                  <input type="number" min="1" value={editForm.max_guests}
                    onChange={(e) => setEditForm((f) => ({ ...f, max_guests: e.target.value }))}
                    className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Description</label>
                <textarea value={editForm.description}
                  onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                  rows={3}
                  placeholder="Describe the experience for guests..."
                  className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 resize-none"
                />
                <p className="text-xs text-muted-foreground mt-1">Synced to Bókun (and to OTAs) on save.</p>
              </div>

              {/* Distribution Channels */}
              <div className="border-t border-border pt-4">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Distribution Channels</p>
                <div className="grid grid-cols-2 gap-2">
                  {OTA_CHANNELS.map(ch => (
                    <label key={ch.key} className="flex items-center gap-2.5 cursor-pointer select-none">
                      <input type="checkbox"
                        checked={editForm.channels?.[ch.key] ?? false}
                        onChange={(e) => setEditForm((f) => ({
                          ...f,
                          channels: { ...f.channels, [ch.key]: e.target.checked },
                        }))}
                        className="w-3.5 h-3.5 accent-primary"
                      />
                      <span className={`text-sm ${ch.color}`}>{ch.label}</span>
                    </label>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Enable OTA connections in your Bókun back-office (Settings → Channels). These checkboxes track which channels are live.
                </p>
              </div>

              {/* Sync status */}
              {editingTour && (
                <div className="text-xs text-muted-foreground/70 border-t border-border pt-3">
                  {editingTour.bokun_synced_at && editingTour.updated_at && editingTour.bokun_synced_at >= editingTour.updated_at
                    ? `✓ Last synced to Bókun: ${relativeTime(editingTour.bokun_synced_at)}`
                    : editingTour.bokun_product_id
                      ? "⚠ Changes not yet synced to Bókun"
                      : "Bókun ID not linked — connect in Bókun back-office"
                  }
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-border flex justify-end gap-3">
              <button onClick={closeEdit}
                className="px-4 py-2 text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground border border-border hover:border-foreground/30 transition-colors"
              >
                Cancel
              </button>
              <button onClick={handleEditSave} disabled={editSaving}
                className="flex items-center gap-2 px-4 py-2 text-sm font-bold uppercase tracking-widest bg-primary text-background hover:bg-primary/90 transition-colors disabled:opacity-60"
              >
                {editSaving && <Loader2 size={14} className="animate-spin" />}
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Create Wizard (3-step — creates in Bókun + saves to Supabase)       */}
      {/* ------------------------------------------------------------------ */}
      {showWizard && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-secondary border border-border w-full max-w-lg">
            {/* Wizard header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div>
                <h2 className="font-display font-bold text-lg uppercase tracking-widest text-foreground">
                  New Experience
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {wizardMode === "link"
                    ? (wizardFetched ? "Review and save" : "Enter Bókun ID to auto-fill")
                    : `Step ${wizardStep} of 3 — ${wizardStep === 1 ? "Basics" : wizardStep === 2 ? "Description & Details" : "Pricing & Review"}`}
                </p>
              </div>
              <button onClick={closeWizard} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
            </div>

            {/* Mode toggle */}
            <div className="flex border-b border-border">
              <button
                onClick={() => { setWizardMode("create"); setWizardError(null); setWizardFetched(null); setWizardFetching(false); }}
                className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${wizardMode === "create" ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-foreground"}`}
              >
                Create New in Bókun
              </button>
              <button
                onClick={() => { setWizardMode("link"); setWizardError(null); setWizardFetched(null); setWizardFetching(false); }}
                className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${wizardMode === "link" ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-foreground"}`}
              >
                Link Existing Bókun ID
              </button>
            </div>

            {/* Step indicator — create mode only */}
            {wizardMode === "create" && (
              <div className="flex border-b border-border">
                {[1, 2, 3].map((step) => (
                  <div key={step}
                    className={`flex-1 py-2 text-center text-xs font-bold uppercase tracking-widest transition-colors ${
                      step < wizardStep ? "text-primary bg-primary/5" : step === wizardStep ? "text-foreground bg-secondary" : "text-muted-foreground/40"
                    }`}
                  >
                    {step < wizardStep ? <Check size={12} className="inline mr-1" /> : null}
                    {step === 1 ? "Basics" : step === 2 ? "Details" : "Pricing"}
                  </div>
                ))}
              </div>
            )}

            {/* Step content */}
            <div className="px-6 py-6 space-y-4 max-h-[60vh] overflow-y-auto">
              {wizardError && (
                <div className="bg-red-900/20 border border-red-800 text-red-300 px-4 py-2 text-sm">{wizardError}</div>
              )}

              {/* ---- Link mode — Phase A: Enter ID & Fetch ---- */}
              {wizardMode === "link" && !wizardFetched && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Bókun Product ID *</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={wizardBokunId}
                      onChange={(e) => setWizardBokunId(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="1177498"
                      className="flex-1 bg-background border border-border px-3 py-2 text-sm text-foreground font-mono placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
                      onKeyDown={(e) => { if (e.key === "Enter") fetchFromBokun(); }}
                    />
                    <button
                      onClick={fetchFromBokun}
                      disabled={wizardFetching || !wizardBokunId}
                      className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold uppercase tracking-widest bg-primary text-background hover:bg-primary/90 disabled:opacity-50 transition-colors"
                    >
                      {wizardFetching && <Loader2 size={14} className="animate-spin" />}
                      {wizardFetching ? "Fetching..." : "Fetch →"}
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Found in Bókun back-office → Experiences → [product] → Edit. Numeric ID in the URL.</p>
                </div>
              )}

              {/* ---- Link mode — Phase B: Review & save ---- */}
              {wizardMode === "link" && wizardFetched && (
                <>
                  <div className="bg-primary/10 border border-primary/30 p-4">
                    <p className="text-xs font-bold uppercase tracking-widest text-primary mb-2">Synced from Bókun · #{wizardBokunId}</p>
                    <p className="text-foreground font-medium">{wizardFetched.titleEn}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mt-1.5">
                      <span>{w1.durationHours}h duration</span>
                      <span>Max {w1.maxGuests} guests</span>
                      <span>{w1.difficulty}</span>
                      {wizardFetched.pricePerPerson && <span>€{wizardFetched.pricePerPerson}/person</span>}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Slug *</label>
                      <input
                        type="text"
                        value={w1.slug}
                        onChange={(e) => setW1((f) => ({ ...f, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") }))}
                        className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground font-mono focus:outline-none focus:border-primary/50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Price per Person (€) *</label>
                      <input
                        type="number"
                        min="1"
                        value={w3.pricePerPerson}
                        onChange={(e) => setW3({ pricePerPerson: e.target.value })}
                        placeholder="80"
                        className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50"
                      />
                      {wizardFetched.pricePerPerson && (
                        <p className="text-xs text-muted-foreground mt-1">Synced from Bókun: €{wizardFetched.pricePerPerson}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Tagline</label>
                    <input
                      type="text"
                      value={w1.tagline}
                      onChange={(e) => setW1((f) => ({ ...f, tagline: e.target.value }))}
                      placeholder="Golden hour through Istrian hills"
                      className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Short line shown on the landing page card</p>
                  </div>

                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <input type="checkbox" checked={w1.isFeatured}
                      onChange={(e) => setW1((f) => ({ ...f, isFeatured: e.target.checked }))}
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-sm text-muted-foreground">Mark as featured (shows &ldquo;Most Popular&rdquo; badge on landing page)</span>
                  </label>
                </>
              )}

              {/* ---- Create mode — 3-step wizard ---- */}
              {wizardMode === "create" && (
                <>
                  {/* Step 1 */}
                  {wizardStep === 1 && (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                          <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Title (English) *</label>
                          <input type="text" value={w1.titleEn}
                            onChange={(e) => {
                              const title = e.target.value;
                              setW1((f) => ({
                                ...f,
                                titleEn: title,
                                slug: f.slug || autoSlug(title),
                              }));
                            }}
                            placeholder="Sunset Quad Tour"
                            className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Slug *</label>
                          <input type="text" value={w1.slug}
                            onChange={(e) => setW1((f) => ({ ...f, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") }))}
                            placeholder="sunset-quad-tour"
                            className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Duration (hours) *</label>
                          <input type="number" min="0.5" step="0.5" value={w1.durationHours}
                            onChange={(e) => setW1((f) => ({ ...f, durationHours: e.target.value }))}
                            placeholder="3"
                            className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Tagline</label>
                        <input type="text" value={w1.tagline}
                          onChange={(e) => setW1((f) => ({ ...f, tagline: e.target.value }))}
                          placeholder="Golden hour through Istrian hills"
                          className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
                        />
                        <p className="text-xs text-muted-foreground mt-1">Short line shown on the landing page card</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Difficulty *</label>
                          <select value={w1.difficulty}
                            onChange={(e) => setW1((f) => ({ ...f, difficulty: e.target.value }))}
                            className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50"
                          >
                            {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Max Guests *</label>
                          <input type="number" min="1" value={w1.maxGuests}
                            onChange={(e) => setW1((f) => ({ ...f, maxGuests: e.target.value }))}
                            placeholder="8"
                            className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50"
                          />
                        </div>
                      </div>

                      <label className="flex items-center gap-3 cursor-pointer select-none">
                        <input type="checkbox" checked={w1.isFeatured}
                          onChange={(e) => setW1((f) => ({ ...f, isFeatured: e.target.checked }))}
                          className="w-4 h-4 accent-primary"
                        />
                        <span className="text-sm text-muted-foreground">Mark as featured (shows &ldquo;Most Popular&rdquo; badge on landing page)</span>
                      </label>
                    </>
                  )}

                  {/* Step 2 */}
                  {wizardStep === 2 && (
                    <>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Description (English) *</label>
                        <textarea value={w2.descriptionEn}
                          onChange={(e) => setW2((f) => ({ ...f, descriptionEn: e.target.value }))}
                          rows={4}
                          placeholder="Describe the experience for guests..."
                          className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 resize-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">What&apos;s Included</label>
                        <textarea value={w2.includedItems}
                          onChange={(e) => setW2((f) => ({ ...f, includedItems: e.target.value }))}
                          rows={4}
                          placeholder={"Safety briefing and gear\nPremium helmet and gloves\nExperienced local guide\nLiability insurance"}
                          className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 resize-none font-mono"
                        />
                        <p className="text-xs text-muted-foreground mt-1">One item per line. First 4 items appear on the landing page card.</p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Category *</label>
                        <select value={w2.category}
                          onChange={(e) => setW2((f) => ({ ...f, category: e.target.value }))}
                          className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50"
                        >
                          {BOKUN_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                        </select>
                      </div>
                    </>
                  )}

                  {/* Step 3 — Pricing + Review */}
                  {wizardStep === 3 && (
                    <>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Price per Person (€) *</label>
                        <input type="number" min="1" value={w3.pricePerPerson}
                          onChange={(e) => setW3({ pricePerPerson: e.target.value })}
                          placeholder="80"
                          className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary/50"
                        />
                      </div>

                      <div className="bg-background/50 border border-border p-4 space-y-2 text-sm">
                        <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Review</p>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-muted-foreground">
                          <span className="text-foreground/60">Title</span><span className="text-foreground">{w1.titleEn}</span>
                          <span className="text-foreground/60">Slug</span><span className="text-foreground font-mono">{w1.slug}</span>
                          <span className="text-foreground/60">Duration</span><span className="text-foreground">{w1.durationHours}h</span>
                          <span className="text-foreground/60">Difficulty</span><span className="text-foreground">{w1.difficulty}</span>
                          <span className="text-foreground/60">Max guests</span><span className="text-foreground">{w1.maxGuests}</span>
                          <span className="text-foreground/60">Category</span><span className="text-foreground">{BOKUN_CATEGORIES.find(c => c.value === w2.category)?.label}</span>
                          {w3.pricePerPerson && <><span className="text-foreground/60">Price</span><span className="text-foreground">€{w3.pricePerPerson}/person</span></>}
                        </div>
                      </div>

                      <div className="bg-amber-900/20 border border-amber-800/50 text-amber-300 px-4 py-3 text-xs space-y-1">
                        <p>This will create the experience in your Bókun account and save it here.</p>
                        <p>After creation, complete setup in <strong>Bókun back-office</strong>:</p>
                        <ul className="list-disc list-inside space-y-0.5 ml-1">
                          <li>Add rates &amp; pricing (Experiences → Pricing)</li>
                          <li>Add departure times (Experiences → Availability)</li>
                          <li>Connect OTA channels (Settings → Channels)</li>
                        </ul>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-border flex justify-between gap-3">
              {wizardMode === "link" ? (
                <>
                  <button
                    onClick={wizardFetched ? () => { setWizardFetched(null); setWizardError(null); } : closeWizard}
                    className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground border border-border hover:border-foreground/30 transition-colors"
                  >
                    {wizardFetched ? <><ChevronLeft size={14} />Re-fetch</> : "Cancel"}
                  </button>
                  {wizardFetched && (
                    <button onClick={handleWizardCreate} disabled={wizardSaving}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-bold uppercase tracking-widest bg-primary text-background hover:bg-primary/90 transition-colors disabled:opacity-60"
                    >
                      {wizardSaving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                      Link Tour
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    onClick={wizardStep === 1 ? closeWizard : wizardBack}
                    className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground border border-border hover:border-foreground/30 transition-colors"
                  >
                    {wizardStep > 1 && <ChevronLeft size={14} />}
                    {wizardStep === 1 ? "Cancel" : "Back"}
                  </button>

                  {wizardStep < 3 ? (
                    <button onClick={wizardNext}
                      className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold uppercase tracking-widest bg-primary text-background hover:bg-primary/90 transition-colors"
                    >
                      Next
                      <ChevronRight size={14} />
                    </button>
                  ) : (
                    <button onClick={handleWizardCreate} disabled={wizardSaving}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-bold uppercase tracking-widest bg-primary text-background hover:bg-primary/90 transition-colors disabled:opacity-60"
                    >
                      {wizardSaving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                      Create in Bókun & Save
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Availability Modal */}
      {availabilityTour && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-secondary border border-border w-full max-w-xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
              <div>
                <h2 className="font-display font-bold text-lg uppercase tracking-widest text-foreground">Availability</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {availabilityTour.title.en ?? availabilityTour.slug} · Next 30 days
                </p>
              </div>
              <button onClick={() => { setAvailabilityTour(null); setAvailability([]); }} className="text-muted-foreground hover:text-foreground">
                <X size={18} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 px-6 py-4">
              {availabilityLoading && (
                <div className="flex items-center justify-center py-12 gap-3 text-muted-foreground">
                  <Loader2 size={18} className="animate-spin" />
                  <span className="text-sm">Fetching from Bókun…</span>
                </div>
              )}
              {availabilityError && (
                <div className="bg-red-900/20 border border-red-800 text-red-300 px-4 py-3 text-sm mb-4">{availabilityError}</div>
              )}
              
              <div className="bg-primary/5 border border-primary/20 p-4 mb-6">
                <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Add Time Slot</p>
                <form onSubmit={handleAddSlot} className="flex flex-wrap items-end gap-3">
                  <div className="flex-1 min-w-[120px]">
                    <label className="block text-xs font-bold text-muted-foreground mb-1">Date</label>
                    <input type="date" required value={newSlotDate} onChange={e => setNewSlotDate(e.target.value)} 
                      className="w-full bg-background border border-border px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-primary/50" />
                  </div>
                  <div className="w-[100px]">
                    <label className="block text-xs font-bold text-muted-foreground mb-1">Time</label>
                    <input type="time" required value={newSlotTime} onChange={e => setNewSlotTime(e.target.value)}
                      className="w-full bg-background border border-border px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-primary/50" />
                  </div>
                  <div className="w-[80px]">
                    <label className="block text-xs font-bold text-muted-foreground mb-1">Spots</label>
                    <input type="number" min="1" required value={newSlotCapacity} onChange={e => setNewSlotCapacity(e.target.value)}
                       className="w-full bg-background border border-border px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-primary/50" />
                  </div>
                  <button type="submit" disabled={isAddingSlot}
                    className="h-8 px-4 bg-primary text-background text-xs font-bold uppercase tracking-widest hover:bg-primary/90 disabled:opacity-50 transition-colors"
                  >
                    {isAddingSlot ? "Adding..." : "Add"}
                  </button>
                </form>
              </div>

              {!availabilityLoading && !availabilityError && availability.length === 0 && (
                <div className="text-center py-12 text-muted-foreground text-sm">
                  No availability slots configured yet. Use the form above to add departure dates.
                </div>
              )}
              {availability.map(({ date, slots }) => (
                <div key={date} className="mb-4">
                  <div className="text-xs font-bold uppercase tracking-widest text-primary mb-2">{date}</div>
                  <div className="space-y-1">
                    {slots.map((slot, i) => (
                      <div key={i} className="flex items-center justify-between bg-background/50 px-3 py-2 text-sm">
                        <span className="text-foreground font-mono">{slot.time}</span>
                        <div className="flex items-center gap-4">
                          <span className={`text-xs font-bold ${slot.remainingCapacity > 0 ? "text-green-400" : "text-red-400"}`}>
                            {slot.remainingCapacity > 0 ? `${slot.remainingCapacity} / ${slot.totalCapacity} spots` : "Full"}
                          </span>
                          <button 
                            onClick={() => handleDeleteSlot(slot.id, availabilityTour.id)}
                            disabled={deletingSlotId === slot.id}
                            className="text-muted-foreground hover:text-red-400 transition-colors"
                          >
                            {deletingSlotId === slot.id ? <Loader2 size={14} className="animate-spin" /> : <X size={14} />}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
