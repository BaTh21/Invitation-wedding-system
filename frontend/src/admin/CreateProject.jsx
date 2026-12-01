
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
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";
import api from "../api";
import { uploadToCloudinary } from "../utils/cloudinary";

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
  gallery: [],
  music_url: "",
  video_url: "",
  design: "khmer",
  status: "draft",
};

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

function getErrorMessage(error) {
  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        const field = item.loc?.slice(-1)[0];
        return field ? `${field}: ${item.msg}` : item.msg;
      })
      .join("\n");
  }

  if (typeof detail === "string") return detail;

  return error.message || "Unable to create wedding project.";
}

export default function CreateWeddingProject() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState({
    cover: false,
    background: false,
    gallery: false,
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Upload one image to Cloudinary.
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
      setError(err.message || "Image upload failed.");
    } finally {
      setUploading((previous) => ({
        ...previous,
        [uploadKey]: false,
      }));
    }
  };

  // Upload multiple gallery images.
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

    if (Object.values(uploading).some(Boolean)) {
      setError("Please wait until all images finish uploading.");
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

        cover_image: form.cover_image,
        background_image: form.background_image,
        background_color: form.background_color,

        gallery: form.gallery,

        music_url: form.music_url.trim(),
        video_url: form.video_url.trim(),

        design: form.design,
        status: form.status,
      };

      const response = await api.post("/projects/", payload);

      navigate("/admin/projects", {
        replace: true,
        state: {
          created: true,
          project: response.data || {},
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
      <Stack direction="row" alignItems="center" spacing={1}>
        {icon}
        <Typography variant="h6" fontWeight={700} color="#6d343b">
          {title}
        </Typography>
      </Stack>

      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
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

  const hasUploading = Object.values(uploading).some(Boolean);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f8f5f0",
        p: { xs: 2, md: 4 },
      }}
    >
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate("/admin/projects")}
        disabled={loading || hasUploading}
        sx={{ color: "#8b5e3c", mb: 3, fontWeight: 600 }}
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
            background: "linear-gradient(120deg,#51262c,#8b5e3c)",
            color: "#fff",
            p: { xs: 3, md: 4 },
          }}
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Celebration sx={{ fontSize: 42, color: "#e5c27b" }} />

            <Box>
              <Typography
                variant="h4"
                fontWeight={700}
                sx={{ fontSize: { xs: "1.5rem", md: "2rem" } }}
              >
                Create Wedding Project
              </Typography>

              <Typography sx={{ color: "#f4dfc1", mt: 0.5 }}>
                Create a new Khmer wedding invitation website.
              </Typography>
            </Box>
          </Stack>
        </Box>

        <CardContent sx={{ p: { xs: 2, md: 4 } }}>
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

              {/* Cover Image */}
              <Box>
                {sectionTitle(
                  <ImageIcon sx={{ color: "#a67c45" }} />,
                  "Wedding Cover Image",
                  "Upload the main cover image for this wedding invitation."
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
                  disabled={uploading.cover || loading}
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
                      onClick={() =>
                        setForm((previous) => ({
                          ...previous,
                          cover_image: "",
                        }))
                      }
                      sx={{ mt: 1 }}
                    >
                      Remove Cover Image
                    </Button>
                  </Box>
                )}
              </Box>

              <Divider />

              {/* Background Image */}
              <Box>
                {sectionTitle(
                  <ImageIcon sx={{ color: "#a67c45" }} />,
                  "Wedding Background Image",
                  "Upload a background image for the invitation website."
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
                  disabled={uploading.background || loading}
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
                        setForm((previous) => ({
                          ...previous,
                          background_image: "",
                        }))
                      }
                      sx={{ mt: 1 }}
                    >
                      Remove Background Image
                    </Button>
                  </Box>
                )}
              </Box>

              <Divider />

              {/* Gallery */}
              <Box>
                {sectionTitle(
                  <Collections sx={{ color: "#a67c45" }} />,
                  "Wedding Gallery",
                  "Upload multiple wedding photos. Maximum 20 images."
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
                  disabled={uploading.gallery || loading}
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

                {form.gallery.length > 0 && (
                  <Grid container spacing={2} sx={{ mt: 1 }}>
                    {form.gallery.map((image, index) => (
                      <Grid size={{ xs: 12, sm: 6, md: 4 }} key={`${image.image_url}-${index}`}>
                        <Paper
                          variant="outlined"
                          sx={{ p: 1.2, borderRadius: 2 }}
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
                              handleGalleryCaption(index, event.target.value)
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
                              color="default"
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
                )}
              </Box>

              <Divider />

              {/* Background Color */}
              <Box>
                {sectionTitle(
                  <Palette sx={{ color: "#a67c45" }} />,
                  "Background Color",
                  "Choose the background color for this wedding project."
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
                              ? "2px solid #a67c45"
                              : "1px solid #eadcc8",
                          bgcolor: "#fff",
                          transition: "0.2s",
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

                        <Typography variant="caption" color="text.secondary">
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

                <Box
                  sx={{
                    mt: 2,
                    p: 2,
                    borderRadius: 2,
                    bgcolor: form.background_color,
                    color:
                      ["#F5F0E6", "#E8D5B5", "#FFFFFF", "#E8BFC3"].includes(
                        form.background_color
                      )
                        ? "#333"
                        : "#fff",
                    border: "1px solid #ddd",
                  }}
                >
                  <Typography fontWeight={700}>
                    Background Color Preview
                  </Typography>
                  <Typography variant="body2">
                    {form.background_color}
                  </Typography>
                </Box>
              </Box>

              <Divider />

              {/* Music and Video */}
              <Box>
                {sectionTitle(
                  <MusicNote sx={{ color: "#a67c45" }} />,
                  "Wedding Music & Video",
                  "Add background music and video URLs."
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
                <Typography fontWeight={700} color="#6d343b">
                  Invitation URL
                </Typography>

                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  A unique invitation URL will be generated automatically after
                  the project is created.
                </Typography>

                <Typography
                  variant="body2"
                  sx={{ mt: 1, color: "#8b5e3c", fontWeight: 600 }}
                >
                  Example: your-domain.com/w/wedding-couple
                </Typography>

                {form.status === "draft" && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    This project will remain private until it is published.
                  </Alert>
                )}
              </Paper>

              {/* Action buttons */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                justifyContent="flex-end"
              >
                <Button
                  variant="outlined"
                  onClick={() => navigate("/admin/projects")}
                  disabled={loading || hasUploading}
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
                  disabled={loading || hasUploading}
                  startIcon={
                    loading || hasUploading ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      <Save />
                    )
                  }
                  sx={{
                    bgcolor: "#6d343b",
                    px: 4,
                    py: 1.4,
                    "&:hover": { bgcolor: "#51262c" },
                  }}
                >
                  {loading
                    ? "Creating..."
                    : hasUploading
                      ? "Uploading Images..."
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
