
import React, { useCallback, useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Divider,
  Grid,
  MenuItem,
  Paper,
  Slider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import {
  ArrowBack,
  Save,
  Add,
  Delete,
  Visibility,
  CloudUpload,
} from "@mui/icons-material";

import { useNavigate, useParams } from "react-router-dom";

import api from "../api";
import ProjectImageManager from "../components/ProjectImageManager";

// ======================================================
// KHMER ROYAL COLORS
// ======================================================

const COLORS = {
  background: "#1A0911",
  paper: "#2B101B",
  burgundy: "#650F22",
  primary: "#8B1735",
  gold: "#D4AF37",
  lightGold: "#F4D77A",
  text: "#FFF5E1",
  muted: "#D7C4A3",
  border: "rgba(212,175,55,0.35)",
};

// ======================================================
// INITIAL FORM
// ======================================================

const initialForm = {
  groom_name: "",
  bride_name: "",

  groom_father_name: "",
  groom_mother_name: "",
  bride_father_name: "",
  bride_mother_name: "",

  wedding_date: "",
  wedding_time: "",

  venue: "",
  address: "",
  map_url: "",
  phone: "",
  message: "",

  cover_image: "",
  background_image: "",
  background_video: "",
  video_url: "",
  music_url: "",

  primary_color: "#650F22",
  secondary_color: "#D4AF37",
  background_color: "#2B101B",
  text_color: "#FFF5E1",
  font_family: "Battambang",

  overlay_opacity: 0.25,
  video_opacity: 0.25,
  background_position: "center",

  flower_enabled: true,
  flower_count: 20,
  flower_animation: true,
  flower_color: "#D4AF37",
  flower_density: 20,

  design: "floral3d",
  status: "draft",
};

const createEmptyEvent = () => ({
  title: "",
  event_date: "",
  time: "",
  location: "",
  description: "",
  sort_order: 0,
});

// ======================================================
// HELPERS
// ======================================================

const getProject = (response) => {
  const data = response?.data ?? response;

  return (
    data?.project ||
    data?.data?.project ||
    data?.data ||
    data ||
    {}
  );
};

const getProjectSettings = (project) => {
  return {
    ...(project?.settings || {}),
    ...(project || {}),
  };
};

const getErrorMessage = (error) => {
  const detail =
    error?.response?.data?.detail ||
    error?.response?.data?.message ||
    error?.message;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg || JSON.stringify(item)).join(", ");
  }

  return "មានបញ្ហាក្នុងការដំណើរការ។ សូមពិនិត្យ Backend API។";
};

const SectionTitle = ({ children }) => (
  <Box sx={{ mb: 2 }}>
    <Typography
      sx={{
        color: COLORS.gold,
        fontSize: 18,
        fontWeight: 700,
      }}
    >
      {children}
    </Typography>

    <Divider sx={{ mt: 1, borderColor: COLORS.border }} />
  </Box>
);

const fieldStyle = {
  "& .MuiInputLabel-root": {
    color: COLORS.muted,
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: COLORS.lightGold,
  },
  "& .MuiOutlinedInput-root": {
    color: COLORS.text,
    "& fieldset": {
      borderColor: COLORS.border,
    },
    "&:hover fieldset": {
      borderColor: COLORS.gold,
    },
    "&.Mui-focused fieldset": {
      borderColor: COLORS.gold,
    },
  },
  "& .MuiSelect-icon": {
    color: COLORS.gold,
  },
  "& .MuiInputBase-input": {
    color: COLORS.text,
  },
};

// ======================================================
// MAIN COMPONENT
// ======================================================

export default function EditWeddingProject() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [form, setForm] = useState(initialForm);
  const [events, setEvents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [project, setProject] = useState(null);

  // ====================================================
  // LOAD PROJECT
  // ====================================================

  const fetchProject = useCallback(async () => {
    if (!id) {
      setError("មិនមាន Project ID ទេ។");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await api.get(`/projects/id/${id}`);
      const projectData = getProject(response);
      const settings = getProjectSettings(projectData);

      setProject(projectData);

      setForm({
        ...initialForm,
        ...settings,

        groom_name: settings.groom_name || "",
        bride_name: settings.bride_name || "",

        groom_father_name: settings.groom_father_name || "",
        groom_mother_name: settings.groom_mother_name || "",
        bride_father_name: settings.bride_father_name || "",
        bride_mother_name: settings.bride_mother_name || "",

        wedding_date: settings.wedding_date || "",
        wedding_time: settings.wedding_time || "",

        venue: settings.venue || "",
        address: settings.address || "",
        map_url: settings.map_url || "",
        phone: settings.phone || "",
        message: settings.message || "",

        cover_image: settings.cover_image || "",
        background_image: settings.background_image || "",
        background_video:
          settings.background_video || settings.video_url || "",
        video_url: settings.video_url || "",
        music_url: settings.music_url || "",

        primary_color: settings.primary_color || "#650F22",
        secondary_color: settings.secondary_color || "#D4AF37",
        background_color: settings.background_color || "#2B101B",
        text_color: settings.text_color || "#FFF5E1",
        font_family: settings.font_family || "Battambang",

        overlay_opacity: Number(settings.overlay_opacity ?? 0.25),
        video_opacity: Number(settings.video_opacity ?? settings.overlay_opacity ?? 0.25),
        background_position: settings.background_position || "center",

        flower_enabled:
          settings.flower_enabled ??
          settings.flower_animation ??
          true,

        flower_count: Number(
          settings.flower_count ?? settings.flower_density ?? 20
        ),

        flower_animation:
          settings.flower_animation ??
          settings.flower_enabled ??
          true,

        flower_color: settings.flower_color || "#D4AF37",
        flower_density: Number(
          settings.flower_density ?? settings.flower_count ?? 20
        ),

        design: projectData.design || settings.design || "floral3d",
        status: projectData.status || settings.status || "draft",
      });

      const projectEvents = Array.isArray(projectData.events)
        ? projectData.events
        : Array.isArray(settings.events)
          ? settings.events
          : [];

      setEvents(
        projectEvents.length
          ? projectEvents.map((item, index) => ({
              ...createEmptyEvent(),
              ...item,
              time: item.time || item.event_time || "",
              sort_order: item.sort_order ?? index,
            }))
          : [createEmptyEvent()]
      );
    } catch (err) {
      console.error("Load project error:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  // ====================================================
  // FORM CHANGE
  // ====================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleBooleanChange = (name, value) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ====================================================
  // EVENT CHANGE
  // ====================================================

  const handleEventChange = (index, field, value) => {
    setEvents((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  const handleAddEvent = () => {
    setEvents((previous) => [
      ...previous,
      {
        ...createEmptyEvent(),
        sort_order: previous.length,
      },
    ]);
  };

  const handleRemoveEvent = (index) => {
    setEvents((previous) =>
      previous.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  // ====================================================
  // VALIDATE
  // ====================================================

  const validateForm = () => {
    if (!form.groom_name.trim()) {
      return "សូមបញ្ចូលឈ្មោះកូនកំលោះ។";
    }

    if (!form.bride_name.trim()) {
      return "សូមបញ្ចូលឈ្មោះកូនក្រមុំ។";
    }

    if (!form.wedding_date) {
      return "សូមជ្រើសរើសថ្ងៃរៀបការ។";
    }

    if (!form.venue.trim()) {
      return "សូមបញ្ចូលទីតាំងរៀបការ។";
    }

    return "";
  };

  // ====================================================
  // SAVE PROJECT
  // ====================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);

    try {
      const clean = (value) =>
        typeof value === "string" ? value.trim() : value;

      const settings = {
        groom_name: clean(form.groom_name),
        bride_name: clean(form.bride_name),

        groom_father_name: clean(form.groom_father_name),
        groom_mother_name: clean(form.groom_mother_name),
        bride_father_name: clean(form.bride_father_name),
        bride_mother_name: clean(form.bride_mother_name),

        wedding_date: form.wedding_date,
        wedding_time: form.wedding_time,

        venue: clean(form.venue),
        address: clean(form.address),
        map_url: clean(form.map_url),
        phone: clean(form.phone),
        message: clean(form.message),

        cover_image: clean(form.cover_image),
        background_image: clean(form.background_image),

        background_video:
          clean(form.background_video) || clean(form.video_url),

        video_url: clean(form.video_url),
        music_url: clean(form.music_url),

        primary_color: form.primary_color,
        secondary_color: form.secondary_color,
        background_color: form.background_color,
        text_color: form.text_color,
        font_family: form.font_family,

        overlay_opacity: Number(form.overlay_opacity),
        video_opacity: Number(form.video_opacity),
        background_position: form.background_position,

        flower_enabled: Boolean(form.flower_enabled),
        flower_count: Number(form.flower_count),
        flower_animation: Boolean(form.flower_animation),
        flower_color: form.flower_color,
        flower_density: Number(form.flower_density),
      };

      const projectEvents = events
        .filter(
          (item) =>
            item.title.trim() ||
            item.event_date ||
            item.time ||
            item.location.trim() ||
            item.description.trim()
        )
        .map((item, index) => ({
          title: item.title.trim(),
          event_date: item.event_date,
          time: item.time,
          location: item.location.trim(),
          description: item.description.trim(),
          sort_order: index,
        }));

      const payload = {
        groom_name: clean(form.groom_name),
        bride_name: clean(form.bride_name),

        wedding_date: form.wedding_date,
        wedding_time: form.wedding_time,

        venue: clean(form.venue),
        address: clean(form.address),

        design: form.design,
        status: form.status,

        settings,
        events: projectEvents,
      };

      const response = await api.put(`/projects/${id}`, payload);
      const updatedProject = getProject(response);

      setProject((previous) => ({
        ...previous,
        ...updatedProject,
        id: updatedProject?.id || previous?.id || id,
      }));

      setSuccess("បានរក្សាទុកការកែប្រែ Wedding Project ដោយជោគជ័យ។");
    } catch (err) {
      console.error("Update project error:", err);
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // ====================================================
  // NAVIGATION
  // ====================================================

  const handleBack = () => {
    navigate("/admin/projects");
  };

  const handleOpenInvitation = () => {
    const slug =
      project?.slug ||
      project?.project_slug;

    if (!slug) {
      setError("Project នេះមិនទាន់មាន Invitation Slug ទេ។");
      return;
    }

    window.open(
      `/w/${encodeURIComponent(slug)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // ====================================================
  // LOADING VIEW
  // ====================================================

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: COLORS.background,
        }}
      >
        <Stack alignItems="center" spacing={2}>
          <CircularProgress sx={{ color: COLORS.gold }} />
          <Typography color={COLORS.text}>
            កំពុងទាញយក Wedding Project...
          </Typography>
        </Stack>
      </Box>
    );
  }

  // ====================================================
  // MAIN VIEW
  // ====================================================

  return (
    <Box
      sx={{
        minHeight: "100vh",
        py: 4,
        background: COLORS.background,
        color: COLORS.text,
      }}
    >
      <Container maxWidth="lg">
        <Paper
          sx={{
            p: { xs: 2, md: 4 },
            background: COLORS.paper,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 3,
          }}
        >
          {/* HEADER */}

          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={2}
            sx={{ mb: 4 }}
          >
            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                color={COLORS.gold}
              >
                Edit Wedding Project
              </Typography>

              <Typography color={COLORS.muted} sx={{ mt: 1 }}>
                កែប្រែព័ត៌មានគម្រោងអាពាហ៍ពិពាហ៍ Khmer Royal Luxury
              </Typography>

              <Typography color={COLORS.muted} variant="body2">
                Project ID: {id}
              </Typography>
            </Box>

            <Stack direction="row" spacing={1} flexWrap="wrap">
              <Button
                startIcon={<ArrowBack />}
                onClick={handleBack}
                sx={{ color: COLORS.gold }}
              >
                Back
              </Button>

              <Button
                startIcon={<Visibility />}
                onClick={handleOpenInvitation}
                variant="outlined"
                sx={{
                  color: COLORS.gold,
                  borderColor: COLORS.gold,
                }}
              >
                View Invitation
              </Button>
            </Stack>
          </Stack>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 3 }}>
              {success}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            {/* COUPLE */}

            <SectionTitle>
              ១. ព័ត៌មានកូនកំលោះ និងកូនក្រមុំ
            </SectionTitle>

            <Grid container spacing={2} sx={{ mb: 4 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="ឈ្មោះកូនកំលោះ"
                  name="groom_name"
                  value={form.groom_name}
                  onChange={handleChange}
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="ឈ្មោះកូនក្រមុំ"
                  name="bride_name"
                  value={form.bride_name}
                  onChange={handleChange}
                  sx={fieldStyle}
                />
              </Grid>
            </Grid>

            {/* PARENTS */}

            <SectionTitle>២. ព័ត៌មានមាតាបិតា</SectionTitle>

            <Grid container spacing={2} sx={{ mb: 4 }}>
              {[
                ["ឈ្មោះឪពុកកូនកំលោះ", "groom_father_name"],
                ["ឈ្មោះម្តាយកូនកំលោះ", "groom_mother_name"],
                ["ឈ្មោះឪពុកកូនក្រមុំ", "bride_father_name"],
                ["ឈ្មោះម្តាយកូនក្រមុំ", "bride_mother_name"],
              ].map(([label, name]) => (
                <Grid item xs={12} md={6} key={name}>
                  <TextField
                    fullWidth
                    label={label}
                    name={name}
                    value={form[name]}
                    onChange={handleChange}
                    sx={fieldStyle}
                  />
                </Grid>
              ))}
            </Grid>

            {/* WEDDING DETAILS */}

            <SectionTitle>៣. ព័ត៌មានថ្ងៃអាពាហ៍ពិពាហ៍</SectionTitle>

            <Grid container spacing={2} sx={{ mb: 4 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  type="date"
                  label="ថ្ងៃរៀបការ"
                  name="wedding_date"
                  value={form.wedding_date}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="time"
                  label="ម៉ោងរៀបការ"
                  name="wedding_time"
                  value={form.wedding_time}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="ទីតាំងរៀបការ"
                  name="venue"
                  value={form.venue}
                  onChange={handleChange}
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="អាសយដ្ឋាន"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Google Maps URL"
                  name="map_url"
                  value={form.map_url}
                  onChange={handleChange}
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="លេខទូរស័ព្ទ"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="សារអញ្ជើញភ្ញៀវ"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  sx={fieldStyle}
                />
              </Grid>
            </Grid>

            {/* EVENTS */}

            <SectionTitle>៤. កម្មវិធីពិធីមង្គលការ</SectionTitle>

            <Stack spacing={2} sx={{ mb: 2 }}>
              {events.map((item, index) => (
                <Card
                  key={index}
                  sx={{
                    background: COLORS.background,
                    border: `1px solid ${COLORS.border}`,
                  }}
                >
                  <CardContent>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      sx={{ mb: 2 }}
                    >
                      <Typography fontWeight={700} color={COLORS.gold}>
                        កម្មវិធីទី {index + 1}
                      </Typography>

                      {events.length > 1 && (
                        <Button
                          color="error"
                          startIcon={<Delete />}
                          onClick={() => handleRemoveEvent(index)}
                        >
                          លុប
                        </Button>
                      )}
                    </Stack>

                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="ឈ្មោះកម្មវិធី"
                          value={item.title}
                          onChange={(e) =>
                            handleEventChange(index, "title", e.target.value)
                          }
                          sx={fieldStyle}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          type="date"
                          label="ថ្ងៃកម្មវិធី"
                          value={item.event_date || ""}
                          onChange={(e) =>
                            handleEventChange(index, "event_date", e.target.value)
                          }
                          InputLabelProps={{ shrink: true }}
                          sx={fieldStyle}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          type="time"
                          label="ម៉ោង"
                          value={item.time || ""}
                          onChange={(e) =>
                            handleEventChange(index, "time", e.target.value)
                          }
                          InputLabelProps={{ shrink: true }}
                          sx={fieldStyle}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="ទីតាំង"
                          value={item.location || ""}
                          onChange={(e) =>
                            handleEventChange(index, "location", e.target.value)
                          }
                          sx={fieldStyle}
                        />
                      </Grid>

                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          multiline
                          rows={2}
                          label="ការពិពណ៌នា"
                          value={item.description || ""}
                          onChange={(e) =>
                            handleEventChange(index, "description", e.target.value)
                          }
                          sx={fieldStyle}
                        />
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              ))}
            </Stack>

            <Button
              variant="outlined"
              startIcon={<Add />}
              onClick={handleAddEvent}
              sx={{
                mb: 4,
                color: COLORS.gold,
                borderColor: COLORS.gold,
              }}
            >
              បន្ថែមកម្មវិធី
            </Button>

            {/* MEDIA */}

            <SectionTitle>៥. រូបភាព វីដេអូ និងតន្ត្រី</SectionTitle>

            <Grid container spacing={2} sx={{ mb: 4 }}>
              {[
                ["Cover Image URL", "cover_image"],
                ["Background Image URL", "background_image"],
                ["Background Video URL", "background_video"],
                ["Video URL", "video_url"],
                ["Background Music URL", "music_url"],
              ].map(([label, name]) => (
                <Grid item xs={12} key={name}>
                  <TextField
                    fullWidth
                    label={label}
                    name={name}
                    value={form[name] || ""}
                    onChange={handleChange}
                    sx={fieldStyle}
                  />
                </Grid>
              ))}

              <Grid item xs={12}>
                <Typography color={COLORS.muted}>
                  Video / Overlay Opacity: {Number(form.video_opacity).toFixed(2)}
                </Typography>

                <Slider
                  value={Number(form.video_opacity)}
                  min={0}
                  max={1}
                  step={0.05}
                  onChange={(_, value) =>
                    setForm((previous) => ({
                      ...previous,
                      video_opacity: value,
                      overlay_opacity: value,
                    }))
                  }
                  sx={{ color: COLORS.gold }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Background Position"
                  name="background_position"
                  value={form.background_position}
                  onChange={handleChange}
                  sx={fieldStyle}
                >
                  {["center", "top", "bottom", "left", "right"].map((value) => (
                    <MenuItem key={value} value={value}>
                      {value}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            </Grid>

            {/* FLOWERS */}

            <SectionTitle>៦. Flower Animation Settings</SectionTitle>

            <Grid container spacing={2} sx={{ mb: 4 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Flower Animation"
                  value={form.flower_enabled ? "true" : "false"}
                  onChange={(e) => {
                    const enabled = e.target.value === "true";

                    handleBooleanChange("flower_enabled", enabled);
                    handleBooleanChange("flower_animation", enabled);
                  }}
                  sx={fieldStyle}
                >
                  <MenuItem value="true">Enabled</MenuItem>
                  <MenuItem value="false">Disabled</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Flower Count"
                  value={form.flower_count}
                  inputProps={{ min: 0, max: 100 }}
                  onChange={(e) => {
                    const count = Math.max(
                      0,
                      Math.min(100, Number(e.target.value) || 0)
                    );

                    setForm((previous) => ({
                      ...previous,
                      flower_count: count,
                      flower_density: count,
                    }));
                  }}
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="color"
                  label="Flower Color"
                  value={form.flower_color}
                  onChange={handleChange}
                  name="flower_color"
                  InputLabelProps={{ shrink: true }}
                  sx={fieldStyle}
                />
              </Grid>
            </Grid>

            {/* THEME */}

            <SectionTitle>៧. Khmer Royal Theme Settings</SectionTitle>

            <Grid container spacing={2} sx={{ mb: 4 }}>
              {[
                ["Primary Color", "primary_color"],
                ["Secondary Color", "secondary_color"],
                ["Background Color", "background_color"],
                ["Text Color", "text_color"],
              ].map(([label, name]) => (
                <Grid item xs={12} sm={6} md={3} key={name}>
                  <TextField
                    fullWidth
                    type="color"
                    label={label}
                    name={name}
                    value={form[name]}
                    onChange={handleChange}
                    InputLabelProps={{ shrink: true }}
                    sx={fieldStyle}
                  />
                </Grid>
              ))}

              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Font Family"
                  name="font_family"
                  value={form.font_family}
                  onChange={handleChange}
                  sx={fieldStyle}
                >
                  <MenuItem value="Battambang">Battambang</MenuItem>
                  <MenuItem value="Moul">Moul</MenuItem>
                  <MenuItem value="Kantumruy Pro">Kantumruy Pro</MenuItem>
                  <MenuItem value="Playfair Display">Playfair Display</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Invitation Design"
                  name="design"
                  value={form.design}
                  onChange={handleChange}
                  sx={fieldStyle}
                >
                  <MenuItem value="floral3d">Khmer Royal Floral 3D</MenuItem>
                  <MenuItem value="royal">Khmer Royal Luxury</MenuItem>
                  <MenuItem value="classic">Khmer Classic</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Project Status"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  sx={fieldStyle}
                >
                  <MenuItem value="draft">Draft</MenuItem>
                  <MenuItem value="published">Published</MenuItem>
                </TextField>
              </Grid>
            </Grid>

            {/* SAVE */}

            <Divider sx={{ mb: 3, borderColor: COLORS.border }} />

            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="flex-end"
              spacing={2}
            >
              <Button
                variant="outlined"
                onClick={handleBack}
                sx={{
                  color: COLORS.gold,
                  borderColor: COLORS.gold,
                }}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="contained"
                disabled={saving}
                startIcon={
                  saving ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <Save />
                  )
                }
                sx={{
                  px: 4,
                  py: 1.3,
                  background: COLORS.gold,
                  color: "#2B101B",
                  fontWeight: 800,
                  "&:hover": {
                    background: COLORS.lightGold,
                  },
                }}
              >
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </Stack>
          </Box>

          {/* PROJECT IMAGE MANAGER */}

          <Divider sx={{ my: 4, borderColor: COLORS.border }} />

          <SectionTitle>
            <CloudUpload
              sx={{ verticalAlign: "middle", mr: 1 }}
            />
            ៨. Project Image Manager
          </SectionTitle>

          <Typography color={COLORS.muted} sx={{ mb: 3 }}>
            គ្រប់គ្រងរូបភាពសម្រាប់ Wedding Invitation របស់ Project នេះ។
          </Typography>

          <ProjectImageManager projectId={project?.id || id} />
        </Paper>
      </Container>
    </Box>
  );
}
