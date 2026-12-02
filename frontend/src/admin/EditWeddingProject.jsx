
import React, { useCallback, useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  TextField,
  Stack,
  MenuItem,
  CircularProgress,
  Divider,
  Grid,
  Paper,
  InputAdornment,
  IconButton,
  Chip,
} from "@mui/material";

import {
  ArrowBack,
  Save,
  Celebration,
  Person,
  Event,
  LocationOn,
  Image as ImageIcon,
  MusicNote,
  Public,
  Videocam,
  CloudUpload,
  Delete,
  Palette,
  Collections,
  Visibility,
  WorkspacePremium,
  CheckCircle,
  Favorite,
} from "@mui/icons-material";

import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";

import api from "../api";
import { uploadToCloudinary } from "../utils/cloudinary";

// =========================================================
// KHMER ROYAL THEME
// =========================================================

const COLORS = {
  background: "#2B101B",
  backgroundDark: "#1A0911",
  primary: "#8B1735",
  secondary: "#D4AF37",
  accent: "#E8C77A",
  text: "#F8EED8",
  card: "#401827",
  border: "rgba(212,175,55,0.45)",
  muted: "#C8B89D",
};

// =========================================================
// INITIAL FORM
// =========================================================

const initialForm = {
  groom_name: "",
  bride_name: "",
  wedding_date: "",
  wedding_time: "17:00",
  venue: "",
  address: "",
  map_url: "",
  phone: "",
  message: "",
  cover_image: "",
  background_image: "",
  background_color: "#21121F",
  background_position: "center center",
  background_size: "cover",
  text_color: "#F5F0E6",
  accent_color: "#D4AF37",
  border_color: "#C5A880",
  card_background_color: "#392635",
  overlay_color: "#190D18",
  overlay_opacity: 0.55,
  gallery: [],
  music_url: "",
  video_url: "",
  design: "khmer",
  status: "draft",
};

// =========================================================
// COLOR PALETTE
// =========================================================

const backgroundColors = [
  { name: "Royal Burgundy", value: "#650F22" },
  { name: "Khmer Gold", value: "#D4AF37" },
  { name: "Royal Plum", value: "#21121F" },
  { name: "Champagne", value: "#E8D5B5" },
  { name: "Ivory", value: "#F5F0E6" },
  { name: "Rose Gold", value: "#B76E79" },
  { name: "Emerald", value: "#174C3C" },
  { name: "Navy Blue", value: "#172B4D" },
  { name: "Dark Brown", value: "#563B32" },
  { name: "Blush Pink", value: "#E8BFC3" },
  { name: "White", value: "#FFFFFF" },
  { name: "Black", value: "#171717" },
];

// =========================================================
// ERROR HANDLER
// =========================================================

function getErrorMessage(error, fallback = "Something went wrong.") {
  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        const field = item.loc?.slice(-1)[0];
        return field ? `${field}: ${item.msg}` : item.msg;
      })
      .join("\n");
  }

  if (typeof detail === "string") {
    return detail;
  }

  return error.message || fallback;
}

// =========================================================
// NORMALIZE PROJECT
// =========================================================

function normalizeProject(data) {
  const project = data?.project || data || {};
  const settings = project.settings || {};

  const merged = {
    ...project,
    ...settings,
  };

  return {
    ...initialForm,

    groom_name: merged.groom_name || "",
    bride_name: merged.bride_name || "",

    wedding_date: merged.wedding_date
      ? String(merged.wedding_date).slice(0, 10)
      : "",

    wedding_time: merged.wedding_time || "17:00",

    venue: merged.venue || "",
    address: merged.address || "",
    map_url: merged.map_url || "",
    phone: merged.phone || "",
    message: merged.message || "",

    cover_image: merged.cover_image || "",
    background_image: merged.background_image || "",

    background_color: merged.background_color || "#21121F",
    text_color: merged.text_color || "#F5F0E6",
    accent_color: merged.accent_color || "#D4AF37",
    border_color: merged.border_color || "#C5A880",
    card_background_color: merged.card_background_color || "#392635",

    overlay_color: merged.overlay_color || "#190D18",
    overlay_opacity: Number(merged.overlay_opacity ?? 0.55),

    background_position: merged.background_position || "center center",
    background_size: merged.background_size || "cover",

    gallery: Array.isArray(project.gallery)
      ? project.gallery.map((image, index) => ({
          image_url: image.image_url || "",
          caption: image.caption || "",
          sort_order: image.sort_order ?? index,
        }))
      : [],

    music_url: merged.music_url || "",
    video_url: merged.video_url || "",
    design: merged.design || "khmer",
    status: merged.status || "draft",
  };
}

// =========================================================
// DECORATIVE KHMER ORNAMENT
// =========================================================

function KhmerOrnament({ size = 100, opacity = 1 }) {
  return (
    <Box
      component="svg"
      viewBox="0 0 200 200"
      sx={{
        width: size,
        height: size,
        opacity,
        display: "block",
        flexShrink: 0,
      }}
    >
      <g
        fill="none"
        stroke={COLORS.secondary}
        strokeWidth="2"
      >
        <path d="M100 8 C120 35 155 35 192 100 C155 165 120 165 100 192 C80 165 45 165 8 100 C45 35 80 35 100 8Z" />
        <path d="M100 28 C115 55 145 65 165 100 C145 135 115 145 100 172 C85 145 55 135 35 100 C55 65 85 55 100 28Z" />
        <path d="M100 45 C115 65 135 80 145 100 C135 120 115 135 100 155 C85 135 65 120 55 100 C65 80 85 65 100 45Z" />
        <path d="M100 12 L100 188 M12 100 L188 100" opacity=".45" />
        <path d="M100 45 C75 20 55 38 75 65 C85 77 95 80 100 100 C105 80 115 77 125 65 C145 38 125 20 100 45Z" />
        <path d="M100 155 C75 180 55 162 75 135 C85 123 95 120 100 100 C105 120 115 123 125 135 C145 162 125 180 100 155Z" />
      </g>
      <circle cx="100" cy="100" r="9" fill={COLORS.secondary} />
      <circle cx="100" cy="100" r="4" fill={COLORS.backgroundDark} />
    </Box>
  );
}

// =========================================================
// ROYAL FRAME
// =========================================================

function RoyalFrame() {
  const cornerSx = {
    position: "absolute",
    width: 75,
    height: 75,
    borderColor: COLORS.secondary,
    opacity: 0.7,
    pointerEvents: "none",
  };

  return (
    <>
      <Box sx={{ ...cornerSx, top: 12, left: 12, borderTop: "2px solid", borderLeft: "2px solid" }} />
      <Box sx={{ ...cornerSx, top: 12, right: 12, borderTop: "2px solid", borderRight: "2px solid" }} />
      <Box sx={{ ...cornerSx, bottom: 12, left: 12, borderBottom: "2px solid", borderLeft: "2px solid" }} />
      <Box sx={{ ...cornerSx, bottom: 12, right: 12, borderBottom: "2px solid", borderRight: "2px solid" }} />
    </>
  );
}

// =========================================================
// MAIN COMPONENT
// =========================================================

export default function EditWeddingProject() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [uploading, setUploading] = useState({
    cover: false,
    background: false,
    gallery: false,
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const hasUploading = Object.values(uploading).some(Boolean);

  // =======================================================
  // LOAD PROJECT
  // =======================================================

  const fetchProject = useCallback(async () => {
    if (!id) {
      setError("Project ID is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await api.get(`/projects/id/${id}`);
      setForm(normalizeProject(response.data));
    } catch (err) {
      console.error("Load project error:", err);
      setError(getErrorMessage(err, "Unable to load wedding project."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  // =======================================================
  // FORM CHANGE
  // =======================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleColorChange = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value.toUpperCase(),
    }));
  };

  // =======================================================
  // IMAGE UPLOAD
  // =======================================================

  const handleSingleImageUpload = async (event, field, uploadKey) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    setError("");
    setSuccess("");

    try {
      setUploading((previous) => ({
        ...previous,
        [uploadKey]: true,
      }));

      const url = await uploadToCloudinary(file);

      setForm((previous) => ({
        ...previous,
        [field]: url,
      }));

      setSuccess("Image uploaded successfully.");
    } catch (err) {
      console.error("Image upload error:", err);
      setError(err.message || "Image upload failed.");
    } finally {
      setUploading((previous) => ({
        ...previous,
        [uploadKey]: false,
      }));
    }
  };

  // =======================================================
  // GALLERY UPLOAD
  // =======================================================

  const handleGalleryUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";

    if (!files.length) return;

    if (form.gallery.length + files.length > 20) {
      setError("You can upload a maximum of 20 gallery images.");
      return;
    }

    setError("");
    setSuccess("");

    try {
      setUploading((previous) => ({
        ...previous,
        gallery: true,
      }));

      const uploadedImages = [];

      for (const file of files) {
        const url = await uploadToCloudinary(file);

        uploadedImages.push({
          image_url: url,
          caption: "",
          sort_order: form.gallery.length + uploadedImages.length,
        });
      }

      setForm((previous) => ({
        ...previous,
        gallery: [...previous.gallery, ...uploadedImages],
      }));

      setSuccess(`${uploadedImages.length} gallery image(s) uploaded.`);
    } catch (err) {
      console.error("Gallery upload error:", err);
      setError(err.message || "Gallery upload failed.");
    } finally {
      setUploading((previous) => ({
        ...previous,
        gallery: false,
      }));
    }
  };

  const removeGalleryImage = (index) => {
    setForm((previous) => ({
      ...previous,
      gallery: previous.gallery
        .filter((_, i) => i !== index)
        .map((image, i) => ({
          ...image,
          sort_order: i,
        })),
    }));
  };

  const handleGalleryCaption = (index, caption) => {
    setForm((previous) => ({
      ...previous,
      gallery: previous.gallery.map((image, i) =>
        i === index ? { ...image, caption } : image
      ),
    }));
  };

  const removeImage = (field) => {
    setForm((previous) => ({
      ...previous,
      [field]: "",
    }));
  };

  // =======================================================
  // SAVE PROJECT
  // =======================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.groom_name.trim()) {
      setError("Please enter the groom name.");
      return;
    }

    if (!form.bride_name.trim()) {
      setError("Please enter the bride name.");
      return;
    }

    if (!form.wedding_date) {
      setError("Please select the wedding date.");
      return;
    }

    if (hasUploading) {
      setError("Please wait until all images finish uploading.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        groom_name: form.groom_name.trim(),
        bride_name: form.bride_name.trim(),

        wedding_date: form.wedding_date,
        wedding_time: form.wedding_time || "17:00",

        venue: form.venue.trim(),
        address: form.address.trim(),
        map_url: form.map_url.trim(),
        phone: form.phone.trim(),

        message: form.message.trim(),

        cover_image: form.cover_image,
        background_image: form.background_image,

        background_color: form.background_color,
        background_position: form.background_position,
        background_size: form.background_size,

        text_color: form.text_color,
        accent_color: form.accent_color,
        border_color: form.border_color,
        card_background_color: form.card_background_color,

        overlay_color: form.overlay_color,
        overlay_opacity: Number(form.overlay_opacity),

        gallery: form.gallery.map((image, index) => ({
          image_url: image.image_url,
          caption: image.caption || "",
          sort_order: index,
        })),

        music_url: form.music_url.trim(),
        video_url: form.video_url.trim(),

        design: form.design,
        status: form.status,
      };

      await api.put(`/projects/${id}`, payload);

      setSuccess("Wedding project updated successfully.");

      navigate("/admin/projects", {
        replace: true,
        state: {
          updated: true,
          projectId: id,
        },
      });
    } catch (err) {
      console.error("Update project error:", err);
      setError(getErrorMessage(err, "Unable to update wedding project."));
    } finally {
      setSaving(false);
    }
  };

  // =======================================================
  // COMMON UI STYLES
  // =======================================================

  const fieldSx = {
    "& .MuiInputLabel-root": {
      color: COLORS.muted,
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: COLORS.accent,
    },
    "& .MuiOutlinedInput-root": {
      color: COLORS.text,
      borderRadius: 2,
      backgroundColor: "rgba(255,255,255,0.035)",
      "& fieldset": {
        borderColor: "rgba(212,175,55,0.28)",
      },
      "&:hover fieldset": {
        borderColor: COLORS.secondary,
      },
      "&.Mui-focused fieldset": {
        borderColor: COLORS.secondary,
      },
    },
    "& .MuiInputBase-input::placeholder": {
      color: COLORS.muted,
      opacity: 0.65,
    },
    "& .MuiSvgIcon-root": {
      color: COLORS.accent,
    },
    "& .MuiFormHelperText-root": {
      color: COLORS.muted,
    },
  };

  const textFieldProps = {
    fullWidth: true,
    sx: fieldSx,
    onChange: handleChange,
  };

  const sectionSx = {
    p: { xs: 2, sm: 3 },
    borderRadius: 3,
    border: `1px solid ${COLORS.border}`,
    background: "linear-gradient(145deg, rgba(64,24,39,0.95), rgba(35,12,24,0.96))",
    boxShadow: "0 12px 32px rgba(0,0,0,0.16)",
  };

  const uploadButtonSx = {
    borderColor: COLORS.secondary,
    color: COLORS.accent,
    borderRadius: 2,
    py: 1.3,
    fontWeight: 700,
    "&:hover": {
      borderColor: COLORS.accent,
      bgcolor: "rgba(212,175,55,0.10)",
    },
  };

  const imagePreviewSx = {
    width: "100%",
    height: 210,
    objectFit: "cover",
    borderRadius: 2,
    border: `1px solid ${COLORS.border}`,
    display: "block",
  };

  // =======================================================
  // SECTION TITLE
  // =======================================================

  const sectionTitle = (icon, title, description) => (
    <Box sx={{ mb: 2.5 }}>
      <Stack direction="row" alignItems="center" spacing={1.3}>
        <Box
          sx={{
            width: 40,
            height: 40,
            display: "grid",
            placeItems: "center",
            borderRadius: 2,
            color: COLORS.secondary,
            border: `1px solid ${COLORS.border}`,
            bgcolor: "rgba(212,175,55,0.08)",
          }}
        >
          {icon}
        </Box>

        <Box>
          <Typography
            variant="h6"
            fontWeight={800}
            sx={{
              color: COLORS.accent,
              fontSize: { xs: "1rem", sm: "1.15rem" },
            }}
          >
            {title}
          </Typography>

          {description && (
            <Typography
              variant="body2"
              sx={{ color: COLORS.muted, mt: 0.3 }}
            >
              {description}
            </Typography>
          )}
        </Box>
      </Stack>

      <Box
        sx={{
          mt: 2,
          height: 1,
          background: `linear-gradient(90deg, ${COLORS.secondary}, transparent)`,
          opacity: 0.5,
        }}
      />
    </Box>
  );

  // =======================================================
  // COLOR FIELD
  // =======================================================

  const colorField = (label, field, description) => (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        height: "100%",
        borderRadius: 2.5,
        borderColor: COLORS.border,
        bgcolor: "rgba(255,255,255,0.025)",
      }}
    >
      <Typography fontWeight={700} color={COLORS.accent} gutterBottom>
        {label}
      </Typography>

      {description && (
        <Typography
          variant="caption"
          display="block"
          sx={{ color: COLORS.muted, mb: 1.5 }}
        >
          {description}
        </Typography>
      )}

      <Stack direction="row" spacing={1.5} alignItems="center">
        <Box
          component="input"
          type="color"
          value={form[field]}
          onChange={(event) => handleColorChange(field, event.target.value)}
          sx={{
            width: 58,
            height: 48,
            p: 0.3,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 1.5,
            cursor: "pointer",
            bgcolor: COLORS.backgroundDark,
          }}
        />

        <TextField
          fullWidth
          size="small"
          value={form[field]}
          onChange={(event) => handleColorChange(field, event.target.value)}
          sx={fieldSx}
        />
      </Stack>
    </Paper>
  );

  // =======================================================
  // LOADING
  // =======================================================

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          gap: 2,
          bgcolor: COLORS.backgroundDark,
        }}
      >
        <KhmerOrnament size={90} />
        <CircularProgress sx={{ color: COLORS.secondary }} />
        <Typography sx={{ color: COLORS.accent }}>
          Loading Wedding Project...
        </Typography>
      </Box>
    );
  }

  // =======================================================
  // LOAD ERROR
  // =======================================================

  if (error && !form.groom_name && !form.bride_name) {
    return (
      <Box
        sx={{
          p: { xs: 2, md: 4 },
          bgcolor: COLORS.backgroundDark,
          minHeight: "100vh",
        }}
      >
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate("/admin/projects")}
          sx={{ color: COLORS.accent, mb: 3 }}
        >
          Back to Projects
        </Button>

        <Alert severity="error">{error}</Alert>

        <Button
          onClick={fetchProject}
          sx={{ mt: 2, color: COLORS.accent }}
        >
          Try Again
        </Button>
      </Box>
    );
  }

  // =======================================================
  // MAIN UI
  // =======================================================

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        position: "relative",
        overflow: "hidden",
        bgcolor: COLORS.backgroundDark,
        background: `
          radial-gradient(circle at 10% 10%, rgba(139,23,53,0.28), transparent 35%),
          radial-gradient(circle at 90% 85%, rgba(212,175,55,0.10), transparent 30%),
          linear-gradient(135deg, ${COLORS.backgroundDark}, ${COLORS.background}, #321321)
        `,
        p: { xs: 1.5, sm: 2.5, md: 4 },
      }}
    >
      <RoyalFrame />

      {/* BACK BUTTON */}

      <Box sx={{ maxWidth: 1250, mx: "auto", position: "relative", zIndex: 1 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate("/admin/projects")}
          disabled={saving || hasUploading}
          sx={{
            color: COLORS.accent,
            mb: 2.5,
            fontWeight: 700,
            "&:hover": {
              bgcolor: "rgba(212,175,55,0.08)",
            },
          }}
        >
          Back to Projects
        </Button>

        {/* MAIN CARD */}

        <Card
          elevation={0}
          sx={{
            position: "relative",
            overflow: "hidden",
            borderRadius: { xs: 2.5, md: 4 },
            border: `1px solid ${COLORS.border}`,
            background: "linear-gradient(145deg, #351522, #200B15)",
            boxShadow: "0 25px 80px rgba(0,0,0,0.4)",
          }}
        >
          <RoyalFrame />

          {/* HEADER */}

          <Box
            sx={{
              position: "relative",
              overflow: "hidden",
              p: { xs: 3, md: 5 },
              background: `
                radial-gradient(circle at 80% 30%, rgba(212,175,55,0.17), transparent 30%),
                linear-gradient(120deg, #4A1025, #781B36, #35101E)
              `,
              borderBottom: `1px solid ${COLORS.border}`,
            }}
          >
            <Box sx={{ position: "absolute", right: { xs: -15, md: 35 }, top: -22 }}>
              <KhmerOrnament size={160} opacity={0.25} />
            </Box>

            <Stack
              direction="row"
              spacing={2}
              alignItems="center"
              sx={{ position: "relative", zIndex: 1 }}
            >
              <Box
                sx={{
                  width: 58,
                  height: 58,
                  flexShrink: 0,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 2.5,
                  border: `1px solid ${COLORS.secondary}`,
                  bgcolor: "rgba(212,175,55,0.10)",
                }}
              >
                <WorkspacePremium sx={{ color: COLORS.secondary, fontSize: 34 }} />
              </Box>

              <Box>
                <Typography
                  variant="h4"
                  fontWeight={900}
                  sx={{
                    color: COLORS.text,
                    fontSize: { xs: "1.4rem", sm: "2rem" },
                    letterSpacing: 0.4,
                  }}
                >
                  Edit Wedding Project
                </Typography>

                <Typography
                  sx={{
                    color: COLORS.accent,
                    mt: 0.6,
                    fontSize: { xs: 12, sm: 14 },
                  }}
                >
                  Khmer Royal Luxury Invitation Management
                </Typography>

                <Chip
                  icon={<Celebration />}
                  label={`PROJECT ID: ${id}`}
                  size="small"
                  sx={{
                    mt: 1.3,
                    color: COLORS.accent,
                    border: `1px solid ${COLORS.border}`,
                    bgcolor: "rgba(0,0,0,0.18)",
                    "& .MuiChip-icon": { color: COLORS.secondary },
                  }}
                />
              </Box>
            </Stack>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                mt: 3,
                color: COLORS.accent,
              }}
            >
              <Favorite sx={{ fontSize: 15 }} />
              <Typography variant="caption" sx={{ letterSpacing: 2 }}>
                KHMER TRADITION • ROYAL ELEGANCE • TIMELESS LOVE
              </Typography>
            </Box>
          </Box>

          <CardContent sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
            {error && (
              <Alert severity="error" sx={{ mb: 2, whiteSpace: "pre-line" }}>
                {error}
              </Alert>
            )}

            {success && (
              <Alert severity="success" sx={{ mb: 2 }}>
                {success}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={3}>

                {/* COUPLE INFORMATION */}

                <Paper sx={sectionSx}>
                  {sectionTitle(
                    <Person />,
                    "Couple Information",
                    "Edit the names of the bride and groom."
                  )}

                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField
                        {...textFieldProps}
                        label="Groom Name"
                        name="groom_name"
                        value={form.groom_name}
                        required
                      />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField
                        {...textFieldProps}
                        label="Bride Name"
                        name="bride_name"
                        value={form.bride_name}
                        required
                      />
                    </Grid>
                  </Grid>
                </Paper>

                {/* WEDDING INFORMATION */}

                <Paper sx={sectionSx}>
                  {sectionTitle(
                    <Event />,
                    "Wedding Information",
                    "Edit the wedding date and ceremony time."
                  )}

                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField
                        {...textFieldProps}
                        label="Wedding Date"
                        name="wedding_date"
                        type="date"
                        value={form.wedding_date}
                        required
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField
                        {...textFieldProps}
                        label="Wedding Time"
                        name="wedding_time"
                        type="time"
                        value={form.wedding_time}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                  </Grid>
                </Paper>

                {/* LOCATION */}

                <Paper sx={sectionSx}>
                  {sectionTitle(
                    <LocationOn />,
                    "Wedding Location",
                    "Edit the venue and location details."
                  )}

                  <Stack spacing={2}>
                    <TextField
                      {...textFieldProps}
                      label="Wedding Venue"
                      name="venue"
                      value={form.venue}
                    />

                    <TextField
                      {...textFieldProps}
                      label="Full Address"
                      name="address"
                      value={form.address}
                      multiline
                      rows={2}
                    />

                    <TextField
                      {...textFieldProps}
                      label="Google Maps URL"
                      name="map_url"
                      value={form.map_url}
                      placeholder="https://maps.google.com/..."
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Public sx={{ color: COLORS.accent }} />
                          </InputAdornment>
                        ),
                      }}
                    />

                    <TextField
                      {...textFieldProps}
                      label="Contact Phone"
                      name="phone"
                      value={form.phone}
                    />
                  </Stack>
                </Paper>

                {/* INVITATION MESSAGE */}

                <Paper sx={sectionSx}>
                  {sectionTitle(
                    <Celebration />,
                    "Invitation Message",
                    "Edit the message for your wedding guests."
                  )}

                  <TextField
                    {...textFieldProps}
                    label="Wedding Invitation Message"
                    name="message"
                    value={form.message}
                    multiline
                    rows={4}
                  />
                </Paper>

                {/* COVER IMAGE */}

                <Paper sx={sectionSx}>
                  {sectionTitle(
                    <ImageIcon />,
                    "Wedding Cover Image",
                    "Upload a new image or keep the existing cover."
                  )}

                  <Button
                    component="label"
                    variant="outlined"
                    fullWidth
                    startIcon={
                      uploading.cover
                        ? <CircularProgress size={18} />
                        : <CloudUpload />
                    }
                    disabled={uploading.cover || saving}
                    sx={uploadButtonSx}
                  >
                    {uploading.cover ? "Uploading Cover..." : "Upload Cover Image"}

                    <input
                      hidden
                      type="file"
                      accept="image/*"
                      onChange={(event) =>
                        handleSingleImageUpload(event, "cover_image", "cover")
                      }
                    />
                  </Button>

                  {form.cover_image && (
                    <Box sx={{ mt: 2 }}>
                      <Box
                        component="img"
                        src={form.cover_image}
                        alt="Wedding cover preview"
                        sx={imagePreviewSx}
                      />

                      <Button
                        color="error"
                        size="small"
                        startIcon={<Delete />}
                        onClick={() => removeImage("cover_image")}
                        sx={{ mt: 1 }}
                      >
                        Remove Cover Image
                      </Button>
                    </Box>
                  )}
                </Paper>

                {/* BACKGROUND IMAGE */}

                <Paper sx={sectionSx}>
                  {sectionTitle(
                    <ImageIcon />,
                    "Wedding Background Image",
                    "Upload a background image for your invitation."
                  )}

                  <Button
                    component="label"
                    variant="outlined"
                    fullWidth
                    startIcon={
                      uploading.background
                        ? <CircularProgress size={18} />
                        : <CloudUpload />
                    }
                    disabled={uploading.background || saving}
                    sx={uploadButtonSx}
                  >
                    {uploading.background
                      ? "Uploading Background..."
                      : "Upload Background Image"}

                    <input
                      hidden
                      type="file"
                      accept="image/*"
                      onChange={(event) =>
                        handleSingleImageUpload(event, "background_image", "background")
                      }
                    />
                  </Button>

                  {form.background_image && (
                    <Box sx={{ mt: 2 }}>
                      <Box
                        component="img"
                        src={form.background_image}
                        alt="Wedding background preview"
                        sx={imagePreviewSx}
                      />

                      <Button
                        color="error"
                        size="small"
                        startIcon={<Delete />}
                        onClick={() => removeImage("background_image")}
                        sx={{ mt: 1 }}
                      >
                        Remove Background Image
                      </Button>
                    </Box>
                  )}
                </Paper>

                {/* GALLERY */}

                <Paper sx={sectionSx}>
                  {sectionTitle(
                    <Collections />,
                    "Wedding Gallery",
                    "Add, remove or edit captions. Maximum 20 images."
                  )}

                  <Button
                    component="label"
                    variant="outlined"
                    fullWidth
                    startIcon={
                      uploading.gallery
                        ? <CircularProgress size={18} />
                        : <CloudUpload />
                    }
                    disabled={uploading.gallery || saving}
                    sx={uploadButtonSx}
                  >
                    {uploading.gallery ? "Uploading Gallery..." : "Upload Gallery Images"}

                    <input
                      hidden
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleGalleryUpload}
                    />
                  </Button>

                  {form.gallery.length > 0 ? (
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                      {form.gallery.map((image, index) => (
                        <Grid
                          size={{ xs: 12, sm: 6, md: 4 }}
                          key={`${image.image_url}-${index}`}
                        >
                          <Paper
                            variant="outlined"
                            sx={{
                              p: 1.2,
                              borderRadius: 2.5,
                              borderColor: COLORS.border,
                              bgcolor: "rgba(255,255,255,0.025)",
                            }}
                          >
                            <Box
                              component="img"
                              src={image.image_url}
                              alt={`Gallery ${index + 1}`}
                              sx={{
                                width: "100%",
                                height: 165,
                                objectFit: "cover",
                                borderRadius: 1.5,
                              }}
                            />

                            <TextField
                              fullWidth
                              size="small"
                              label="Image Caption"
                              value={image.caption}
                              onChange={(event) =>
                                handleGalleryCaption(index, event.target.value)
                              }
                              sx={{ ...fieldSx, mt: 1 }}
                            />

                            <Stack
                              direction="row"
                              justifyContent="space-between"
                              alignItems="center"
                              sx={{ mt: 1 }}
                            >
                              <Chip
                                size="small"
                                label={`Image ${index + 1}`}
                                sx={{
                                  color: COLORS.accent,
                                  border: `1px solid ${COLORS.border}`,
                                  bgcolor: "rgba(212,175,55,0.08)",
                                }}
                              />

                              <IconButton
                                color="error"
                                onClick={() => removeGalleryImage(index)}
                                aria-label="Remove gallery image"
                              >
                                <Delete />
                              </IconButton>
                            </Stack>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  ) : (
                    <Typography variant="body2" sx={{ mt: 2, color: COLORS.muted }}>
                      No gallery images. Upload images to add them.
                    </Typography>
                  )}
                </Paper>

                {/* BACKGROUND COLOR */}

                <Paper sx={sectionSx}>
                  {sectionTitle(
                    <Palette />,
                    "Background Color",
                    "Choose the main background color for this wedding."
                  )}

                  <Grid container spacing={2}>
                    {backgroundColors.map((color) => (
                      <Grid size={{ xs: 6, sm: 4, md: 3 }} key={color.value}>
                        <Paper
                          onClick={() =>
                            setForm((previous) => ({
                              ...previous,
                              background_color: color.value,
                            }))
                          }
                          sx={{
                            p: 1.2,
                            cursor: "pointer",
                            borderRadius: 2,
                            border:
                              form.background_color === color.value
                                ? `2px solid ${COLORS.secondary}`
                                : `1px solid ${COLORS.border}`,
                            bgcolor: "rgba(255,255,255,0.035)",
                            transition: "0.2s",
                            "&:hover": {
                              borderColor: COLORS.accent,
                              transform: "translateY(-2px)",
                            },
                          }}
                        >
                          <Box
                            sx={{
                              height: 48,
                              bgcolor: color.value,
                              borderRadius: 1.5,
                              border: "1px solid rgba(255,255,255,0.2)",
                            }}
                          />

                          <Typography
                            variant="body2"
                            fontWeight={700}
                            sx={{ mt: 1, color: COLORS.text }}
                          >
                            {color.name}
                          </Typography>

                          <Typography variant="caption" sx={{ color: COLORS.muted }}>
                            {color.value}
                          </Typography>

                          {form.background_color === color.value && (
                            <Chip
                              icon={<CheckCircle />}
                              label="Selected"
                              size="small"
                              sx={{
                                mt: 0.5,
                                color: COLORS.accent,
                                border: `1px solid ${COLORS.border}`,
                                bgcolor: "rgba(212,175,55,0.08)",
                                "& .MuiChip-icon": { color: COLORS.secondary },
                              }}
                            />
                          )}
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>

                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    alignItems="center"
                    sx={{ mt: 2 }}
                  >
                    <TextField
                      label="Custom Background Color"
                      type="color"
                      value={form.background_color}
                      onChange={(event) =>
                        handleColorChange("background_color", event.target.value)
                      }
                      sx={{ ...fieldSx, width: { xs: "100%", sm: 180 } }}
                    />

                    <Box
                      sx={{
                        flex: 1,
                        width: "100%",
                        p: 2,
                        borderRadius: 2,
                        bgcolor: form.background_color,
                        color: [
                          "#F5F0E6",
                          "#E8D5B5",
                          "#FFFFFF",
                          "#E8BFC3",
                        ].includes(form.background_color)
                          ? "#333"
                          : "#fff",
                        border: `1px solid ${COLORS.border}`,
                      }}
                    >
                      <Typography fontWeight={700}>Background Preview</Typography>
                      <Typography variant="body2">{form.background_color}</Typography>
                    </Box>
                  </Stack>
                </Paper>

                {/* INVITATION DESIGN STUDIO */}

                <Paper sx={sectionSx}>
                  {sectionTitle(
                    <Palette />,
                    "Invitation Design Studio",
                    "Customize text, Khmer gold ornaments, borders, cards and overlay."
                  )}

                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      {colorField("Text Color", "text_color", "Main invitation text color.")}
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                      {colorField("Gold / Accent Color", "accent_color", "Headings, Khmer gold ornaments and highlights.")}
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                      {colorField("Khmer Border Color", "border_color", "Decorative frames and section borders.")}
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                      {colorField("Card Background Color", "card_background_color", "Background color of invitation cards.")}
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                      {colorField("Overlay Color", "overlay_color", "Color displayed over the background image.")}
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Paper
                        variant="outlined"
                        sx={{
                          p: 2,
                          height: "100%",
                          borderRadius: 2,
                          borderColor: COLORS.border,
                          bgcolor: "rgba(255,255,255,0.025)",
                        }}
                      >
                        <Typography fontWeight={700} color={COLORS.accent} gutterBottom>
                          Background Overlay Opacity
                        </Typography>

                        <Typography variant="caption" sx={{ color: COLORS.muted }}>
                          Control how dark or transparent the background looks.
                        </Typography>

                        <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 2 }}>
                          <Box sx={{ flex: 1 }}>
                            <input
                              type="range"
                              min="0"
                              max="1"
                              step="0.05"
                              value={form.overlay_opacity}
                              onChange={(event) =>
                                setForm((previous) => ({
                                  ...previous,
                                  overlay_opacity: Number(event.target.value),
                                }))
                              }
                              style={{
                                width: "100%",
                                accentColor: COLORS.secondary,
                              }}
                            />
                          </Box>

                          <Chip
                            label={`${Math.round(form.overlay_opacity * 100)}%`}
                            sx={{
                              color: COLORS.accent,
                              border: `1px solid ${COLORS.border}`,
                              bgcolor: "rgba(212,175,55,0.08)",
                            }}
                          />
                        </Stack>
                      </Paper>
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        select
                        label="Background Position"
                        name="background_position"
                        value={form.background_position}
                        onChange={handleChange}
                        sx={fieldSx}
                      >
                        <MenuItem value="center center">Center</MenuItem>
                        <MenuItem value="center top">Top Center</MenuItem>
                        <MenuItem value="center bottom">Bottom Center</MenuItem>
                        <MenuItem value="left center">Left</MenuItem>
                        <MenuItem value="right center">Right</MenuItem>
                        <MenuItem value="left top">Top Left</MenuItem>
                        <MenuItem value="right top">Top Right</MenuItem>
                        <MenuItem value="left bottom">Bottom Left</MenuItem>
                        <MenuItem value="right bottom">Bottom Right</MenuItem>
                      </TextField>
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        select
                        label="Background Image Size"
                        name="background_size"
                        value={form.background_size}
                        onChange={handleChange}
                        sx={fieldSx}
                      >
                        <MenuItem value="cover">Cover</MenuItem>
                        <MenuItem value="contain">Contain</MenuItem>
                        <MenuItem value="auto">Original Size</MenuItem>
                      </TextField>
                    </Grid>
                  </Grid>
                </Paper>

                {/* LIVE PREVIEW */}

                <Paper sx={sectionSx}>
                  {sectionTitle(
                    <Visibility />,
                    "Live Invitation Preview",
                    "See how your selected colors and background look before saving."
                  )}

                  <Box
                    sx={{
                      minHeight: 420,
                      position: "relative",
                      overflow: "hidden",
                      borderRadius: 3,
                      border: `3px solid ${form.border_color}`,
                      backgroundColor: form.background_color,
                      backgroundImage: form.background_image
                        ? `linear-gradient(rgba(${parseInt(form.overlay_color.slice(1, 3), 16)},${parseInt(form.overlay_color.slice(3, 5), 16)},${parseInt(form.overlay_color.slice(5, 7), 16)},${form.overlay_opacity}), rgba(${parseInt(form.overlay_color.slice(1, 3), 16)},${parseInt(form.overlay_color.slice(3, 5), 16)},${parseInt(form.overlay_color.slice(5, 7), 16)},${form.overlay_opacity})), url("${form.background_image}")`
                        : "none",
                      backgroundSize: form.background_size,
                      backgroundPosition: form.background_position,
                      backgroundRepeat: "no-repeat",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      p: { xs: 2, sm: 4 },
                    }}
                  >
                    <Box
                      sx={{
                        width: "100%",
                        maxWidth: 500,
                        position: "relative",
                        textAlign: "center",
                        border: `1px solid ${form.border_color}`,
                        borderRadius: 2,
                        p: { xs: 2.5, sm: 4 },
                        backgroundColor: `${form.card_background_color}DD`,
                        boxShadow: "0 15px 50px rgba(0,0,0,0.35)",
                      }}
                    >
                      <Box sx={{ display: "flex", justifyContent: "center", mb: 1 }}>
                        <KhmerOrnament size={75} />
                      </Box>

                      <Typography
                        sx={{
                          color: form.accent_color,
                          fontFamily: "'Moul', serif",
                          fontSize: { xs: 17, sm: 22 },
                          fontWeight: 700,
                          mb: 2,
                        }}
                      >
                        សិរីមង្គលអាពាហ៍ពិពាហ៍
                      </Typography>

                      <Typography
                        sx={{
                          color: form.text_color,
                          mb: 2,
                          letterSpacing: 3,
                          fontSize: 12,
                        }}
                      >
                        WEDDING INVITATION
                      </Typography>

                      <Typography
                        sx={{
                          color: form.accent_color,
                          fontFamily: "'Playfair Display', serif",
                          fontSize: { xs: 25, sm: 34 },
                          fontWeight: 700,
                        }}
                      >
                        {form.groom_name || "Groom Name"}
                      </Typography>

                      <Typography sx={{ color: form.text_color, fontSize: 24, my: 1 }}>
                        &
                      </Typography>

                      <Typography
                        sx={{
                          color: form.accent_color,
                          fontFamily: "'Playfair Display', serif",
                          fontSize: { xs: 25, sm: 34 },
                          fontWeight: 700,
                        }}
                      >
                        {form.bride_name || "Bride Name"}
                      </Typography>

                      <Box
                        sx={{
                          width: "65%",
                          height: 1,
                          bgcolor: form.border_color,
                          mx: "auto",
                          my: 2,
                        }}
                      />

                      <Typography sx={{ color: form.text_color }}>
                        {form.wedding_date || "Wedding Date"}
                      </Typography>

                      <Typography sx={{ color: form.text_color, mt: 1 }}>
                        {form.wedding_time || "Wedding Time"}
                      </Typography>

                      <Typography sx={{ color: form.text_color, mt: 1 }}>
                        {form.venue || "Wedding Venue"}
                      </Typography>

                      <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
                        <KhmerOrnament size={55} />
                      </Box>
                    </Box>
                  </Box>

                  <Typography
                    variant="caption"
                    sx={{ display: "block", mt: 1, color: COLORS.muted }}
                  >
                    This is an Admin preview. Save Changes to store these settings.
                  </Typography>
                </Paper>

                {/* MUSIC AND VIDEO */}

                <Paper sx={sectionSx}>
                  {sectionTitle(
                    <MusicNote />,
                    "Wedding Music & Video",
                    "Edit background music and video URLs."
                  )}

                  <Stack spacing={2}>
                    <TextField
                      {...textFieldProps}
                      label="Background Music URL"
                      name="music_url"
                      value={form.music_url}
                      placeholder="/media/khmer-wedding-music.mp3"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <MusicNote sx={{ color: COLORS.accent }} />
                          </InputAdornment>
                        ),
                      }}
                    />

                    <TextField
                      {...textFieldProps}
                      label="Background Video URL"
                      name="video_url"
                      value={form.video_url}
                      placeholder="/media/wedding-background.mp4"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Videocam sx={{ color: COLORS.accent }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Stack>
                </Paper>

                {/* DESIGN AND STATUS */}

                <Paper sx={sectionSx}>
                  {sectionTitle(
                    <Public />,
                    "Invitation Settings",
                    "Choose the invitation design and publication status."
                  )}

                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField
                        {...textFieldProps}
                        select
                        label="Invitation Design"
                        name="design"
                        value={form.design}
                      >
                        <MenuItem value="khmer">Traditional Khmer Kbach</MenuItem>
                        <MenuItem value="luxury">Khmer Royal Luxury</MenuItem>
                        <MenuItem value="modern">Modern Wedding</MenuItem>
                      </TextField>
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField
                        {...textFieldProps}
                        select
                        label="Project Status"
                        name="status"
                        value={form.status}
                      >
                        <MenuItem value="draft">Draft</MenuItem>
                        <MenuItem value="published">Published</MenuItem>
                      </TextField>
                    </Grid>
                  </Grid>
                </Paper>

                {/* INVITATION URL */}

                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: 2.5,
                    border: `1px solid ${COLORS.border}`,
                    background: "linear-gradient(120deg, rgba(139,23,53,0.25), rgba(212,175,55,0.06))",
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Public sx={{ color: COLORS.secondary }} />
                    <Typography fontWeight={800} color={COLORS.accent}>
                      Invitation URL
                    </Typography>
                  </Stack>

                  <Typography variant="body2" sx={{ mt: 0.8, color: COLORS.muted }}>
                    Your existing invitation URL will remain unchanged when you update this project.
                  </Typography>

                  {form.status === "draft" && (
                    <Alert severity="info" sx={{ mt: 2 }}>
                      This project will remain private until it is published.
                    </Alert>
                  )}
                </Paper>

                {/* ACTION BUTTONS */}

                <Stack
                  direction={{ xs: "column-reverse", sm: "row" }}
                  spacing={2}
                  justifyContent="flex-end"
                  sx={{ pt: 1 }}
                >
                  <Button
                    variant="outlined"
                    onClick={() => navigate("/admin/projects")}
                    disabled={saving || hasUploading}
                    sx={{
                      color: COLORS.accent,
                      borderColor: COLORS.secondary,
                      px: 4,
                      py: 1.4,
                      borderRadius: 2,
                      fontWeight: 700,
                      "&:hover": {
                        borderColor: COLORS.accent,
                        bgcolor: "rgba(212,175,55,0.08)",
                      },
                    }}
                  >
                    Cancel
                  </Button>

                  <Button
                    type="submit"
                    variant="contained"
                    disabled={saving || hasUploading}
                    startIcon={
                      saving || hasUploading ? (
                        <CircularProgress size={20} color="inherit" />
                      ) : (
                        <Save />
                      )
                    }
                    sx={{
                      color: "#24100F",
                      background: `linear-gradient(135deg, ${COLORS.secondary}, ${COLORS.accent})`,
                      px: 4,
                      py: 1.4,
                      borderRadius: 2,
                      fontWeight: 900,
                      boxShadow: "0 5px 20px rgba(212,175,55,0.2)",
                      "&:hover": {
                        background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.secondary})`,
                        boxShadow: "0 8px 25px rgba(212,175,55,0.3)",
                      },
                    }}
                  >
                    {saving
                      ? "Saving Changes..."
                      : hasUploading
                        ? "Uploading Images..."
                        : "Save Changes"}
                  </Button>
                </Stack>
              </Stack>
            </Box>
          </CardContent>
        </Card>

        <Box
          sx={{
            textAlign: "center",
            py: 3,
            color: COLORS.muted,
          }}
        >
          <Typography variant="caption" sx={{ letterSpacing: 1.5 }}>
            KHMER ROYAL WEDDING SYSTEM • DESIGNED WITH LOVE
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
