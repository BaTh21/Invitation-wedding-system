
import React, { useCallback, useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import {
  Add,
  ArrowBack,
  Delete,
  Edit,
  Refresh,
  Visibility,
  Celebration,
  ContentCopy,
  OpenInNew,
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";
import api from "../api";

const emptyForm = {
  groom_name: "",
  bride_name: "",
  wedding_date: "",
  wedding_time: "",
  venue: "",
  address: "",
  design: "khmer",
  status: "draft",
};

const getErrorMessage = (error, fallback) => {
  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  return detail || error.message || fallback;
};

export default function Projects() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });

  const [deleteId, setDeleteId] = useState(null);

  // Load all projects
  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/projects/");

      const data = response.data;

      // Support both array and { projects: [] } responses
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.projects)
          ? data.projects
          : [];

      setProjects(list);
    } catch (err) {
      console.error("Fetch Projects Error:", err);
      setError(
        getErrorMessage(err, "Unable to load wedding projects.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // Create dialog
  const openCreateDialog = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setDialogOpen(true);
  };

  // Edit dialog
  const openEditDialog = (project) => {
    setEditingId(project.id);

    setForm({
      groom_name: project.groom_name || "",
      bride_name: project.bride_name || "",
      wedding_date: project.wedding_date || "",
      wedding_time: project.wedding_time || "",
      venue: project.venue || "",
      address: project.address || "",
      design: project.design || "khmer",
      status: project.status || "draft",
    });

    setError("");
    setDialogOpen(true);
  };

  const closeDialog = () => {
    if (saving) return;

    setDialogOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  };

  // Form input
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Save project
  const handleSave = async () => {
    if (!form.groom_name.trim() || !form.bride_name.trim()) {
      setError("Please enter both groom and bride names.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      groom_name: form.groom_name.trim(),
      bride_name: form.bride_name.trim(),
      wedding_date: form.wedding_date || null,
      wedding_time: form.wedding_time || null,
      venue: form.venue.trim(),
      address: form.address.trim(),
      design: form.design,
      status: form.status,
    };

    try {
      if (editingId !== null) {
        await api.put(`/projects/${editingId}`, payload);
        setSuccess("Wedding project updated successfully.");
      } else {
        await api.post("/projects/", payload);
        setSuccess("Wedding project created successfully.");
      }

      setDialogOpen(false);
      setEditingId(null);
      setForm({ ...emptyForm });

      await fetchProjects();
    } catch (err) {
      console.error("Save Project Error:", err);
      setError(
        getErrorMessage(err, "Unable to save wedding project.")
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete project
  const handleDelete = async () => {
    if (deleteId === null) return;

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      await api.delete(`/projects/${deleteId}`);

      setDeleteId(null);
      setSuccess("Wedding project deleted successfully.");

      await fetchProjects();
    } catch (err) {
      console.error("Delete Project Error:", err);

      setError(
        getErrorMessage(err, "Unable to delete wedding project.")
      );
    } finally {
      setDeleting(false);
    }
  };

  // Invitation URL
  const getInvitationUrl = (slug) => {
    if (!slug) return "";

    return `${window.location.origin}/w/${encodeURIComponent(slug)}`;
  };

  const openInvitation = (slug) => {
    if (!slug) return;

    window.open(
      getInvitationUrl(slug),
      "_blank",
      "noopener,noreferrer"
    );
  };

  const copyInvitation = async (slug) => {
    if (!slug) return;

    try {
      await navigator.clipboard.writeText(getInvitationUrl(slug));
      setSuccess("Invitation URL copied successfully.");
      setError("");
    } catch (err) {
      console.error("Copy URL Error:", err);
      setError("Unable to copy URL. Please copy it manually.");
    }
  };

  const publishedCount = projects.filter(
    (project) => project.status === "published"
  ).length;

  const draftCount = projects.filter(
    (project) => project.status !== "published"
  ).length;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f8f5f0",
        p: { xs: 2, md: 4 },
      }}
    >
      {/* Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        spacing={2}
        mb={4}
      >
        <Box>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate("/admin/dashboard")}
            sx={{ color: "#6d343b", mb: 1 }}
          >
            Back to Dashboard
          </Button>

          <Stack direction="row" alignItems="center" spacing={1}>
            <Celebration sx={{ color: "#a67c45", fontSize: 36 }} />

            <Typography
              variant="h4"
              fontWeight="bold"
              color="#6d343b"
            >
              Wedding Projects
            </Typography>
          </Stack>

          <Typography color="text.secondary" mt={1}>
            Manage all your Khmer wedding invitation projects.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Tooltip title="Refresh Projects">
            <span>
              <IconButton
                onClick={fetchProjects}
                disabled={loading}
                sx={{
                  bgcolor: "#fff",
                  color: "#8b5e3c",
                  border: "1px solid #eadcc8",
                }}
              >
                <Refresh />
              </IconButton>
            </span>
          </Tooltip>

          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={openCreateDialog}
            sx={{
              bgcolor: "#a67c45",
              "&:hover": { bgcolor: "#896338" },
            }}
          >
            Create Project
          </Button>
        </Stack>
      </Stack>

      <Divider sx={{ mb: 3, borderColor: "#e4d5c0" }} />

      {/* Alerts */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      {success && (
        <Alert
          severity="success"
          sx={{ mb: 3 }}
          onClose={() => setSuccess("")}
        >
          {success}
        </Alert>
      )}

      {/* Statistics */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          {
            label: "Total Projects",
            value: projects.length,
          },
          {
            label: "Published",
            value: publishedCount,
          },
          {
            label: "Draft Projects",
            value: draftCount,
          },
        ].map((item) => (
          <Grid key={item.label} size={{ xs: 12, sm: 4 }}>
            <Card
              elevation={0}
              sx={{
                border: "1px solid #eadcc8",
                borderRadius: 3,
              }}
            >
              <CardContent>
                <Typography color="text.secondary">
                  {item.label}
                </Typography>

                <Typography
                  variant="h3"
                  fontWeight="bold"
                  color="#6d343b"
                >
                  {item.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Loading */}
      {loading && (
        <Box
          sx={{
            py: 8,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <CircularProgress sx={{ color: "#a67c45" }} />
        </Box>
      )}

      {/* Empty State */}
      {!loading && projects.length === 0 && (
        <Card
          elevation={0}
          sx={{
            p: 5,
            textAlign: "center",
            border: "1px dashed #cbb58f",
            borderRadius: 3,
          }}
        >
          <Celebration
            sx={{ fontSize: 55, color: "#a67c45", mb: 2 }}
          />

          <Typography
            variant="h6"
            color="#6d343b"
            fontWeight="bold"
          >
            No Wedding Projects Yet
          </Typography>

          <Typography color="text.secondary" mt={1} mb={3}>
            Create your first wedding invitation project.
          </Typography>

          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={openCreateDialog}
            sx={{
              bgcolor: "#a67c45",
              "&:hover": { bgcolor: "#896338" },
            }}
          >
            Create First Project
          </Button>
        </Card>
      )}

      {/* Project Cards */}
      {!loading && projects.length > 0 && (
        <Grid container spacing={3}>
          {projects.map((project) => (
            <Grid
              key={project.id}
              size={{ xs: 12, sm: 6, lg: 4 }}
            >
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  border: "1px solid #eadcc8",
                  borderRadius: 3,
                  transition: "0.25s",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "0 10px 28px rgba(109,52,59,0.10)",
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    spacing={1}
                  >
                    <Box>
                      <Typography
                        variant="h6"
                        fontWeight="bold"
                        color="#6d343b"
                      >
                        {project.groom_name} & {project.bride_name}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Project #{project.id}
                      </Typography>
                    </Box>

                    <Chip
                      size="small"
                      label={project.status || "draft"}
                      color={
                        project.status === "published"
                          ? "success"
                          : "default"
                      }
                    />
                  </Stack>

                  <Divider sx={{ my: 2 }} />

                  <Stack spacing={1}>
                    <Typography variant="body2">
                      <strong>Date:</strong>{" "}
                      {project.wedding_date || "Not set"}
                    </Typography>

                    <Typography variant="body2">
                      <strong>Time:</strong>{" "}
                      {project.wedding_time || "Not set"}
                    </Typography>

                    <Typography variant="body2">
                      <strong>Venue:</strong>{" "}
                      {project.venue || "Not set"}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ overflowWrap: "anywhere" }}
                    >
                      <strong>Slug:</strong>{" "}
                      {project.slug || "Not generated"}
                    </Typography>
                  </Stack>

                  <Divider sx={{ my: 2 }} />

                  <Stack
                    direction="row"
                    spacing={1}
                    flexWrap="wrap"
                    useFlexGap
                  >
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<Edit />}
                      onClick={() => openEditDialog(project)}
                    >
                      Edit
                    </Button>

                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<Visibility />}
                      disabled={
                        project.status !== "published" || !project.slug
                      }
                      onClick={() => openInvitation(project.slug)}
                    >
                      View
                    </Button>

                    <Button
                      size="small"
                      color="error"
                      variant="outlined"
                      startIcon={<Delete />}
                      disabled={
                        project.slug === "legacy-wedding" || deleting
                      }
                      onClick={() => setDeleteId(project.id)}
                    >
                      Delete
                    </Button>
                  </Stack>

                  {/* Invitation URL */}
                  <Box
                    sx={{
                      mt: 2,
                      p: 1.5,
                      bgcolor: "#faf6ef",
                      borderRadius: 2,
                      border: "1px solid #eadcc8",
                    }}
                  >
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                      mb={0.5}
                    >
                      Invitation URL
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{
                        overflowWrap: "anywhere",
                        color: "#6d343b",
                        mb: 1,
                      }}
                    >
                      {getInvitationUrl(project.slug) || "Not available"}
                    </Typography>

                    <Stack direction="row" spacing={1}>
                      <Button
                        size="small"
                        startIcon={<ContentCopy />}
                        disabled={!project.slug}
                        onClick={() => copyInvitation(project.slug)}
                      >
                        Copy URL
                      </Button>

                      <Button
                        size="small"
                        startIcon={<OpenInNew />}
                        disabled={
                          project.status !== "published" || !project.slug
                        }
                        onClick={() => openInvitation(project.slug)}
                      >
                        Open
                      </Button>
                    </Stack>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create / Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={closeDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          sx={{ color: "#6d343b", fontWeight: "bold" }}
        >
          {editingId !== null
            ? "Edit Wedding Project"
            : "Create Wedding Project"}
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Groom Name"
              name="groom_name"
              value={form.groom_name}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              label="Bride Name"
              name="bride_name"
              value={form.bride_name}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
              label="Wedding Date"
              name="wedding_date"
              type="date"
              value={form.wedding_date}
              onChange={handleChange}
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />

            <TextField
              label="Wedding Time"
              name="wedding_time"
              type="time"
              value={form.wedding_time}
              onChange={handleChange}
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />

            <TextField
              label="Venue"
              name="venue"
              value={form.venue}
              onChange={handleChange}
              fullWidth
            />

            <TextField
              label="Address"
              name="address"
              value={form.address}
              onChange={handleChange}
              fullWidth
              multiline
              minRows={2}
            />

            <TextField
              select
              label="Invitation Design"
              name="design"
              value={form.design}
              onChange={handleChange}
              fullWidth
            >
              <MenuItem value="khmer">
                Traditional Khmer
              </MenuItem>

              <MenuItem value="luxury">
                Luxury Khmer
              </MenuItem>
            </TextField>

            <TextField
              select
              label="Project Status"
              name="status"
              value={form.status}
              onChange={handleChange}
              fullWidth
            >
              <MenuItem value="draft">Draft</MenuItem>
              <MenuItem value="published">Published</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button onClick={closeDialog} disabled={saving}>
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving}
            sx={{
              bgcolor: "#a67c45",
              "&:hover": { bgcolor: "#896338" },
            }}
          >
            {saving ? (
              <CircularProgress size={22} color="inherit" />
            ) : editingId !== null ? (
              "Save Changes"
            ) : (
              "Create Project"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog
        open={deleteId !== null}
        onClose={() => {
          if (!deleting) setDeleteId(null);
        }}
      >
        <DialogTitle color="error">
          Delete Wedding Project?
        </DialogTitle>

        <DialogContent>
          <Typography>
            This will delete the project and its associated guests,
            RSVPs, events, gallery and settings. This action cannot
            be undone.
          </Typography>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setDeleteId(null)}
            disabled={deleting}
          >
            Cancel
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              "Delete Project"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
