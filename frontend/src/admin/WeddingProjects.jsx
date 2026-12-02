
import React, { useCallback, useEffect, useState } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Stack,
  CircularProgress,
  Alert,
  Chip,
  IconButton,
  Tooltip,
  Divider,
} from "@mui/material";

import {
  Add,
  Refresh,
  OpenInNew,
  ContentCopy,
  Edit,
  ArrowBack,
  Celebration,
  Link as LinkIcon,
  CalendarMonth,
  LocationOn,
  AutoAwesome,
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api";

// ======================================================
// KHMER ROYAL FLORAL THEME
// ======================================================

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

// ======================================================
// KHMER FLORAL ORNAMENT
// ======================================================

function KhmerFloralOrnament({ size = 100, opacity = 0.8 }) {
  return (
    <Box
      component="svg"
      viewBox="0 0 200 200"
      sx={{
        width: size,
        height: size,
        opacity,
        overflow: "visible",
      }}
    >
      <g
        fill="none"
        stroke={COLORS.secondary}
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d="M100 100 C60 75 60 35 100 10 C140 35 140 75 100 100Z" />
        <path d="M100 100 C125 60 165 60 190 100 C165 140 125 140 100 100Z" />
        <path d="M100 100 C60 125 60 165 100 190 C140 165 140 125 100 100Z" />
        <path d="M100 100 C75 60 35 60 10 100 C35 140 75 140 100 100Z" />

        <path d="M100 10 Q80 55 100 100 Q120 55 100 10" />
        <path d="M190 100 Q145 80 100 100 Q145 120 190 100" />
        <path d="M100 190 Q80 145 100 100 Q120 145 100 190" />
        <path d="M10 100 Q55 80 100 100 Q55 120 10 100" />

        <circle cx="100" cy="100" r="18" />
        <circle cx="100" cy="100" r="7" />

        <path d="M100 30 Q125 50 100 75 Q75 50 100 30Z" />
        <path d="M170 100 Q150 125 125 100 Q150 75 170 100Z" />
        <path d="M100 170 Q75 150 100 125 Q125 150 100 170Z" />
        <path d="M30 100 Q50 75 75 100 Q50 125 30 100Z" />
      </g>
    </Box>
  );
}

// ======================================================
// DECORATIVE FRAME
// ======================================================

function RoyalFrame() {
  return (
    <Box
      sx={{
        position: "fixed",
        inset: { xs: 7, md: 13 },
        border: `1px solid ${COLORS.border}`,
        borderRadius: "12px",
        pointerEvents: "none",
        zIndex: 0,
        "&::before": {
          content: '""',
          position: "absolute",
          inset: 5,
          border: "1px solid rgba(212,175,55,0.16)",
          borderRadius: "8px",
        },
      }}
    >
      {[
        { top: -8, left: -8 },
        { top: -8, right: -8 },
        { bottom: -8, left: -8 },
        { bottom: -8, right: -8 },
      ].map((position, index) => (
        <Box
          key={index}
          sx={{
            position: "absolute",
            ...position,
            width: 24,
            height: 24,
            borderTop: index < 2 ? `2px solid ${COLORS.secondary}` : "none",
            borderBottom: index >= 2 ? `2px solid ${COLORS.secondary}` : "none",
            borderLeft: index % 2 === 0 ? `2px solid ${COLORS.secondary}` : "none",
            borderRight: index % 2 === 1 ? `2px solid ${COLORS.secondary}` : "none",
          }}
        />
      ))}
    </Box>
  );
}

// ======================================================
// MAIN COMPONENT
// ======================================================

export default function WeddingProjects() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copyingId, setCopyingId] = useState(null);

  // ----------------------------------------------------
  // LOAD PROJECTS
  // ----------------------------------------------------

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/projects/");
      const data = response.data;

      setProjects(
        Array.isArray(data)
          ? data
          : data.projects || []
      );
    } catch (err) {
      console.error("Load projects error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load wedding projects. Please check the backend API."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  // ----------------------------------------------------
  // INVITATION URL
  // ----------------------------------------------------

  const getInvitationUrl = (slug) =>
    `${window.location.origin}/w/${encodeURIComponent(slug || "")}`;

  const copyUrl = async (slug, projectId) => {
    if (!slug) {
      setError("This project does not have an invitation URL yet.");
      return;
    }

    const url = getInvitationUrl(slug);

    try {
      setCopyingId(projectId);
      await navigator.clipboard.writeText(url);
      window.alert("Invitation URL copied!");
    } catch {
      window.prompt("Copy invitation URL:", url);
    } finally {
      setCopyingId(null);
    }
  };

  // ----------------------------------------------------
  // PROJECT STATISTICS
  // ----------------------------------------------------

  const totalProjects = projects.length;

  const publishedProjects = projects.filter(
    (project) => project.status === "published"
  ).length;

  const draftProjects = projects.filter(
    (project) => project.status !== "published"
  ).length;

  // ----------------------------------------------------
  // RENDER
  // ----------------------------------------------------

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        position: "relative",
        overflow: "hidden",
        bgcolor: COLORS.background,
        background: `
          radial-gradient(ellipse at top left, rgba(139,23,53,0.35), transparent 45%),
          radial-gradient(ellipse at bottom right, rgba(212,175,55,0.10), transparent 40%),
          linear-gradient(135deg, ${COLORS.backgroundDark}, ${COLORS.background} 55%, #351321)
        `,
        p: { xs: 2, sm: 3, md: 5 },
        color: COLORS.text,
      }}
    >
      <RoyalFrame />

      {/* Background Ornaments */}
      <Box
        sx={{
          position: "absolute",
          top: 20,
          right: -35,
          pointerEvents: "none",
          zIndex: 0,
        }}
      >
        <KhmerFloralOrnament size={220} opacity={0.08} />
      </Box>

      <Box
        sx={{
          position: "absolute",
          bottom: 20,
          left: -45,
          pointerEvents: "none",
          zIndex: 0,
        }}
      >
        <KhmerFloralOrnament size={200} opacity={0.07} />
      </Box>

      <Box
        sx={{
          position: "relative",
          zIndex: 1,
          maxWidth: 1600,
          mx: "auto",
        }}
      >
        {/* ============================================ */}
        {/* HEADER */}
        {/* ============================================ */}

        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "stretch", md: "center" }}
          spacing={3}
          mb={4}
        >
          <Box>
            <Button
              startIcon={<ArrowBack />}
              onClick={() => navigate("/admin/dashboard")}
              sx={{
                color: COLORS.accent,
                mb: 2,
                px: 0,
                "&:hover": {
                  bgcolor: "rgba(212,175,55,0.08)",
                },
              }}
            >
              Back to Dashboard
            </Button>

            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
            >
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background:
                    "linear-gradient(145deg, #D4AF37, #9C7220)",
                  boxShadow: "0 5px 20px rgba(212,175,55,0.25)",
                }}
              >
                <Celebration
                  sx={{
                    color: COLORS.backgroundDark,
                    fontSize: 29,
                  }}
                />
              </Box>

              <Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    color: COLORS.accent,
                    letterSpacing: 0.5,
                    fontFamily: "'Playfair Display', serif",
                    fontSize: { xs: 26, sm: 32, md: 36 },
                  }}
                >
                  Wedding Projects
                </Typography>

                <Typography
                  sx={{
                    color: COLORS.muted,
                    fontSize: 13,
                    letterSpacing: 1.3,
                    mt: 0.3,
                  }}
                >
                  KHMER ROYAL WEDDING MANAGEMENT
                </Typography>
              </Box>
            </Stack>

            <Typography
              sx={{
                color: COLORS.muted,
                mt: 2,
                fontSize: 14,
              }}
            >
              Manage all your wedding invitation websites in one place.
            </Typography>
          </Box>

          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
          >
            <Tooltip title="Refresh Projects">
              <span>
                <IconButton
                  onClick={loadProjects}
                  disabled={loading}
                  sx={{
                    width: 45,
                    height: 45,
                    color: COLORS.accent,
                    bgcolor: "rgba(212,175,55,0.08)",
                    border: `1px solid ${COLORS.border}`,
                    "&:hover": {
                      bgcolor: "rgba(212,175,55,0.18)",
                    },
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
                minHeight: 45,
                px: 3,
                borderRadius: 2,
                color: COLORS.backgroundDark,
                fontWeight: 800,
                background:
                  "linear-gradient(135deg, #E8C77A, #D4AF37)",
                boxShadow: "0 5px 18px rgba(212,175,55,0.18)",
                "&:hover": {
                  background:
                    "linear-gradient(135deg, #F3D996, #C49A2E)",
                  transform: "translateY(-2px)",
                },
                transition: "0.25s",
              }}
            >
              Create Project
            </Button>
          </Stack>
        </Stack>

        {/* ============================================ */}
        {/* DECORATIVE DIVIDER */}
        {/* ============================================ */}

        <Stack
          direction="row"
          alignItems="center"
          spacing={2}
          mb={4}
        >
          <Divider sx={{ flex: 1, borderColor: COLORS.border }} />
          <KhmerFloralOrnament size={34} />
          <Divider sx={{ flex: 1, borderColor: COLORS.border }} />
        </Stack>

        {/* ============================================ */}
        {/* STATISTICS */}
        {/* ============================================ */}

        <Grid container spacing={2.5} mb={4}>
          {[
            {
              title: "Total Projects",
              value: totalProjects,
              icon: <Celebration />,
            },
            {
              title: "Published",
              value: publishedProjects,
              icon: <OpenInNew />,
            },
            {
              title: "Draft Projects",
              value: draftProjects,
              icon: <Edit />,
            },
          ].map((item, index) => (
            <Grid size={{ xs: 12, sm: 4 }} key={item.title}>
              <Card
                component={motion.div}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                sx={{
                  height: "100%",
                  borderRadius: 3,
                  background:
                    "linear-gradient(145deg, rgba(92,31,53,0.92), rgba(48,17,30,0.96))",
                  border: `1px solid ${COLORS.border}`,
                  boxShadow: "0 8px 25px rgba(0,0,0,0.18)",
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box>
                      <Typography
                        sx={{
                          color: COLORS.muted,
                          fontSize: 13,
                        }}
                      >
                        {item.title}
                      </Typography>

                      <Typography
                        variant="h4"
                        sx={{
                          color: COLORS.accent,
                          fontWeight: 800,
                          mt: 0.5,
                        }}
                      >
                        {item.value}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        width: 46,
                        height: 46,
                        borderRadius: 2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: COLORS.secondary,
                        bgcolor: "rgba(212,175,55,0.12)",
                        border: `1px solid ${COLORS.border}`,
                      }}
                    >
                      {item.icon}
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* ============================================ */}
        {/* ERROR MESSAGE */}
        {/* ============================================ */}

        {error && (
          <Alert
            severity="error"
            onClose={() => setError("")}
            sx={{
              mb: 3,
              borderRadius: 2,
            }}
          >
            {error}
          </Alert>
        )}

        {/* ============================================ */}
        {/* LOADING */}
        {/* ============================================ */}

        {loading ? (
          <Box
            sx={{
              py: 12,
              textAlign: "center",
              border: `1px solid ${COLORS.border}`,
              borderRadius: 3,
              bgcolor: "rgba(64,24,39,0.5)",
            }}
          >
            <CircularProgress
              size={45}
              thickness={4}
              sx={{ color: COLORS.secondary }}
            />

            <Typography
              sx={{
                color: COLORS.muted,
                mt: 2,
              }}
            >
              Loading wedding projects...
            </Typography>
          </Box>
        ) : projects.length === 0 ? (
          /* ========================================== */
          /* EMPTY STATE */
          /* ========================================== */

          <Card
            sx={{
              borderRadius: 4,
              background:
                "linear-gradient(145deg, rgba(92,31,53,0.88), rgba(35,12,22,0.96))",
              border: `1px solid ${COLORS.border}`,
              overflow: "hidden",
            }}
          >
            <CardContent
              sx={{
                textAlign: "center",
                py: { xs: 7, md: 10 },
                px: 3,
              }}
            >
              <KhmerFloralOrnament size={90} opacity={0.9} />

              <Typography
                variant="h5"
                sx={{
                  color: COLORS.accent,
                  fontWeight: 800,
                  mt: 2,
                  fontFamily: "'Playfair Display', serif",
                }}
              >
                No Wedding Projects Yet
              </Typography>

              <Typography
                sx={{
                  color: COLORS.muted,
                  mt: 1,
                  mb: 3,
                }}
              >
                Create your first Khmer wedding invitation project.
              </Typography>

              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => navigate("/admin/projects/create")}
                sx={{
                  px: 4,
                  py: 1.3,
                  borderRadius: 2,
                  fontWeight: 800,
                  color: COLORS.backgroundDark,
                  background:
                    "linear-gradient(135deg, #E8C77A, #D4AF37)",
                  "&:hover": {
                    background: "#E8C77A",
                  },
                }}
              >
                Create First Project
              </Button>
            </CardContent>
          </Card>
        ) : (
          /* ========================================== */
          /* PROJECT CARDS */
          /* ========================================== */

          <Grid container spacing={3}>
            {projects.map((project, index) => {
              const isPublished = project.status === "published";

              return (
                <Grid
                  size={{ xs: 12, sm: 6, lg: 4 }}
                  key={project.id}
                >
                  <Card
                    component={motion.div}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.06, 0.4) }}
                    elevation={0}
                    sx={{
                      height: "100%",
                      minHeight: 340,
                      display: "flex",
                      flexDirection: "column",
                      borderRadius: 3,
                      overflow: "hidden",
                      position: "relative",
                      background:
                        "linear-gradient(145deg, #4A1D30, #2B101B 80%)",
                      border: `1px solid ${COLORS.border}`,
                      transition: "all 0.3s ease",
                      "&:hover": {
                        transform: "translateY(-6px)",
                        borderColor: COLORS.secondary,
                        boxShadow:
                          "0 15px 35px rgba(0,0,0,0.35), 0 0 18px rgba(212,175,55,0.10)",
                      },
                    }}
                  >
                    {/* Card Top Gold Line */}
                    <Box
                      sx={{
                        height: 3,
                        background:
                          "linear-gradient(90deg, transparent, #D4AF37, #F5DE9A, #D4AF37, transparent)",
                      }}
                    />

                    <CardContent
                      sx={{
                        p: 3,
                        display: "flex",
                        flexDirection: "column",
                        flexGrow: 1,
                      }}
                    >
                      {/* Card Header */}
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Box
                          sx={{
                            width: 45,
                            height: 45,
                            borderRadius: "50%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            background:
                              "linear-gradient(145deg, #D4AF37, #9C7220)",
                          }}
                        >
                          <Celebration
                            sx={{
                              color: COLORS.backgroundDark,
                              fontSize: 25,
                            }}
                          />
                        </Box>

                        <Chip
                          size="small"
                          label={project.status || "draft"}
                          sx={{
                            textTransform: "capitalize",
                            fontWeight: 700,
                            color: isPublished ? "#B9E8C5" : COLORS.accent,
                            bgcolor: isPublished
                              ? "rgba(46,125,50,0.18)"
                              : "rgba(212,175,55,0.12)",
                            border: `1px solid ${
                              isPublished
                                ? "rgba(129,199,132,0.45)"
                                : COLORS.border
                            }`,
                          }}
                        />
                      </Stack>

                      {/* Couple Names */}
                      <Typography
                        variant="h6"
                        sx={{
                          color: COLORS.accent,
                          fontWeight: 800,
                          mt: 2.5,
                          fontFamily: "'Playfair Display', serif",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {project.groom_name || "Groom"} &{" "}
                        {project.bride_name || "Bride"}
                      </Typography>

                      <Typography
                        sx={{
                          color: COLORS.muted,
                          fontSize: 12,
                          mt: 0.5,
                        }}
                      >
                        PROJECT ID: {project.id}
                      </Typography>

                      <Divider
                        sx={{
                          my: 2,
                          borderColor: "rgba(212,175,55,0.20)",
                        }}
                      />

                      {/* Wedding Information */}
                      <Stack spacing={1.3}>
                        <Stack
                          direction="row"
                          spacing={1.2}
                          alignItems="center"
                        >
                          <CalendarMonth
                            sx={{
                              color: COLORS.secondary,
                              fontSize: 19,
                            }}
                          />

                          <Typography
                            variant="body2"
                            sx={{ color: COLORS.text }}
                          >
                            {project.wedding_date || "Wedding date not set"}
                            {project.wedding_time
                              ? ` · ${project.wedding_time}`
                              : ""}
                          </Typography>
                        </Stack>

                        <Stack
                          direction="row"
                          spacing={1.2}
                          alignItems="center"
                        >
                          <LocationOn
                            sx={{
                              color: COLORS.secondary,
                              fontSize: 19,
                            }}
                          />

                          <Typography
                            variant="body2"
                            sx={{
                              color: COLORS.text,
                              overflowWrap: "anywhere",
                            }}
                          >
                            {project.venue || "Venue not set"}
                          </Typography>
                        </Stack>
                      </Stack>

                      {/* Invitation URL */}
                      <Box
                        sx={{
                          mt: 2.5,
                          p: 1.5,
                          borderRadius: 2,
                          bgcolor: "rgba(26,9,17,0.65)",
                          border: "1px solid rgba(212,175,55,0.22)",
                        }}
                      >
                        <Stack
                          direction="row"
                          spacing={1}
                          alignItems="center"
                        >
                          <LinkIcon
                            sx={{
                              color: COLORS.secondary,
                              fontSize: 18,
                              flexShrink: 0,
                            }}
                          />

                          <Typography
                            variant="body2"
                            sx={{
                              color: COLORS.accent,
                              overflowWrap: "anywhere",
                              flex: 1,
                              fontSize: 12,
                            }}
                          >
                            {project.slug
                              ? `/w/${project.slug}`
                              : "Invitation URL not available"}
                          </Typography>

                          <Tooltip title="Copy Invitation URL">
                            <span>
                              <IconButton
                                size="small"
                                disabled={!project.slug || copyingId === project.id}
                                onClick={() =>
                                  copyUrl(project.slug, project.id)
                                }
                                sx={{
                                  color: COLORS.secondary,
                                  "&:hover": {
                                    bgcolor: "rgba(212,175,55,0.15)",
                                  },
                                }}
                              >
                                {copyingId === project.id ? (
                                  <CircularProgress
                                    size={16}
                                    sx={{ color: COLORS.secondary }}
                                  />
                                ) : (
                                  <ContentCopy fontSize="small" />
                                )}
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Stack>
                      </Box>

                      {/* Actions */}
                      <Stack
                        direction="row"
                        spacing={1.2}
                        mt="auto"
                        pt={2.5}
                      >
                        <Button
                          fullWidth
                          size="small"
                          variant="outlined"
                          startIcon={<Edit />}
                          onClick={() =>
                            navigate(`/admin/projects/${project.id}/edit`)
                          }
                          sx={{
                            minHeight: 38,
                            borderRadius: 2,
                            borderColor: COLORS.secondary,
                            color: COLORS.accent,
                            fontWeight: 700,
                            "&:hover": {
                              borderColor: COLORS.accent,
                              bgcolor: "rgba(212,175,55,0.10)",
                            },
                          }}
                        >
                          Edit
                        </Button>

                        <Button
                          fullWidth
                          size="small"
                          variant="contained"
                          endIcon={<OpenInNew />}
                          disabled={!project.slug}
                          onClick={() =>
                            window.open(
                              getInvitationUrl(project.slug),
                              "_blank",
                              "noopener,noreferrer"
                            )
                          }
                          sx={{
                            minHeight: 38,
                            borderRadius: 2,
                            color: COLORS.backgroundDark,
                            fontWeight: 800,
                            background:
                              "linear-gradient(135deg, #E8C77A, #D4AF37)",
                            "&:hover": {
                              background: "#E8C77A",
                            },
                            "&.Mui-disabled": {
                              color: "rgba(255,255,255,0.35)",
                              background: "rgba(255,255,255,0.08)",
                            },
                          }}
                        >
                          Preview
                        </Button>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}

        {/* ============================================ */}
        {/* FOOTER */}
        {/* ============================================ */}

        <Box sx={{ mt: 6, pb: 2 }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="center"
            spacing={1.5}
          >
            <Divider sx={{ width: 55, borderColor: COLORS.border }} />

            <AutoAwesome
              sx={{
                color: COLORS.secondary,
                fontSize: 17,
              }}
            />

            <Typography
              sx={{
                color: COLORS.muted,
                fontSize: 11,
                letterSpacing: 2,
                textAlign: "center",
              }}
            >
              KHMER ROYAL WEDDING SYSTEM
            </Typography>

            <AutoAwesome
              sx={{
                color: COLORS.secondary,
                fontSize: 17,
              }}
            />

            <Divider sx={{ width: 55, borderColor: COLORS.border }} />
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
