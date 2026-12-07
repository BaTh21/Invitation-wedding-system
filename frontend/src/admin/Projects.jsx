
import React, { useCallback, useEffect, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
  Chip,
} from "@mui/material";

import {
  Add,
  Refresh,
  Search,
  Edit,
  Delete,
  Visibility,
  ContentCopy,
  OpenInNew,
  Celebration,
  CheckCircle,
  Drafts,
  LocationOn,
  CalendarMonth,
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";

import api from "../api";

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
  card: "#351522",
};

// ======================================================
// HELPERS
// ======================================================

const getProjects = (response) => {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.projects)) {
    return data.projects;
  }

  if (Array.isArray(data?.data?.projects)) {
    return data.data.projects;
  }

  if (Array.isArray(data?.items)) {
    return data.items;
  }

  return [];
};

const getProjectSettings = (project) => ({
  ...(project?.settings || {}),
  ...(project || {}),
});

const getProjectName = (project) => {
  const settings = getProjectSettings(project);

  return {
    groom: settings.groom_name || "Groom",
    bride: settings.bride_name || "Bride",
  };
};

const getInvitationSlug = (project) =>
  project?.slug ||
  project?.project_slug ||
  project?.invitation_slug ||
  "";

const getInvitationUrl = (project) => {
  const slug = getInvitationSlug(project);

  if (!slug) return "";

  return `${window.location.origin}/w/${encodeURIComponent(slug)}`;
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

  return "មិនអាចដំណើរការបានទេ។ សូមពិនិត្យ Backend API។";
};

const formatDate = (date) => {
  if (!date) return "មិនទាន់កំណត់ថ្ងៃ";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// ======================================================
// SECTION TITLE
// ======================================================

const SectionTitle = ({ children }) => (
  <Box sx={{ mb: 2 }}>
    <Typography
      sx={{
        color: COLORS.gold,
        fontSize: 18,
        fontWeight: 800,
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

// ======================================================
// STAT CARD
// ======================================================

function StatCard({ title, value, icon, description }) {
  return (
    <Card
      sx={{
        height: "100%",
        background: COLORS.card,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 3,
      }}
    >
      <CardContent>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Box>
            <Typography color={COLORS.muted} variant="body2">
              {title}
            </Typography>

            <Typography
              variant="h4"
              fontWeight={800}
              color={COLORS.gold}
              sx={{ mt: 1 }}
            >
              {value}
            </Typography>

            <Typography
              color={COLORS.muted}
              variant="caption"
            >
              {description}
            </Typography>
          </Box>

          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: COLORS.gold,
              background: "rgba(212,175,55,0.12)",
            }}
          >
            {React.cloneElement(icon, { sx: { fontSize: 30 } })}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

// ======================================================
// PROJECT CARD
// ======================================================

function ProjectCard({
  project,
  onEdit,
  onDelete,
  onOpen,
  onCopy,
}) {
  const names = getProjectName(project);
  const settings = getProjectSettings(project);

  const image =
    settings.cover_image ||
    settings.background_image ||
    "";

  const isPublished = project.status === "published";

  const invitationUrl = getInvitationUrl(project);

  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        background: COLORS.card,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 3,
        transition: "0.25s",
        "&:hover": {
          transform: "translateY(-4px)",
          borderColor: COLORS.gold,
          boxShadow: "0 12px 30px rgba(0,0,0,0.3)",
        },
      }}
    >
      {/* PROJECT IMAGE */}

      {image ? (
        <CardMedia
          component="img"
          height="190"
          image={image}
          alt={`${names.groom} & ${names.bride}`}
          sx={{
            objectFit: "cover",
            background: COLORS.background,
          }}
        />
      ) : (
        <Box
          sx={{
            height: 190,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 1,
            background: `
              linear-gradient(
                135deg,
                ${COLORS.burgundy},
                ${COLORS.background}
              )
            `,
            color: COLORS.gold,
          }}
        >
          <Celebration sx={{ fontSize: 48 }} />

          <Typography
            variant="body2"
            fontWeight={700}
          >
            Khmer Royal Wedding
          </Typography>
        </Box>
      )}

      <CardContent
        sx={{
          p: 2.5,
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* STATUS */}

        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 2 }}
        >
          <Chip
            size="small"
            label={isPublished ? "Published" : "Draft"}
            icon={
              isPublished ? (
                <CheckCircle />
              ) : (
                <Drafts />
              )
            }
            sx={{
              color: isPublished ? "#A5D6A7" : COLORS.lightGold,
              background: isPublished
                ? "rgba(76,175,80,0.12)"
                : "rgba(212,175,55,0.12)",
              border: `1px solid ${
                isPublished
                  ? "rgba(76,175,80,0.35)"
                  : COLORS.border
              }`,
              "& .MuiChip-icon": {
                color: "inherit",
              },
            }}
          />

          <Typography
            variant="caption"
            color={COLORS.muted}
          >
            ID: {project.id}
          </Typography>
        </Stack>

        {/* COUPLE NAME */}

        <Typography
          variant="h6"
          fontWeight={800}
          color={COLORS.gold}
          sx={{
            mb: 1,
            wordBreak: "break-word",
          }}
        >
          {names.groom} & {names.bride}
        </Typography>

        {/* DATE */}

        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ mb: 1 }}
        >
          <CalendarMonth
            sx={{ fontSize: 18, color: COLORS.gold }}
          />

          <Typography
            variant="body2"
            color={COLORS.muted}
          >
            {formatDate(settings.wedding_date)}
          </Typography>
        </Stack>

        {/* VENUE */}

        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ mb: 2 }}
        >
          <LocationOn
            sx={{ fontSize: 18, color: COLORS.gold }}
          />

          <Typography
            variant="body2"
            color={COLORS.muted}
            sx={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {settings.venue || settings.address || "មិនទាន់កំណត់ទីតាំង"}
          </Typography>
        </Stack>

        <Divider
          sx={{
            my: 1.5,
            borderColor: COLORS.border,
          }}
        />

        {/* INVITATION URL */}

        <Box sx={{ mb: 2 }}>
          <Typography
            variant="caption"
            color={COLORS.muted}
          >
            Invitation URL
          </Typography>

          {invitationUrl ? (
            <Typography
              variant="body2"
              color={COLORS.lightGold}
              sx={{
                mt: 0.5,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {invitationUrl}
            </Typography>
          ) : (
            <Typography
              variant="body2"
              color={COLORS.muted}
              sx={{ mt: 0.5 }}
            >
              មិនទាន់មាន Invitation Slug
            </Typography>
          )}
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        {/* ACTIONS */}

        <Stack spacing={1}>
          <Stack direction="row" spacing={1}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<Edit />}
              onClick={() => onEdit(project)}
              sx={{
                background: COLORS.gold,
                color: COLORS.background,
                fontWeight: 800,
                "&:hover": {
                  background: COLORS.lightGold,
                },
              }}
            >
              Edit
            </Button>

            <Button
              fullWidth
              variant="outlined"
              startIcon={<Visibility />}
              onClick={() => onOpen(project)}
              sx={{
                color: COLORS.gold,
                borderColor: COLORS.gold,
              }}
            >
              View
            </Button>
          </Stack>

          {invitationUrl && (
            <Button
              fullWidth
              size="small"
              variant="outlined"
              startIcon={<ContentCopy />}
              onClick={() => onCopy(invitationUrl)}
              sx={{
                color: COLORS.muted,
                borderColor: COLORS.border,
              }}
            >
              Copy Invitation URL
            </Button>
          )}

          <Button
            fullWidth
            size="small"
            color="error"
            startIcon={<Delete />}
            onClick={() => onDelete(project)}
          >
            Delete Project
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}

// ======================================================
// MAIN COMPONENT
// ======================================================

export default function Projects() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // ====================================================
  // FETCH PROJECTS
  // ====================================================

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/projects/");

      const list = getProjects(response);

      const responseData = response?.data ?? response;

      setProjects(list);

      setTotal(
        Number(
          responseData?.total ??
          responseData?.data?.total ??
          list.length
        )
      );
    } catch (err) {
      console.error("Fetch projects error:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // ====================================================
  // STATISTICS
  // ====================================================

  const publishedCount = useMemo(
    () => projects.filter((item) => item.status === "published").length,
    [projects]
  );

  const draftCount = useMemo(
    () => projects.filter((item) => item.status !== "published").length,
    [projects]
  );

  // ====================================================
  // SEARCH
  // ====================================================

  const filteredProjects = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return projects;

    return projects.filter((project) => {
      const settings = getProjectSettings(project);
      const names = getProjectName(project);

      const searchable = [
        names.groom,
        names.bride,
        settings.venue,
        settings.address,
        project.slug,
        project.project_slug,
        project.id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(keyword);
    });
  }, [projects, search]);

  // ====================================================
  // CREATE
  // ====================================================

  const handleCreate = () => {
    navigate("/admin/projects/create");
  };

  // ====================================================
  // EDIT
  // ====================================================

  const handleEdit = (project) => {
    navigate(`/admin/projects/${project.id}/edit`);
  };

  // ====================================================
  // OPEN INVITATION
  // ====================================================

  const handleOpen = (project) => {
    const url = getInvitationUrl(project);

    if (!url) {
      setError("Project នេះមិនទាន់មាន Invitation Slug ទេ។");
      return;
    }

    window.open(
      url,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // ====================================================
  // COPY INVITATION
  // ====================================================

  const handleCopy = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      setSuccess("បាន Copy Invitation URL ដោយជោគជ័យ។");
      setError("");
    } catch (err) {
      console.error("Copy URL error:", err);
      setError("មិនអាច Copy URL បានទេ។ សូមសាកល្បងម្តងទៀត។");
    }
  };

  // ====================================================
  // DELETE DIALOG
  // ====================================================

  const handleAskDelete = (project) => {
    setSelectedProject(project);
    setDeleteDialog(true);
  };

  const handleCloseDelete = () => {
    if (deleting) return;

    setDeleteDialog(false);
    setSelectedProject(null);
  };

  // ====================================================
  // DELETE PROJECT
  // ====================================================

  const handleDelete = async () => {
    if (!selectedProject?.id) return;

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      await api.delete(`/projects/${selectedProject.id}`);

      setProjects((previous) =>
        previous.filter(
          (item) => item.id !== selectedProject.id
        )
      );

      setTotal((previous) => Math.max(0, previous - 1));

      setSuccess("បានលុប Wedding Project ដោយជោគជ័យ។");

      setDeleteDialog(false);
      setSelectedProject(null);
    } catch (err) {
      console.error("Delete project error:", err);
      setError(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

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
      <Container maxWidth="xl">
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
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={2}
            sx={{ mb: 4 }}
          >
            <Box>
              <Typography
                variant="h4"
                fontWeight={900}
                color={COLORS.gold}
              >
                Wedding Projects
              </Typography>

              <Typography
                color={COLORS.muted}
                sx={{ mt: 1 }}
              >
                គ្រប់គ្រងគម្រោងអាពាហ៍ពិពាហ៍ Khmer Royal Luxury
              </Typography>
            </Box>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              width={{ xs: "100%", md: "auto" }}
            >
              <Button
                variant="outlined"
                startIcon={
                  loading ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <Refresh />
                  )
                }
                disabled={loading}
                onClick={fetchProjects}
                sx={{
                  color: COLORS.gold,
                  borderColor: COLORS.gold,
                }}
              >
                Refresh
              </Button>

              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={handleCreate}
                sx={{
                  background: COLORS.gold,
                  color: COLORS.background,
                  fontWeight: 800,
                  "&:hover": {
                    background: COLORS.lightGold,
                  },
                }}
              >
                Create Wedding Project
              </Button>
            </Stack>
          </Stack>

          {/* ALERTS */}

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

          {/* STATISTICS */}

          <SectionTitle>
            Project Overview
          </SectionTitle>

          <Grid container spacing={2} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Total Projects"
                value={total}
                icon={<Celebration />}
                description="គម្រោងសរុប"
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Published Projects"
                value={publishedCount}
                icon={<CheckCircle />}
                description="គម្រោងដែលបានផ្សព្វផ្សាយ"
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Draft Projects"
                value={draftCount}
                icon={<Drafts />}
                description="គម្រោងដែលកំពុងរៀបចំ"
              />
            </Grid>
          </Grid>

          {/* SEARCH */}

          <SectionTitle>
            Wedding Project Management
          </SectionTitle>

          <TextField
            fullWidth
            placeholder="ស្វែងរកឈ្មោះកូនកំលោះ កូនក្រមុំ ឬទីតាំង..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{
              mb: 3,
              "& .MuiInputLabel-root": {
                color: COLORS.muted,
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
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: COLORS.gold }} />
                </InputAdornment>
              ),
            }}
          />

          {/* PROJECT LIST */}

          {loading ? (
            <Box
              sx={{
                py: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Stack alignItems="center" spacing={2}>
                <CircularProgress sx={{ color: COLORS.gold }} />

                <Typography color={COLORS.muted}>
                  កំពុងទាញយក Wedding Projects...
                </Typography>
              </Stack>
            </Box>
          ) : filteredProjects.length === 0 ? (
            <Paper
              sx={{
                p: 5,
                textAlign: "center",
                background: COLORS.background,
                border: `1px dashed ${COLORS.border}`,
                borderRadius: 3,
              }}
            >
              <Celebration
                sx={{
                  fontSize: 55,
                  color: COLORS.gold,
                  mb: 2,
                }}
              />

              <Typography
                variant="h6"
                color={COLORS.gold}
                fontWeight={700}
              >
                {search
                  ? "មិនមាន Project ដែលត្រូវនឹងការស្វែងរកទេ"
                  : "មិនទាន់មាន Wedding Project"}
              </Typography>

              <Typography
                color={COLORS.muted}
                sx={{ mt: 1, mb: 3 }}
              >
                {search
                  ? "សូមសាកល្បងពាក្យស្វែងរកផ្សេង។"
                  : "ចាប់ផ្តើមបង្កើតគម្រោងអាពាហ៍ពិពាហ៍ថ្មីរបស់អ្នក។"}
              </Typography>

              {!search && (
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={handleCreate}
                  sx={{
                    background: COLORS.gold,
                    color: COLORS.background,
                    fontWeight: 800,
                    "&:hover": {
                      background: COLORS.lightGold,
                    },
                  }}
                >
                  Create First Project
                </Button>
              )}
            </Paper>
          ) : (
            <>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 2 }}
              >
                <Typography color={COLORS.muted}>
                  បង្ហាញ {filteredProjects.length} ក្នុងចំណោម {projects.length} Projects
                </Typography>
              </Stack>

              <Grid container spacing={3}>
                {filteredProjects.map((project) => (
                  <Grid
                    item
                    xs={12}
                    sm={6}
                    lg={4}
                    key={project.id}
                  >
                    <ProjectCard
                      project={project}
                      onEdit={handleEdit}
                      onDelete={handleAskDelete}
                      onOpen={handleOpen}
                      onCopy={handleCopy}
                    />
                  </Grid>
                ))}
              </Grid>
            </>
          )}
        </Paper>
      </Container>

      {/* DELETE CONFIRMATION */}

      <Dialog
        open={deleteDialog}
        onClose={handleCloseDelete}
        PaperProps={{
          sx: {
            background: COLORS.paper,
            color: COLORS.text,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 3,
            width: "100%",
            maxWidth: 450,
          },
        }}
      >
        <DialogTitle
          sx={{
            color: COLORS.gold,
            fontWeight: 800,
          }}
        >
          Delete Wedding Project?
        </DialogTitle>

        <DialogContent>
          <DialogContentText sx={{ color: COLORS.muted }}>
            តើអ្នកពិតជាចង់លុប Wedding Project នេះមែនទេ?
            <br />
            សកម្មភាពនេះអាចធ្វើឱ្យទិន្នន័យ Project ត្រូវបានបាត់បង់។
          </DialogContentText>

          {selectedProject && (
            <Box
              sx={{
                mt: 2,
                p: 2,
                background: COLORS.background,
                borderRadius: 2,
                border: `1px solid ${COLORS.border}`,
              }}
            >
              <Typography
                fontWeight={700}
                color={COLORS.gold}
              >
                {getProjectName(selectedProject).groom}
                {" & "}
                {getProjectName(selectedProject).bride}
              </Typography>

              <Typography
                variant="caption"
                color={COLORS.muted}
              >
                Project ID: {selectedProject.id}
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={handleCloseDelete}
            disabled={deleting}
            sx={{ color: COLORS.muted }}
          >
            Cancel
          </Button>

          <Button
            onClick={handleDelete}
            color="error"
            variant="contained"
            disabled={deleting}
            startIcon={
              deleting ? (
                <CircularProgress size={16} color="inherit" />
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
