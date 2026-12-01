
import React, { useEffect, useState } from "react";

import {
  Box,
  CircularProgress,
  Typography,
  Alert,
  Button,
} from "@mui/material";

import {
  useParams,
  Link as RouterLink,
} from "react-router-dom";

import api from "../api";
import KhmerRoyalLuxury from "../templates/KhmerRoyalLuxury";

// =========================================================
// DEFAULT DESIGN SETTINGS
// =========================================================

const DEFAULT_DESIGN = {
  background_color: "#21121F",
  text_color: "#F5F0E6",
  accent_color: "#D4AF37",
  border_color: "#C5A880",
  card_background_color: "#392635",

  overlay_color: "#190D18",
  overlay_opacity: 0.55,

  background_position: "center center",
  background_size: "cover",
};

// =========================================================
// BUILD WEDDING DATETIME
// =========================================================

function buildWeddingDateTime(date, time) {
  if (!date) return "";

  const dateValue = String(date).trim();

  if (dateValue.includes("T")) {
    return dateValue;
  }

  const timeValue = String(time || "17:00").trim();

  const normalizedTime = /^\d{2}:\d{2}$/.test(timeValue)
    ? `${timeValue}:00`
    : timeValue;

  return `${dateValue}T${normalizedTime}+07:00`;
}

// =========================================================
// NORMALIZE GALLERY
// =========================================================

function normalizeGallery(data, settings) {
  if (
    Array.isArray(data.gallery) &&
    data.gallery.length > 0
  ) {
    return data.gallery;
  }

  if (Array.isArray(settings.gallery)) {
    return settings.gallery;
  }

  return [];
}

// =========================================================
// NORMALIZE PROJECT
// =========================================================

function normalizeProject(responseData) {
  // Support both direct project response and wrapped response.
  const data =
    responseData?.project &&
    typeof responseData.project === "object"
      ? responseData.project
      : responseData || {};

  // Settings may be returned as object or array.
  const settings = Array.isArray(data.settings)
    ? data.settings[0] || {}
    : data.settings || {};

  // Merge root project and settings.
  const merged = {
    ...settings,
    ...data,
  };

  const project = {
    ...merged,

    // =====================================================
    // PROJECT IDENTITY
    // =====================================================

    id: data.id,
    slug: data.slug,
    status: data.status,
    design: data.design || "khmer",

    // =====================================================
    // COUPLE INFORMATION
    // =====================================================

    groom_name:
      data.groom_name ??
      settings.groom_name ??
      "",

    bride_name:
      data.bride_name ??
      settings.bride_name ??
      "",

    // =====================================================
    // WEDDING INFORMATION
    // =====================================================

    wedding_date:
      data.wedding_date ??
      settings.wedding_date ??
      "",

    wedding_time:
      data.wedding_time ??
      settings.wedding_time ??
      "17:00",

    venue:
      data.venue ??
      settings.venue ??
      "",

    address:
      data.address ??
      settings.address ??
      "",

    map_url:
      settings.map_url ??
      data.map_url ??
      "",

    phone:
      settings.phone ??
      data.phone ??
      "",

    message:
      settings.message ??
      data.message ??
      "",

    // =====================================================
    // IMAGES
    // =====================================================

    cover_image:
      settings.cover_image ??
      data.cover_image ??
      "",

    background_image:
      settings.background_image ??
      data.background_image ??
      "",

    // =====================================================
    // BACKGROUND COLOR
    // =====================================================

    background_color:
      settings.background_color ??
      data.background_color ??
      DEFAULT_DESIGN.background_color,

    // =====================================================
    // DESIGN COLORS
    // =====================================================

    text_color:
      settings.text_color ??
      data.text_color ??
      DEFAULT_DESIGN.text_color,

    accent_color:
      settings.accent_color ??
      data.accent_color ??
      DEFAULT_DESIGN.accent_color,

    border_color:
      settings.border_color ??
      data.border_color ??
      DEFAULT_DESIGN.border_color,

    card_background_color:
      settings.card_background_color ??
      data.card_background_color ??
      DEFAULT_DESIGN.card_background_color,

    // =====================================================
    // OVERLAY SETTINGS
    // =====================================================

    overlay_color:
      settings.overlay_color ??
      data.overlay_color ??
      DEFAULT_DESIGN.overlay_color,

    overlay_opacity: Number(
      settings.overlay_opacity ??
      data.overlay_opacity ??
      DEFAULT_DESIGN.overlay_opacity
    ),

    // =====================================================
    // BACKGROUND IMAGE DISPLAY
    // =====================================================

    background_position:
      settings.background_position ??
      data.background_position ??
      DEFAULT_DESIGN.background_position,

    background_size:
      settings.background_size ??
      data.background_size ??
      DEFAULT_DESIGN.background_size,

    // =====================================================
    // GALLERY
    // =====================================================

    gallery: normalizeGallery(data, settings),

    // =====================================================
    // MUSIC AND VIDEO
    // =====================================================

    music_url:
      settings.music_url ??
      data.music_url ??
      "",

    video_url:
      settings.video_url ??
      data.video_url ??
      "",
  };

  // =====================================================
  // WEDDING DATETIME
  // =====================================================

  project.wedding_datetime = buildWeddingDateTime(
    project.wedding_date,
    project.wedding_time
  );

  return project;
}

// =========================================================
// PUBLIC WEDDING PAGE
// =========================================================

export default function PublicWedding() {
  const { slug } = useParams();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =======================================================
  // FETCH PUBLIC WEDDING
  // =======================================================

  useEffect(() => {
    let active = true;

    const fetchWedding = async () => {
      try {
        setLoading(true);
        setError("");
        setProject(null);

        const response = await api.get(
          `/projects/${encodeURIComponent(slug)}`
        );

        if (!active) return;

        const data = response.data;

        if (!data || typeof data !== "object") {
          throw new Error(
            "Invalid wedding project response."
          );
        }

        const normalizedProject = normalizeProject(data);

        if (!normalizedProject.slug) {
          throw new Error(
            "Wedding project slug is missing."
          );
        }

        if (
          String(normalizedProject.status).toLowerCase() !==
          "published"
        ) {
          setError(
            "This wedding invitation is not published yet."
          );
          return;
        }

        setProject(normalizedProject);
      } catch (err) {
        console.error(
          "Public Wedding Error:",
          err
        );

        if (active) {
          const statusCode = err.response?.status;

          if (statusCode === 404) {
            setError(
              "Wedding invitation not found or not published."
            );
          } else {
            setError(
              err.response?.data?.detail ||
              err.message ||
              "Unable to load wedding invitation."
            );
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (slug) {
      fetchWedding();
    } else {
      setError(
        "Wedding invitation URL is invalid."
      );
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [slug]);

  // =======================================================
  // LOADING SCREEN
  // =======================================================

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 2,
          bgcolor: DEFAULT_DESIGN.background_color,
        }}
      >
        <CircularProgress
          sx={{
            color: DEFAULT_DESIGN.accent_color,
          }}
        />

        <Typography
          sx={{
            color: DEFAULT_DESIGN.text_color,
            fontFamily: '"Battambang", sans-serif',
          }}
        >
          Loading Khmer Wedding Invitation...
        </Typography>
      </Box>
    );
  }

  // =======================================================
  // ERROR SCREEN
  // =======================================================

  if (error || !project) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          bgcolor: DEFAULT_DESIGN.background_color,
          p: 3,
          gap: 2,
        }}
      >
        <Alert
          severity="error"
          sx={{
            width: "100%",
            maxWidth: 500,
          }}
        >
          {error || "Wedding invitation not found."}
        </Alert>

        <Button
          component={RouterLink}
          to="/"
          variant="outlined"
          sx={{
            color: DEFAULT_DESIGN.accent_color,
            borderColor: DEFAULT_DESIGN.accent_color,

            "&:hover": {
              borderColor: DEFAULT_DESIGN.text_color,
              bgcolor: "rgba(197,168,128,.08)",
            },
          }}
        >
          Back to Home
        </Button>
      </Box>
    );
  }

  // =======================================================
  // RENDER PUBLIC INVITATION
  // =======================================================

  return (
    <KhmerRoyalLuxury
      project={project}
    />
  );
}
