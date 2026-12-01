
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
} from "@mui/icons-material";

import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import { uploadToCloudinary } from "../utils/cloudinary";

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

  // Background
  background_color: "#21121F",
  background_position: "center center",
  background_size: "cover",

  // Design colors
  text_color: "#F5F0E6",
  accent_color: "#D4AF37",
  border_color: "#C5A880",
  card_background_color: "#392635",

  // Overlay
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

    background_color:
      merged.background_color || "#21121F",

    text_color:
      merged.text_color || "#F5F0E6",

    accent_color:
      merged.accent_color || "#D4AF37",

    border_color:
      merged.border_color || "#C5A880",

    card_background_color:
      merged.card_background_color || "#392635",

    overlay_color:
      merged.overlay_color || "#190D18",

    overlay_opacity:
      Number(merged.overlay_opacity ?? 0.55),

    background_position:
      merged.background_position || "center center",

    background_size:
      merged.background_size || "cover",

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
      // IMPORTANT:
      // Backend detail route is /projects/id/{project_id}
      const response = await api.get(`/projects/id/${id}`);

      setForm(normalizeProject(response.data));
    } catch (err) {
      console.error("Load project error:", err);

      setError(
        getErrorMessage(
          err,
          "Unable to load wedding project."
        )
      );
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

  // =======================================================
  // COLOR CHANGE
  // =======================================================

  const handleColorChange = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value.toUpperCase(),
    }));
  };

  // =======================================================
  // IMAGE UPLOAD
  // =======================================================

  const handleSingleImageUpload = async (
    event,
    field,
    uploadKey
  ) => {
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

      setError(
        err.message || "Image upload failed."
      );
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
    const files = Array.from(
      event.target.files || []
    );

    event.target.value = "";

    if (!files.length) return;

    if (form.gallery.length + files.length > 20) {
      setError(
        "You can upload a maximum of 20 gallery images."
      );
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
          sort_order:
            form.gallery.length + uploadedImages.length,
        });
      }

      setForm((previous) => ({
        ...previous,
        gallery: [
          ...previous.gallery,
          ...uploadedImages,
        ],
      }));

      setSuccess(
        `${uploadedImages.length} gallery image(s) uploaded.`
      );
    } catch (err) {
      console.error("Gallery upload error:", err);

      setError(
        err.message || "Gallery upload failed."
      );
    } finally {
      setUploading((previous) => ({
        ...previous,
        gallery: false,
      }));
    }
  };

  // =======================================================
  // REMOVE GALLERY IMAGE
  // =======================================================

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

  // =======================================================
  // GALLERY CAPTION
  // =======================================================

  const handleGalleryCaption = (index, caption) => {
    setForm((previous) => ({
      ...previous,

      gallery: previous.gallery.map((image, i) =>
        i === index
          ? { ...image, caption }
          : image
      ),
    }));
  };

  // =======================================================
  // REMOVE IMAGE
  // =======================================================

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
      setError(
        "Please wait until all images finish uploading."
      );
      return;
    }

    setSaving(true);

    try {
      const payload = {
        // Couple
        groom_name: form.groom_name.trim(),
        bride_name: form.bride_name.trim(),

        // Wedding
        wedding_date: form.wedding_date,
        wedding_time: form.wedding_time || "17:00",

        // Location
        venue: form.venue.trim(),
        address: form.address.trim(),
        map_url: form.map_url.trim(),
        phone: form.phone.trim(),

        // Message
        message: form.message.trim(),

        // Images
        cover_image: form.cover_image,
        background_image: form.background_image,

        // Background
        background_color: form.background_color,
        background_position: form.background_position,
        background_size: form.background_size,

        // Design colors
        text_color: form.text_color,
        accent_color: form.accent_color,
        border_color: form.border_color,
        card_background_color:
          form.card_background_color,

        // Overlay
        overlay_color: form.overlay_color,
        overlay_opacity: Number(form.overlay_opacity),

        // Gallery
        gallery: form.gallery.map((image, index) => ({
          image_url: image.image_url,
          caption: image.caption || "",
          sort_order: index,
        })),

        // Music and video
        music_url: form.music_url.trim(),
        video_url: form.video_url.trim(),

        // Invitation settings
        design: form.design,
        status: form.status,
      };

      await api.put(
        `/projects/${id}`,
        payload
      );

      setSuccess(
        "Wedding project updated successfully."
      );

      navigate("/admin/projects", {
        replace: true,

        state: {
          updated: true,
          projectId: id,
        },
      });
    } catch (err) {
      console.error("Update project error:", err);

      setError(
        getErrorMessage(
          err,
          "Unable to update wedding project."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  // =======================================================
  // COMMON UI
  // =======================================================

  const sectionTitle = (
    icon,
    title,
    description
  ) => (
    <Box sx={{ mb: 2 }}>
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
      >
        {icon}

        <Typography
          variant="h6"
          fontWeight={700}
          color="#6d343b"
        >
          {title}
        </Typography>
      </Stack>

      {description && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.5 }}
        >
          {description}
        </Typography>
      )}
    </Box>
  );

  const fieldSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 2,
      bgcolor: "#fff",
    },
  };

  const textFieldProps = {
    fullWidth: true,
    sx: fieldSx,
    onChange: handleChange,
  };

  const uploadButtonSx = {
    borderColor: "#a67c45",
    color: "#6d343b",
    borderRadius: 2,
    py: 1.2,

    "&:hover": {
      borderColor: "#6d343b",
      bgcolor: "#f8f1e6",
    },
  };

  const imagePreviewSx = {
    width: "100%",
    height: 190,
    objectFit: "cover",
    borderRadius: 2,
    border: "1px solid #eadcc8",
    display: "block",
  };

  // =======================================================
  // COLOR FIELD COMPONENT
  // =======================================================

  const colorField = (
    label,
    field,
    description
  ) => (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        borderRadius: 2,
        height: "100%",
      }}
    >
      <Typography
        fontWeight={700}
        color="#6d343b"
        gutterBottom
      >
        {label}
      </Typography>

      {description && (
        <Typography
          variant="caption"
          color="text.secondary"
          display="block"
          sx={{ mb: 1 }}
        >
          {description}
        </Typography>
      )}

      <Stack
        direction="row"
        spacing={1.5}
        alignItems="center"
      >
        <Box
          component="input"
          type="color"
          value={form[field]}
          onChange={(event) =>
            handleColorChange(field, event.target.value)
          }
          sx={{
            width: 58,
            height: 48,
            p: 0.3,
            border: "1px solid #ddd",
            borderRadius: 1.5,
            cursor: "pointer",
            bgcolor: "#fff",
          }}
        />

        <TextField
          fullWidth
          size="small"
          value={form[field]}
          onChange={(event) =>
            handleColorChange(field, event.target.value)
          }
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
          minHeight: "70vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          bgcolor: "#f8f5f0",
        }}
      >
        <CircularProgress
          sx={{ color: "#a67c45" }}
        />
      </Box>
    );
  }

  // =======================================================
  // LOAD ERROR
  // =======================================================

  if (
    error &&
    !form.groom_name &&
    !form.bride_name
  ) {
    return (
      <Box
        sx={{
          p: { xs: 2, md: 4 },
          bgcolor: "#f8f5f0",
          minHeight: "100vh",
        }}
      >
        <Button
          startIcon={<ArrowBack />}
          onClick={() =>
            navigate("/admin/projects")
          }
          sx={{
            color: "#8b5e3c",
            mb: 3,
          }}
        >
          Back to Projects
        </Button>

        <Alert severity="error">
          {error}
        </Alert>

        <Button
          onClick={fetchProject}
          sx={{ mt: 2 }}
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
        bgcolor: "#f8f5f0",
        p: { xs: 2, md: 4 },
      }}
    >
      {/* BACK BUTTON */}

      <Button
        startIcon={<ArrowBack />}
        onClick={() =>
          navigate("/admin/projects")
        }
        disabled={saving || hasUploading}
        sx={{
          color: "#8b5e3c",
          mb: 3,
          fontWeight: 600,
        }}
      >
        Back to Projects
      </Button>

      <Card
        elevation={0}
        sx={{
          maxWidth: 1100,
          mx: "auto",
          borderRadius: 3,
          border: "1px solid #eadcc8",
          overflow: "hidden",
        }}
      >
        {/* HEADER */}

        <Box
          sx={{
            background:
              "linear-gradient(120deg,#51262c,#8b5e3c)",
            color: "#fff",
            p: { xs: 3, md: 4 },
          }}
        >
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
          >
            <Celebration
              sx={{
                fontSize: 42,
                color: "#e5c27b",
              }}
            />

            <Box>
              <Typography
                variant="h4"
                fontWeight={700}
                sx={{
                  fontSize: {
                    xs: "1.5rem",
                    md: "2rem",
                  },
                }}
              >
                Edit Wedding Project
              </Typography>

              <Typography
                sx={{
                  color: "#f4dfc1",
                  mt: 0.5,
                }}
              >
                Customize your Khmer wedding invitation website.
              </Typography>

              <Typography
                variant="caption"
                sx={{ color: "#f4dfc1" }}
              >
                Project ID: {id}
              </Typography>
            </Box>
          </Stack>
        </Box>

        <CardContent
          sx={{
            p: { xs: 2, md: 4 },
          }}
        >
          {error && (
            <Alert
              severity="error"
              sx={{
                mb: 2,
                whiteSpace: "pre-line",
              }}
            >
              {error}
            </Alert>
          )}

          {success && (
            <Alert
              severity="success"
              sx={{ mb: 2 }}
            >
              {success}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleSubmit}
          >
            <Stack spacing={4}>

              {/* =========================================
                  COUPLE INFORMATION
              ========================================= */}

              <Box>
                {sectionTitle(
                  <Person sx={{ color: "#a67c45" }} />,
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
              </Box>

              <Divider />

              {/* =========================================
                  WEDDING INFORMATION
              ========================================= */}

              <Box>
                {sectionTitle(
                  <Event sx={{ color: "#a67c45" }} />,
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
                      InputLabelProps={{
                        shrink: true,
                      }}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      {...textFieldProps}
                      label="Wedding Time"
                      name="wedding_time"
                      type="time"
                      value={form.wedding_time}
                      InputLabelProps={{
                        shrink: true,
                      }}
                    />
                  </Grid>
                </Grid>
              </Box>

              <Divider />

              {/* =========================================
                  LOCATION
              ========================================= */}

              <Box>
                {sectionTitle(
                  <LocationOn sx={{ color: "#a67c45" }} />,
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
                          <Public sx={{ color: "#a67c45" }} />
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
              </Box>

              <Divider />

              {/* =========================================
                  INVITATION MESSAGE
              ========================================= */}

              <Box>
                {sectionTitle(
                  <Celebration sx={{ color: "#a67c45" }} />,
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
              </Box>

              <Divider />

              {/* =========================================
                  COVER IMAGE
              ========================================= */}

              <Box>
                {sectionTitle(
                  <ImageIcon sx={{ color: "#a67c45" }} />,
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
                  {uploading.cover
                    ? "Uploading Cover..."
                    : "Upload Cover Image"}

                  <input
                    hidden
                    type="file"
                    accept="image/*"
                    onChange={(event) =>
                      handleSingleImageUpload(
                        event,
                        "cover_image",
                        "cover"
                      )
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
                      onClick={() =>
                        removeImage("cover_image")
                      }
                      sx={{ mt: 1 }}
                    >
                      Remove Cover Image
                    </Button>
                  </Box>
                )}
              </Box>

              <Divider />

              {/* =========================================
                  BACKGROUND IMAGE
              ========================================= */}

              <Box>
                {sectionTitle(
                  <ImageIcon sx={{ color: "#a67c45" }} />,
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
                  disabled={
                    uploading.background || saving
                  }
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
                      handleSingleImageUpload(
                        event,
                        "background_image",
                        "background"
                      )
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
                      onClick={() =>
                        removeImage("background_image")
                      }
                      sx={{ mt: 1 }}
                    >
                      Remove Background Image
                    </Button>
                  </Box>
                )}
              </Box>

              <Divider />

              {/* =========================================
                  GALLERY
              ========================================= */}

              <Box>
                {sectionTitle(
                  <Collections sx={{ color: "#a67c45" }} />,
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
                  {uploading.gallery
                    ? "Uploading Gallery..."
                    : "Upload Gallery Images"}

                  <input
                    hidden
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleGalleryUpload}
                  />
                </Button>

                {form.gallery.length > 0 && (
                  <Grid
                    container
                    spacing={2}
                    sx={{ mt: 1 }}
                  >
                    {form.gallery.map((image, index) => (
                      <Grid
                        size={{ xs: 12, sm: 6, md: 4 }}
                        key={`${image.image_url}-${index}`}
                      >
                        <Paper
                          variant="outlined"
                          sx={{
                            p: 1.2,
                            borderRadius: 2,
                          }}
                        >
                          <Box
                            component="img"
                            src={image.image_url}
                            alt={`Gallery ${index + 1}`}
                            sx={{
                              width: "100%",
                              height: 150,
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
                              handleGalleryCaption(
                                index,
                                event.target.value
                              )
                            }
                            sx={{ mt: 1 }}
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
                            />

                            <IconButton
                              color="error"
                              onClick={() =>
                                removeGalleryImage(index)
                              }
                              aria-label="Remove gallery image"
                            >
                              <Delete />
                            </IconButton>
                          </Stack>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                )}

                {form.gallery.length === 0 && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 2 }}
                  >
                    No gallery images. Upload images to add them.
                  </Typography>
                )}
              </Box>

              <Divider />

              {/* =========================================
                  BACKGROUND COLOR
              ========================================= */}

              <Box>
                {sectionTitle(
                  <Palette sx={{ color: "#a67c45" }} />,
                  "Background Color",
                  "Choose the main background color for this wedding."
                )}

                <Grid container spacing={2}>
                  {backgroundColors.map((color) => (
                    <Grid
                      size={{ xs: 6, sm: 4, md: 3 }}
                      key={color.value}
                    >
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
                              ? "2px solid #a67c45"
                              : "1px solid #eadcc8",

                          bgcolor: "#fff",

                          "&:hover": {
                            borderColor: "#a67c45",
                          },
                        }}
                      >
                        <Box
                          sx={{
                            height: 42,
                            bgcolor: color.value,
                            borderRadius: 1.5,
                            border: "1px solid #ddd",
                          }}
                        />

                        <Typography
                          variant="body2"
                          fontWeight={600}
                          sx={{ mt: 1 }}
                        >
                          {color.name}
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          {color.value}
                        </Typography>

                        {form.background_color === color.value && (
                          <Chip
                            label="Selected"
                            size="small"
                            color="success"
                            sx={{ mt: 0.5 }}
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
                      handleColorChange(
                        "background_color",
                        event.target.value
                      )
                    }
                    sx={{ width: 180 }}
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
                      border: "1px solid #ddd",
                    }}
                  >
                    <Typography fontWeight={700}>
                      Background Preview
                    </Typography>

                    <Typography variant="body2">
                      {form.background_color}
                    </Typography>
                  </Box>
                </Stack>
              </Box>

              <Divider />

              {/* =========================================
                  INVITATION DESIGN STUDIO
              ========================================= */}

              <Box>
                {sectionTitle(
                  <Palette sx={{ color: "#a67c45" }} />,
                  "Invitation Design Studio",
                  "Customize text, Khmer gold ornaments, borders, cards and overlay."
                )}

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    {colorField(
                      "Text Color",
                      "text_color",
                      "Main invitation text color."
                    )}
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    {colorField(
                      "Gold / Accent Color",
                      "accent_color",
                      "Headings, Khmer gold ornaments and highlights."
                    )}
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    {colorField(
                      "Khmer Border Color",
                      "border_color",
                      "Decorative frames and section borders."
                    )}
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    {colorField(
                      "Card Background Color",
                      "card_background_color",
                      "Background color of invitation cards."
                    )}
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    {colorField(
                      "Overlay Color",
                      "overlay_color",
                      "Color displayed over the background image."
                    )}
                  </Grid>

                  {/* OVERLAY OPACITY */}

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        height: "100%",
                      }}
                    >
                      <Typography
                        fontWeight={700}
                        color="#6d343b"
                        gutterBottom
                      >
                        Background Overlay Opacity
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Control how dark or transparent the background looks.
                      </Typography>

                      <Stack
                        direction="row"
                        spacing={2}
                        alignItems="center"
                        sx={{ mt: 2 }}
                      >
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
                                overlay_opacity: Number(
                                  event.target.value
                                ),
                              }))
                            }
                            style={{
                              width: "100%",
                              accentColor: "#a67c45",
                            }}
                          />
                        </Box>

                        <Chip
                          label={`${Math.round(
                            form.overlay_opacity * 100
                          )}%`}
                          color="primary"
                        />
                      </Stack>
                    </Paper>
                  </Grid>

                  {/* BACKGROUND POSITION */}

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
                      <MenuItem value="center center">
                        Center
                      </MenuItem>

                      <MenuItem value="center top">
                        Top Center
                      </MenuItem>

                      <MenuItem value="center bottom">
                        Bottom Center
                      </MenuItem>

                      <MenuItem value="left center">
                        Left
                      </MenuItem>

                      <MenuItem value="right center">
                        Right
                      </MenuItem>

                      <MenuItem value="left top">
                        Top Left
                      </MenuItem>

                      <MenuItem value="right top">
                        Top Right
                      </MenuItem>

                      <MenuItem value="left bottom">
                        Bottom Left
                      </MenuItem>

                      <MenuItem value="right bottom">
                        Bottom Right
                      </MenuItem>
                    </TextField>
                  </Grid>

                  {/* BACKGROUND SIZE */}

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
                      <MenuItem value="cover">
                        Cover
                      </MenuItem>

                      <MenuItem value="contain">
                        Contain
                      </MenuItem>

                      <MenuItem value="auto">
                        Original Size
                      </MenuItem>
                    </TextField>
                  </Grid>
                </Grid>
              </Box>

              <Divider />

              {/* =========================================
                  LIVE PREVIEW
              ========================================= */}

              <Box>
                {sectionTitle(
                  <Visibility sx={{ color: "#a67c45" }} />,
                  "Live Invitation Preview",
                  "See how your selected colors and background look before saving."
                )}

                <Box
                  sx={{
                    minHeight: 390,
                    position: "relative",
                    overflow: "hidden",
                    borderRadius: 3,

                    border: `3px solid ${form.border_color}`,

                    backgroundColor: form.background_color,

                    backgroundImage: form.background_image
                      ? `linear-gradient(
                          rgba(
                            ${parseInt(form.overlay_color.slice(1, 3), 16)},
                            ${parseInt(form.overlay_color.slice(3, 5), 16)},
                            ${parseInt(form.overlay_color.slice(5, 7), 16)},
                            ${form.overlay_opacity}
                          ),
                          rgba(
                            ${parseInt(form.overlay_color.slice(1, 3), 16)},
                            ${parseInt(form.overlay_color.slice(3, 5), 16)},
                            ${parseInt(form.overlay_color.slice(5, 7), 16)},
                            ${form.overlay_opacity}
                          )
                        ), url("${form.background_image}")`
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
                      maxWidth: 480,
                      textAlign: "center",

                      border: `1px solid ${form.border_color}`,
                      borderRadius: 2,

                      p: { xs: 2, sm: 4 },

                      backgroundColor: `${form.card_background_color}DD`,

                      boxShadow: "0 10px 40px rgba(0,0,0,0.25)",
                    }}
                  >
                    <Typography
                      sx={{
                        color: form.accent_color,
                        fontSize: {
                          xs: 20,
                          sm: 26,
                        },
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
                        letterSpacing: 2,
                      }}
                    >
                      WEDDING INVITATION
                    </Typography>

                    <Typography
                      sx={{
                        color: form.accent_color,
                        fontSize: {
                          xs: 24,
                          sm: 32,
                        },
                        fontWeight: 700,
                      }}
                    >
                      {form.groom_name || "Groom Name"}
                    </Typography>

                    <Typography
                      sx={{
                        color: form.text_color,
                        fontSize: 22,
                        my: 1,
                      }}
                    >
                      &
                    </Typography>

                    <Typography
                      sx={{
                        color: form.accent_color,
                        fontSize: {
                          xs: 24,
                          sm: 32,
                        },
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

                    <Typography
                      sx={{ color: form.text_color }}
                    >
                      {form.wedding_date || "Wedding Date"}
                    </Typography>

                    <Typography
                      sx={{
                        color: form.text_color,
                        mt: 1,
                      }}
                    >
                      {form.wedding_time || "Wedding Time"}
                    </Typography>

                    <Typography
                      sx={{
                        color: form.text_color,
                        mt: 1,
                      }}
                    >
                      {form.venue || "Wedding Venue"}
                    </Typography>

                    <Typography
                      sx={{
                        color: form.accent_color,
                        mt: 2,
                        fontSize: 13,
                      }}
                    >
                      {form.background_color}
                    </Typography>
                  </Box>
                </Box>

                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    display: "block",
                    mt: 1,
                  }}
                >
                  This is an Admin preview. Save Changes to store these settings.
                </Typography>
              </Box>

              <Divider />

              {/* =========================================
                  MUSIC AND VIDEO
              ========================================= */}

              <Box>
                {sectionTitle(
                  <MusicNote sx={{ color: "#a67c45" }} />,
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
                          <MusicNote sx={{ color: "#a67c45" }} />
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
                          <Videocam sx={{ color: "#a67c45" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Stack>
              </Box>

              <Divider />

              {/* =========================================
                  DESIGN AND STATUS
              ========================================= */}

              <Box>
                {sectionTitle(
                  <Public sx={{ color: "#a67c45" }} />,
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
                      <MenuItem value="khmer">
                        Traditional Khmer Kbach
                      </MenuItem>

                      <MenuItem value="luxury">
                        Khmer Royal Luxury
                      </MenuItem>

                      <MenuItem value="modern">
                        Modern Wedding
                      </MenuItem>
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
                      <MenuItem value="draft">
                        Draft
                      </MenuItem>

                      <MenuItem value="published">
                        Published
                      </MenuItem>
                    </TextField>
                  </Grid>
                </Grid>
              </Box>

              {/* =========================================
                  INVITATION URL
              ========================================= */}

              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  bgcolor: "#f8f1e6",
                  border: "1px solid #eadcc8",
                  borderRadius: 2,
                }}
              >
                <Typography
                  fontWeight={700}
                  color="#6d343b"
                >
                  Invitation URL
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.5 }}
                >
                  Your existing invitation URL will remain unchanged when you update this project.
                </Typography>

                {form.status === "draft" && (
                  <Alert
                    severity="info"
                    sx={{ mt: 2 }}
                  >
                    This project will remain private until it is published.
                  </Alert>
                )}
              </Paper>

              {/* =========================================
                  ACTION BUTTONS
              ========================================= */}

              <Stack
                direction={{
                  xs: "column",
                  sm: "row",
                }}
                spacing={2}
                justifyContent="flex-end"
              >
                <Button
                  variant="outlined"
                  onClick={() =>
                    navigate("/admin/projects")
                  }
                  disabled={saving || hasUploading}
                  sx={{
                    color: "#6d343b",
                    borderColor: "#6d343b",
                    px: 4,
                    py: 1.4,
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
                      <CircularProgress
                        size={20}
                        color="inherit"
                      />
                    ) : (
                      <Save />
                    )
                  }
                  sx={{
                    bgcolor: "#6d343b",
                    px: 4,
                    py: 1.4,

                    "&:hover": {
                      bgcolor: "#51262c",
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
    </Box>
  );
}
