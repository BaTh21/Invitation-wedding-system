
import React, { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Typography,
} from "@mui/material";

import { useParams, Link as RouterLink } from "react-router-dom";

import api from "../api";
import KhmerRoyalFloral3D from "../templates/KhmerRoyalFloral3D";

// =========================================================
// DEFAULT DESIGN SETTINGS
// =========================================================

const DEFAULT_DESIGN = {
  background_color: "#190D18",
  primary_color: "#8B1735",
  secondary_color: "#D4AF37",
  text_color: "#FFF4EA",
  accent_color: "#E8B86D",
  border_color: "#D8A6A1",
  card_background_color: "#38202F",

  overlay_color: "#160B14",
  overlay_opacity: 0.48,

  video_opacity: 0.2,

  background_position: "center center",
  background_size: "cover",

  flower_animation: true,
  flower_color: "#E8A0B0",
  flower_density: 7,

  font_family: "Battambang",
};

// =========================================================
// HELPER FUNCTIONS
// =========================================================

const isEmpty = (value) => {
  return (
    value === undefined ||
    value === null ||
    value === ""
  );
};

const parseObject = (value) => {
  if (!value) return {};

  if (Array.isArray(value)) return value;

  if (typeof value === "object") {
    return value;
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      if (
        parsed &&
        typeof parsed === "object"
      ) {
        return parsed;
      }

      return {};
    } catch {
      return {};
    }
  }

  return {};
};

const getValue = (sources, keys, fallback = "") => {
  for (const source of sources) {
    if (!source || typeof source !== "object") {
      continue;
    }

    for (const key of keys) {
      const value = source[key];

      if (!isEmpty(value)) {
        return value;
      }
    }
  }

  return fallback;
};

const normalizeBoolean = (value, fallback = true) => {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    return value !== 0;
  }

  if (typeof value === "string") {
    const normalized = value.toLowerCase().trim();

    if (["true", "1", "yes", "on"].includes(normalized)) {
      return true;
    }

    if (["false", "0", "no", "off"].includes(normalized)) {
      return false;
    }
  }

  return fallback;
};

const normalizeOpacity = (value, fallback = 0.2) => {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  let number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  // Support percentage values such as 20, 50, 80.
  if (number > 1 && number <= 100) {
    number = number / 100;
  }

  return Math.min(1, Math.max(0, number));
};

const normalizeFlowerDensity = (value, fallback = 7) => {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  return Math.min(30, Math.max(0, Math.round(number)));
};

const normalizeGallery = (...values) => {
  for (const value of values) {
    if (!Array.isArray(value)) {
      continue;
    }

    return value
      .filter(Boolean)
      .map((item, index) => {
        const image =
          typeof item === "string"
            ? item
            : item.image_url ||
              item.url ||
              item.image ||
              "";

        return {
          id: item.id || index + 1,
          image_url: image,
          caption:
            typeof item === "object"
              ? item.caption || ""
              : "",
          sort_order:
            typeof item === "object"
              ? Number(item.sort_order || index)
              : index,
        };
      })
      .filter((item) => item.image_url)
      .sort((a, b) => a.sort_order - b.sort_order);
  }

  return [];
};

const normalizeEvents = (...values) => {
  for (const value of values) {
    if (!Array.isArray(value)) {
      continue;
    }

    return value
      .filter(Boolean)
      .map((item, index) => ({
        id: item.id || index + 1,
        title: item.title || "",
        event_date: item.event_date || "",
        time: item.time || item.event_time || "",
        event_time: item.event_time || item.time || "",
        location: item.location || "",
        description: item.description || "",
        sort_order: Number(item.sort_order ?? index),
      }))
      .sort((a, b) => a.sort_order - b.sort_order);
  }

  return [];
};

// =========================================================
// DATE HELPERS
// =========================================================

const buildWeddingDateTime = (date, time) => {
  if (!date) return "";

  const dateValue = String(date).trim();

  if (!time) {
    return dateValue;
  }

  const timeValue = String(time).trim();

  return `${dateValue}T${timeValue}:00+07:00`;
};

// =========================================================
// NORMALIZE PROJECT RESPONSE
// =========================================================

const normalizeProject = (responseData) => {
  const response = parseObject(responseData);

  const data = parseObject(
    response.project ||
    response.data?.project ||
    response.data ||
    response
  );

  const settings = parseObject(data.settings);

  const designSettings = parseObject(
    data.design_settings ||
    settings.design_settings ||
    data.designSettings ||
    settings.designSettings
  );

  const projectSettings = parseObject(
    data.project_settings ||
    settings.project_settings
  );

  const sources = [
    data,
    designSettings,
    settings,
    projectSettings,
  ];

  // -------------------------------------------------------
  // GALLERY
  // -------------------------------------------------------

  const gallery = normalizeGallery(
    data.gallery,
    settings.gallery,
    projectSettings.gallery
  );

  // -------------------------------------------------------
  // EVENTS
  // -------------------------------------------------------

  const events = normalizeEvents(
    data.events,
    settings.events,
    projectSettings.events
  );

  // -------------------------------------------------------
  // WEDDING INFORMATION
  // -------------------------------------------------------

  const groomName = getValue(
    sources,
    ["groom_name", "groomName"],
    ""
  );

  const brideName = getValue(
    sources,
    ["bride_name", "brideName"],
    ""
  );

  const weddingDate = getValue(
    sources,
    ["wedding_date", "date"],
    ""
  );

  const weddingTime = getValue(
    sources,
    ["wedding_time", "time"],
    ""
  );

  const venue = getValue(
    sources,
    ["venue", "venue_name", "location"],
    ""
  );

  const address = getValue(
    sources,
    ["address", "venue_address"],
    ""
  );

  const wedding = {
    ...projectSettings,
    ...settings,
    ...data,

    id: data.id || "",
    slug: data.slug || "",

    groom_name: groomName,
    bride_name: brideName,

    wedding_date: weddingDate,
    wedding_time: weddingTime,

    wedding_datetime: buildWeddingDateTime(
      weddingDate,
      weddingTime
    ),

    venue,
    address,

    map_url: getValue(
      sources,
      ["map_url", "google_map_url", "maps_url"],
      ""
    ),

    phone: getValue(
      sources,
      ["phone", "contact_phone"],
      ""
    ),

    message: getValue(
      sources,
      ["message", "invitation_message"],
      ""
    ),

    cover_image: getValue(
      sources,
      ["cover_image", "coverImage"],
      ""
    ),

    background_image: getValue(
      sources,
      ["background_image", "backgroundImage"],
      ""
    ),

    design: "floral3d",
  };

  // -------------------------------------------------------
  // DESIGN SETTINGS
  // -------------------------------------------------------

  const design = {
    ...DEFAULT_DESIGN,
    ...projectSettings,
    ...settings,
    ...designSettings,
  };

  // Support older field names.
  design.card_background_color = getValue(
    [design],
    ["card_background_color", "card_color"],
    DEFAULT_DESIGN.card_background_color
  );

  design.overlay_opacity = normalizeOpacity(
    design.overlay_opacity,
    DEFAULT_DESIGN.overlay_opacity
  );

  design.video_opacity = normalizeOpacity(
    design.video_opacity,
    DEFAULT_DESIGN.video_opacity
  );

  design.flower_animation = normalizeBoolean(
    design.flower_animation,
    DEFAULT_DESIGN.flower_animation
  );

  design.flower_density = normalizeFlowerDensity(
    design.flower_density,
    DEFAULT_DESIGN.flower_density
  );

  design.background_position =
    design.background_position ||
    DEFAULT_DESIGN.background_position;

  design.background_size =
    design.background_size ||
    DEFAULT_DESIGN.background_size;

  design.font_family =
    design.font_family ||
    DEFAULT_DESIGN.font_family;

  // -------------------------------------------------------
  // NORMALIZED SETTINGS
  // -------------------------------------------------------

  const normalizedSettings = {
    ...settings,
    ...wedding,
    ...design,

    wedding_id: data.id || settings.wedding_id || null,

    groom_name: groomName,
    bride_name: brideName,

    wedding_date: weddingDate,
    wedding_time: weddingTime,

    venue,
    address,

    map_url: wedding.map_url,
    phone: wedding.phone,
    message: wedding.message,

    cover_image: wedding.cover_image,
    background_image: wedding.background_image,

    gallery,
    events,
  };

  return {
    ...data,

    id: data.id || "",
    slug: data.slug || "",

    wedding,
    settings: normalizedSettings,

    designSettings: design,

    events,
    gallery,

    design: "floral3d",
  };
};

// =========================================================
// PUBLIC WEDDING PAGE
// =========================================================

export default function PublicWedding() {
  const { slug } = useParams();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =======================================================
  // FETCH PUBLIC WEDDING PROJECT
  // =======================================================

  useEffect(() => {
    let isMounted = true;

    const fetchWedding = async () => {
      if (!slug) {
        setError("មិនមានលេខសម្គាល់ធៀបអញ្ជើញទេ។");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/projects/${encodeURIComponent(slug)}`
        );

        if (!isMounted) return;

        const normalizedProject = normalizeProject(
          response.data
        );

        // Validate project.
        if (
          !normalizedProject ||
          !normalizedProject.id ||
          !normalizedProject.slug
        ) {
          throw new Error(
            "មិនអាចរកឃើញទិន្នន័យកម្មវិធីមង្គលការនេះបានទេ។"
          );
        }

        // Only published projects are publicly accessible.
        const status = String(
          normalizedProject.status || ""
        ).toLowerCase();

        if (status !== "published") {
          throw new Error(
            "កម្មវិធីមង្គលការនេះមិនទាន់បានផ្សព្វផ្សាយជាសាធារណៈទេ។"
          );
        }

        setProject(normalizedProject);
      } catch (err) {
        console.error(
          "Public Wedding Error:",
          err
        );

        if (!isMounted) return;

        const serverMessage =
          err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message;

        setError(
          serverMessage ||
          "មានបញ្ហាក្នុងការទាញយកទិន្នន័យធៀបអញ្ជើញ។"
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchWedding();

    return () => {
      isMounted = false;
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
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          background:
            "linear-gradient(135deg, #190D18 0%, #38202F 50%, #190D18 100%)",
          color: "#D4AF37",
          textAlign: "center",
          p: 3,
        }}
      >
        <CircularProgress
          size={52}
          thickness={3}
          sx={{
            color: "#D4AF37",
          }}
        />

        <Typography
          sx={{
            fontFamily: "Battambang, sans-serif",
            fontSize: {
              xs: "15px",
              md: "18px",
            },
            color: "#FFF4EA",
          }}
        >
          សូមមេត្តារង់ចាំ...
        </Typography>

        <Typography
          sx={{
            fontFamily: "Battambang, sans-serif",
            fontSize: 12,
            color: "#D4AF37",
            opacity: 0.8,
          }}
        >
          កំពុងរៀបចំធៀបអញ្ជើញអាពាហ៍ពិពាហ៍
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
          alignItems: "center",
          justifyContent: "center",
          p: 3,
          background:
            "linear-gradient(135deg, #190D18 0%, #38202F 50%, #190D18 100%)",
        }}
      >
        <Box
          sx={{
            width: "100%",
            maxWidth: 480,
            p: {
              xs: 3,
              md: 4,
            },
            borderRadius: 3,
            border: "1px solid rgba(212,175,55,0.55)",
            backgroundColor: "rgba(35,17,30,0.92)",
            textAlign: "center",
            boxShadow:
              "0 15px 50px rgba(0,0,0,0.4)",
          }}
        >
          <Typography
            sx={{
              fontSize: 42,
              color: "#D4AF37",
              mb: 2,
            }}
          >
            ❀
          </Typography>

          <Typography
            sx={{
              fontFamily: "Moul, Battambang, sans-serif",
              fontSize: {
                xs: 17,
                md: 20,
              },
              color: "#D4AF37",
              mb: 2,
            }}
          >
            មិនអាចបើកធៀបអញ្ជើញបានទេ
          </Typography>

          <Alert
            severity="warning"
            sx={{
              mb: 3,
              textAlign: "left",
              fontFamily: "Battambang, sans-serif",
            }}
          >
            {error || "រកមិនឃើញកម្មវិធីមង្គលការនេះទេ។"}
          </Alert>

          <Button
            component={RouterLink}
            to="/"
            variant="contained"
            sx={{
              px: 4,
              py: 1.2,
              borderRadius: 2,
              color: "#190D18",
              fontFamily: "Battambang, sans-serif",
              fontWeight: 700,
              background:
                "linear-gradient(135deg, #F5D77A, #D4AF37)",
              "&:hover": {
                background:
                  "linear-gradient(135deg, #D4AF37, #F5D77A)",
              },
            }}
          >
            ត្រឡប់ទៅទំព័រដើម
          </Button>
        </Box>
      </Box>
    );
  }

  // =======================================================
  // PUBLIC WEDDING INVITATION
  // =======================================================

  return (
    <KhmerRoyalFloral3D
      key={`${project.id}-${project.slug}`}
      wedding={project.wedding}
      settings={project.settings}
      events={project.events}
      gallery={project.gallery}
      designSettings={project.designSettings}
    />
  );
}
