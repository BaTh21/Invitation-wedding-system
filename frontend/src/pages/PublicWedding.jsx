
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
  video_opacity: 0.2,
  background_position: "center center",
  background_size: "cover",
};

// =========================================================
// PARSE OBJECT / JSON STRING
// =========================================================

function parseObject(value) {
  if (Array.isArray(value)) {
    return value[0] || {};
  }

  if (value && typeof value === "object") {
    return value;
  }

  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);

      if (Array.isArray(parsed)) {
        return parsed[0] || {};
      }

      if (parsed && typeof parsed === "object") {
        return parsed;
      }
    } catch {
      return {};
    }
  }

  return {};
}

// =========================================================
// GET FIRST VALID VALUE
// =========================================================

function getValue(...values) {
  for (const value of values) {
    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      return value;
    }
  }

  return "";
}

// =========================================================
// NORMALIZE OPACITY
// =========================================================

function normalizeOpacity(value, fallback) {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return fallback;
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  // Support values such as 55 as 55%
  const normalized = number > 1 ? number / 100 : number;

  return Math.min(1, Math.max(0, normalized));
}

// =========================================================
// NORMALIZE GALLERY
// =========================================================

function normalizeGallery(...sources) {
  for (const source of sources) {
    const gallery = source?.gallery;

    if (Array.isArray(gallery) && gallery.length > 0) {
      return gallery;
    }
  }

  return [];
}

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

  return `${dateValue.slice(0, 10)}T${normalizedTime}+07:00`;
}

// =========================================================
// NORMALIZE PROJECT
// =========================================================

function normalizeProject(responseData) {
  const response = parseObject(responseData);

  const data = parseObject(
    response.project || response
  );

  // Support different Backend response structures
  const settings = parseObject(data.settings);
  const designSettings = parseObject(data.design_settings);
  const nestedSettings = parseObject(settings.design_settings);
  const projectSettings = parseObject(data.project_settings);

  const sources = [
    data,
    designSettings,
    nestedSettings,
    settings,
    projectSettings,
  ];

  const pick = (key, fallback = "") =>
    getValue(
      ...sources.map((source) => source?.[key]),
      fallback
    );

  const project = {
    ...projectSettings,
    ...settings,
    ...designSettings,
    ...data,

    // PROJECT IDENTITY
    id: data.id,
    slug: data.slug,
    status: data.status,

    // KEEP DESIGN SETTINGS AVAILABLE
    settings,
    design_settings: designSettings,

    // TEMPLATE NAME
    design: String(
      getValue(
        data.design,
        settings.design,
        data.template,
        settings.template,
        "khmer"
      )
    ).toLowerCase().trim(),

    // COUPLE INFORMATION
    groom_name: pick("groom_name"),
    bride_name: pick("bride_name"),

    // WEDDING INFORMATION
    wedding_date: pick("wedding_date"),
    wedding_time: pick("wedding_time", "17:00"),
    venue: pick("venue"),
    address: pick("address"),
    map_url: pick("map_url"),
    phone: pick("phone"),

    message: pick(
      "message",
      "សូមគោរពអញ្ជើញ លោកអ្នកចូលរួមជាភ្ញៀវកិត្តិយសក្នុងពិធីមង្គលការរបស់យើងខ្ញុំ។"
    ),

    // IMAGES
    cover_image: pick("cover_image"),
    background_image: pick("background_image"),

    // COLORS
    background_color: pick(
      "background_color",
      DEFAULT_DESIGN.background_color
    ),

    text_color: pick(
      "text_color",
      DEFAULT_DESIGN.text_color
    ),

    accent_color: pick(
      "accent_color",
      DEFAULT_DESIGN.accent_color
    ),

    border_color: pick(
      "border_color",
      DEFAULT_DESIGN.border_color
    ),

    card_background_color: pick(
      "card_background_color",
      DEFAULT_DESIGN.card_background_color
    ),

    // OVERLAY
    overlay_color: pick(
      "overlay_color",
      DEFAULT_DESIGN.overlay_color
    ),

    overlay_opacity: normalizeOpacity(
      pick("overlay_opacity"),
      DEFAULT_DESIGN.overlay_opacity
    ),

    video_opacity: normalizeOpacity(
      pick("video_opacity"),
      DEFAULT_DESIGN.video_opacity
    ),

    // BACKGROUND DISPLAY
    background_position: pick(
      "background_position",
      DEFAULT_DESIGN.background_position
    ),

    background_size: pick(
      "background_size",
      DEFAULT_DESIGN.background_size
    ),

    // MEDIA
    music_url: pick("music_url"),
    video_url: pick("video_url"),

    // GALLERY
    gallery: normalizeGallery(
      data,
      designSettings,
      nestedSettings,
      settings,
      projectSettings
    ),
  };

  project.wedding_datetime = buildWeddingDateTime(
    project.wedding_date,
    project.wedding_time
  );

  return project;
}

// =========================================================
// TEMPLATE SELECTOR
// =========================================================

function getWeddingTemplate(design) {
  const selectedDesign = String(design || "khmer")
    .toLowerCase()
    .trim();

  const templates = {
    khmer: KhmerRoyalLuxury,
    luxury: KhmerRoyalLuxury,
  };

  return templates[selectedDesign] || KhmerRoyalLuxury;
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
          throw new Error("Invalid wedding project response.");
        }

        const normalizedProject = normalizeProject(data);

        if (!normalizedProject.slug) {
          throw new Error("Wedding project slug is missing.");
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

        console.log("Public Wedding Project:", normalizedProject);

        console.log("Loaded Wedding Design:", {
          design: normalizedProject.design,
          background_color: normalizedProject.background_color,
          text_color: normalizedProject.text_color,
          accent_color: normalizedProject.accent_color,
          border_color: normalizedProject.border_color,
          card_background_color: normalizedProject.card_background_color,
          overlay_color: normalizedProject.overlay_color,
          overlay_opacity: normalizedProject.overlay_opacity,
          video_opacity: normalizedProject.video_opacity,
        });

        setProject(normalizedProject);
      } catch (err) {
        console.error("Public Wedding Error:", err);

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
      setError("Wedding invitation URL is invalid.");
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
          sx={{ color: DEFAULT_DESIGN.accent_color }}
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
          }}
        >
          Back to Home
        </Button>
      </Box>
    );
  }

  // =======================================================
  // SELECT TEMPLATE
  // =======================================================

  const WeddingTemplate = getWeddingTemplate(project.design);

  // =======================================================
  // RENDER PUBLIC INVITATION
  // =======================================================

  return (
    <WeddingTemplate
      key={`${project.id}-${project.slug}-${project.design}`}
      project={project}
    />
  );
}
