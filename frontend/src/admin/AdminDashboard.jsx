
import React, { useCallback, useEffect, useState } from "react";

import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Stack,
  Divider,
  IconButton,
  Tooltip,
} from "@mui/material";

import {
  People,
  Event,
  CheckCircle,
  PhotoLibrary,
  Logout,
  Refresh,
  Dashboard,
  Error,
  Celebration,
  Add,
  Edit,
  ArrowForward,
  AutoAwesome,
  WorkspacePremium,
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api";

// ============================================================
// KHMER ROYAL FLORAL 3D THEME
// ============================================================

const COLORS = {
  background: "#2B101B",
  backgroundDark: "#1A0911",
  primary: "#8B1735",
  secondary: "#D4AF37",
  accent: "#E8C77A",
  text: "#F8EED8",
  card: "#401827",
  border: "rgba(212,175,55,0.45)",
  muted: "#C8B89D",
};

// ============================================================
// GOOGLE FONTS
// ============================================================

const fontStyles = `
@import url('https://fonts.googleapis.com/css2?family=Battambang:wght@300;400;700&family=Moul&family=Playfair+Display:wght@400;500;600;700&family=Great+Vibes&display=swap');
`;

// ============================================================
// STATISTICS
// ============================================================

const statCards = [
  {
    key: "total_guests",
    title: "Total Guests",
    subtitle: "Registered wedding guests",
    icon: <People />,
  },
  {
    key: "total_events",
    title: "Wedding Events",
    subtitle: "Scheduled wedding events",
    icon: <Event />,
  },
  {
    key: "confirmed_rsvps",
    title: "Confirmed RSVPs",
    subtitle: "Guests confirmed attendance",
    icon: <CheckCircle />,
  },
  {
    key: "total_gallery",
    title: "Gallery Images",
    subtitle: "Wedding gallery photos",
    icon: <PhotoLibrary />,
  },
];

// ============================================================
// ROYAL FLORAL ORNAMENT
// ============================================================

function FloralOrnament({ size = 80, opacity = 0.8 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      style={{ opacity }}
    >
      <g
        stroke={COLORS.secondary}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M100 100 C65 65 65 25 100 8 C135 25 135 65 100 100Z" />
        <path d="M100 100 C135 65 175 65 192 100 C175 135 135 135 100 100Z" />
        <path d="M100 100 C135 135 135 175 100 192 C65 175 65 135 100 100Z" />
        <path d="M100 100 C65 135 25 135 8 100 C25 65 65 65 100 100Z" />

        <path d="M100 100 Q75 55 100 25 Q125 55 100 100Z" />
        <path d="M100 100 Q145 75 175 100 Q145 125 100 100Z" />
        <path d="M100 100 Q125 145 100 175 Q75 145 100 100Z" />
        <path d="M100 100 Q55 125 25 100 Q55 75 100 100Z" />

        <circle cx="100" cy="100" r="17" />
        <circle cx="100" cy="100" r="7" />
      </g>
    </svg>
  );
}

// ============================================================
// DECORATIVE FRAME
// ============================================================

function RoyalFrame() {
  return (
    <Box
      sx={{
        position: "absolute",
        inset: 12,
        pointerEvents: "none",
        border: `1px solid ${COLORS.border}`,
        zIndex: 0,

        "&::before": {
          content: '""',
          position: "absolute",
          inset: 6,
          border: "1px solid rgba(212,175,55,.18)",
        },
      }}
    >
      {[
        { top: -12, left: -12 },
        { top: -12, right: -12 },
        { bottom: -12, left: -12 },
        { bottom: -12, right: -12 },
      ].map((position, index) => (
        <Box
          key={index}
          sx={{
            position: "absolute",
            ...position,
            filter: "drop-shadow(0 3px 8px rgba(0,0,0,.6))",
          }}
        >
          <FloralOrnament size={55} />
        </Box>
      ))}
    </Box>
  );
}

// ============================================================
// STAT CARD
// ============================================================

function StatCard({ item, value, index }) {
  return (
    <Grid item xs={12} sm={6} lg={3}>
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        style={{ height: "100%" }}
      >
        <Card
          elevation={0}
          sx={{
            height: "100%",
            minHeight: 205,
            position: "relative",
            overflow: "hidden",
            borderRadius: 2,
            color: COLORS.text,
            background: `
              linear-gradient(145deg, ${COLORS.card}, ${COLORS.backgroundDark})
            `,
            border: `1px solid ${COLORS.border}`,
            transition: "all .35s ease",

            "&:hover": {
              transform: "translateY(-7px)",
              boxShadow: "0 15px 35px rgba(0,0,0,.35)",
              borderColor: COLORS.secondary,
            },

            "&::after": {
              content: '""',
              position: "absolute",
              width: 130,
              height: 130,
              right: -45,
              bottom: -50,
              borderRadius: "50%",
              border: "1px solid rgba(212,175,55,.13)",
            },
          }}
        >
          <CardContent sx={{ p: 3, position: "relative", zIndex: 1 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <Typography
                sx={{
                  color: COLORS.muted,
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                {item.title}
              </Typography>

              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: COLORS.secondary,
                  background:
                    "linear-gradient(145deg, rgba(212,175,55,.2), rgba(212,175,55,.05))",
                  border: `1px solid ${COLORS.border}`,
                  "& svg": {
                    fontSize: 25,
                  },
                }}
              >
                {item.icon}
              </Box>
            </Stack>

            <Typography
              sx={{
                mt: 2,
                fontFamily: "'Playfair Display', serif",
                fontWeight: 700,
                fontSize: 42,
                color: COLORS.secondary,
              }}
            >
              {Number(value ?? 0).toLocaleString()}
            </Typography>

            <Typography
              sx={{
                mt: 1,
                color: COLORS.muted,
                fontSize: 12,
              }}
            >
              {item.subtitle}
            </Typography>

            <Box
              sx={{
                width: 45,
                height: 2,
                bgcolor: COLORS.secondary,
                mt: 2,
                boxShadow: "0 0 10px rgba(212,175,55,.5)",
              }}
            />
          </CardContent>
        </Card>
      </motion.div>
    </Grid>
  );
}

// ============================================================
// MAIN ADMIN DASHBOARD
// ============================================================

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [errorStatus, setErrorStatus] = useState(null);

  // ==========================================================
  // FETCH STATISTICS
  // ==========================================================

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError("");
    setErrorStatus(null);

    const token = localStorage.getItem("admin_token");

    if (!token) {
      setLoading(false);
      navigate("/admin/login", { replace: true });
      return;
    }

    try {
      const response = await api.get("/admin/stats");
      setStats(response.data);
    } catch (err) {
      console.error("Dashboard API Error:", err);

      const status = err.response?.status;

      setErrorStatus(status);

      if (status === 401 || status === 403) {
        localStorage.removeItem("admin_token");
        navigate("/admin/login", { replace: true });
        return;
      }

      setError(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message ||
          "Unable to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // ==========================================================
  // ACTIONS
  // ==========================================================

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    navigate("/admin/login", { replace: true });
  };

  const handleProjects = () => {
    navigate("/admin/projects");
  };

  const handleCreateProject = () => {
    navigate("/admin/projects/create");
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <Box
      sx={{
        minHeight: "100vh",
        position: "relative",
        overflow: "hidden",
        background: `
          radial-gradient(ellipse at top, #51202D 0%, #2B101B 48%, #1A0911 100%)
        `,
        color: COLORS.text,
        p: { xs: 2, md: 4 },
        fontFamily: "'Battambang', sans-serif",

        "& *": {
          boxSizing: "border-box",
        },
      }}
    >
      <style>{fontStyles}</style>

      {/* Background Decoration */}
      <Box
        sx={{
          position: "absolute",
          top: -100,
          right: -100,
          opacity: 0.08,
          pointerEvents: "none",
        }}
      >
        <FloralOrnament size={400} />
      </Box>

      <Box
        sx={{
          position: "absolute",
          bottom: 100,
          left: -120,
          opacity: 0.05,
          pointerEvents: "none",
        }}
      >
        <FloralOrnament size={350} />
      </Box>

      <Box sx={{ maxWidth: 1600, mx: "auto", position: "relative", zIndex: 1 }}>

        {/* =====================================================
            HEADER
        ===================================================== */}

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", md: "center" },
            flexDirection: { xs: "column", md: "row" },
            gap: 3,
            mb: 4,
          }}
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Box
              sx={{
                width: 65,
                height: 65,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: `1px solid ${COLORS.secondary}`,
                background:
                  "linear-gradient(145deg, #572333, #260D17)",
                boxShadow: "0 5px 25px rgba(0,0,0,.35)",
              }}
            >
              <WorkspacePremium
                sx={{ fontSize: 37, color: COLORS.secondary }}
              />
            </Box>

            <Box>
              <Typography
                sx={{
                  fontFamily: "'Playfair Display', serif",
                  color: COLORS.secondary,
                  fontSize: { xs: 25, md: 34 },
                  fontWeight: 700,
                }}
              >
                Admin Dashboard
              </Typography>

              <Typography
                sx={{
                  color: COLORS.muted,
                  fontSize: 13,
                  mt: 0.5,
                }}
              >
                Khmer Royal Floral 3D Wedding Management
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1.5}>
            <Tooltip title="Refresh Statistics">
              <span>
                <IconButton
                  onClick={fetchStats}
                  disabled={loading}
                  sx={{
                    width: 45,
                    height: 45,
                    color: COLORS.secondary,
                    border: `1px solid ${COLORS.border}`,
                    bgcolor: "rgba(255,255,255,.04)",
                    "&:hover": {
                      bgcolor: "rgba(212,175,55,.12)",
                    },
                  }}
                >
                  <Refresh />
                </IconButton>
              </span>
            </Tooltip>

            <Button
              variant="outlined"
              startIcon={<Logout />}
              onClick={handleLogout}
              sx={{
                color: COLORS.secondary,
                borderColor: COLORS.secondary,
                px: 2.5,
                "&:hover": {
                  bgcolor: "rgba(212,175,55,.1)",
                  borderColor: COLORS.accent,
                },
              }}
            >
              Logout
            </Button>
          </Stack>
        </Box>

        <Divider
          sx={{
            mb: 4,
            borderColor: COLORS.border,
          }}
        />

        {/* =====================================================
            WEDDING PROJECT MANAGEMENT
        ===================================================== */}

        <Card
          elevation={0}
          sx={{
            position: "relative",
            overflow: "hidden",
            mb: 5,
            borderRadius: 2,
            color: COLORS.text,
            background: `
              linear-gradient(120deg, #51202D 0%, #351522 55%, #24101A 100%)
            `,
            border: `1px solid ${COLORS.secondary}`,
            boxShadow: "0 15px 45px rgba(0,0,0,.3)",
          }}
        >
          <RoyalFrame />

          <CardContent
            sx={{
              p: { xs: 3, md: 4 },
              position: "relative",
              zIndex: 1,
            }}
          >
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={7}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Celebration
                    sx={{
                      fontSize: 36,
                      color: COLORS.secondary,
                    }}
                  />

                  <Typography
                    sx={{
                      fontFamily: "'Moul', serif",
                      fontSize: { xs: 17, md: 22 },
                      color: COLORS.secondary,
                    }}
                  >
                    គ្រប់គ្រងគម្រោងអាពាហ៍ពិពាហ៍
                  </Typography>
                </Stack>

                <Typography
                  sx={{
                    mt: 2,
                    color: COLORS.text,
                    fontSize: { xs: 14, md: 16 },
                    lineHeight: 2,
                  }}
                >
                  Wedding Project Management
                </Typography>

                <Typography
                  sx={{
                    mt: 1,
                    color: COLORS.muted,
                    fontSize: 13,
                    lineHeight: 2,
                  }}
                >
                  Create, manage, customize and publish your Khmer wedding
                  invitation projects.
                </Typography>
              </Grid>

              <Grid item xs={12} md={5}>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={2}
                  justifyContent={{ md: "flex-end" }}
                >
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Edit />}
                    endIcon={<ArrowForward />}
                    onClick={handleProjects}
                    sx={{
                      py: 1.5,
                      px: 2,
                      color: COLORS.secondary,
                      borderColor: COLORS.secondary,
                      "&:hover": {
                        borderColor: COLORS.accent,
                        bgcolor: "rgba(212,175,55,.1)",
                      },
                    }}
                  >
                    Manage Projects
                  </Button>

                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<Add />}
                    onClick={handleCreateProject}
                    sx={{
                      py: 1.5,
                      px: 2,
                      color: COLORS.backgroundDark,
                      fontWeight: 700,
                      background:
                        "linear-gradient(135deg, #E8C77A, #D4AF37)",
                      "&:hover": {
                        background: "#F0D58C",
                      },
                    }}
                  >
                    Create Project
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* =====================================================
            ERROR MESSAGE
        ===================================================== */}

        {error && (
          <Alert
            severity="error"
            icon={<Error />}
            sx={{
              mb: 3,
              borderRadius: 2,
            }}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={fetchStats}
              >
                Retry
              </Button>
            }
          >
            <Typography fontWeight="bold">
              Unable to load dashboard statistics
            </Typography>

            <Typography variant="body2">
              {error}
              {errorStatus ? ` (HTTP ${errorStatus})` : ""}
            </Typography>
          </Alert>
        )}

        {/* =====================================================
            STATISTICS
        ===================================================== */}

        <Box sx={{ mb: 3 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <AutoAwesome sx={{ color: COLORS.secondary }} />

            <Typography
              sx={{
                fontFamily: "'Moul', serif",
                fontSize: { xs: 17, md: 21 },
                color: COLORS.secondary,
              }}
            >
              ទិដ្ឋភាពទូទៅ
            </Typography>
          </Stack>

          <Typography
            sx={{
              mt: 1,
              color: COLORS.muted,
              fontSize: 13,
            }}
          >
            Wedding Overview & Statistics
          </Typography>
        </Box>

        {loading && (
          <Box
            sx={{
              minHeight: 250,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <CircularProgress
              sx={{ color: COLORS.secondary }}
            />

            <Typography sx={{ color: COLORS.muted }}>
              Loading dashboard statistics...
            </Typography>
          </Box>
        )}

        {!loading && stats && (
          <Grid container spacing={3}>
            {statCards.map((item, index) => (
              <StatCard
                key={item.key}
                item={item}
                value={stats[item.key]}
                index={index}
              />
            ))}
          </Grid>
        )}

        {!loading && !stats && !error && (
          <Alert severity="info">
            No dashboard statistics are available.
          </Alert>
        )}

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <Box
          sx={{
            mt: 8,
            pt: 4,
            textAlign: "center",
            borderTop: `1px solid ${COLORS.border}`,
          }}
        >
          <FloralOrnament size={55} />

          <Typography
            sx={{
              mt: 1,
              fontFamily: "'Great Vibes', cursive",
              fontSize: 35,
              color: COLORS.secondary,
            }}
          >
            Khmer Royal Floral 3D
          </Typography>

          <Typography
            sx={{
              mt: 1,
              fontSize: 12,
              color: COLORS.muted,
            }}
          >
            Traditional Khmer Elegance • Wedding Management System
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
