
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
  Slider,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
  FormControlLabel,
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
  Event,
  LocationOn,
  Close,
  LocalFlorist,
} from "@mui/icons-material";

import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api";

const COLORS = {
  background: "#2B101B",
  dark: "#1A0911",
  primary: "#8B1735",
  gold: "#D4AF37",
  accent: "#E8C77A",
  text: "#F8EED8",
  muted: "#C8B89D",
  border: "rgba(212,175,55,0.45)",
};

const emptyForm = {
  groom_name: "",
  bride_name: "",
  wedding_date: "",
  wedding_time: "",
  venue: "",
  address: "",
  design: "floral3d",
  status: "draft",
  video_opacity: 0.2,
  flower_animation: true,
  flower_color: "#E8A0B0",
  flower_density: 7,
};

const getErrorMessage = (error, fallback) => {
  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  return (
    detail ||
    error.response?.data?.message ||
    error.message ||
    fallback
  );
};

const panelSx = {
  background: "linear-gradient(145deg, #401827, #230C17)",
  border: `1px solid ${COLORS.border}`,
  borderRadius: 3,
  color: COLORS.text,
  boxShadow: "0 12px 35px rgba(0,0,0,0.18)",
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

function KhmerOrnament({ size = 75, opacity = 0.8 }) {
  return (
    <Box
      component="svg"
      viewBox="0 0 120 120"
      sx={{ width: size, height: size, opacity, flexShrink: 0 }}
    >
      <g fill="none" stroke={COLORS.gold} strokeWidth="1.5">
        <path d="M60 8 C42 25 32 38 60 60 C88 38 78 25 60 8Z" />
        <path d="M60 112 C42 95 32 82 60 60 C88 82 78 95 60 112Z" />
        <path d="M8 60 C25 42 38 32 60 60 C38 88 25 78 8 60Z" />
        <path d="M112 60 C95 42 82 32 60 60 C82 88 95 78 112 60Z" />
        <circle cx="60" cy="60" r="12" />
        <circle cx="60" cy="60" r="4" fill={COLORS.gold} />
      </g>
    </Box>
  );
}

function ProjectCard({
  project,
  onEdit,
  onDelete,
  onOpen,
  onCopy,
  deleting,
}) {
  const published = project.status === "published";

  const invitationUrl = project.slug
    ? `${window.location.origin}/w/${encodeURIComponent(project.slug)}`
    : "";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ height: "100%" }}
    >
      <Card
        sx={{
          ...panelSx,
          height: "100%",
          overflow: "hidden",
          transition: "0.25s",
          "&:hover": {
            transform: "translateY(-4px)",
            borderColor: COLORS.gold,
          },
        }}
      >
        <Box
          sx={{
            height: 4,
            background: `linear-gradient(90deg, transparent, ${COLORS.gold}, transparent)`,
          }}
        />

        <CardContent sx={{ p: 2.5 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="flex-start"
            spacing={1}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="h6"
                fontWeight={900}
                color={COLORS.accent}
                sx={{ overflowWrap: "anywhere" }}
              >
                {project.groom_name || "Groom"} &{" "}
                {project.bride_name || "Bride"}
              </Typography>

              <Typography variant="caption" color={COLORS.muted}>
                PROJECT #{project.id}
              </Typography>
            </Box>

            <Chip
              size="small"
              label={published ? "PUBLISHED" : "DRAFT"}
              sx={{
                color: published ? "#B9E8CD" : COLORS.accent,
                bgcolor: published
                  ? "rgba(76,175,130,0.14)"
                  : "rgba(212,175,55,0.12)",
                border: `1px solid ${COLORS.border}`,
                fontWeight: 800,
              }}
            />
          </Stack>

          <Divider sx={{ my: 2, borderColor: COLORS.border }} />

          <Stack spacing={1.3}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Event sx={{ color: COLORS.gold, fontSize: 18 }} />
              <Typography variant="body2">
                {project.wedding_date || "Date not set"}
                {project.wedding_time
                  ? ` · ${project.wedding_time}`
                  : ""}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <LocationOn sx={{ color: COLORS.gold, fontSize: 18 }} />
              <Typography
                variant="body2"
                sx={{ overflowWrap: "anywhere" }}
              >
                {project.venue || "Venue not set"}
              </Typography>
            </Stack>

            <Typography variant="caption" color={COLORS.muted}>
              Slug: {project.slug || "Not generated"}
            </Typography>
          </Stack>

          <Divider sx={{ my: 2, borderColor: COLORS.border }} />

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              variant="outlined"
              startIcon={<Edit />}
              onClick={() => onEdit(project)}
              sx={{ color: COLORS.accent, borderColor: COLORS.border }}
            >
              Edit
            </Button>

            <Button
              size="small"
              variant="outlined"
              startIcon={<Visibility />}
              disabled={!published || !project.slug}
              onClick={() => onOpen(project.slug)}
              sx={{ color: COLORS.accent, borderColor: COLORS.border }}
            >
              View
            </Button>

            <Button
              size="small"
              color="error"
              startIcon={<Delete />}
              disabled={
                project.slug === "legacy-wedding" || deleting
              }
              onClick={() => onDelete(project.id)}
            >
              Delete
            </Button>
          </Stack>

          <Box
            sx={{
              mt: 2,
              p: 1.5,
              borderRadius: 2,
              bgcolor: "rgba(26,9,17,0.55)",
              border: `1px solid ${COLORS.border}`,
            }}
          >
            <Typography
              variant="caption"
              fontWeight={900}
              color={COLORS.gold}
            >
              INVITATION URL
            </Typography>

            <Typography
              variant="body2"
              sx={{
                overflowWrap: "anywhere",
                mt: 0.5,
                mb: 1,
                fontSize: 12,
              }}
            >
              {invitationUrl || "Invitation URL not available"}
            </Typography>

            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                startIcon={<ContentCopy />}
                disabled={!project.slug}
                onClick={() => onCopy(project.slug)}
                sx={{ color: COLORS.accent }}
              >
                Copy URL
              </Button>

              <Button
                size="small"
                startIcon={<OpenInNew />}
                disabled={!published || !project.slug}
                onClick={() => onOpen(project.slug)}
                sx={{ color: COLORS.accent }}
              >
                Open
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Projects() {
  const navigate = useNavigate();
  const location = useLocation();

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

  // Load projects from backend
  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/projects/");
      const data = response.data;

      console.log("PROJECTS API RESPONSE:", data);

      let list = [];

      if (Array.isArray(data)) {
        list = data;
      } else if (Array.isArray(data?.projects)) {
        list = data.projects;
      } else if (Array.isArray(data?.data?.projects)) {
        list = data.data.projects;
      } else {
        throw new Error(
          "Backend response does not contain a projects array."
        );
      }

      setProjects(list);
    } catch (err) {
      console.error("Fetch Projects Error:", err);
      setProjects([]);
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

  // Display success message after returning from CreateProject page
  useEffect(() => {
    if (location.state?.created) {
      setSuccess("Wedding project created successfully.");

      navigate(location.pathname, {
        replace: true,
        state: {},
      });
    }
  }, [location.state, location.pathname, navigate]);

  const openCreateDialog = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setDialogOpen(true);
  };

  const openEditDialog = (project) => {
    const settings = project.settings || {};

    const flowerAnimation =
      project.flower_animation ??
      settings.flower_animation ??
      true;

    setEditingId(project.id);

    setForm({
      groom_name: project.groom_name || "",
      bride_name: project.bride_name || "",
      wedding_date: project.wedding_date
        ? String(project.wedding_date).slice(0, 10)
        : "",
      wedding_time: project.wedding_time || "",
      venue: project.venue || "",
      address: project.address || "",
      design: "floral3d",
      status: project.status || "draft",

      video_opacity: Number(
        project.video_opacity ??
        settings.video_opacity ??
        0.2
      ),

      flower_animation:
        flowerAnimation === true ||
        flowerAnimation === 1 ||
        flowerAnimation === "1",

      flower_color:
        project.flower_color ||
        settings.flower_color ||
        "#E8A0B0",

      flower_density: Number(
        project.flower_density ??
        settings.flower_density ??
        7
      ),
    });

    setError("");
    setDialogOpen(true);
  };

  const closeDialog = () => {
    if (saving) return;

    setDialogOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSwitchChange = (event) => {
    const { name, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: checked,
    }));
  };

  const handleSave = async () => {
    if (
      !form.groom_name.trim() ||
      !form.bride_name.trim()
    ) {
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
      design: "floral3d",
      status: form.status,
      video_opacity: Number(form.video_opacity),
      flower_animation: Boolean(form.flower_animation),
      flower_color: form.flower_color,
      flower_density: Number(form.flower_density),
    };

    try {
      let response;

      if (editingId !== null) {
        response = await api.put(
          `/projects/${editingId}`,
          payload
        );
      } else {
        response = await api.post("/projects/", payload);
      }

      console.log("SAVE PROJECT RESPONSE:", response.data);

      if (response.data?.success === false) {
        throw new Error(
          response.data?.message || "Unable to save project."
        );
      }

      const savedProject =
        response.data?.project ||
        response.data?.data?.project ||
        response.data;

      if (!savedProject?.id) {
        throw new Error(
          "Backend response is missing the project ID."
        );
      }

      setDialogOpen(false);
      setEditingId(null);
      setForm({ ...emptyForm });

      setSuccess(
        editingId !== null
          ? "Wedding project updated successfully."
          : "Wedding project created successfully."
      );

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
      await navigator.clipboard.writeText(
        getInvitationUrl(slug)
      );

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

  const draftCount = projects.length - publishedCount;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        boxSizing: "border-box",
        color: COLORS.text,
        background: `
          radial-gradient(ellipse at 50% 0%, rgba(139,23,53,0.30), transparent 55%),
          linear-gradient(145deg, ${COLORS.background}, ${COLORS.dark})
        `,
        p: { xs: 2, sm: 3, md: 4 },
      }}
    >
      <Box sx={{ maxWidth: 1500, mx: "auto" }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate("/admin/dashboard")}
          sx={{ color: COLORS.accent, mb: 2 }}
        >
          Back to Dashboard
        </Button>

        <Card sx={{ ...panelSx, mb: 3, overflow: "hidden" }}>
          <Box
            sx={{
              height: 4,
              background: `linear-gradient(90deg, transparent, ${COLORS.gold}, transparent)`,
            }}
          />

          <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "stretch", md: "center" }}
              spacing={2}
            >
              <Stack direction="row" spacing={2} alignItems="center">
                <Celebration
                  sx={{ fontSize: 48, color: COLORS.gold }}
                />

                <Box>
                  <Typography
                    variant="h4"
                    fontWeight={900}
                    color={COLORS.accent}
                  >
                    Wedding Projects
                  </Typography>

                  <Typography color={COLORS.muted}>
                    Manage your Khmer Royal Wedding Invitations
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1}>
                <Tooltip title="Refresh Projects">
                  <span>
                    <IconButton
                      onClick={fetchProjects}
                      disabled={loading}
                      sx={{
                        color: COLORS.accent,
                        border: `1px solid ${COLORS.border}`,
                      }}
                    >
                      <Refresh />
                    </IconButton>
                  </span>
                </Tooltip>

                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => navigate("/admin/projects/create")}
                  sx={{
                    bgcolor: COLORS.gold,
                    color: COLORS.dark,
                    fontWeight: 900,
                    "&:hover": { bgcolor: COLORS.accent },
                  }}
                >
                  Create Project
                </Button>
              </Stack>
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

        {success && (
          <Alert
            severity="success"
            sx={{ mb: 2 }}
            onClose={() => setSuccess("")}
          >
            {success}
          </Alert>
        )}

        <Grid container spacing={2} sx={{ mb: 4 }}>
          {[
            {
              title: "Total Projects",
              value: projects.length,
              description: "All wedding projects",
            },
            {
              title: "Published Projects",
              value: publishedCount,
              description: "Public invitations",
            },
            {
              title: "Draft Projects",
              value: draftCount,
              description: "Unpublished projects",
            },
          ].map((item) => (
            <Grid key={item.title} size={{ xs: 12, sm: 4 }}>
              <Card sx={panelSx}>
                <CardContent>
                  <Typography color={COLORS.muted}>
                    {item.title}
                  </Typography>

                  <Typography
                    variant="h3"
                    fontWeight={900}
                    color={COLORS.accent}
                    sx={{ my: 1 }}
                  >
                    {item.value}
                  </Typography>

                  <Typography variant="caption" color={COLORS.muted}>
                    {item.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 2 }}
        >
          <Box>
            <Typography variant="h5" fontWeight={900} color={COLORS.accent}>
              All Wedding Projects
            </Typography>
            <Typography variant="body2" color={COLORS.muted}>
              Create, edit and manage your invitations
            </Typography>
          </Box>

          <Chip
            label={`${projects.length} Projects`}
            sx={{
              color: COLORS.accent,
              bgcolor: "rgba(212,175,55,0.10)",
              border: `1px solid ${COLORS.border}`,
              fontWeight: 800,
            }}
          />
        </Stack>

        {loading && (
          <Card sx={{ ...panelSx, py: 8, textAlign: "center" }}>
            <CircularProgress sx={{ color: COLORS.gold }} />
            <Typography color={COLORS.muted} sx={{ mt: 2 }}>
              Loading wedding projects...
            </Typography>
          </Card>
        )}

        {!loading && projects.length === 0 && (
          <Card
            sx={{
              ...panelSx,
              py: 7,
              px: 2,
              textAlign: "center",
            }}
          >
            <KhmerOrnament size={100} />
            <Typography variant="h5" fontWeight={900} color={COLORS.accent}>
              No Wedding Projects Yet
            </Typography>

            <Typography color={COLORS.muted} sx={{ mt: 1, mb: 3 }}>
              Create your first Khmer wedding invitation project.
            </Typography>

            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => navigate("/admin/projects/create")}
              sx={{
                bgcolor: COLORS.gold,
                color: COLORS.dark,
                fontWeight: 900,
                "&:hover": { bgcolor: COLORS.accent },
              }}
            >
              Create First Project
            </Button>
          </Card>
        )}

        {!loading && projects.length > 0 && (
          <Grid container spacing={2.5}>
            {projects.map((project) => (
              <Grid
                key={project.id}
                size={{ xs: 12, sm: 6, lg: 4 }}
              >
                <ProjectCard
                  project={project}
                  onEdit={openEditDialog}
                  onDelete={setDeleteId}
                  onOpen={openInvitation}
                  onCopy={copyInvitation}
                  deleting={deleting}
                />
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      {/* EDIT PROJECT DIALOG */}
      <Dialog
        open={dialogOpen}
        onClose={closeDialog}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: panelSx }}
      >
        <DialogTitle
          sx={{ borderBottom: `1px solid ${COLORS.border}` }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography fontWeight={900} color={COLORS.accent}>
              Edit Wedding Project
            </Typography>

            <IconButton
              onClick={closeDialog}
              disabled={saving}
              sx={{ color: COLORS.muted }}
            >
              <Close />
            </IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ p: 3 }}>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Groom Name"
              name="groom_name"
              value={form.groom_name}
              onChange={handleChange}
              fullWidth
              required
              sx={fieldSx}
            />

            <TextField
              label="Bride Name"
              name="bride_name"
              value={form.bride_name}
              onChange={handleChange}
              fullWidth
              required
              sx={fieldSx}
            />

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

            <Divider sx={{ borderColor: COLORS.border }} />

            <Typography fontWeight={800} color={COLORS.accent}>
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

            <Divider sx={{ borderColor: COLORS.border }} />

            <FormControlLabel
              label="Enable Flower Animation"
              sx={{ color: COLORS.text }}
              control={
                <Switch
                  name="flower_animation"
                  checked={Boolean(form.flower_animation)}
                  onChange={handleSwitchChange}
                  sx={{
                    "& .MuiSwitch-switchBase.Mui-checked": {
                      color: COLORS.gold,
                    },
                  }}
                />
              }
            />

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
        </DialogContent>

        <DialogActions
          sx={{ p: 3, borderTop: `1px solid ${COLORS.border}` }}
        >
          <Button
            onClick={closeDialog}
            disabled={saving}
            sx={{ color: COLORS.muted }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving}
            sx={{
              bgcolor: COLORS.gold,
              color: COLORS.dark,
              fontWeight: 900,
              "&:hover": { bgcolor: COLORS.accent },
            }}
          >
            {saving ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              "Save Changes"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* DELETE CONFIRMATION */}
      <Dialog
        open={deleteId !== null}
        onClose={() => {
          if (!deleting) setDeleteId(null);
        }}
        PaperProps={{ sx: { ...panelSx, width: "100%", maxWidth: 450 } }}
      >
        <DialogTitle sx={{ color: "#E58B91", fontWeight: 900 }}>
          Delete Wedding Project?
        </DialogTitle>

        <DialogContent>
          <Typography color={COLORS.text}>
            This will delete the project and its associated guests,
            RSVPs, events, gallery and settings. This action cannot
            be undone.
          </Typography>
        </DialogContent>

        <DialogActions sx={{ p: 2.5 }}>
          <Button
            onClick={() => setDeleteId(null)}
            disabled={deleting}
            sx={{ color: COLORS.muted }}
          >
            Cancel
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={handleDelete}
            disabled={deleting}
            startIcon={
              deleting ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <Delete />
              )
            }
          >
            {deleting ? "Deleting..." : "Delete Project"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
