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
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import {
  Add,
  ArrowForward,
  CalendarMonth,
  CheckCircle,
  Edit,
  Event,
  FolderOpen,
  Groups,
  Image,
  Logout,
  People,
  Refresh,
  Visibility,
  Celebration,
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";

import api from "../api";

// ======================================================
// KHMER ROYAL COLORS
// ======================================================

const COLORS = {
  background: "#1A0911",
  backgroundLight: "#2B101B",
  burgundy: "#650F22",
  primary: "#8B1735",
  gold: "#D4AF37",
  lightGold: "#F4D77A",
  cream: "#FFFDF8",
  text: "#3B2530",
  muted: "#82717A",
  border: "rgba(212,175,55,0.35)",
  card: "#351522",
};

// ======================================================
// HELPERS
// ======================================================

function getErrorMessage(error, fallback) {
  const detail = error?.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail
      .map((item) => item.msg || "Invalid input")
      .join(", ");
  }

  return fallback;
}

function normalizeProjects(data) {
  if (Array.isArray(data)) {
    return data;
  }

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
}

function getCoupleName(project) {
  const groom =
    project?.groom_name ||
    project?.settings?.groom_name ||
    "";

  const bride =
    project?.bride_name ||
    project?.settings?.bride_name ||
    "";

  if (groom && bride) {
    return `${groom} & ${bride}`;
  }

  return (
    project?.name ||
    groom ||
    bride ||
    `Wedding Project #${project?.id || ""}`
  );
}

function getProjectStatus(project) {
  return (
    project?.status ||
    project?.settings?.status ||
    "draft"
  ).toLowerCase();
}

function formatDate(value) {
  if (!value) return "មិនទាន់កំណត់";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getProjectSlug(project) {
  return (
    project?.slug ||
    project?.project_slug ||
    project?.invitation_slug ||
    ""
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

            {description && (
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
            )}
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
      mb={2}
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
// QUICK ACTION CARD
// ======================================================

function QuickAction({
  title,
  description,
  icon,
  onClick,
}) {
  return (
    <Card
      elevation={0}
      onClick={onClick}
      sx={{
        height: "100%",
        borderRadius: 3,
        border: `1px solid ${COLORS.border}`,
        background: COLORS.cream,
        cursor: "pointer",
        transition: "all .25s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          borderColor: COLORS.gold,
          boxShadow: "0 10px 25px rgba(55,20,30,0.10)",
        },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Stack spacing={1.5}>
          <Avatar
            sx={{
              width: 48,
              height: 48,
              background: COLORS.burgundy,
            }}
          >
            {icon}
          </Avatar>

          <Box>
            <Typography
              fontWeight={800}
              sx={{
                color: COLORS.burgundy,
              }}
            >
              {title}
            </Typography>

            <Typography
              variant="body2"
              sx={{
                color: COLORS.muted,
                mt: 0.5,
              }}
            >
              {description}
            </Typography>
          </Box>

          <Stack
            direction="row"
            alignItems="center"
            spacing={0.5}
            sx={{
              color: "#A87928",
            }}
          >
            <Typography
              variant="body2"
              fontWeight={700}
            >
              Open
            </Typography>

            <ArrowForward fontSize="small" />
          </Stack>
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
  onManageGuests,
  onView,
}) {
  const status = getProjectStatus(project);
  const slug = getProjectSlug(project);
  const coupleName = getCoupleName(project);

  const coverImage =
    project?.cover_image ||
    project?.settings?.cover_image ||
    project?.background_image ||
    "";

  const statusColor =
    status === "published"
      ? "success"
      : status === "draft"
        ? "warning"
        : "default";

  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        borderRadius: 3,
        overflow: "hidden",
        border: `1px solid ${COLORS.border}`,
        background: COLORS.cream,
        transition: "all .25s ease",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 10px 25px rgba(55,20,30,0.10)",
        },
      }}
    >
      {/* PROJECT IMAGE */}

      <Box
        sx={{
          height: 155,
          position: "relative",
          overflow: "hidden",
          background: COLORS.backgroundLight,
        }}
      >
        {coverImage ? (
          <Box
            component="img"
            src={coverImage}
            alt={coupleName}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        ) : (
          <Stack
            alignItems="center"
            justifyContent="center"
            sx={{
              height: "100%",
              background:
                "linear-gradient(135deg, #2B101B, #650F22)",
              color: COLORS.gold,
            }}
          >
            <Celebration
              sx={{
                fontSize: 52,
                opacity: 0.85,
              }}
            />

            <Typography
              variant="caption"
              sx={{
                color: COLORS.lightGold,
                mt: 1,
              }}
            >
              KHMER ROYAL WEDDING
            </Typography>
          </Stack>
        )}

        <Chip
          size="small"
          color={statusColor}
          label={status.toUpperCase()}
          sx={{
            position: "absolute",
            top: 12,
            right: 12,
            fontWeight: 800,
            background:
              status === "published"
                ? "#E1F1E4"
                : status === "draft"
                  ? "#FFF0D5"
                  : undefined,
            color:
              status === "published"
                ? "#27623B"
                : status === "draft"
                  ? "#8A5A00"
                  : undefined,
          }}
        />
      </Box>

      {/* PROJECT CONTENT */}

      <CardContent sx={{ p: 2.5 }}>
        <Stack spacing={1.5}>
          <Box>
            <Typography
              variant="subtitle1"
              fontWeight={900}
              sx={{
                color: COLORS.burgundy,
                wordBreak: "break-word",
              }}
            >
              {coupleName}
            </Typography>

            <Typography
              variant="caption"
              sx={{
                color: COLORS.muted,
              }}
            >
              Project ID: {project.id}
            </Typography>
          </Box>

          <Divider
            sx={{
              borderColor: COLORS.border,
            }}
          />

          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
          >
            <CalendarMonth
              fontSize="small"
              sx={{
                color: "#A87928",
              }}
            />

            <Typography
              variant="body2"
              sx={{
                color: COLORS.text,
              }}
            >
              {formatDate(project.wedding_date)}
            </Typography>
          </Stack>

          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
          >
            <Event
              fontSize="small"
              sx={{
                color: "#A87928",
              }}
            />

            <Typography
              variant="body2"
              sx={{
                color: COLORS.text,
              }}
            >
              {project.venue || "មិនទាន់កំណត់ទីតាំង"}
            </Typography>
          </Stack>

          <Divider
            sx={{
              borderColor: COLORS.border,
            }}
          />

          <Stack
            direction="row"
            spacing={1}
            flexWrap="wrap"
            useFlexGap
          >
            <Button
              type="button"
              size="small"
              variant="outlined"
              startIcon={<Edit />}
              onClick={() => onEdit(project)}
              sx={{
                borderColor: COLORS.gold,
                color: COLORS.burgundy,
              }}
            >
              Edit
            </Button>

            <Button
              type="button"
              size="small"
              variant="outlined"
              startIcon={<Groups />}
              onClick={() => onManageGuests(project)}
              sx={{
                borderColor: COLORS.gold,
                color: COLORS.burgundy,
              }}
            >
              Guests
            </Button>

            <Button
              type="button"
              size="small"
              variant="contained"
              startIcon={<Visibility />}
              onClick={() => onView(project)}
              disabled={!slug}
              sx={{
                background: COLORS.burgundy,
                "&:hover": {
                  background: COLORS.primary,
                },
              }}
            >
              View
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

// ======================================================
// MAIN ADMIN DASHBOARD
// ======================================================

export default function AdminDashboard() {
  const navigate = useNavigate();

  // ----------------------------------------------------
  // STATES
  // ----------------------------------------------------

  const [stats, setStats] = useState({
    total_guests: 0,
    total_events: 0,
    confirmed_rsvps: 0,
    total_gallery: 0,
  });

  const [projects, setProjects] = useState([]);

  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingProjects, setLoadingProjects] = useState(true);

  const [error, setError] = useState("");
  const [projectError, setProjectError] = useState("");

  const [lastUpdated, setLastUpdated] = useState(null);

  // ----------------------------------------------------
  // AUTH CHECK
  // ----------------------------------------------------

  const checkAuth = useCallback(() => {
    const token = localStorage.getItem("admin_token");

    if (!token) {
      navigate("/admin/login", {
        replace: true,
      });

      return false;
    }

    return true;
  }, [navigate]);

  // ----------------------------------------------------
  // LOAD DASHBOARD STATS
  // ----------------------------------------------------

  const loadStats = useCallback(async () => {
    if (!checkAuth()) return;

    try {
      setLoadingStats(true);
      setError("");

      const response = await api.get("/admin/stats");

      const data = response?.data || {};

      const statsData =
        data.stats ||
        data.data?.stats ||
        data.data ||
        data;

      setStats({
        total_guests: Number(
          statsData.total_guests || 0
        ),

        total_events: Number(
          statsData.total_events || 0
        ),

        confirmed_rsvps: Number(
          statsData.confirmed_rsvps || 0
        ),

        total_gallery: Number(
          statsData.total_gallery || 0
        ),
      });

      setLastUpdated(new Date());
    } catch (err) {
      console.error("Load dashboard stats error:", err);

      const status = err?.response?.status;

      if (status === 401 || status === 403) {
        localStorage.removeItem("admin_token");

        navigate("/admin/login", {
          replace: true,
        });

        return;
      }

      setError(
        getErrorMessage(
          err,
          "មិនអាចទាញយក Dashboard Statistics បានទេ"
        )
      );
    } finally {
      setLoadingStats(false);
    }
  }, [checkAuth, navigate]);

  // ----------------------------------------------------
  // LOAD PROJECTS
  // ----------------------------------------------------

  const loadProjects = useCallback(async () => {
    if (!checkAuth()) return;

    try {
      setLoadingProjects(true);
      setProjectError("");

      const response = await api.get("/projects/");

      const projectList = normalizeProjects(
        response?.data
      );

      setProjects(projectList);
    } catch (err) {
      console.error("Load projects error:", err);

      const status = err?.response?.status;

      if (status === 401 || status === 403) {
        localStorage.removeItem("admin_token");

        navigate("/admin/login", {
          replace: true,
        });

        return;
      }

      setProjectError(
        getErrorMessage(
          err,
          "មិនអាចទាញយក Wedding Projects បានទេ"
        )
      );
    } finally {
      setLoadingProjects(false);
    }
  }, [checkAuth, navigate]);

  // ----------------------------------------------------
  // LOAD ALL DASHBOARD DATA
  // ----------------------------------------------------

  const loadDashboard = useCallback(async () => {
    await Promise.all([
      loadStats(),
      loadProjects(),
    ]);
  }, [loadStats, loadProjects]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // ----------------------------------------------------
  // PROJECT STATISTICS
  // ----------------------------------------------------

  const projectStats = useMemo(() => {
    const published = projects.filter(
      (project) =>
        getProjectStatus(project) === "published"
    ).length;

    const draft = projects.filter(
      (project) =>
        getProjectStatus(project) === "draft"
    ).length;

    return {
      total: projects.length,
      published,
      draft,
    };
  }, [projects]);

  // ----------------------------------------------------
  // RECENT PROJECTS
  // ----------------------------------------------------

  const recentProjects = useMemo(() => {
    return [...projects]
      .sort((a, b) => {
        const dateA = new Date(
          a.updated_at || a.created_at || 0
        ).getTime();

        const dateB = new Date(
          b.updated_at || b.created_at || 0
        ).getTime();

        return dateB - dateA;
      })
      .slice(0, 6);
  }, [projects]);

  // ----------------------------------------------------
  // NAVIGATION
  // ----------------------------------------------------

  const handleProjects = () => {
    navigate("/admin/projects");
  };

  const handleCreateProject = () => {
    navigate("/admin/projects/create");
  };

  const handleEditProject = (project) => {
    navigate(`/admin/projects/${project.id}/edit`);
  };

  const handleManageGuests = (project) => {
    navigate(`/admin/projects/${project.id}/guests`);
  };

  const handleViewProject = (project) => {
    const slug = getProjectSlug(project);

    if (!slug) return;

    window.open(
      `/w/${encodeURIComponent(slug)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // ----------------------------------------------------
  // LOGOUT
  // ----------------------------------------------------

  const handleLogout = () => {
    localStorage.removeItem("admin_token");

    navigate("/admin/login", {
      replace: true,
    });
  };

  // ----------------------------------------------------
  // RENDER
  // ----------------------------------------------------

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "#FAF7F2",
        pb: 5,
      }}
    >
      {/* TOP HEADER */}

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

            {/* NO BACK BUTTON ON MAIN DASHBOARD */}

            <Stack
              direction="row"
              spacing={1}
              flexWrap="wrap"
              useFlexGap
            >
              <Button
                type="button"
                variant="outlined"
                startIcon={<Refresh />}
                onClick={loadDashboard}
                disabled={loadingStats || loadingProjects}
                sx={{
                  borderColor: COLORS.gold,
                  color: "#FFFFFF",
                  "&:hover": {
                    borderColor: COLORS.lightGold,
                    background: "rgba(255,255,255,0.08)",
                  },
                }}
              >
                Refresh
              </Button>

              <Button
                type="button"
                variant="outlined"
                startIcon={<Logout />}
                onClick={handleLogout}
                sx={{
                  borderColor: "rgba(255,255,255,0.45)",
                  color: "#FFFFFF",
                  "&:hover": {
                    borderColor: "#FFFFFF",
                    background: "rgba(255,255,255,0.08)",
                  },
                }}
              >
                Logout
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
            Admin Dashboard
          </Typography>

          <Typography
            variant="body1"
            sx={{
              color: "#E8C77A",
              mt: 1,
            }}
          >
            សូមស្វាគមន៍មកកាន់ប្រព័ន្ធគ្រប់គ្រងពិធីមង្គលការ។
            អ្នកអាចគ្រប់គ្រង Wedding Projects និងភ្ញៀវទាំងអស់នៅទីនេះ។
          </Typography>

          {lastUpdated && (
            <Typography
              variant="caption"
              sx={{
                display: "block",
                color: "rgba(255,255,255,0.65)",
                mt: 1.5,
              }}
            >
              Last updated: {lastUpdated.toLocaleTimeString()}
            </Typography>
          )}
        </Stack>
      </Box>

      {/* MAIN CONTENT */}

      <Box
        sx={{
          maxWidth: 1500,
          mx: "auto",
          px: {
            xs: 2,
            md: 4,
          },
          mt: 3,
        }}
      >
        {/* ERROR */}

        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 2,
              borderRadius: 2,
            }}
          >
            {error}
          </Alert>
        )}

        {/* PROJECT OVERVIEW */}

        <SectionTitle
          title="Wedding Project Overview"
          subtitle="ស្ថិតិនៃ Wedding Projects ទាំងអស់"
          action={
            <Button
              type="button"
              variant="contained"
              startIcon={<FolderOpen />}
              onClick={handleProjects}
              sx={{
                background: COLORS.burgundy,
                "&:hover": {
                  background: COLORS.primary,
                },
              }}
            >
              Manage Projects
            </Button>
          }
        />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              lg: "repeat(3, 1fr)",
            },
            gap: 2,
            mb: 4,
          }}
        >
          <StatCard
            title="Total Wedding Projects"
            value={projectStats.total}
            icon={<Celebration />}
            color={COLORS.burgundy}
            description="គម្រោងមង្គលការសរុប"
            loading={loadingProjects}
          />

          <StatCard
            title="Published Projects"
            value={projectStats.published}
            icon={<CheckCircle />}
            color="#496C52"
            description="គម្រោងដែលបានបោះពុម្ព"
            loading={loadingProjects}
          />

          <StatCard
            title="Draft Projects"
            value={projectStats.draft}
            icon={<Edit />}
            color="#A87928"
            description="គម្រោងដែលកំពុងរៀបចំ"
            loading={loadingProjects}
          />
        </Box>

        {/* SYSTEM STATISTICS */}

        <SectionTitle
          title="System Statistics"
          subtitle="ស្ថិតិភ្ញៀវ ព្រឹត្តិការណ៍ RSVP និង Gallery"
        />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              lg: "repeat(4, 1fr)",
            },
            gap: 2,
            mb: 4,
          }}
        >
          <StatCard
            title="Total Guests"
            value={stats.total_guests}
            icon={<Groups />}
            color="#8B1735"
            description="ចំនួនភ្ញៀវសរុប"
            loading={loadingStats}
          />

          <StatCard
            title="Confirmed RSVPs"
            value={stats.confirmed_rsvps}
            icon={<CheckCircle />}
            color="#496C52"
            description="ភ្ញៀវដែលបានបញ្ជាក់ចូលរួម"
            loading={loadingStats}
          />

          <StatCard
            title="Wedding Events"
            value={stats.total_events}
            icon={<Event />}
            color="#A87928"
            description="កម្មវិធីមង្គលការសរុប"
            loading={loadingStats}
          />

          <StatCard
            title="Gallery Images"
            value={stats.total_gallery}
            icon={<Image />}
            color="#73527B"
            description="រូបភាពក្នុង Gallery"
            loading={loadingStats}
          />
        </Box>

        {/* QUICK ACTIONS */}

        <SectionTitle
          title="Quick Actions"
          subtitle="ចូលទៅកាន់មុខងារសំខាន់ៗ"
        />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              lg: "repeat(3, 1fr)",
            },
            gap: 2,
            mb: 4,
          }}
        >
          <QuickAction
            title="Create Wedding Project"
            description="បង្កើតគម្រោងមង្គលការថ្មី"
            icon={<Add />}
            onClick={handleCreateProject}
          />

          <QuickAction
            title="Manage Projects"
            description="មើល កែប្រែ និងគ្រប់គ្រងគម្រោង"
            icon={<FolderOpen />}
            onClick={handleProjects}
          />

          <QuickAction
            title="Guest Management"
            description="គ្រប់គ្រងភ្ញៀវ និង Invitation Links"
            icon={<People />}
            onClick={handleProjects}
          />
        </Box>

        {/* RECENT PROJECTS */}

        <SectionTitle
          title="Recent Wedding Projects"
          subtitle="Wedding Projects ដែលមានក្នុងប្រព័ន្ធ"
          action={
            <Button
              type="button"
              endIcon={<ArrowForward />}
              onClick={handleProjects}
              sx={{
                color: COLORS.burgundy,
                fontWeight: 800,
              }}
            >
              View All
            </Button>
          }
        />

        {projectError && (
          <Alert
            severity="warning"
            sx={{
              mb: 2,
              borderRadius: 2,
            }}
          >
            {projectError}
          </Alert>
        )}

        {loadingProjects ? (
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
              color="text.secondary"
              sx={{ mt: 2 }}
            >
              Loading Wedding Projects...
            </Typography>
          </Paper>
        ) : recentProjects.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: 5,
              textAlign: "center",
              borderRadius: 3,
              background: COLORS.cream,
              border: `1px solid ${COLORS.border}`,
            }}
          >
            <Avatar
              sx={{
                width: 64,
                height: 64,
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
              fontWeight={800}
              color={COLORS.burgundy}
            >
              មិនទាន់មាន Wedding Project ទេ
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mt: 1,
                mb: 2,
              }}
            >
              សូមបង្កើត Wedding Project ដំបូងរបស់អ្នក។
            </Typography>

            <Button
              type="button"
              variant="contained"
              startIcon={<Add />}
              onClick={handleCreateProject}
              sx={{
                background: COLORS.burgundy,
                "&:hover": {
                  background: COLORS.primary,
                },
              }}
            >
              Create First Project
            </Button>
          </Paper>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                lg: "repeat(3, 1fr)",
              },
              gap: 2.5,
            }}
          >
            {recentProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onEdit={handleEditProject}
                onManageGuests={handleManageGuests}
                onView={handleViewProject}
              />
            ))}
          </Box>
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
      </Box>
    </Box>
  );
}
