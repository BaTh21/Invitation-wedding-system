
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
  background: "#FAF7F2",
  paper: "#FFFFFF",
  burgundy: "#650F22",
  primary: "#8B1735",
  gold: "#D4AF37",
  lightGold: "#F4D77A",
  text: "#3B2530",
  muted: "#82717A",
  border: "rgba(212,175,55,0.35)",
  cream: "#FFFDF8",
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

// Convert null / undefined to empty string.
// Prevents: Cannot read properties of null (reading 'trim')

const safeText = (value) => {
  return String(value ?? "").trim();
};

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
    return detail
      .map((item) => item.msg || JSON.stringify(item))
      .join(", ");
  }

  return "មានបញ្ហាក្នុងការដំណើរការ។ សូមពិនិត្យ Backend API។";
};

// ======================================================
// SECTION TITLE
// ======================================================

const SectionTitle = ({ children }) => (
  <Box sx={{ mb: 2.5 }}>
    <Typography
      sx={{
        color: COLORS.burgundy,
        fontSize: { xs: 16, md: 18 },
        fontWeight: 800,
        letterSpacing: 0.2,
      }}
    >
      {children}
    </Typography>

    <Divider
      sx={{
        mt: 1.2,
        borderColor: COLORS.border,
        borderBottomWidth: 1.5,
      }}
    />
  </Box>
);

// ======================================================
// INPUT STYLE
// ======================================================

const fieldStyle = {
  "& .MuiInputLabel-root": {
    color: COLORS.muted,
  },

  "& .MuiInputLabel-root.Mui-focused": {
    color: COLORS.burgundy,
  },

  "& .MuiOutlinedInput-root": {
    backgroundColor: COLORS.cream,
    color: COLORS.text,
    borderRadius: 2,

    "& fieldset": {
      borderColor: "rgba(101,15,34,0.18)",
    },

    "&:hover fieldset": {
      borderColor: COLORS.gold,
    },

    "&.Mui-focused fieldset": {
      borderColor: COLORS.burgundy,
      borderWidth: 1.5,
    },
  },

  "& .MuiSelect-icon": {
    color: COLORS.burgundy,
  },

  "& .MuiInputBase-input": {
    color: COLORS.text,
  },

  "& .MuiInputBase-input::placeholder": {
    color: COLORS.muted,
    opacity: 1,
  },

  "& .MuiFormHelperText-root": {
    color: COLORS.muted,
  },
};

// ======================================================
// BUTTON STYLES
// ======================================================

const outlineButtonStyle = {
  color: COLORS.burgundy,
  borderColor: COLORS.gold,
  borderRadius: 2,
  fontWeight: 700,
  textTransform: "none",
  px: 2.5,

  "&:hover": {
    borderColor: COLORS.burgundy,
    backgroundColor: "rgba(212,175,55,0.08)",
  },
};

const goldButtonStyle = {
  px: 4,
  py: 1.3,
  background: COLORS.gold,
  color: "#2B101B",
  fontWeight: 800,
  borderRadius: 2,
  textTransform: "none",
  boxShadow: "0 4px 12px rgba(101,15,34,0.12)",

  "&:hover": {
    background: COLORS.lightGold,
    boxShadow: "0 6px 16px rgba(101,15,34,0.18)",
  },

  "&:disabled": {
    background: "#D8C89D",
    color: "#82717A",
  },
};

// ======================================================
// PAPER STYLE
// ======================================================

const paperStyle = {
  p: { xs: 2, md: 3 },
  mb: 3,
  background: COLORS.paper,
  border: `1px solid ${COLORS.border}`,
  borderRadius: 3,
  boxShadow: "0 4px 18px rgba(59,37,48,0.045)",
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

        groom_name: settings.groom_name ?? "",
        bride_name: settings.bride_name ?? "",

        groom_father_name: settings.groom_father_name ?? "",
        groom_mother_name: settings.groom_mother_name ?? "",
        bride_father_name: settings.bride_father_name ?? "",
        bride_mother_name: settings.bride_mother_name ?? "",

        wedding_date: settings.wedding_date ?? "",
        wedding_time: settings.wedding_time ?? "",

        venue: settings.venue ?? "",
        address: settings.address ?? "",
        map_url: settings.map_url ?? "",
        phone: settings.phone ?? "",
        message: settings.message ?? "",

        cover_image: settings.cover_image ?? "",
        background_image: settings.background_image ?? "",

        background_video:
          settings.background_video ??
          settings.video_url ??
          "",

        video_url: settings.video_url ?? "",
        music_url: settings.music_url ?? "",

        primary_color: settings.primary_color || "#650F22",
        secondary_color: settings.secondary_color || "#D4AF37",
        background_color: settings.background_color || "#2B101B",
        text_color: settings.text_color || "#FFF5E1",
        font_family: settings.font_family || "Battambang",

        overlay_opacity: Number(
          settings.overlay_opacity ?? 0.25
        ),

        video_opacity: Number(
          settings.video_opacity ??
          settings.overlay_opacity ??
          0.25
        ),

        background_position:
          settings.background_position || "center",

        flower_enabled:
          settings.flower_enabled ??
          settings.flower_animation ??
          true,

        flower_count: Number(
          settings.flower_count ??
          settings.flower_density ??
          20
        ),

        flower_animation:
          settings.flower_animation ??
          settings.flower_enabled ??
          true,

        flower_color: settings.flower_color || "#D4AF37",

        flower_density: Number(
          settings.flower_density ??
          settings.flower_count ??
          20
        ),

        design:
          projectData.design ||
          settings.design ||
          "floral3d",

        status:
          projectData.status ||
          settings.status ||
          "draft",
      });

      // Normalize project events.
      // Every text field is converted from null to "".

      const projectEvents = Array.isArray(projectData.events)
        ? projectData.events
        : Array.isArray(settings.events)
          ? settings.events
          : [];

      const normalizedEvents = projectEvents
        .filter(
          (item) =>
            item !== null &&
            typeof item === "object" &&
            !Array.isArray(item)
        )
        .map((item, index) => ({
          ...createEmptyEvent(),
          ...item,

          title: item.title ?? "",
          event_date: item.event_date ?? "",

          time: item.time ?? item.event_time ?? "",

          location: item.location ?? "",
          description: item.description ?? "",

          sort_order: item.sort_order ?? index,
        }));

      setEvents(
        normalizedEvents.length
          ? normalizedEvents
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
      [name]: value ?? "",
    }));
  };

  const handleBooleanChange = (name, value) => {
    setForm((previous) => ({
      ...previous,
      [name]: Boolean(value),
    }));
  };

  // ====================================================
  // EVENT CHANGE
  // ====================================================

  const handleEventChange = (index, field, value) => {
    setEvents((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...createEmptyEvent(),
              ...item,
              [field]: value ?? "",
            }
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
    if (!safeText(form.groom_name)) {
      return "សូមបញ្ចូលឈ្មោះកូនកំលោះ។";
    }

    if (!safeText(form.bride_name)) {
      return "សូមបញ្ចូលឈ្មោះកូនក្រមុំ។";
    }

    if (!safeText(form.wedding_date)) {
      return "សូមជ្រើសរើសថ្ងៃរៀបការ។";
    }

    if (!safeText(form.venue)) {
      return "សូមបញ្ចូលទីតាំងរៀបការ។";
    }

    return "";
  };

  // ====================================================
  // SAVE PROJECT
  // ====================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);

    try {
      const clean = safeText;

      // -----------------------------------------------
      // PROJECT SETTINGS
      // -----------------------------------------------

      const settings = {
        groom_name: clean(form.groom_name),
        bride_name: clean(form.bride_name),

        groom_father_name: clean(form.groom_father_name),
        groom_mother_name: clean(form.groom_mother_name),
        bride_father_name: clean(form.bride_father_name),
        bride_mother_name: clean(form.bride_mother_name),

        wedding_date: clean(form.wedding_date),
        wedding_time: clean(form.wedding_time),

        venue: clean(form.venue),
        address: clean(form.address),
        map_url: clean(form.map_url),
        phone: clean(form.phone),
        message: clean(form.message),

        cover_image: clean(form.cover_image),
        background_image: clean(form.background_image),

        background_video:
          clean(form.background_video) ||
          clean(form.video_url),

        video_url: clean(form.video_url),
        music_url: clean(form.music_url),

        primary_color: clean(form.primary_color),
        secondary_color: clean(form.secondary_color),
        background_color: clean(form.background_color),
        text_color: clean(form.text_color),
        font_family: clean(form.font_family),

        overlay_opacity: Number(
          form.overlay_opacity ?? 0.25
        ),

        video_opacity: Number(
          form.video_opacity ?? 0.25
        ),

        background_position:
          clean(form.background_position) || "center",

        flower_enabled: Boolean(form.flower_enabled),

        flower_count: Number(form.flower_count ?? 20),

        flower_animation: Boolean(form.flower_animation),

        flower_color:
          clean(form.flower_color) || "#D4AF37",

        flower_density: Number(form.flower_density ?? 20),
      };

      // -----------------------------------------------
      // NORMALIZE EVENTS
      // -----------------------------------------------

      const projectEvents = (
        Array.isArray(events) ? events : []
      )
        .filter(
          (item) =>
            item !== null &&
            typeof item === "object" &&
            !Array.isArray(item)
        )
        .filter((item) => {
          return (
            clean(item.title) ||
            clean(item.event_date) ||
            clean(item.time) ||
            clean(item.location) ||
            clean(item.description)
          );
        })
        .map((item, index) => ({
          title: clean(item.title),

          event_date: clean(item.event_date),

          time: clean(item.time),

          location: clean(item.location),

          description: clean(item.description),

          sort_order: index,
        }));

      // -----------------------------------------------
      // FINAL PAYLOAD
      // -----------------------------------------------

      const payload = {
        groom_name: clean(form.groom_name),
        bride_name: clean(form.bride_name),

        wedding_date: clean(form.wedding_date),
        wedding_time: clean(form.wedding_time),

        venue: clean(form.venue),
        address: clean(form.address),

        design: clean(form.design) || "floral3d",
        status: clean(form.status) || "draft",

        settings,
        events: projectEvents,
      };

      console.log("[UPDATE PROJECT PAYLOAD]", payload);

      // -----------------------------------------------
      // UPDATE API
      // -----------------------------------------------

      const response = await api.put(
        `/projects/${id}`,
        payload
      );

      const updatedProject = getProject(response);

      setProject((previous) => ({
        ...(previous || {}),
        ...updatedProject,
        id: updatedProject?.id || project?.id || id,
      }));

      setSuccess(
        "បានរក្សាទុកការកែប្រែ Wedding Project ដោយជោគជ័យ។"
      );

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
      setError(
        "Project នេះមិនទាន់មាន Invitation Slug ទេ។"
      );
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

          <Typography
            color={COLORS.burgundy}
            fontWeight={600}
          >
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
        pb: 5,
        background: COLORS.background,
        color: COLORS.text,
      }}
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <Box
        sx={{
          background:
            "linear-gradient(135deg, #1A0911 0%, #650F22 65%, #8B1735 100%)",
          color: COLORS.cream,
          borderBottom: `4px solid ${COLORS.gold}`,
          py: { xs: 3, md: 4 },
          px: 2,
          boxShadow: "0 4px 18px rgba(26,9,17,0.18)",
        }}
      >
        <Container maxWidth="xl">
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={3}
          >
            <Box>
              <Typography
                sx={{
                  color: COLORS.lightGold,
                  fontSize: { xs: 23, md: 30 },
                  fontWeight: 900,
                  letterSpacing: 0.4,
                }}
              >
                Khmer Wedding Admin
              </Typography>

              <Typography
                sx={{
                  color: "rgba(255,253,248,0.75)",
                  fontSize: 13,
                  mt: 0.5,
                }}
              >
                Multi-Project Management System
              </Typography>

              <Divider
                sx={{
                  width: 85,
                  borderColor: COLORS.gold,
                  borderBottomWidth: 2,
                  my: 2,
                }}
              />

              <Typography
                variant="h5"
                sx={{
                  fontWeight: 800,
                  color: COLORS.cream,
                }}
              >
                Edit Wedding Project
              </Typography>

              <Typography
                sx={{
                  mt: 0.8,
                  color: "rgba(255,253,248,0.78)",
                }}
              >
                កែប្រែព័ត៌មានគម្រោងអាពាហ៍ពិពាហ៍ Khmer Royal Luxury
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  mt: 0.8,
                  color: COLORS.lightGold,
                }}
              >
                Project ID: {id}
              </Typography>
            </Box>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{ width: { xs: "100%", md: "auto" } }}
            >
              <Button
                fullWidth
                startIcon={<ArrowBack />}
                onClick={handleBack}
                variant="outlined"
                sx={{
                  color: COLORS.cream,
                  borderColor: COLORS.gold,
                  fontWeight: 700,
                  textTransform: "none",
                  px: 2.5,

                  "&:hover": {
                    borderColor: COLORS.lightGold,
                    background: "rgba(255,255,255,0.08)",
                  },
                }}
              >
                Back to Projects
              </Button>

              <Button
                fullWidth
                startIcon={<Visibility />}
                onClick={handleOpenInvitation}
                variant="contained"
                sx={{
                  color: "#2B101B",
                  background: COLORS.gold,
                  fontWeight: 800,
                  textTransform: "none",
                  px: 2.5,

                  "&:hover": {
                    background: COLORS.lightGold,
                  },
                }}
              >
                View Invitation
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Box>

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <Container
        maxWidth="xl"
        sx={{
          pt: { xs: 3, md: 4 },
        }}
      >
        <Paper
          sx={{
            p: { xs: 2, sm: 3, md: 4 },
            background: COLORS.cream,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 3,
            boxShadow: "0 6px 25px rgba(59,37,48,0.06)",
          }}
        >
          {error && (
            <Alert
              severity="error"
              sx={{
                mb: 3,
                borderRadius: 2,
              }}
            >
              {error}
            </Alert>
          )}

          {success && (
            <Alert
              severity="success"
              sx={{
                mb: 3,
                borderRadius: 2,
              }}
            >
              {success}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            {/* COUPLE */}

            <Paper sx={paperStyle}>
              <SectionTitle>
                ១. ព័ត៌មានកូនកំលោះ និងកូនក្រមុំ
              </SectionTitle>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    required
                    label="ឈ្មោះកូនកំលោះ"
                    name="groom_name"
                    value={form.groom_name ?? ""}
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
                    value={form.bride_name ?? ""}
                    onChange={handleChange}
                    sx={fieldStyle}
                  />
                </Grid>
              </Grid>
            </Paper>

            {/* PARENTS */}

            <Paper sx={paperStyle}>
              <SectionTitle>
                ២. ព័ត៌មានមាតាបិតា
              </SectionTitle>

              <Grid container spacing={2}>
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
                      value={form[name] ?? ""}
                      onChange={handleChange}
                      sx={fieldStyle}
                    />
                  </Grid>
                ))}
              </Grid>
            </Paper>

            {/* WEDDING DETAILS */}

            <Paper sx={paperStyle}>
              <SectionTitle>
                ៣. ព័ត៌មានថ្ងៃអាពាហ៍ពិពាហ៍
              </SectionTitle>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    required
                    type="date"
                    label="ថ្ងៃរៀបការ"
                    name="wedding_date"
                    value={form.wedding_date ?? ""}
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
                    value={form.wedding_time ?? ""}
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
                    value={form.venue ?? ""}
                    onChange={handleChange}
                    sx={fieldStyle}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="អាសយដ្ឋាន"
                    name="address"
                    value={form.address ?? ""}
                    onChange={handleChange}
                    sx={fieldStyle}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Google Maps URL"
                    name="map_url"
                    value={form.map_url ?? ""}
                    onChange={handleChange}
                    sx={fieldStyle}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="លេខទូរស័ព្ទ"
                    name="phone"
                    value={form.phone ?? ""}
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
                    value={form.message ?? ""}
                    onChange={handleChange}
                    sx={fieldStyle}
                  />
                </Grid>
              </Grid>
            </Paper>

            {/* EVENTS */}

            <Paper sx={paperStyle}>
              <SectionTitle>
                ៤. កម្មវិធីពិធីមង្គលការ
              </SectionTitle>

              <Stack spacing={2} sx={{ mb: 2 }}>
                {(Array.isArray(events) ? events : []).map(
                  (item, index) => (
                    <Card
                      key={index}
                      sx={{
                        background: COLORS.cream,
                        border: `1px solid ${COLORS.border}`,
                        borderRadius: 2,
                        boxShadow: "none",
                      }}
                    >
                      <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          sx={{ mb: 2 }}
                        >
                          <Typography
                            fontWeight={800}
                            color={COLORS.burgundy}
                          >
                            កម្មវិធីទី {index + 1}
                          </Typography>

                          {events.length > 1 && (
                            <Button
                              color="error"
                              startIcon={<Delete />}
                              onClick={() =>
                                handleRemoveEvent(index)
                              }
                              sx={{
                                textTransform: "none",
                                fontWeight: 700,
                              }}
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
                              value={item.title ?? ""}
                              onChange={(e) =>
                                handleEventChange(
                                  index,
                                  "title",
                                  e.target.value
                                )
                              }
                              sx={fieldStyle}
                            />
                          </Grid>

                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              type="date"
                              label="ថ្ងៃកម្មវិធី"
                              value={item.event_date ?? ""}
                              onChange={(e) =>
                                handleEventChange(
                                  index,
                                  "event_date",
                                  e.target.value
                                )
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
                              value={item.time ?? ""}
                              onChange={(e) =>
                                handleEventChange(
                                  index,
                                  "time",
                                  e.target.value
                                )
                              }
                              InputLabelProps={{ shrink: true }}
                              sx={fieldStyle}
                            />
                          </Grid>

                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="ទីតាំង"
                              value={item.location ?? ""}
                              onChange={(e) =>
                                handleEventChange(
                                  index,
                                  "location",
                                  e.target.value
                                )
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
                              value={item.description ?? ""}
                              onChange={(e) =>
                                handleEventChange(
                                  index,
                                  "description",
                                  e.target.value
                                )
                              }
                              sx={fieldStyle}
                            />
                          </Grid>
                        </Grid>
                      </CardContent>
                    </Card>
                  )
                )}
              </Stack>

              <Button
                variant="outlined"
                startIcon={<Add />}
                onClick={handleAddEvent}
                sx={outlineButtonStyle}
              >
                បន្ថែមកម្មវិធី
              </Button>
            </Paper>

            {/* MEDIA */}

            <Paper sx={paperStyle}>
              <SectionTitle>
                ៥. រូបភាព វីដេអូ និងតន្ត្រី
              </SectionTitle>

              <Grid container spacing={2}>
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
                      value={form[name] ?? ""}
                      onChange={handleChange}
                      sx={fieldStyle}
                    />
                  </Grid>
                ))}

                <Grid item xs={12}>
                  <Typography
                    color={COLORS.burgundy}
                    fontWeight={700}
                    sx={{ mb: 1 }}
                  >
                    Video / Overlay Opacity:{" "}
                    {Number(form.video_opacity ?? 0).toFixed(2)}
                  </Typography>

                  <Slider
                    value={Number(form.video_opacity ?? 0.25)}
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
                    sx={{
                      color: COLORS.gold,
                      "& .MuiSlider-thumb": {
                        border: `2px solid ${COLORS.burgundy}`,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    select
                    fullWidth
                    label="Background Position"
                    name="background_position"
                    value={form.background_position ?? "center"}
                    onChange={handleChange}
                    sx={fieldStyle}
                  >
                    {["center", "top", "bottom", "left", "right"].map(
                      (value) => (
                        <MenuItem key={value} value={value}>
                          {value}
                        </MenuItem>
                      )
                    )}
                  </TextField>
                </Grid>
              </Grid>
            </Paper>

            {/* FLOWERS */}

            <Paper sx={paperStyle}>
              <SectionTitle>
                ៦. Flower Animation Settings
              </SectionTitle>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    fullWidth
                    label="Flower Animation"
                    value={
                      form.flower_enabled ? "true" : "false"
                    }
                    onChange={(e) => {
                      const enabled = e.target.value === "true";

                      handleBooleanChange(
                        "flower_enabled",
                        enabled
                      );

                      handleBooleanChange(
                        "flower_animation",
                        enabled
                      );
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
                    value={form.flower_count ?? 20}
                    inputProps={{ min: 0, max: 100 }}
                    onChange={(e) => {
                      const count = Math.max(
                        0,
                        Math.min(
                          100,
                          Number(e.target.value) || 0
                        )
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
                    value={form.flower_color ?? "#D4AF37"}
                    onChange={handleChange}
                    name="flower_color"
                    InputLabelProps={{ shrink: true }}
                    sx={fieldStyle}
                  />
                </Grid>
              </Grid>
            </Paper>

            {/* THEME */}

            <Paper sx={paperStyle}>
              <SectionTitle>
                ៧. Khmer Royal Theme Settings
              </SectionTitle>

              <Grid container spacing={2}>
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
                      value={form[name] ?? "#000000"}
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
                    value={form.font_family ?? "Battambang"}
                    onChange={handleChange}
                    sx={fieldStyle}
                  >
                    <MenuItem value="Battambang">
                      Battambang
                    </MenuItem>

                    <MenuItem value="Moul">Moul</MenuItem>

                    <MenuItem value="Kantumruy Pro">
                      Kantumruy Pro
                    </MenuItem>

                    <MenuItem value="Playfair Display">
                      Playfair Display
                    </MenuItem>
                  </TextField>
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    fullWidth
                    label="Invitation Design"
                    name="design"
                    value={form.design ?? "floral3d"}
                    onChange={handleChange}
                    sx={fieldStyle}
                  >
                    <MenuItem value="floral3d">
                      Khmer Royal Floral 3D
                    </MenuItem>

                    <MenuItem value="royal">
                      Khmer Royal Luxury
                    </MenuItem>

                    <MenuItem value="classic">
                      Khmer Classic
                    </MenuItem>
                  </TextField>
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    fullWidth
                    label="Project Status"
                    name="status"
                    value={form.status ?? "draft"}
                    onChange={handleChange}
                    sx={fieldStyle}
                  >
                    <MenuItem value="draft">Draft</MenuItem>
                    <MenuItem value="published">
                      Published
                    </MenuItem>
                  </TextField>
                </Grid>
              </Grid>
            </Paper>

            {/* SAVE BUTTONS */}

            <Paper
              sx={{
                ...paperStyle,
                mb: 0,
                background: "#FFF9EC",
              }}
            >
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="flex-end"
                spacing={2}
              >
                <Button
                  variant="outlined"
                  onClick={handleBack}
                  sx={outlineButtonStyle}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="contained"
                  disabled={saving}
                  startIcon={
                    saving ? (
                      <CircularProgress
                        size={18}
                        color="inherit"
                      />
                    ) : (
                      <Save />
                    )
                  }
                  sx={goldButtonStyle}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </Stack>
            </Paper>
          </Box>

          {/* PROJECT IMAGE MANAGER */}

          <Divider
            sx={{
              my: 4,
              borderColor: COLORS.border,
              borderBottomWidth: 1.5,
            }}
          />

          <Paper sx={paperStyle}>
            <SectionTitle>
              <CloudUpload
                sx={{
                  verticalAlign: "middle",
                  mr: 1,
                  color: COLORS.gold,
                }}
              />
              ៨. Project Image Manager
            </SectionTitle>

            <Typography
              color={COLORS.muted}
              sx={{ mb: 3, lineHeight: 1.8 }}
            >
              គ្រប់គ្រងរូបភាពសម្រាប់ Wedding Invitation របស់ Project នេះ។
            </Typography>

            <ProjectImageManager
              projectId={project?.id || id}
            />
          </Paper>
        </Paper>

        {/* FOOTER */}

        <Box
          sx={{
            textAlign: "center",
            mt: 4,
            pb: 2,
          }}
        >
          <Typography
            sx={{
              color: COLORS.burgundy,
              fontWeight: 800,
              fontSize: 14,
            }}
          >
            Khmer Wedding Admin
          </Typography>

          <Typography
            variant="caption"
            sx={{ color: COLORS.muted }}
          >
            Khmer Royal Luxury Wedding Management System
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
