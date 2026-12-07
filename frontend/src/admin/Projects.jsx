import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import {
  Add,
  ArrowBack,
  Refresh,
  Search,
  Edit,
  Delete,
  Visibility,
  ContentCopy,
  Celebration,
  CheckCircle,
  Drafts,
  LocationOn,
  CalendarMonth,
  People,
  FolderOpen,
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";

import api from "../api";

// ======================================================
// KHMER ROYAL COLORS
// MATCH ADMIN DASHBOARD
// ======================================================

const COLORS = {
  background: "#FAF7F2",
  backgroundDark: "#1A0911",
  backgroundLight: "#2B101B",

  burgundy: "#650F22",
  primary: "#8B1735",

  gold: "#D4AF37",
  lightGold: "#F4D77A",

  cream: "#FFFDF8",

  text: "#3B2530",
  muted: "#82717A",

  border: "rgba(212,175,55,0.35)",

  card: "#FFFFFF",
  green: "#496C52",
  orange: "#A87928",
};

// ======================================================
// COMMON BUTTON STYLES
// ======================================================

const primaryButtonStyle = {
  background: COLORS.burgundy,
  color: "#FFFFFF",
  borderRadius: 2,
  fontWeight: 800,
  textTransform: "none",
  boxShadow: "none",

  "&:hover": {
    background: COLORS.primary,
    boxShadow: "0 5px 15px rgba(101,15,34,0.18)",
  },

  "&:disabled": {
    background: "#BCA9AE",
    color: "#FFFFFF",
  },
};

const outlineButtonStyle = {
  color: COLORS.burgundy,
  borderColor: COLORS.gold,
  borderRadius: 2,
  fontWeight: 700,
  textTransform: "none",

  "&:hover": {
    borderColor: COLORS.burgundy,
    background: "rgba(212,175,55,0.08)",
  },
};

const headerButtonStyle = {
  color: "#FFFFFF",
  borderColor: COLORS.gold,
  borderRadius: 2,
  fontWeight: 700,
  textTransform: "none",

  "&:hover": {
    borderColor: COLORS.lightGold,
    background: "rgba(255,255,255,0.08)",
  },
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

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail
      .map((item) => item.msg || JSON.stringify(item))
      .join(", ");
  }

  return "មិនអាចដំណើរការបានទេ។ សូមពិនិត្យ Backend API។";
};

const formatDate = (date) => {
  if (!date) return "មិនទាន់កំណត់ថ្ងៃ";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getProjectStatus = (project) => {
  return (
    project?.status ||
    project?.settings?.status ||
    "draft"
  ).toLowerCase();
};

// ======================================================
// SECTION TITLE
// ======================================================

function SectionTitle({
  title,
  subtitle,
  action,
}) {
  return (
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
      spacing={1.5}
      sx={{ mb: 2 }}
    >
      <Box>
        <Typography
          variant="h6"
          fontWeight={900}
          sx={{
            color: COLORS.burgundy,
          }}
        >
          {title}
        </Typography>

        {subtitle && (
          <Typography
            variant="body2"
            sx={{
              color: COLORS.muted,
              mt: 0.4,
            }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>

      {action}
    </Stack>
  );
}

// ======================================================
// STAT CARD
// ======================================================

function StatCard({
  title,
  value,
  icon,
  color,
  description,
  loading,
}) {
  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        borderRadius: 3,
        background: COLORS.cream,
        border: `1px solid ${COLORS.border}`,
        transition: "all .25s ease",

        "&:hover": {
          transform: "translateY(-4px)",
          borderColor: COLORS.gold,
          boxShadow: "0 10px 28px rgba(55,20,30,0.10)",
        },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="body2"
              sx={{
                color: COLORS.muted,
                fontWeight: 600,
              }}
            >
              {title}
            </Typography>

            {loading ? (
              <CircularProgress
                size={25}
                sx={{
                  mt: 1.5,
                  color: COLORS.burgundy,
                }}
              />
            ) : (
              <Typography
                variant="h4"
                fontWeight={900}
                sx={{
                  color: COLORS.burgundy,
                  mt: 1,
                }}
              >
                {Number(value || 0).toLocaleString()}
              </Typography>
            )}

            <Typography
              variant="caption"
              sx={{
                display: "block",
                color: COLORS.muted,
                mt: 0.8,
              }}
            >
              {description}
            </Typography>
          </Box>

          <Avatar
            sx={{
              width: 54,
              height: 54,
              background: color || COLORS.burgundy,
              color: "#FFFFFF",
              flexShrink: 0,
            }}
          >
            {icon}
          </Avatar>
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
  onManageGuests,
}) {
  const names = getProjectName(project);
  const settings = getProjectSettings(project);

  const image =
    settings.cover_image ||
    settings.background_image ||
    "";

  const status = getProjectStatus(project);

  const isPublished = status === "published";

  const invitationUrl = getInvitationUrl(project);

  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        background: COLORS.cream,
        color: COLORS.text,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 3,
        transition: "all .25s ease",

        "&:hover": {
          transform: "translateY(-4px)",
          borderColor: COLORS.gold,
          boxShadow: "0 12px 30px rgba(55,20,30,0.12)",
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
            background: COLORS.backgroundLight,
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
            background:
              "linear-gradient(135deg, #1A0911, #650F22)",
            color: COLORS.gold,
          }}
        >
          <Celebration sx={{ fontSize: 52 }} />

          <Typography
            variant="body2"
            fontWeight={800}
            sx={{ color: COLORS.lightGold }}
          >
            KHMER ROYAL WEDDING
          </Typography>
        </Box>
      )}

      {/* PROJECT CONTENT */}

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
              fontWeight: 800,

              color: isPublished
                ? "#27623B"
                : "#8A5A00",

              background: isPublished
                ? "#E1F1E4"
                : "#FFF0D5",

              "& .MuiChip-icon": {
                color: "inherit",
              },
            }}
          />

          <Typography
            variant="caption"
            sx={{ color: COLORS.muted }}
          >
            ID: {project.id}
          </Typography>
        </Stack>

        {/* COUPLE NAME */}

        <Typography
          variant="h6"
          fontWeight={900}
          sx={{
            mb: 1,
            color: COLORS.burgundy,
            wordBreak: "break-word",
          }}
        >
          {names.groom} & {names.bride}
        </Typography>

        {/* WEDDING DATE */}

        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ mb: 1 }}
        >
          <CalendarMonth
            sx={{
              fontSize: 19,
              color: "#A87928",
            }}
          />

          <Typography
            variant="body2"
            sx={{ color: COLORS.text }}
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
            sx={{
              fontSize: 19,
              color: "#A87928",
            }}
          />

          <Typography
            variant="body2"
            sx={{
              color: COLORS.text,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {settings.venue ||
              settings.address ||
              "មិនទាន់កំណត់ទីតាំង"}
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
            fontWeight={700}
            sx={{ color: COLORS.muted }}
          >
            Invitation URL
          </Typography>

          {invitationUrl ? (
            <Typography
              variant="body2"
              sx={{
                mt: 0.5,
                color: COLORS.burgundy,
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
              sx={{
                mt: 0.5,
                color: COLORS.muted,
              }}
            >
              មិនទាន់មាន Invitation Slug
            </Typography>
          )}
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        <Divider
          sx={{
            mb: 2,
            borderColor: COLORS.border,
          }}
        />

        {/* ACTION BUTTONS */}

        <Stack spacing={1}>
          <Stack
            direction="row"
            spacing={1}
          >
            <Button
              type="button"
              fullWidth
              variant="outlined"
              startIcon={<Edit />}
              onClick={() => onEdit(project)}
              sx={outlineButtonStyle}
            >
              Edit
            </Button>

            <Button
              type="button"
              fullWidth
              variant="contained"
              startIcon={<Visibility />}
              onClick={() => onOpen(project)}
              disabled={!invitationUrl}
              sx={primaryButtonStyle}
            >
              View
            </Button>
          </Stack>

          <Button
            type="button"
            fullWidth
            variant="contained"
            startIcon={<People />}
            onClick={() => onManageGuests(project)}
            sx={{
              background: "#8B1735",
              color: "#FFFFFF",
              borderRadius: 2,
              fontWeight: 800,
              textTransform: "none",

              "&:hover": {
                background: COLORS.burgundy,
              },
            }}
          >
            Manage Guests
          </Button>

          {invitationUrl && (
            <Button
              type="button"
              fullWidth
              size="small"
              variant="outlined"
              startIcon={<ContentCopy />}
              onClick={() => onCopy(invitationUrl)}
              sx={{
                color: COLORS.burgundy,
                borderColor: COLORS.border,
                borderRadius: 2,
                textTransform: "none",

                "&:hover": {
                  borderColor: COLORS.gold,
                  background: "rgba(212,175,55,0.06)",
                },
              }}
            >
              Copy Invitation URL
            </Button>
          )}

          <Button
            type="button"
            fullWidth
            size="small"
            color="error"
            variant="outlined"
            startIcon={<Delete />}
            onClick={() => onDelete(project)}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 700,
            }}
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

  // ----------------------------------------------------
  // STATES
  // ----------------------------------------------------

  const [projects, setProjects] = useState([]);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // ----------------------------------------------------
  // BACK TO DASHBOARD
  // ----------------------------------------------------

  const handleBack = () => {
    navigate("/admin/dashboard");
  };

  // ----------------------------------------------------
  // FETCH PROJECTS
  // ----------------------------------------------------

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

      const status = err?.response?.status;

      if (status === 401 || status === 403) {
        localStorage.removeItem("admin_token");

        navigate("/admin/login", {
          replace: true,
        });

        return;
      }

      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // ----------------------------------------------------
  // PROJECT STATISTICS
  // ----------------------------------------------------

  const publishedCount = useMemo(
    () =>
      projects.filter(
        (item) => getProjectStatus(item) === "published"
      ).length,
    [projects]
  );

  const draftCount = useMemo(
    () =>
      projects.filter(
        (item) => getProjectStatus(item) !== "published"
      ).length,
    [projects]
  );

  // ----------------------------------------------------
  // SEARCH
  // ----------------------------------------------------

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
        project.invitation_slug,
        project.id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(keyword);
    });
  }, [projects, search]);

  // ----------------------------------------------------
  // CREATE PROJECT
  // ----------------------------------------------------

  const handleCreate = () => {
    navigate("/admin/projects/create");
  };

  // ----------------------------------------------------
  // EDIT PROJECT
  // ----------------------------------------------------

  const handleEdit = (project) => {
    navigate(`/admin/projects/${project.id}/edit`);
  };

  // ----------------------------------------------------
  // MANAGE GUESTS
  // ----------------------------------------------------

  const handleManageGuests = (project) => {
    if (!project?.id) {
      setError("មិនអាចរកឃើញ Project ID បានទេ។");
      return;
    }

    navigate(`/admin/projects/${project.id}/guests`);
  };

  // ----------------------------------------------------
  // OPEN INVITATION
  // ----------------------------------------------------

  const handleOpen = (project) => {
    const url = getInvitationUrl(project);

    if (!url) {
      setError(
        "Project នេះមិនទាន់មាន Invitation Slug ទេ។"
      );

      return;
    }

    window.open(
      url,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // ----------------------------------------------------
  // COPY INVITATION URL
  // ----------------------------------------------------

  const handleCopy = async (url) => {
    try {
      await navigator.clipboard.writeText(url);

      setSuccess(
        "បាន Copy Invitation URL ដោយជោគជ័យ។"
      );

      setError("");
    } catch (err) {
      console.error("Copy URL error:", err);

      setError(
        "មិនអាច Copy URL បានទេ។ សូមសាកល្បងម្តងទៀត។"
      );
    }
  };

  // ----------------------------------------------------
  // DELETE DIALOG
  // ----------------------------------------------------

  const handleAskDelete = (project) => {
    setSelectedProject(project);
    setDeleteDialog(true);
  };

  const handleCloseDelete = () => {
    if (deleting) return;

    setDeleteDialog(false);
    setSelectedProject(null);
  };

  // ----------------------------------------------------
  // DELETE PROJECT
  // ----------------------------------------------------

  const handleDelete = async () => {
    if (!selectedProject?.id) return;

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      await api.delete(
        `/projects/${selectedProject.id}`
      );

      setProjects((previous) =>
        previous.filter(
          (item) => item.id !== selectedProject.id
        )
      );

      setTotal((previous) =>
        Math.max(0, previous - 1)
      );

      setSuccess(
        "បានលុប Wedding Project ដោយជោគជ័យ។"
      );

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
        background: COLORS.background,
        pb: 5,
      }}
    >
      {/* =================================================
          TOP HEADER
      ================================================= */}

      <Box
        sx={{
          background:
            "linear-gradient(135deg, #1A0911 0%, #650F22 65%, #8B1735 100%)",

          color: "#FFFFFF",

          px: {
            xs: 2,
            md: 4,
          },

          py: {
            xs: 3,
            md: 4,
          },

          borderBottom: `3px solid ${COLORS.gold}`,
        }}
      >
        <Container maxWidth="xl">
          <Stack spacing={2}>
            {/* HEADER ACTIONS */}

            <Stack
              direction={{
                xs: "column",
                sm: "row",
              }}
              justifyContent="space-between"
              alignItems={{
                xs: "stretch",
                sm: "center",
              }}
              spacing={2}
            >
              {/* BRAND */}

              <Stack
                direction="row"
                spacing={2}
                alignItems="center"
              >
                <Avatar
                  sx={{
                    width: 58,
                    height: 58,
                    background: "rgba(212,175,55,0.18)",
                    color: COLORS.gold,
                    border: `1px solid ${COLORS.gold}`,
                  }}
                >
                  <Celebration fontSize="large" />
                </Avatar>

                <Box>
                  <Typography
                    variant="h5"
                    fontWeight={900}
                    sx={{
                      color: "#FFF5E1",
                    }}
                  >
                    Khmer Wedding Admin
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{
                      color: COLORS.lightGold,
                      mt: 0.5,
                    }}
                  >
                    Multi-Project Management System
                  </Typography>
                </Box>
              </Stack>

              {/* HEADER BUTTONS */}

              <Stack
                direction={{
                  xs: "column",
                  sm: "row",
                }}
                spacing={1}
                flexWrap="wrap"
                useFlexGap
              >
                {/* ONLY ONE BACK BUTTON */}

                <Button
                  type="button"
                  variant="outlined"
                  startIcon={<ArrowBack />}
                  onClick={handleBack}
                  sx={headerButtonStyle}
                >
                  Back to Dashboard
                </Button>

                <Button
                  type="button"
                  variant="outlined"
                  startIcon={
                    loading ? (
                      <CircularProgress
                        size={16}
                        color="inherit"
                      />
                    ) : (
                      <Refresh />
                    )
                  }
                  onClick={fetchProjects}
                  disabled={loading}
                  sx={headerButtonStyle}
                >
                  Refresh
                </Button>

                <Button
                  type="button"
                  variant="contained"
                  startIcon={<Add />}
                  onClick={handleCreate}
                  sx={{
                    background: COLORS.gold,
                    color: COLORS.backgroundDark,
                    borderRadius: 2,
                    fontWeight: 900,
                    textTransform: "none",

                    "&:hover": {
                      background: COLORS.lightGold,
                    },
                  }}
                >
                  Create Wedding Project
                </Button>
              </Stack>
            </Stack>

            <Divider
              sx={{
                my: 1,
                borderColor: "rgba(212,175,55,0.35)",
              }}
            />

            {/* PAGE TITLE */}

            <Typography
              variant="h4"
              fontWeight={900}
              sx={{
                color: "#FFF5E1",
                fontSize: {
                  xs: "1.6rem",
                  md: "2rem",
                },
              }}
            >
              Wedding Projects
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: "#E8C77A",
              }}
            >
              គ្រប់គ្រងគម្រោងអាពាហ៍ពិពាហ៍ Khmer Royal Luxury
              ទាំងអស់នៅក្នុងប្រព័ន្ធ។
            </Typography>
          </Stack>
        </Container>
      </Box>

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <Container
        maxWidth="xl"
        sx={{
          mt: 3,
        }}
      >
        {/* ALERTS */}

        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 2,
              borderRadius: 2,
            }}
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        {success && (
          <Alert
            severity="success"
            sx={{
              mb: 2,
              borderRadius: 2,
            }}
            onClose={() => setSuccess("")}
          >
            {success}
          </Alert>
        )}

        {/* PROJECT OVERVIEW */}

        <SectionTitle
          title="Project Overview"
          subtitle="ស្ថិតិនៃ Wedding Projects ទាំងអស់"
        />

        <Grid
          container
          spacing={2}
          sx={{ mb: 4 }}
        >
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total Projects"
              value={total}
              icon={<Celebration />}
              color={COLORS.burgundy}
              description="គម្រោងមង្គលការសរុប"
              loading={loading}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Published Projects"
              value={publishedCount}
              icon={<CheckCircle />}
              color={COLORS.green}
              description="គម្រោងដែលបានផ្សព្វផ្សាយ"
              loading={loading}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Draft Projects"
              value={draftCount}
              icon={<Drafts />}
              color={COLORS.orange}
              description="គម្រោងដែលកំពុងរៀបចំ"
              loading={loading}
            />
          </Grid>
        </Grid>

        {/* PROJECT MANAGEMENT */}

        <SectionTitle
          title="Wedding Project Management"
          subtitle="មើល កែប្រែ ស្វែងរក និងគ្រប់គ្រងគម្រោងមង្គលការ"
          action={
            <Chip
              icon={<FolderOpen />}
              label={`${projects.length} Projects`}
              sx={{
                background: "#F1E6D7",
                color: COLORS.burgundy,
                fontWeight: 800,
                border: `1px solid ${COLORS.border}`,

                "& .MuiChip-icon": {
                  color: COLORS.burgundy,
                },
              }}
            />
          }
        />

        {/* SEARCH */}

        <TextField
          fullWidth
          placeholder="ស្វែងរកឈ្មោះកូនកំលោះ កូនក្រមុំ ឬទីតាំង..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{
            mb: 3,

            "& .MuiOutlinedInput-root": {
              color: COLORS.text,
              background: COLORS.cream,
              borderRadius: 2,

              "& fieldset": {
                borderColor: COLORS.border,
              },

              "&:hover fieldset": {
                borderColor: COLORS.gold,
              },

              "&.Mui-focused fieldset": {
                borderColor: COLORS.burgundy,
              },
            },

            "& input::placeholder": {
              color: COLORS.muted,
              opacity: 0.8,
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search
                  sx={{ color: COLORS.burgundy }}
                />
              </InputAdornment>
            ),
          }}
        />

        {/* PROJECT LIST */}

        {loading ? (
          <Paper
            elevation={0}
            sx={{
              p: 6,
              textAlign: "center",
              borderRadius: 3,
              background: COLORS.cream,
              border: `1px solid ${COLORS.border}`,
            }}
          >
            <CircularProgress
              sx={{
                color: COLORS.burgundy,
              }}
            />

            <Typography
              sx={{
                mt: 2,
                color: COLORS.muted,
              }}
            >
              កំពុងទាញយក Wedding Projects...
            </Typography>
          </Paper>
        ) : filteredProjects.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: {
                xs: 3,
                md: 5,
              },
              textAlign: "center",
              background: COLORS.cream,
              border: `1px dashed ${COLORS.border}`,
              borderRadius: 3,
            }}
          >
            <Avatar
              sx={{
                width: 68,
                height: 68,
                mx: "auto",
                mb: 2,
                background: "#F1E6D7",
                color: COLORS.burgundy,
              }}
            >
              <Celebration fontSize="large" />
            </Avatar>

            <Typography
              variant="h6"
              fontWeight={900}
              sx={{
                color: COLORS.burgundy,
              }}
            >
              {search
                ? "មិនមាន Project ដែលត្រូវនឹងការស្វែងរកទេ"
                : "មិនទាន់មាន Wedding Project"}
            </Typography>

            <Typography
              variant="body2"
              sx={{
                mt: 1,
                mb: 3,
                color: COLORS.muted,
              }}
            >
              {search
                ? "សូមសាកល្បងពាក្យស្វែងរកផ្សេង។"
                : "ចាប់ផ្តើមបង្កើតគម្រោងអាពាហ៍ពិពាហ៍ថ្មីរបស់អ្នក។"}
            </Typography>

            {!search && (
              <Button
                type="button"
                variant="contained"
                startIcon={<Add />}
                onClick={handleCreate}
                sx={primaryButtonStyle}
              >
                Create First Project
              </Button>
            )}
          </Paper>
        ) : (
          <>
            {/* PROJECT COUNT */}

            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 2 }}
            >
              <Typography
                variant="body2"
                sx={{
                  color: COLORS.muted,
                }}
              >
                បង្ហាញ{" "}
                <Box
                  component="span"
                  sx={{
                    color: COLORS.burgundy,
                    fontWeight: 900,
                  }}
                >
                  {filteredProjects.length}
                </Box>{" "}
                ក្នុងចំណោម{" "}
                <Box
                  component="span"
                  sx={{
                    color: COLORS.burgundy,
                    fontWeight: 900,
                  }}
                >
                  {projects.length}
                </Box>{" "}
                Projects
              </Typography>
            </Stack>

            {/* PROJECT GRID */}

            <Grid
              container
              spacing={3}
            >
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
                    onManageGuests={handleManageGuests}
                  />
                </Grid>
              ))}
            </Grid>
          </>
        )}

        {/* FOOTER */}

        <Box
          sx={{
            mt: 5,
            pt: 3,
            borderTop: `1px solid ${COLORS.border}`,
            textAlign: "center",
          }}
        >
          <Typography
            variant="body2"
            fontWeight={800}
            sx={{
              color: COLORS.burgundy,
            }}
          >
            MOK KOLSAMBATH copyright © 2026. All rights reserved.
          </Typography>

          <Typography
            variant="caption"
            sx={{
              color: COLORS.muted,
              display: "block",
              mt: 0.5,
            }}
          >
            Royal Khmer Wedding Invitation Platform
          </Typography>
        </Box>
      </Container>

      {/* =================================================
          DELETE CONFIRMATION DIALOG
      ================================================= */}

      <Dialog
        open={deleteDialog}
        onClose={handleCloseDelete}
        PaperProps={{
          sx: {
            background: COLORS.cream,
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
            color: COLORS.burgundy,
            fontWeight: 900,
          }}
        >
          Delete Wedding Project?
        </DialogTitle>

        <DialogContent>
          <DialogContentText
            sx={{
              color: COLORS.muted,
            }}
          >
            តើអ្នកពិតជាចង់លុប Wedding Project នេះមែនទេ?
            <br />
            សកម្មភាពនេះអាចធ្វើឱ្យទិន្នន័យ Project ត្រូវបានបាត់បង់។
          </DialogContentText>

          {selectedProject && (
            <Box
              sx={{
                mt: 2,
                p: 2,
                background: "#F7EFE5",
                borderRadius: 2,
                border: `1px solid ${COLORS.border}`,
              }}
            >
              <Typography
                fontWeight={900}
                sx={{
                  color: COLORS.burgundy,
                }}
              >
                {getProjectName(selectedProject).groom}
                {" & "}
                {getProjectName(selectedProject).bride}
              </Typography>

              <Typography
                variant="caption"
                sx={{
                  color: COLORS.muted,
                }}
              >
                Project ID: {selectedProject.id}
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            type="button"
            onClick={handleCloseDelete}
            disabled={deleting}
            sx={{
              color: COLORS.muted,
              textTransform: "none",
              fontWeight: 700,
            }}
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={handleDelete}
            color="error"
            variant="contained"
            disabled={deleting}
            startIcon={
              deleting ? (
                <CircularProgress
                  size={16}
                  color="inherit"
                />
              ) : (
                <Delete />
              )
            }
            sx={{
              borderRadius: 2,
              fontWeight: 800,
              textTransform: "none",
            }}
          >
            {deleting ? "Deleting..." : "Delete Project"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
