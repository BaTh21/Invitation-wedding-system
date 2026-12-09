
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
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
  MenuItem,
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
  Image as ImageIcon,
  OpenInNew,
  Palette,
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";

import api from "../api";

// ======================================================
// KHMER ROYAL COLORS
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

  green: "#496C52",
  orange: "#A87928",
  red: "#B42335",
};

// ======================================================
// BUTTON STYLES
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
// DATA HELPERS
// ======================================================

const getProjects = (response) => {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.projects)) {
    return data.projects;
  }

  if (Array.isArray(data?.items)) {
    return data.items;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  if (Array.isArray(data?.data?.projects)) {
    return data.data.projects;
  }

  if (Array.isArray(data?.data?.items)) {
    return data.data.items;
  }

  return [];
};

// ------------------------------------------------------
// PROJECT ID
// ------------------------------------------------------

const getProjectId = (project) =>
  project?.id ??
  project?.wedding_id ??
  project?.project_id ??
  null;

// ------------------------------------------------------
// PROJECT SETTINGS
// ------------------------------------------------------

const getProjectSettings = (project) => ({
  ...(project?.settings || {}),
  ...(project || {}),
});

// ------------------------------------------------------
// COUPLE NAMES
// ------------------------------------------------------

const getProjectName = (project) => {
  const settings = getProjectSettings(project);

  return {
    groom:
      settings.groom_name ||
      project?.groom_name ||
      "Groom",

    bride:
      settings.bride_name ||
      project?.bride_name ||
      "Bride",
  };
};

// ------------------------------------------------------
// PROJECT SLUG
// ------------------------------------------------------

const getInvitationSlug = (project) =>
  project?.slug ||
  project?.project_slug ||
  project?.invitation_slug ||
  project?.settings?.slug ||
  "";

// ------------------------------------------------------
// INVITATION URL
// ------------------------------------------------------

const getInvitationUrl = (project) => {
  const slug = getInvitationSlug(project);

  if (!slug) return "";

  return `${window.location.origin}/w/${encodeURIComponent(slug)}`;
};

// ------------------------------------------------------
// IMAGE URL
// ------------------------------------------------------

const getImageUrl = (image) => {
  if (!image) return "";

  if (typeof image === "string") {
    return image;
  }

  return (
    image.image_url ||
    image.url ||
    image.secure_url ||
    image.src ||
    ""
  );
};

// ------------------------------------------------------
// PROJECT COVER IMAGE
// ------------------------------------------------------

const getProjectCover = (project) => {
  const settings = getProjectSettings(project);

  const directImage =
    settings.cover_image ||
    settings.background_image ||
    settings.groom_image ||
    settings.bride_image ||
    "";

  if (directImage) {
    return getImageUrl(directImage);
  }

  const images =
    project?.images ||
    project?.project_images ||
    project?.gallery ||
    project?.settings?.images ||
    [];

  if (Array.isArray(images) && images.length > 0) {
    const cover =
      images.find(
        (item) =>
          item?.category === "cover" ||
          item?.image_type === "cover" ||
          item?.is_cover === true
      ) || images[0];

    return getImageUrl(cover);
  }

  return "";
};

// ------------------------------------------------------
// GUEST COUNT
// ------------------------------------------------------

const getGuestCount = (project) => {
  const value =
    project?.guest_count ??
    project?.guests_count ??
    project?.total_guests ??
    project?.guests?.length ??
    project?.settings?.guest_count;

  const number = Number(value);

  return Number.isFinite(number) && number >= 0
    ? number
    : null;
};

// ------------------------------------------------------
// STATUS
// ------------------------------------------------------

const getProjectStatus = (project) => {
  const status = (
    project?.status ||
    project?.settings?.status ||
    "draft"
  )
    .toString()
    .toLowerCase();

  return status;
};

const getStatusInfo = (status) => {
  switch (status) {
    case "published":
      return {
        label: "Published",
        color: "#27623B",
        background: "#E1F1E4",
        icon: <CheckCircle />,
      };

    case "active":
      return {
        label: "Active",
        color: "#27623B",
        background: "#E1F1E4",
        icon: <CheckCircle />,
      };

    case "completed":
      return {
        label: "Completed",
        color: "#365A78",
        background: "#E4EEF7",
        icon: <CheckCircle />,
      };

    case "archived":
      return {
        label: "Archived",
        color: "#685C68",
        background: "#EEE9EF",
        icon: <FolderOpen />,
      };

    case "draft":
    default:
      return {
        label: "Draft",
        color: "#8A5A00",
        background: "#FFF0D5",
        icon: <Drafts />,
      };
  }
};

// ------------------------------------------------------
// DATE
// ------------------------------------------------------

const formatDate = (date) => {
  if (!date) return "មិនទាន់កំណត់ថ្ងៃ";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return String(date);
  }

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// ------------------------------------------------------
// ERROR MESSAGE
// ------------------------------------------------------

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
          sx={{ color: COLORS.burgundy }}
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
  const [imageError, setImageError] = useState(false);

  const projectId = getProjectId(project);
  const names = getProjectName(project);
  const settings = getProjectSettings(project);

  const image = getProjectCover(project);

  const status = getProjectStatus(project);
  const statusInfo = getStatusInfo(status);

  const invitationUrl = getInvitationUrl(project);
  const guestCount = getGuestCount(project);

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
      {/* COVER IMAGE */}

      {image && !imageError ? (
        <CardMedia
          component="img"
          height="190"
          image={image}
          alt={`${names.groom} & ${names.bride}`}
          onError={() => setImageError(true)}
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

          <Typography
            variant="caption"
            sx={{ color: "#E8C77A" }}
          >
            Project #{projectId}
          </Typography>
        </Box>
      )}

      {/* CONTENT */}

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
            label={statusInfo.label}
            icon={statusInfo.icon}
            sx={{
              fontWeight: 800,
              color: statusInfo.color,
              background: statusInfo.background,

              "& .MuiChip-icon": {
                color: "inherit",
              },
            }}
          />

          <Typography
            variant="caption"
            sx={{ color: COLORS.muted }}
          >
            ID: {projectId}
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

        {/* DATE */}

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
          sx={{ mb: 1 }}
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

        {/* GUEST COUNT */}

        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ mb: 1 }}
        >
          <People
            sx={{
              fontSize: 19,
              color: "#A87928",
            }}
          />

          <Typography
            variant="body2"
            sx={{ color: COLORS.text }}
          >
            {guestCount === null
              ? "ចំនួនភ្ញៀវមិនទាន់មាន"
              : `${guestCount.toLocaleString()} Guests`}
          </Typography>
        </Stack>

        {/* DESIGN */}

        {settings.design && (
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{ mb: 1 }}
          >
            <Palette
              sx={{
                fontSize: 19,
                color: "#A87928",
              }}
            />

            <Typography
              variant="body2"
              sx={{ color: COLORS.text }}
            >
              {settings.design}
            </Typography>
          </Stack>
        )}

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
              title={invitationUrl}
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

        {/* ACTIONS */}

        <Stack spacing={1}>
          <Stack direction="row" spacing={1}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<Edit />}
              onClick={() => onEdit(project)}
              sx={outlineButtonStyle}
            >
              Edit
            </Button>

            <Button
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
              fullWidth
              size="small"
              variant="outlined"
              startIcon={<ContentCopy />}
              onClick={() => onCopy(invitationUrl)}
              sx={outlineButtonStyle}
            >
              Copy Invitation URL
            </Button>
          )}

          <Button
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
  // REQUEST CONTROL
  // ----------------------------------------------------

  const initialFetchStartedRef = useRef(false);
  const fetchInProgressRef = useRef(false);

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
  const [statusFilter, setStatusFilter] = useState("all");

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // ----------------------------------------------------
  // FETCH PROJECTS
  // ----------------------------------------------------

  const fetchProjects = useCallback(async () => {
    // Prevent overlapping requests.
    if (fetchInProgressRef.current) {
      console.log(
        "[PROJECT FETCH SKIPPED] Request already running."
      );
      return;
    }

    fetchInProgressRef.current = true;

    setLoading(true);
    setError("");

    const startedAt = performance.now();

    console.log("[PROJECT FETCH START]");

    try {
      const response = await api.get("/projects/");

      const responseData = response?.data ?? response;
      const list = getProjects(response);

      const duration = Math.round(
        performance.now() - startedAt
      );

      console.log("[PROJECT API DATA]", {
        total: list.length,
        duration: `${duration} ms`,
        projects: list,
      });

      setProjects(list);

      const apiTotal =
        responseData?.total ??
        responseData?.data?.total;

      setTotal(
        Number.isFinite(Number(apiTotal))
          ? Number(apiTotal)
          : list.length
      );

    } catch (err) {
      console.error("[PROJECT FETCH ERROR]", {
        status: err?.response?.status,
        message: err?.message,
        detail: err?.response?.data?.detail,
      });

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
      fetchInProgressRef.current = false;
      setLoading(false);

      console.log("[PROJECT FETCH FINISHED]", {
        duration: `${Math.round(
          performance.now() - startedAt
        )} ms`,
      });
    }
  }, [navigate]);

  // ----------------------------------------------------
  // INITIAL LOAD
  // ----------------------------------------------------

  useEffect(() => {
    if (initialFetchStartedRef.current) {
      console.log("[PROJECT INITIAL FETCH SKIPPED]");
      return;
    }

    initialFetchStartedRef.current = true;

    fetchProjects();
  }, [fetchProjects]);

  // ----------------------------------------------------
  // STATISTICS
  // ----------------------------------------------------

  const publishedCount = useMemo(
    () =>
      projects.filter((item) =>
        ["published", "active"].includes(
          getProjectStatus(item)
        )
      ).length,
    [projects]
  );

  const draftCount = useMemo(
    () =>
      projects.filter((item) =>
        ["draft", "pending"].includes(
          getProjectStatus(item)
        )
      ).length,
    [projects]
  );

  // ----------------------------------------------------
  // SEARCH + STATUS FILTER
  // ----------------------------------------------------

  const filteredProjects = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return projects.filter((project) => {
      const settings = getProjectSettings(project);
      const names = getProjectName(project);
      const status = getProjectStatus(project);

      const searchable = [
        names.groom,
        names.bride,
        settings.venue,
        settings.address,
        project.slug,
        project.project_slug,
        project.invitation_slug,
        project.id,
        project.wedding_id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !keyword || searchable.includes(keyword);

      const matchesStatus =
        statusFilter === "all" ||
        status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

  // ----------------------------------------------------
  // NAVIGATION
  // ----------------------------------------------------

  const handleBack = () => {
    navigate("/admin/dashboard");
  };

  const handleCreate = () => {
    navigate("/admin/projects/create");
  };

  const handleEdit = (project) => {
    const id = getProjectId(project);

    if (!id) {
      setError("មិនអាចរកឃើញ Project ID បានទេ។");
      return;
    }

    navigate(`/admin/projects/${id}/edit`);
  };

  const handleManageGuests = (project) => {
    const id = getProjectId(project);

    if (!id) {
      setError("មិនអាចរកឃើញ Project ID បានទេ។");
      return;
    }

    navigate(`/admin/projects/${id}/guests`);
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
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        throw new Error("Clipboard API unavailable");
      }

      setSuccess(
        "បាន Copy Invitation URL ដោយជោគជ័យ។"
      );

      setError("");
    } catch (err) {
      console.error("[COPY URL ERROR]", err);

      setError(
        "មិនអាច Copy URL បានទេ។ សូមប្រើ Browser ដែលគាំទ្រ Clipboard ឬ HTTPS។"
      );
    }
  };

  // ----------------------------------------------------
  // DELETE DIALOG
  // ----------------------------------------------------

  const handleAskDelete = (project) => {
    setSelectedProject(project);
    setDeleteDialog(true);
    setError("");
    setSuccess("");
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
    const id = getProjectId(selectedProject);

    if (!id || deleting) return;

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      await api.delete(
        `/projects/${encodeURIComponent(id)}`
      );

      setProjects((previous) =>
        previous.filter(
          (item) =>
            String(getProjectId(item)) !== String(id)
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
      console.error("[DELETE PROJECT ERROR]", err);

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
      {/* HEADER */}

      <Box
        sx={{
          background:
            "linear-gradient(135deg, #1A0911 0%, #650F22 65%, #8B1735 100%)",
          color: "#FFFFFF",
          px: { xs: 2, md: 4 },
          py: { xs: 3, md: 4 },
          borderBottom: `3px solid ${COLORS.gold}`,
        }}
      >
        <Container maxWidth="xl">
          <Stack spacing={2}>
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
                    sx={{ color: "#FFF5E1" }}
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

              <Stack
                direction={{
                  xs: "column",
                  sm: "row",
                }}
                spacing={1}
                flexWrap="wrap"
                useFlexGap
              >
                <Button
                  variant="outlined"
                  startIcon={<ArrowBack />}
                  onClick={handleBack}
                  sx={headerButtonStyle}
                >
                  Back to Dashboard
                </Button>

                <Button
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
              sx={{ color: "#E8C77A" }}
            >
              គ្រប់គ្រងគម្រោងអាពាហ៍ពិពាហ៍ Khmer Royal Luxury ទាំងអស់។
            </Typography>
          </Stack>
        </Container>
      </Box>

      {/* MAIN CONTENT */}

      <Container
        maxWidth="xl"
        sx={{ mt: 3 }}
      >
        {/* ALERTS */}

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2, borderRadius: 2 }}
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        {success && (
          <Alert
            severity="success"
            sx={{ mb: 2, borderRadius: 2 }}
            onClose={() => setSuccess("")}
          >
            {success}
          </Alert>
        )}

        {/* OVERVIEW */}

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

        {/* SEARCH + FILTER */}

        <Grid
          container
          spacing={2}
          sx={{ mb: 3 }}
        >
          <Grid item xs={12} md={8}>
            <TextField
              fullWidth
              placeholder="ស្វែងរកឈ្មោះកូនកំលោះ កូនក្រមុំ ឬទីតាំង..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              sx={{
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
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              select
              fullWidth
              label="Filter Project Status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              sx={{
                background: COLORS.cream,
                borderRadius: 2,

                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: COLORS.border,
                },
              }}
            >
              <MenuItem value="all">
                All Projects
              </MenuItem>

              <MenuItem value="published">
                Published
              </MenuItem>

              <MenuItem value="draft">
                Draft
              </MenuItem>

              <MenuItem value="active">
                Active
              </MenuItem>

              <MenuItem value="completed">
                Completed
              </MenuItem>

              <MenuItem value="archived">
                Archived
              </MenuItem>
            </TextField>
          </Grid>
        </Grid>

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
              sx={{ color: COLORS.burgundy }}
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
              p: { xs: 3, md: 5 },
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
              sx={{ color: COLORS.burgundy }}
            >
              {search || statusFilter !== "all"
                ? "មិនមាន Project ដែលត្រូវនឹងលក្ខខណ្ឌទេ"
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
              {search || statusFilter !== "all"
                ? "សូមប្តូរពាក្យស្វែងរក ឬ Filter។"
                : "ចាប់ផ្តើមបង្កើតគម្រោងអាពាហ៍ពិពាហ៍ថ្មី។"}
            </Typography>

            {!search && statusFilter === "all" && (
              <Button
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
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 2 }}
            >
              <Typography
                variant="body2"
                sx={{ color: COLORS.muted }}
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

            <Grid
              container
              spacing={3}
            >
              {filteredProjects.map((project, index) => (
                <Grid
                  item
                  xs={12}
                  sm={6}
                  lg={4}
                  key={
                    getProjectId(project) ??
                    project.slug ??
                    index
                  }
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
            sx={{ color: COLORS.burgundy }}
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

      {/* DELETE CONFIRMATION */}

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
            sx={{ color: COLORS.muted }}
          >
            តើអ្នកពិតជាចង់លុប Wedding Project នេះមែនទេ?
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
                sx={{ color: COLORS.burgundy }}
              >
                {getProjectName(selectedProject).groom}
                {" & "}
                {getProjectName(selectedProject).bride}
              </Typography>

              <Typography
                variant="caption"
                sx={{ color: COLORS.muted }}
              >
                Project ID: {getProjectId(selectedProject)}
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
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
