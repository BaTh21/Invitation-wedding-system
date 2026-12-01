
import React, { useCallback, useEffect, useState } from "react";
import {
  Box, Card, CardContent, Typography, Button, Grid, Stack,
  CircularProgress, Alert, Chip, IconButton, Tooltip,
} from "@mui/material";
import {
  Add, Refresh, OpenInNew, ContentCopy, Edit, ArrowBack,
  Celebration, Link as LinkIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function WeddingProjects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/projects/");
      const data = response.data;
      setProjects(Array.isArray(data) ? data : data.projects || []);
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

  const getInvitationUrl = (slug) =>
    `${window.location.origin}/w/${slug}`;

  const copyUrl = async (slug) => {
    try {
      await navigator.clipboard.writeText(getInvitationUrl(slug));
      alert("Invitation URL copied!");
    } catch {
      alert(getInvitationUrl(slug));
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f8f5f0", p: { xs: 2, md: 4 } }}>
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
            sx={{ color: "#8b5e3c", mb: 1 }}
          >
            Back to Dashboard
          </Button>

          <Stack direction="row" spacing={1} alignItems="center">
            <Celebration sx={{ color: "#a67c45", fontSize: 34 }} />
            <Typography variant="h4" fontWeight="bold" color="#6d343b">
              Wedding Projects
            </Typography>
          </Stack>

          <Typography color="text.secondary" mt={1}>
            Manage all your wedding invitation websites
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Tooltip title="Refresh">
            <span>
              <IconButton
                onClick={loadProjects}
                disabled={loading}
                sx={{ bgcolor: "#fff", border: "1px solid #eadcc8" }}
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
              bgcolor: "#6d343b",
              "&:hover": { bgcolor: "#51262c" },
            }}
          >
            Create Project
          </Button>
        </Stack>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ py: 8, textAlign: "center" }}>
          <CircularProgress sx={{ color: "#a67c45" }} />
          <Typography color="text.secondary" mt={2}>
            Loading wedding projects...
          </Typography>
        </Box>
      ) : projects.length === 0 ? (
        <Card sx={{ border: "1px solid #eadcc8", borderRadius: 3 }}>
          <CardContent sx={{ textAlign: "center", py: 8 }}>
            <Celebration sx={{ fontSize: 60, color: "#c5a36b" }} />
            <Typography variant="h5" color="#6d343b" fontWeight="bold" mt={2}>
              No Wedding Projects Yet
            </Typography>
            <Typography color="text.secondary" mt={1} mb={3}>
              Create your first wedding invitation project.
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => navigate("/admin/projects/create")}
              sx={{ bgcolor: "#6d343b" }}
            >
              Create First Project
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {projects.map((project) => (
            <Grid item xs={12} sm={6} lg={4} key={project.id}>
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  borderRadius: 3,
                  border: "1px solid #eadcc8",
                  transition: "0.25s",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "0 12px 28px rgba(109,52,59,0.10)",
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                  >
                    <Celebration sx={{ color: "#a67c45", fontSize: 32 }} />
                    <Chip
                      size="small"
                      label={project.status || "draft"}
                      color={project.status === "published" ? "success" : "default"}
                    />
                  </Stack>

                  <Typography
                    variant="h6"
                    fontWeight="bold"
                    color="#6d343b"
                    mt={2}
                  >
                    {project.groom_name} & {project.bride_name}
                  </Typography>

                  <Typography color="text.secondary" variant="body2" mt={1}>
                    {project.wedding_date || "Wedding date not set"}
                  </Typography>

                  <Typography color="text.secondary" variant="body2">
                    {project.venue || "Venue not set"}
                  </Typography>

                  <Box
                    sx={{
                      mt: 2,
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: "#f8f5f0",
                      overflowWrap: "anywhere",
                    }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      <LinkIcon sx={{ color: "#a67c45", fontSize: 18 }} />
                      <Typography variant="body2" color="#6d343b">
                        /w/{project.slug}
                      </Typography>
                      <Box sx={{ flexGrow: 1 }} />
                      <Tooltip title="Copy invitation URL">
                        <IconButton
                          size="small"
                          onClick={() => copyUrl(project.slug)}
                        >
                          <ContentCopy fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Box>

                  <Stack direction="row" spacing={1} mt={2}>
                    <Button
                      fullWidth
                      size="small"
                      variant="outlined"
                      startIcon={<Edit />}
                      onClick={() =>
                        navigate(`/admin/projects/${project.id}/edit`)
                      }
                      sx={{ borderColor: "#a67c45", color: "#6d343b" }}
                    >
                      Edit
                    </Button>

                    <Button
                      fullWidth
                      size="small"
                      variant="contained"
                      endIcon={<OpenInNew />}
                      onClick={() =>
                        window.open(getInvitationUrl(project.slug), "_blank")
                      }
                      sx={{
                        bgcolor: "#6d343b",
                        "&:hover": { bgcolor: "#51262c" },
                      }}
                    >
                      Preview
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
