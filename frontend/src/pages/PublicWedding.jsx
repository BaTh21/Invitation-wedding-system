
import React, { useEffect, useState } from "react";
import {
  Box,
  CircularProgress,
  Typography,
  Alert,
  Button,
} from "@mui/material";
import { useParams, Link as RouterLink } from "react-router-dom";

import api from "../api";
import KhmerRoyalLuxury from "../templates/KhmerRoyalLuxury";

function buildWeddingDateTime(date, time) {
  if (!date) return "";

  const dateValue = String(date).trim();

  // If the backend already returns a full ISO datetime.
  if (dateValue.includes("T")) {
    return dateValue;
  }

  const timeValue = String(time || "17:00").trim();

  // Cambodia timezone: UTC+7.
  const normalizedTime =
    /^\d{2}:\d{2}$/.test(timeValue)
      ? `${timeValue}:00`
      : timeValue;

  return `${dateValue}T${normalizedTime}+07:00`;
}

function normalizeGallery(data, settings) {
  if (Array.isArray(data.gallery)) {
    return data.gallery;
  }

  if (Array.isArray(settings.gallery)) {
    return settings.gallery;
  }

  return [];
}

function normalizeProject(data) {
  const settings = Array.isArray(data.settings)
    ? data.settings[0] || {}
    : data.settings || {};

  const project = {
    ...data,
    ...settings,

    // Keep project identity from the main project record.
    id: data.id,
    slug: data.slug,
    status: data.status,
    design: data.design || "khmer",

    // Wedding information.
    groom_name:
      data.groom_name ?? settings.groom_name ?? "",

    bride_name:
      data.bride_name ?? settings.bride_name ?? "",

    wedding_date:
      data.wedding_date ?? settings.wedding_date ?? "",

    wedding_time:
      data.wedding_time ?? settings.wedding_time ?? "17:00",

    venue:
      data.venue ?? settings.venue ?? "",

    address:
      data.address ?? settings.address ?? "",

    // Settings.
    map_url:
      settings.map_url ?? data.map_url ?? "",

    phone:
      settings.phone ?? data.phone ?? "",

    message:
      settings.message ?? data.message ?? "",

    cover_image:
      settings.cover_image ?? data.cover_image ?? "",

    music_url:
      settings.music_url ?? data.music_url ?? "",

    video_url:
      settings.video_url ?? data.video_url ?? "",

    gallery: normalizeGallery(data, settings),
  };

  project.wedding_datetime = buildWeddingDateTime(
    project.wedding_date,
    project.wedding_time
  );

  return project;
}

export default function PublicWedding() {
  const { slug } = useParams();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
          throw new Error("Invalid wedding project response.");
        }

        const normalizedProject = normalizeProject(data);

        if (!normalizedProject.slug) {
          throw new Error("Wedding project slug is missing.");
        }

        if (normalizedProject.status !== "published") {
          setError("This wedding invitation is not published yet.");
          return;
        }

        setProject(normalizedProject);
      } catch (err) {
        console.error("Public Wedding Error:", err);

        if (active) {
          const statusCode = err.response?.status;

          if (statusCode === 404) {
            setError("Wedding invitation not found or not published.");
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
      setError("Wedding invitation URL is invalid.");
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [slug]);

  // Loading state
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
          bgcolor: "#21121f",
        }}
      >
        <CircularProgress sx={{ color: "#C5A880" }} />

        <Typography
          sx={{
            color: "#F2D99D",
            fontFamily: '"Battambang", sans-serif',
          }}
        >
          Loading Khmer Wedding Invitation...
        </Typography>
      </Box>
    );
  }

  // Error state
  if (error || !project) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          bgcolor: "#21121f",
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
            color: "#C5A880",
            borderColor: "#C5A880",
            "&:hover": {
              borderColor: "#F2D99D",
              bgcolor: "rgba(197,168,128,.08)",
            },
          }}
        >
          Back to Home
        </Button>
      </Box>
    );
  }

  // Render selected invitation template.
  return <KhmerRoyalLuxury project={project} />;
}
