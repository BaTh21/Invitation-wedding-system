
import React, { useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Stack,
  TextField,
  Typography,
  MenuItem,
  Slider,
  Switch,
  FormControlLabel,
} from "@mui/material";

import {
  ArrowBack,
  Save,
  Celebration,
  LocalFlorist,
  VideoLibrary,
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";
import api from "../api";

const COLORS = {
  background: "#2B101B",
  dark: "#1A0911",
  gold: "#D4AF37",
  accent: "#E8C77A",
  text: "#F8EED8",
  muted: "#C8B89D",
  border: "rgba(212,175,55,0.4)",
};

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
  background_color: "#2B101B",
  text_color: "#F8EED8",
  accent_color: "#E8C77A",
  border_color: "#D4AF37",
  card_background_color: "#401827",
  overlay_color: "#160B14",
  overlay_opacity: 0.48,
  background_position: "center",
  background_size: "cover",
  music_url: "",
  video_url: "",
  video_opacity: 0.2,
  flower_animation: true,
  flower_color: "#E8A0B0",
  flower_density: 7,
  design: "floral3d",
  status: "draft",
};

const getErrorMessage = (error) => {
  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  return (
    detail ||
    error.response?.data?.message ||
    error.message ||
    "Unable to create wedding project."
  );
};

const fieldSx = {
  "& .MuiInputLabel-root": { color: COLORS.muted },
  "& .MuiInputLabel-root.Mui-focused": { color: COLORS.accent },
  "& .MuiOutlinedInput-root": {
    color: COLORS.text,
    bgcolor: "rgba(26,9,17,0.55)",
    "& fieldset": { borderColor: COLORS.border },
    "&:hover fieldset": { borderColor: COLORS.gold },
    "&.Mui-focused fieldset": { borderColor: COLORS.gold },
  },
  "& .MuiSvgIcon-root": { color: COLORS.accent },
};

const cardSx = {
  color: COLORS.text,
  bgcolor: "#401827",
  border: `1px solid ${COLORS.border}`,
  borderRadius: 3,
};

function SectionTitle({ icon, title, subtitle }) {
  return (
    <Stack direction="row" spacing={1.5} alignItems="center">
      {icon}
      <Box>
        <Typography fontWeight={900} color={COLORS.accent}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="caption" color={COLORS.muted}>
            {subtitle}
          </Typography>
        )}
      </Box>
    </Stack>
  );
}

export default function CreateWeddingProject() {
  const navigate = useNavigate();

  const [form, setForm] = useState({ ...initialForm });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSwitch = (event) => {
    const { name, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: checked,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.groom_name.trim() || !form.bride_name.trim()) {
      setError("Please enter both groom and bride names.");
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      ...form,
      groom_name: form.groom_name.trim(),
      bride_name: form.bride_name.trim(),
      wedding_date: form.wedding_date || null,
      wedding_time: form.wedding_time || null,
      venue: form.venue.trim(),
      address: form.address.trim(),
      map_url: form.map_url.trim(),
      phone: form.phone.trim(),
      message: form.message.trim(),
      video_opacity: Number(form.video_opacity),
      overlay_opacity: Number(form.overlay_opacity),
      flower_animation: Boolean(form.flower_animation),
      flower_density: Number(form.flower_density),
      design: "floral3d",
    };

    try {
      const response = await api.post("/projects/", payload);

      console.log("CREATE PROJECT RESPONSE:", response.data);

      if (response.data?.success === false) {
        throw new Error(
          response.data?.message || "Project creation failed."
        );
      }

      const project =
        response.data?.project ||
        response.data?.data?.project;

      if (!project?.id) {
        throw new Error(
          "The server did not return a project ID. Please check the backend response."
        );
      }

      navigate("/admin/projects", {
        replace: true,
        state: {
          created: true,
          project,
        },
      });
    } catch (err) {
      console.error("Create Project Error:", err);
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 2, md: 4 },
        color: COLORS.text,
        background: `
          radial-gradient(ellipse at top, rgba(139,23,53,0.3), transparent 55%),
          linear-gradient(145deg, ${COLORS.background}, ${COLORS.dark})
        `,
      }}
    >
      <Box sx={{ maxWidth: 1000, mx: "auto" }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate("/admin/projects")}
          sx={{ color: COLORS.accent, mb: 2 }}
        >
          Back to Projects
        </Button>

        <Card sx={{ ...cardSx, mb: 3 }}>
          <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Celebration
                sx={{ fontSize: 45, color: COLORS.gold }}
              />
              <Box>
                <Typography variant="h4" fontWeight={900} color={COLORS.accent}>
                  Create Wedding Project
                </Typography>
                <Typography color={COLORS.muted}>
                  Khmer Royal Wedding Invitation Management
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <Card sx={cardSx}>
              <CardContent sx={{ p: 3 }}>
                <SectionTitle
                  icon={<Celebration sx={{ color: COLORS.gold }} />}
                  title="Couple Information"
                  subtitle="Enter the bride and groom names"
                />

                <Divider sx={{ my: 2, borderColor: COLORS.border }} />

                <Stack spacing={2}>
                  <TextField
                    label="Groom Name"
                    name="groom_name"
                    value={form.groom_name}
                    onChange={handleChange}
                    required
                    fullWidth
                    sx={fieldSx}
                  />

                  <TextField
                    label="Bride Name"
                    name="bride_name"
                    value={form.bride_name}
                    onChange={handleChange}
                    required
                    fullWidth
                    sx={fieldSx}
                  />
                </Stack>
              </CardContent>
            </Card>

            <Card sx={cardSx}>
              <CardContent sx={{ p: 3 }}>
                <SectionTitle
                  icon={<Celebration sx={{ color: COLORS.gold }} />}
                  title="Wedding Information"
                  subtitle="Date, time and wedding venue"
                />

                <Divider sx={{ my: 2, borderColor: COLORS.border }} />

                <Stack spacing={2}>
                  <TextField
                    label="Wedding Date"
                    name="wedding_date"
                    type="date"
                    value={form.wedding_date}
                    onChange={handleChange}
                    fullWidth
                    sx={fieldSx}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />

                  <TextField
                    label="Wedding Time"
                    name="wedding_time"
                    type="time"
                    value={form.wedding_time}
                    onChange={handleChange}
                    fullWidth
                    sx={fieldSx}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />

                  <TextField
                    label="Wedding Venue"
                    name="venue"
                    value={form.venue}
                    onChange={handleChange}
                    fullWidth
                    sx={fieldSx}
                  />

                  <TextField
                    label="Full Address"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    fullWidth
                    multiline
                    minRows={2}
                    sx={fieldSx}
                  />

                  <TextField
                    label="Google Maps URL"
                    name="map_url"
                    value={form.map_url}
                    onChange={handleChange}
                    fullWidth
                    sx={fieldSx}
                  />

                  <TextField
                    label="Contact Phone"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    fullWidth
                    sx={fieldSx}
                  />

                  <TextField
                    label="Wedding Message"
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    fullWidth
                    multiline
                    minRows={3}
                    sx={fieldSx}
                  />
                </Stack>
              </CardContent>
            </Card>

            <Card sx={cardSx}>
              <CardContent sx={{ p: 3 }}>
                <SectionTitle
                  icon={<VideoLibrary sx={{ color: COLORS.gold }} />}
                  title="Media Settings"
                  subtitle="Invitation images, music and video"
                />

                <Divider sx={{ my: 2, borderColor: COLORS.border }} />

                <Stack spacing={2}>
                  <TextField
                    label="Cover Image URL"
                    name="cover_image"
                    value={form.cover_image}
                    onChange={handleChange}
                    fullWidth
                    sx={fieldSx}
                  />

                  <TextField
                    label="Background Image URL"
                    name="background_image"
                    value={form.background_image}
                    onChange={handleChange}
                    fullWidth
                    sx={fieldSx}
                  />

                  <TextField
                    label="Background Video URL"
                    name="video_url"
                    value={form.video_url}
                    onChange={handleChange}
                    fullWidth
                    sx={fieldSx}
                  />

                  <Typography color={COLORS.accent} fontWeight={700}>
                    Video Opacity: {Math.round(form.video_opacity * 100)}%
                  </Typography>

                  <Slider
                    value={Number(form.video_opacity)}
                    onChange={(_, value) =>
                      setForm((p) => ({ ...p, video_opacity: value }))
                    }
                    min={0}
                    max={1}
                    step={0.05}
                    sx={{ color: COLORS.gold }}
                  />

                  <TextField
                    label="Background Music URL"
                    name="music_url"
                    value={form.music_url}
                    onChange={handleChange}
                    fullWidth
                    sx={fieldSx}
                  />
                </Stack>
              </CardContent>
            </Card>

            <Card sx={cardSx}>
              <CardContent sx={{ p: 3 }}>
                <SectionTitle
                  icon={<LocalFlorist sx={{ color: COLORS.gold }} />}
                  title="Flower Animation Settings"
                  subtitle="Customize the floating flower effects"
                />

                <Divider sx={{ my: 2, borderColor: COLORS.border }} />

                <FormControlLabel
                  label="Enable Flower Animation"
                  sx={{ color: COLORS.text }}
                  control={
                    <Switch
                      name="flower_animation"
                      checked={form.flower_animation}
                      onChange={handleSwitch}
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": {
                          color: COLORS.gold,
                        },
                      }}
                    />
                  }
                />

                <Stack spacing={2} sx={{ mt: 2 }}>
                  <TextField
                    label="Flower Color"
                    name="flower_color"
                    type="color"
                    value={form.flower_color}
                    onChange={handleChange}
                    fullWidth
                    sx={fieldSx}
                  />

                  <Typography color={COLORS.accent} fontWeight={700}>
                    Flower Density: {form.flower_density}
                  </Typography>

                  <Slider
                    value={Number(form.flower_density)}
                    onChange={(_, value) =>
                      setForm((p) => ({ ...p, flower_density: value }))
                    }
                    min={0}
                    max={20}
                    step={1}
                    disabled={!form.flower_animation}
                    sx={{ color: COLORS.gold }}
                  />
                </Stack>
              </CardContent>
            </Card>

            <Card sx={cardSx}>
              <CardContent sx={{ p: 3 }}>
                <SectionTitle
                  icon={<Celebration sx={{ color: COLORS.gold }} />}
                  title="Invitation Settings"
                  subtitle="Select design and publication status"
                />

                <Divider sx={{ my: 2, borderColor: COLORS.border }} />

                <Stack spacing={2}>
                  <TextField
                    select
                    label="Invitation Design"
                    value="floral3d"
                    fullWidth
                    sx={fieldSx}
                    slotProps={{ select: { readOnly: true } }}
                  >
                    <MenuItem value="floral3d">
                      Khmer Royal Floral 3D
                    </MenuItem>
                  </TextField>

                  <TextField
                    select
                    label="Project Status"
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    fullWidth
                    sx={fieldSx}
                  >
                    <MenuItem value="draft">Draft</MenuItem>
                    <MenuItem value="published">Published</MenuItem>
                  </TextField>
                </Stack>
              </CardContent>
            </Card>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="flex-end"
              spacing={2}
            >
              <Button
                variant="outlined"
                onClick={() => navigate("/admin/projects")}
                sx={{ color: COLORS.accent, borderColor: COLORS.gold }}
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
                  bgcolor: COLORS.gold,
                  color: COLORS.dark,
                  fontWeight: 900,
                  px: 4,
                  "&:hover": { bgcolor: COLORS.accent },
                }}
              >
                {saving ? "Saving..." : "Create Project"}
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
