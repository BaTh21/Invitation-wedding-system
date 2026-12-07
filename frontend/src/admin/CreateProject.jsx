
import React, { useState } from "react";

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
  CheckCircle,
  CloudUpload,
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";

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
  background_position: "center",

  flower_enabled: true,
  flower_count: 20,

  design: "floral3d",
  status: "draft",
};

// ======================================================
// INITIAL EVENTS
// ======================================================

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

const getCreatedProject = (data) => {
  return (
    data?.project ||
    data?.data?.project ||
    data?.data ||
    data
  );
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

    <Divider
      sx={{
        mt: 1,
        borderColor: COLORS.border,
      }}
    />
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
};

// ======================================================
// MAIN COMPONENT
// ======================================================

export default function CreateWeddingProject() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);

  const [events, setEvents] = useState([
    createEmptyEvent(),
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [createdProject, setCreatedProject] = useState(null);

  // ====================================================
  // HANDLE FORM CHANGE
  // ====================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ====================================================
  // HANDLE BOOLEAN CHANGE
  // ====================================================

  const handleBooleanChange = (name, value) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ====================================================
  // HANDLE EVENT CHANGE
  // ====================================================

  const handleEventChange = (index, field, value) => {
    setEvents((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );
  };

  // ====================================================
  // ADD EVENT
  // ====================================================

  const handleAddEvent = () => {
    setEvents((previous) => [
      ...previous,
      {
        ...createEmptyEvent(),
        sort_order: previous.length,
      },
    ]);
  };

  // ====================================================
  // REMOVE EVENT
  // ====================================================

  const handleRemoveEvent = (index) => {
    setEvents((previous) =>
      previous.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  // ====================================================
  // VALIDATE FORM
  // ====================================================

  const validateForm = () => {
    if (!form.groom_name.trim()) {
      return "សូមបញ្ចូលឈ្មោះកូនកំលោះ";
    }

    if (!form.bride_name.trim()) {
      return "សូមបញ្ចូលឈ្មោះកូនក្រមុំ";
    }

    if (!form.wedding_date) {
      return "សូមជ្រើសរើសថ្ងៃរៀបការ";
    }

    if (!form.venue.trim()) {
      return "សូមបញ្ចូលទីតាំងរៀបការ";
    }

    return "";
  };

  // ====================================================
  // CREATE PROJECT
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

    setLoading(true);

    try {
      const settings = {
        groom_name: form.groom_name.trim(),
        bride_name: form.bride_name.trim(),

        groom_father_name: form.groom_father_name.trim(),
        groom_mother_name: form.groom_mother_name.trim(),

        bride_father_name: form.bride_father_name.trim(),
        bride_mother_name: form.bride_mother_name.trim(),

        wedding_date: form.wedding_date,
        wedding_time: form.wedding_time,

        venue: form.venue.trim(),
        address: form.address.trim(),
        map_url: form.map_url.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),

        cover_image: form.cover_image.trim(),
        background_image: form.background_image.trim(),

        background_video:
          form.background_video.trim() ||
          form.video_url.trim(),

        video_url: form.video_url.trim(),
        music_url: form.music_url.trim(),

        primary_color: form.primary_color,
        secondary_color: form.secondary_color,
        background_color: form.background_color,
        text_color: form.text_color,

        font_family: form.font_family,

        overlay_opacity: form.overlay_opacity,
        background_position: form.background_position,

        flower_enabled: form.flower_enabled,
        flower_count: form.flower_count,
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
        groom_name: form.groom_name.trim(),
        bride_name: form.bride_name.trim(),

        wedding_date: form.wedding_date,
        wedding_time: form.wedding_time,

        venue: form.venue.trim(),
        address: form.address.trim(),

        design: form.design,
        status: form.status,

        settings,
        events: projectEvents,
        gallery: [],
      };

      const response = await api.post(
        "/projects/",
        payload
      );

      const project = getCreatedProject(response.data);

      if (!project?.id) {
        throw new Error(
          "Project ត្រូវបានបង្កើត ប៉ុន្តែមិនទទួលបាន Project ID ពី Backend ទេ។"
        );
      }

      setCreatedProject(project);

      setSuccess(
        "បង្កើត Wedding Project បានជោគជ័យ! ឥឡូវនេះអ្នកអាច Upload រូបភាពបាន។"
      );
    } catch (err) {
      console.error("Create project error:", err);

      const detail =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        "មិនអាចបង្កើត Wedding Project បានទេ។";

      setError(
        typeof detail === "string"
          ? detail
          : JSON.stringify(detail)
      );
    } finally {
      setLoading(false);
    }
  };

  // ====================================================
  // OPEN INVITATION
  // ====================================================

  const handleOpenInvitation = () => {
    if (!createdProject?.id) return;

    const slug =
      createdProject.slug ||
      createdProject.project_slug;

    if (slug) {
      window.open(
        `/invitation/${slug}`,
        "_blank",
        "noopener,noreferrer"
      );
    } else {
      setError(
        "មិនទាន់មាន Invitation URL ឬ Project Slug ពី Backend ទេ។"
      );
    }
  };

  // ====================================================
  // BACK TO PROJECTS
  // ====================================================

  const handleBackToProjects = () => {
    navigate("/admin/projects");
  };

  // ====================================================
  // CREATED PROJECT VIEW
  // ====================================================

  if (createdProject) {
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
            <Stack
              direction="row"
              spacing={2}
              alignItems="center"
              sx={{ mb: 3 }}
            >
              <CheckCircle
                sx={{
                  color: "#66BB6A",
                  fontSize: 38,
                }}
              />

              <Box>
                <Typography
                  variant="h5"
                  fontWeight={700}
                  color={COLORS.gold}
                >
                  Wedding Project Created
                </Typography>

                <Typography color={COLORS.muted}>
                  Project ID: {createdProject.id}
                </Typography>
              </Box>
            </Stack>

            {success && (
              <Alert
                severity="success"
                sx={{ mb: 3 }}
              >
                {success}
              </Alert>
            )}

            {error && (
              <Alert
                severity="error"
                sx={{ mb: 3 }}
              >
                {error}
              </Alert>
            )}

            <Box sx={{ mb: 4 }}>
              <Typography
                variant="h6"
                color={COLORS.text}
                fontWeight={700}
              >
                {createdProject.groom_name ||
                  form.groom_name}{" "}
                &{" "}
                {createdProject.bride_name ||
                  form.bride_name}
              </Typography>

              <Typography color={COLORS.muted}>
                {createdProject.wedding_date ||
                  form.wedding_date}
              </Typography>
            </Box>

            <Divider
              sx={{
                mb: 3,
                borderColor: COLORS.border,
              }}
            />

            <SectionTitle>
              <CloudUpload
                sx={{
                  verticalAlign: "middle",
                  mr: 1,
                }}
              />
              Project Image Manager
            </SectionTitle>

            <Typography
              color={COLORS.muted}
              sx={{ mb: 3 }}
            >
              សូម Upload រូបភាពសម្រាប់ Wedding Invitation
              របស់ Project នេះ។
            </Typography>

            <ProjectImageManager
              projectId={createdProject.id}
            />

            <Stack
              direction={{
                xs: "column",
                sm: "row",
              }}
              spacing={2}
              sx={{ mt: 4 }}
            >
              <Button
                variant="outlined"
                startIcon={<ArrowBack />}
                onClick={handleBackToProjects}
                sx={{
                  color: COLORS.gold,
                  borderColor: COLORS.gold,
                }}
              >
                Back to Projects
              </Button>

              <Button
                variant="contained"
                startIcon={<Visibility />}
                onClick={handleOpenInvitation}
                sx={{
                  background: COLORS.gold,
                  color: "#2B101B",
                  fontWeight: 700,
                  "&:hover": {
                    background: COLORS.lightGold,
                  },
                }}
              >
                Open Invitation
              </Button>
            </Stack>
          </Paper>
        </Container>
      </Box>
    );
  }

  // ====================================================
  // CREATE PROJECT FORM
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
            direction={{
              xs: "column",
              sm: "row",
            }}
            justifyContent="space-between"
            alignItems={{
              xs: "flex-start",
              sm: "center",
            }}
            spacing={2}
            sx={{ mb: 4 }}
          >
            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                color={COLORS.gold}
              >
                Create Wedding Project
              </Typography>

              <Typography
                color={COLORS.muted}
                sx={{ mt: 1 }}
              >
                បង្កើតគម្រោងអាពាហ៍ពិពាហ៍ខ្មែរបែប
                Khmer Royal Luxury
              </Typography>
            </Box>

            <Button
              startIcon={<ArrowBack />}
              onClick={handleBackToProjects}
              sx={{
                color: COLORS.gold,
              }}
            >
              Back
            </Button>
          </Stack>

          {error && (
            <Alert
              severity="error"
              sx={{ mb: 3 }}
            >
              {error}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleSubmit}
          >
            {/* ======================================== */}
            {/* COUPLE INFORMATION */}
            {/* ======================================== */}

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

            {/* ======================================== */}
            {/* PARENTS */}
            {/* ======================================== */}

            <SectionTitle>
              ២. ព័ត៌មានមាតាបិតា
            </SectionTitle>

            <Grid container spacing={2} sx={{ mb: 4 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="ឈ្មោះឪពុកកូនកំលោះ"
                  name="groom_father_name"
                  value={form.groom_father_name}
                  onChange={handleChange}
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="ឈ្មោះម្តាយកូនកំលោះ"
                  name="groom_mother_name"
                  value={form.groom_mother_name}
                  onChange={handleChange}
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="ឈ្មោះឪពុកកូនក្រមុំ"
                  name="bride_father_name"
                  value={form.bride_father_name}
                  onChange={handleChange}
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="ឈ្មោះម្តាយកូនក្រមុំ"
                  name="bride_mother_name"
                  value={form.bride_mother_name}
                  onChange={handleChange}
                  sx={fieldStyle}
                />
              </Grid>
            </Grid>

            {/* ======================================== */}
            {/* WEDDING INFORMATION */}
            {/* ======================================== */}

            <SectionTitle>
              ៣. ព័ត៌មានថ្ងៃអាពាហ៍ពិពាហ៍
            </SectionTitle>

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
                  InputLabelProps={{
                    shrink: true,
                  }}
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
                  InputLabelProps={{
                    shrink: true,
                  }}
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

            {/* ======================================== */}
            {/* EVENTS */}
            {/* ======================================== */}

            <SectionTitle>
              ៤. កម្មវិធីពិធីមង្គលការ
            </SectionTitle>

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
                      <Typography
                        fontWeight={700}
                        color={COLORS.gold}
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
                          value={item.event_date}
                          onChange={(e) =>
                            handleEventChange(
                              index,
                              "event_date",
                              e.target.value
                            )
                          }
                          InputLabelProps={{
                            shrink: true,
                          }}
                          sx={fieldStyle}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          type="time"
                          label="ម៉ោង"
                          value={item.time}
                          onChange={(e) =>
                            handleEventChange(
                              index,
                              "time",
                              e.target.value
                            )
                          }
                          InputLabelProps={{
                            shrink: true,
                          }}
                          sx={fieldStyle}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="ទីតាំង"
                          value={item.location}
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
                          value={item.description}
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

            {/* ======================================== */}
            {/* MEDIA SETTINGS */}
            {/* ======================================== */}

            <SectionTitle>
              ៥. រូបភាព វីដេអូ និងតន្ត្រី
            </SectionTitle>

            <Typography
              color={COLORS.muted}
              sx={{ mb: 2 }}
            >
              អ្នកអាចដាក់ Image URL នៅទីនេះ ឬបង្កើត Project
              រួច Upload រូបភាពតាម Project Image Manager។
            </Typography>

            <Grid container spacing={2} sx={{ mb: 4 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Cover Image URL"
                  name="cover_image"
                  value={form.cover_image}
                  onChange={handleChange}
                  placeholder="https://example.com/cover.jpg"
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Background Image URL"
                  name="background_image"
                  value={form.background_image}
                  onChange={handleChange}
                  placeholder="https://example.com/background.jpg"
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Background Video URL"
                  name="background_video"
                  value={form.background_video}
                  onChange={handleChange}
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Video URL"
                  name="video_url"
                  value={form.video_url}
                  onChange={handleChange}
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Background Music URL"
                  name="music_url"
                  value={form.music_url}
                  onChange={handleChange}
                  placeholder="/media/khmer-wedding-music.mp3"
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12}>
                <Typography color={COLORS.muted}>
                  Video Opacity
                </Typography>

                <Slider
                  value={form.overlay_opacity}
                  min={0}
                  max={1}
                  step={0.05}
                  onChange={(_, value) =>
                    setForm((previous) => ({
                      ...previous,
                      overlay_opacity: value,
                    }))
                  }
                  sx={{
                    color: COLORS.gold,
                  }}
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
                  <MenuItem value="center">Center</MenuItem>
                  <MenuItem value="top">Top</MenuItem>
                  <MenuItem value="bottom">Bottom</MenuItem>
                  <MenuItem value="left">Left</MenuItem>
                  <MenuItem value="right">Right</MenuItem>
                </TextField>
              </Grid>
            </Grid>

            {/* ======================================== */}
            {/* FLOWER SETTINGS */}
            {/* ======================================== */}

            <SectionTitle>
              ៦. Flower Animation Settings
            </SectionTitle>

            <Grid container spacing={2} sx={{ mb: 4 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Flower Animation"
                  value={form.flower_enabled ? "true" : "false"}
                  onChange={(e) =>
                    handleBooleanChange(
                      "flower_enabled",
                      e.target.value === "true"
                    )
                  }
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
                  onChange={(e) =>
                    setForm((previous) => ({
                      ...previous,
                      flower_count: Math.max(
                        0,
                        Math.min(
                          100,
                          Number(e.target.value) || 0
                        )
                      ),
                    }))
                  }
                  sx={fieldStyle}
                />
              </Grid>
            </Grid>

            {/* ======================================== */}
            {/* THEME SETTINGS */}
            {/* ======================================== */}

            <SectionTitle>
              ៧. Khmer Royal Theme Settings
            </SectionTitle>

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
                    sx={{
                      ...fieldStyle,
                      "& input": {
                        minHeight: 40,
                        cursor: "pointer",
                      },
                    }}
                    InputLabelProps={{
                      shrink: true,
                    }}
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
                  <MenuItem value="Battambang">
                    Battambang
                  </MenuItem>

                  <MenuItem value="Moul">
                    Moul
                  </MenuItem>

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
                  value={form.design}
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
                  value={form.status}
                  onChange={handleChange}
                  sx={fieldStyle}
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

            {/* ======================================== */}
            {/* SUBMIT */}
            {/* ======================================== */}

            <Divider
              sx={{
                mb: 3,
                borderColor: COLORS.border,
              }}
            />

            <Stack
              direction={{
                xs: "column",
                sm: "row",
              }}
              justifyContent="flex-end"
              spacing={2}
            >
              <Button
                variant="outlined"
                onClick={handleBackToProjects}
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
                disabled={loading}
                startIcon={
                  loading ? (
                    <CircularProgress
                      size={18}
                      color="inherit"
                    />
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
                {loading
                  ? "Creating Project..."
                  : "Create Wedding Project"}
              </Button>
            </Stack>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
