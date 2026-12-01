
import React, { useState } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Stack,
  Alert,
  MenuItem,
  CircularProgress,
  Divider,
  Grid,
  Paper,
  InputAdornment,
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
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";
import api from "../api";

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
  music_url: "",
  video_url: "",
  design: "khmer",
  status: "draft",
};

function getErrorMessage(error) {
  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        const field = item.loc?.slice(-1)[0];
        return field
          ? `${field}: ${item.msg}`
          : item.msg;
      })
      .join("\n");
  }

  if (typeof detail === "string") {
    return detail;
  }

  return (
    error.message ||
    "Unable to create wedding project. Please try again."
  );
}

export default function CreateWeddingProject() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    // Validate required information.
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

    setLoading(true);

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

        cover_image: form.cover_image.trim(),
        music_url: form.music_url.trim(),
        video_url: form.video_url.trim(),

        design: form.design,
        status: form.status,
      };

      const response = await api.post(
        "/projects/",
        payload
      );

      const createdProject = response.data || {};

      // Navigate to Projects after successful creation.
      navigate("/admin/projects", {
        replace: true,
        state: {
          created: true,
          project: createdProject,
        },
      });
    } catch (err) {
      console.error("Create project error:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const sectionTitle = (icon, title, description) => (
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

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f8f5f0",
        p: { xs: 2, md: 4 },
      }}
    >
      {/* Back button */}
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate("/admin/projects")}
        disabled={loading}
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
          maxWidth: 1000,
          mx: "auto",
          borderRadius: 3,
          border: "1px solid #eadcc8",
          overflow: "hidden",
        }}
      >
        {/* Header */}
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
                Create Wedding Project
              </Typography>

              <Typography
                sx={{
                  color: "#f4dfc1",
                  mt: 0.5,
                }}
              >
                Create a new Khmer wedding invitation website.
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
                mb: 3,
                whiteSpace: "pre-line",
              }}
            >
              {error}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleSubmit}
          >
            <Stack spacing={4}>

              {/* Couple Information */}
              <Box>
                {sectionTitle(
                  <Person sx={{ color: "#a67c45" }} />,
                  "Couple Information",
                  "Enter the names of the bride and groom."
                )}

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      {...textFieldProps}
                      label="Groom Name"
                      name="groom_name"
                      value={form.groom_name}
                      required
                      placeholder="Enter groom name"
                    />
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      {...textFieldProps}
                      label="Bride Name"
                      name="bride_name"
                      value={form.bride_name}
                      required
                      placeholder="Enter bride name"
                    />
                  </Grid>
                </Grid>
              </Box>

              <Divider />

              {/* Wedding Information */}
              <Box>
                {sectionTitle(
                  <Event sx={{ color: "#a67c45" }} />,
                  "Wedding Information",
                  "Set the wedding date and ceremony time."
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

              {/* Wedding Location */}
              <Box>
                {sectionTitle(
                  <LocationOn sx={{ color: "#a67c45" }} />,
                  "Wedding Location",
                  "Enter the venue and location details."
                )}

                <Stack spacing={2}>
                  <TextField
                    {...textFieldProps}
                    label="Wedding Venue"
                    name="venue"
                    value={form.venue}
                    placeholder="Enter wedding venue"
                  />

                  <TextField
                    {...textFieldProps}
                    label="Full Address"
                    name="address"
                    value={form.address}
                    multiline
                    rows={2}
                    placeholder="Enter full wedding address"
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
                    placeholder="Enter contact phone"
                  />
                </Stack>
              </Box>

              <Divider />

              {/* Invitation Message */}
              <Box>
                {sectionTitle(
                  <Celebration sx={{ color: "#a67c45" }} />,
                  "Invitation Message",
                  "Write a personal message for your wedding guests."
                )}

                <TextField
                  {...textFieldProps}
                  label="Wedding Invitation Message"
                  name="message"
                  value={form.message}
                  multiline
                  rows={4}
                  placeholder="សូមគោរពអញ្ជើញ លោកអ្នកចូលរួមជាភ្ញៀវកិត្តិយស..."
                />
              </Box>

              <Divider />

              {/* Wedding Media */}
              <Box>
                {sectionTitle(
                  <ImageIcon sx={{ color: "#a67c45" }} />,
                  "Wedding Media",
                  "Add your cover image, background music and video."
                )}

                <Stack spacing={2}>
                  <TextField
                    {...textFieldProps}
                    label="Cover Image URL"
                    name="cover_image"
                    value={form.cover_image}
                    placeholder="/images/couple-1.jpg"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <ImageIcon sx={{ color: "#a67c45" }} />
                        </InputAdornment>
                      ),
                    }}
                  />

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

              {/* Design and Status */}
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

              {/* Invitation URL information */}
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
                  A unique invitation URL will be generated
                  automatically after the project is created.
                </Typography>

                <Typography
                  variant="body2"
                  sx={{
                    mt: 1,
                    color: "#8b5e3c",
                    fontWeight: 600,
                  }}
                >
                  Example: your-domain.com/w/wedding-couple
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

              {/* Action buttons */}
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
                  onClick={() => navigate("/admin/projects")}
                  disabled={loading}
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
                  disabled={loading}
                  startIcon={
                    loading ? (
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
                  {loading
                    ? "Creating..."
                    : "Create Wedding Project"}
                </Button>
              </Stack>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
