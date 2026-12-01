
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
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";
import api from "../api";

const statCards = [
    {
        key: "total_guests",
        title: "Total Guests",
        icon: <People />,
        description: "Registered wedding guests",
    },
    {
        key: "total_events",
        title: "Wedding Events",
        icon: <Event />,
        description: "Scheduled wedding events",
    },
    {
        key: "confirmed_rsvps",
        title: "Confirmed RSVPs",
        icon: <CheckCircle />,
        description: "Guests confirmed attendance",
    },
    {
        key: "total_gallery",
        title: "Gallery Images",
        icon: <PhotoLibrary />,
        description: "Wedding gallery photos",
    },
];

export default function AdminDashboard() {
    const navigate = useNavigate();

    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [errorStatus, setErrorStatus] = useState(null);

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

    return (
        <Box
            sx={{
                minHeight: "100vh",
                background: "#f8f5f0",
                p: { xs: 2, md: 4 },
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: { xs: "flex-start", sm: "center" },
                    flexDirection: { xs: "column", sm: "row" },
                    gap: 2,
                    mb: 4,
                }}
            >
                <Box>
                    <Stack
                        direction="row"
                        spacing={1}
                        alignItems="center"
                        flexWrap="wrap"
                    >
                        <Dashboard sx={{ color: "#a67c45", fontSize: 34 }} />

                        <Typography
                            variant="h4"
                            fontWeight="bold"
                            color="#6d343b"
                        >
                            Admin Dashboard
                        </Typography>
                    </Stack>

                    <Typography color="text.secondary" mt={1}>
                        Khmer Wedding Management System
                    </Typography>
                </Box>

                <Stack direction="row" spacing={1}>
                    <Tooltip title="Refresh Statistics">
                        <span>
                            <IconButton
                                onClick={fetchStats}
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
                        startIcon={<Logout />}
                        onClick={handleLogout}
                        sx={{
                            bgcolor: "#6d343b",
                            "&:hover": { bgcolor: "#51262c" },
                        }}
                    >
                        Logout
                    </Button>
                </Stack>
            </Box>

            <Divider sx={{ mb: 4, borderColor: "#e4d5c0" }} />

            {/* Wedding Project Management */}
            <Card
                elevation={0}
                sx={{
                    mb: 4,
                    borderRadius: 3,
                    border: "1px solid #eadcc8",
                    background: "#fff",
                }}
            >
                <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                    <Stack
                        direction={{ xs: "column", md: "row" }}
                        justifyContent="space-between"
                        alignItems={{ xs: "flex-start", md: "center" }}
                        spacing={2}
                    >
                        <Box>
                            <Stack direction="row" spacing={1} alignItems="center">
                                <Celebration sx={{ color: "#a67c45", fontSize: 30 }} />

                                <Typography
                                    variant="h5"
                                    fontWeight="bold"
                                    color="#6d343b"
                                >
                                    Wedding Project Management
                                </Typography>
                            </Stack>

                            <Typography color="text.secondary" mt={1}>
                                Create, manage and edit your wedding invitation projects.
                            </Typography>
                        </Box>

                        <Stack
                            direction={{ xs: "column", sm: "row" }}
                            spacing={1.5}
                            width={{ xs: "100%", md: "auto" }}
                        >
                            <Button
                                fullWidth
                                variant="outlined"
                                startIcon={<Edit />}
                                onClick={handleProjects}
                                sx={{
                                    borderColor: "#a67c45",
                                    color: "#8b5e3c",
                                    px: 3,
                                    py: 1.2,
                                    "&:hover": {
                                        borderColor: "#896338",
                                        bgcolor: "#faf5ed",
                                    },
                                }}
                            >
                                Edit Wedding Project
                            </Button>

                            <Button
                                fullWidth
                                variant="contained"
                                startIcon={<Add />}
                                onClick={handleCreateProject}
                                sx={{
                                    bgcolor: "#a67c45",
                                    px: 3,
                                    py: 1.2,
                                    "&:hover": {
                                        bgcolor: "#896338",
                                    },
                                }}
                            >
                                Create Wedding Project
                            </Button>
                        </Stack>
                    </Stack>
                </CardContent>
            </Card>

            {/* Error */}
            {error && (
                <Alert
                    severity="error"
                    icon={<Error />}
                    sx={{ mb: 3, borderRadius: 2 }}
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

            {/* Loading */}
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
                    <CircularProgress sx={{ color: "#a67c45" }} />

                    <Typography color="text.secondary">
                        Loading dashboard statistics...
                    </Typography>
                </Box>
            )}

            {/* Statistics */}
            {!loading && stats && (
                <>
                    <Typography
                        variant="h6"
                        fontWeight="bold"
                        color="#6d343b"
                        mb={3}
                    >
                        Wedding Overview
                    </Typography>

                    <Grid container spacing={3}>
                        {statCards.map((item) => (
                            <Grid
                                item
                                xs={12}
                                sm={6}
                                md={3}
                                key={item.key}
                            >
                                <Card
                                    elevation={0}
                                    sx={{
                                        height: "100%",
                                        borderRadius: 3,
                                        border: "1px solid #eadcc8",
                                        background: "#fff",
                                        transition: "0.3s",
                                        "&:hover": {
                                            transform: "translateY(-5px)",
                                            boxShadow: "0 10px 30px rgba(109,52,59,0.10)",
                                        },
                                    }}
                                >
                                    <CardContent sx={{ p: 3 }}>
                                        <Box
                                            display="flex"
                                            justifyContent="space-between"
                                            alignItems="center"
                                        >
                                            <Typography
                                                color="text.secondary"
                                                fontWeight={600}
                                            >
                                                {item.title}
                                            </Typography>

                                            <Box
                                                sx={{
                                                    width: 48,
                                                    height: 48,
                                                    borderRadius: 2,
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    bgcolor: "#f5eadb",
                                                    color: "#a67c45",
                                                    fontSize: 28,
                                                }}
                                            >
                                                {item.icon}
                                            </Box>
                                        </Box>

                                        <Typography
                                            variant="h3"
                                            fontWeight="bold"
                                            color="#6d343b"
                                            mt={2}
                                        >
                                            {Number(stats[item.key] ?? 0).toLocaleString()}
                                        </Typography>

                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            mt={1}
                                        >
                                            {item.description}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </>
            )}

            {/* Footer */}
            <Box sx={{ mt: 6, textAlign: "center" }}>
                <Typography variant="body2" color="text.secondary">
                    Khmer Wedding Management System
                </Typography>

                <Typography variant="caption" color="#a67c45">
                    Traditional Khmer Elegance
                </Typography>
            </Box>
        </Box>
    );
}
