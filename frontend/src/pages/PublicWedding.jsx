
import React, { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Typography,
} from "@mui/material";

import {
  useParams,
  Link as RouterLink,
} from "react-router-dom";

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
// BASIC HELPERS
// =========================================================

const isEmpty = (value) =>
  value === undefined ||
  value === null ||
  value === "";

const parseObject = (value) => {
  if (!value) return {};

  if (
    typeof value === "object" &&
    !Array.isArray(value)
  ) {
    return value;
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      return (
        parsed &&
        typeof parsed === "object" &&
        !Array.isArray(parsed)
      )
        ? parsed
        : {};
    } catch {
      return {};
    }
  }

  return {};
};

const parseArray = (value) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      return Array.isArray(parsed)
        ? parsed
        : [];
    } catch {
      return [];
    }
  }

  return [];
};

const getValue = (
  sources,
  keys,
  fallback = ""
) => {
  for (const source of sources) {
    if (
      !source ||
      typeof source !== "object"
    ) {
      continue;
    }

    for (const key of keys) {
      if (!isEmpty(source[key])) {
        return source[key];
      }
    }
  }

  return fallback;
};

// =========================================================
// BOOLEAN NORMALIZATION
// =========================================================

const normalizeBoolean = (
  value,
  fallback = true
) => {
  if (isEmpty(value)) {
    return fallback;
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    return value !== 0;
  }

  if (typeof value === "string") {
    const normalized = value
      .toLowerCase()
      .trim();

    if (
      ["true", "1", "yes", "on"].includes(
        normalized
      )
    ) {
      return true;
    }

    if (
      ["false", "0", "no", "off"].includes(
        normalized
      )
    ) {
      return false;
    }
  }

  return fallback;
};

// =========================================================
// OPACITY NORMALIZATION
// =========================================================

const normalizeOpacity = (
  value,
  fallback = 0.2
) => {
  if (isEmpty(value)) {
    return fallback;
  }

  let number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  if (number > 1 && number <= 100) {
    number /= 100;
  }

  return Math.min(
    1,
    Math.max(0, number)
  );
};

// =========================================================
// FLOWER DENSITY NORMALIZATION
// =========================================================

const normalizeFlowerDensity = (
  value,
  fallback = 7
) => {
  if (isEmpty(value)) {
    return fallback;
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  return Math.min(
    30,
    Math.max(0, Math.round(number))
  );
};

// =========================================================
// IMAGE URL NORMALIZATION
// =========================================================

const normalizeImageUrl = (value) => {
  if (
    !value ||
    typeof value !== "string"
  ) {
    return "";
  }

  const imageUrl = value.trim();

  if (!imageUrl) {
    return "";
  }

  if (
    imageUrl.startsWith("data:") ||
    imageUrl.startsWith("blob:")
  ) {
    return imageUrl;
  }

  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }

  try {
    const apiBase =
      api.defaults?.baseURL ||
      import.meta.env.VITE_API_URL ||
      "http://127.0.0.1:8000/api";

    const baseUrl = new URL(
      apiBase,
      window.location.origin
    );

    const basePath = baseUrl.pathname.replace(
      /\/api\/?$/,
      ""
    );

    const serverBase =
      `${baseUrl.origin}${basePath}/`;

    return new URL(
      imageUrl.replace(/^\/+/, ""),
      serverBase
    ).toString();

  } catch (error) {
    console.warn(
      "[PublicWedding] Image URL could not be resolved:",
      imageUrl,
      error
    );

    return imageUrl;
  }
};

// =========================================================
// GET IMAGE URL FROM OBJECT
// =========================================================

const getImageValue = (item) => {
  if (typeof item === "string") {
    return item;
  }

  if (
    !item ||
    typeof item !== "object"
  ) {
    return "";
  }

  return (
    item.image_url ||
    item.url ||
    item.image ||
    item.file_url ||
    item.secure_url ||
    item.src ||
    ""
  );
};

// =========================================================
// NORMALIZE ONE IMAGE
// =========================================================

const normalizeImage = (
  item,
  index = 0
) => {
  const imageUrl = normalizeImageUrl(
    getImageValue(item)
  );

  if (!imageUrl) {
    return null;
  }

  const objectItem =
    item && typeof item === "object"
      ? item
      : {};

  return {
    ...objectItem,

    id:
      objectItem.id ||
      objectItem.public_id ||
      `gallery-${index + 1}`,

    public_id:
      objectItem.public_id || "",

    wedding_id:
      objectItem.wedding_id || null,

    category: "gallery",

    image_url: imageUrl,

    caption:
      objectItem.caption ||
      objectItem.title ||
      "",

    sort_order: Number(
      objectItem.sort_order ?? index
    ),

    created_at:
      objectItem.created_at || "",
  };
};

// =========================================================
// EXTRACT IMAGE ITEMS
// =========================================================

const extractImageItems = (
  payload,
  depth = 0
) => {
  if (depth > 6 || !payload) {
    return [];
  }

  let data = payload;

  if (typeof payload === "string") {
    try {
      data = JSON.parse(payload);
    } catch {
      return [];
    }
  }

  if (Array.isArray(data)) {
    return data;
  }

  if (
    !data ||
    typeof data !== "object"
  ) {
    return [];
  }

  const candidates = [
    data.images,
    data.items,
    data.project_images,
    data.gallery,
    data.results,
    data.data,
    data.project,
  ];

  for (const candidate of candidates) {
    if (
      Array.isArray(candidate) &&
      candidate.length > 0
    ) {
      return candidate;
    }

    if (
      candidate &&
      typeof candidate === "object"
    ) {
      const nested = extractImageItems(
        candidate,
        depth + 1
      );

      if (nested.length > 0) {
        return nested;
      }
    }
  }

  return [];
};

// =========================================================
// NORMALIZE GALLERY
// =========================================================

const normalizeGallery = (...values) => {
  const result = [];
  const seen = new Set();

  values.forEach((value) => {
    const items = parseArray(value);

    items.forEach((item, index) => {
      const normalized = normalizeImage(
        item,
        result.length + index
      );

      if (!normalized) {
        return;
      }

      const key =
        normalized.public_id ||
        normalized.image_url;

      if (seen.has(key)) {
        return;
      }

      seen.add(key);
      result.push(normalized);
    });
  });

  return result.sort(
    (a, b) =>
      a.sort_order - b.sort_order
  );
};

// =========================================================
// NORMALIZE EVENTS
// =========================================================

const normalizeEvents = (...values) => {
  const result = [];
  const seen = new Set();

  values.forEach((value) => {
    parseArray(value).forEach(
      (item, index) => {
        if (
          !item ||
          typeof item !== "object"
        ) {
          return;
        }

        const rawSession = String(
          item.session || "morning"
        )
          .trim()
          .toLowerCase();

        const session =
          rawSession === "evening"
            ? "evening"
            : "morning";

        const event = {
          ...item,

          id: item.id || null,

          title: item.title || "",

          event_date:
            item.event_date ||
            item.date ||
            "",

          event_time:
            item.event_time ||
            item.time ||
            "",

          time:
            item.time ||
            item.event_time ||
            "",

          location:
            item.location ||
            item.venue ||
            "",

          description:
            item.description || "",

          session,

          sort_order: Number(
            item.sort_order ?? index
          ),
        };

        const key = event.id
          ? `id-${event.id}`
          : [
              event.session,
              event.title,
              event.event_date,
              event.event_time,
              event.location,
            ].join("|");

        if (seen.has(key)) {
          return;
        }

        seen.add(key);
        result.push(event);
      }
    );
  });

  const sessionOrder = {
    morning: 0,
    evening: 1,
  };

  return result.sort(
    (a, b) =>
      sessionOrder[a.session] -
        sessionOrder[b.session] ||
      a.sort_order - b.sort_order
  );
};

// =========================================================
// WEDDING DATE HELPER
// =========================================================

const buildWeddingDateTime = (
  date,
  time
) => {
  if (!date) {
    return "";
  }

  const dateValue = String(date).trim();

  if (!time) {
    return dateValue;
  }

  const timeValue = String(time).trim();

  const normalizedTime =
    timeValue.length === 5
      ? `${timeValue}:00`
      : timeValue;

  if (
    normalizedTime.includes("+") ||
    normalizedTime.endsWith("Z")
  ) {
    return `${dateValue}T${normalizedTime}`;
  }

  return `${dateValue}T${normalizedTime}+07:00`;
};

// =========================================================
// NORMALIZE PROJECT RESPONSE
// =========================================================

const normalizeProject = (
  responseData,
  requestedSlug = ""
) => {
  const response = parseObject(
    responseData
  );

  const responseInner = parseObject(
    response.data
  );

  const rawProject =
    response.project ||
    responseInner.project ||
    responseInner.data?.project ||
    responseInner.data?.data ||
    responseInner.data ||
    response.data ||
    response;

  const data = parseObject(rawProject);

  const weddingData = parseObject(
    data.wedding
  );

  const weddingSettings = parseObject(
    data.wedding_settings ||
    data.weddingSettings
  );

  const settings = parseObject(
    data.settings
  );

  const projectSettings = parseObject(
    data.project_settings ||
    data.projectSettings ||
    settings.project_settings
  );

  const designSettings = parseObject(
    data.design_settings ||
    data.design_settings_json ||
    data.designSettings ||
    settings.design_settings ||
    settings.design_settings_json ||
    settings.designSettings
  );

  const legacySettings = parseObject(
    data.wedding_settings_json ||
    settings.wedding_settings ||
    settings.wedding_settings_json
  );

  const sources = [
    data,
    weddingData,
    weddingSettings,
    legacySettings,
    projectSettings,
    settings,
  ];

  // Project gallery and uploaded image collections.
  const gallery = normalizeGallery(
    data.gallery,
    data.images,
    data.project_images,
    weddingData.gallery,
    weddingData.images,
    weddingSettings.gallery,
    settings.gallery,
    settings.images,
    projectSettings.gallery,
    legacySettings.gallery
  );

  // Wedding events.
  const events = normalizeEvents(
    data.events,
    data.wedding_events,
    weddingData.events,
    weddingData.wedding_events,
    weddingSettings.events,
    settings.events,
    settings.wedding_events,
    projectSettings.events,
    legacySettings.events
  );

  const groomName = getValue(
    sources,
    [
      "groom_name",
      "groomName",
      "groom",
    ],
    ""
  );

  const brideName = getValue(
    sources,
    [
      "bride_name",
      "brideName",
      "bride",
    ],
    ""
  );

  const weddingDate = getValue(
    sources,
    [
      "wedding_date",
      "date",
    ],
    ""
  );

  const weddingTime = getValue(
    sources,
    [
      "wedding_time",
      "time",
    ],
    ""
  );

  const venue = getValue(
    sources,
    [
      "venue",
      "venue_name",
      "location",
    ],
    ""
  );

  const address = getValue(
    sources,
    [
      "address",
      "venue_address",
    ],
    ""
  );

  const coverImage = normalizeImageUrl(
    getValue(
      sources,
      [
        "cover_image",
        "coverImage",
      ],
      ""
    )
  );

  const backgroundImage = normalizeImageUrl(
    getValue(
      [
        data,
        weddingData,
        weddingSettings,
        legacySettings,
        projectSettings,
        settings,
        designSettings,
      ],
      [
        "background_image",
        "backgroundImage",
      ],
      ""
    )
  );

  // =======================================================
  // NORMALIZED WEDDING DATA
  // =======================================================

  const wedding = {
    ...projectSettings,
    ...legacySettings,
    ...weddingSettings,
    ...weddingData,
    ...data,

    id:
      data.id ||
      weddingData.id ||
      data.wedding_id ||
      "",

    slug:
      data.slug ||
      weddingData.slug ||
      requestedSlug,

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
      [
        "map_url",
        "google_map_url",
        "maps_url",
      ],
      ""
    ),

    phone: getValue(
      sources,
      [
        "phone",
        "contact_phone",
      ],
      ""
    ),

    message: getValue(
      sources,
      [
        "message",
        "invitation_message",
      ],
      ""
    ),

    groom_father_name: getValue(
      sources,
      ["groom_father_name"],
      ""
    ),

    groom_mother_name: getValue(
      sources,
      ["groom_mother_name"],
      ""
    ),

    bride_father_name: getValue(
      sources,
      ["bride_father_name"],
      ""
    ),

    bride_mother_name: getValue(
      sources,
      ["bride_mother_name"],
      ""
    ),

    cover_image: coverImage,
    background_image: backgroundImage,

    gallery,
    images: gallery,

    events,
  };

  // =======================================================
  // NORMALIZED DESIGN SETTINGS
  // =======================================================

  const design = {
    ...DEFAULT_DESIGN,
    ...projectSettings,
    ...legacySettings,
    ...settings,
    ...designSettings,
  };

  design.background_image =
    normalizeImageUrl(
      design.background_image ||
      backgroundImage
    );

  design.cover_image =
    normalizeImageUrl(
      design.cover_image ||
      coverImage
    );

  design.card_background_color = getValue(
    [design],
    [
      "card_background_color",
      "card_color",
    ],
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

  design.flower_density =
    normalizeFlowerDensity(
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

  // =======================================================
  // NORMALIZED SETTINGS
  // =======================================================

  const normalizedSettings = {
    ...projectSettings,
    ...legacySettings,
    ...settings,
    ...wedding,
    ...design,

    wedding_id:
      data.id ||
      data.wedding_id ||
      weddingData.id ||
      settings.wedding_id ||
      null,

    groom_name: groomName,
    bride_name: brideName,

    wedding_date: weddingDate,
    wedding_time: weddingTime,

    venue,
    address,

    map_url: wedding.map_url,
    phone: wedding.phone,
    message: wedding.message,

    groom_father_name:
      wedding.groom_father_name,

    groom_mother_name:
      wedding.groom_mother_name,

    bride_father_name:
      wedding.bride_father_name,

    bride_mother_name:
      wedding.bride_mother_name,

    cover_image: coverImage,
    background_image:
      design.background_image,

    gallery,
    images: gallery,
    events,
  };

  return {
    ...data,

    id:
      data.id ||
      data.wedding_id ||
      weddingData.id ||
      "",

    slug:
      data.slug ||
      weddingData.slug ||
      requestedSlug,

    status:
      data.status ||
      data.project_status ||
      "",

    wedding,

    settings: normalizedSettings,

    designSettings: design,

    events,

    gallery,

    images: gallery,

    design: "floral3d",
  };
};

// =========================================================
// FETCH PUBLIC PROJECT IMAGES
// =========================================================

const fetchProjectImages = async (
  projectId
) => {
  if (!projectId) {
    return [];
  }

  const response = await api.get(
    `/projects/${encodeURIComponent(
      projectId
    )}/public-images`
  );

  console.info(
    "[PublicWedding] Public images API response:",
    response.data
  );

  const images = extractImageItems(
    response.data
  );

  console.info(
    `[PublicWedding] Project ${projectId}: ${images.length} image(s) received`
  );

  return images;
};

// =========================================================
// MERGE PROJECT IMAGES
// =========================================================

const mergeProjectImages = (
  project,
  apiImages
) => {
  const mergedGallery = normalizeGallery(
    project.gallery,
    project.images,
    project.wedding?.gallery,
    project.settings?.gallery,
    apiImages
  );

  const wedding = {
    ...project.wedding,

    gallery: mergedGallery,
    images: mergedGallery,
  };

  const settings = {
    ...project.settings,

    wedding_id:
      project.id ||
      project.settings?.wedding_id ||
      null,

    gallery: mergedGallery,
    images: mergedGallery,
  };

  return {
    ...project,

    wedding,
    settings,

    gallery: mergedGallery,
    images: mergedGallery,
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
        setError(
          "មិនមានលេខសម្គាល់ធៀបអញ្ជើញទេ។"
        );

        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        setProject(null);

        // -----------------------------------------------
        // 1. Fetch project by public slug.
        // -----------------------------------------------

        const response = await api.get(
          `/projects/${encodeURIComponent(
            slug
          )}`
        );

        if (!isMounted) {
          return;
        }

        const normalizedProject = normalizeProject(
          response.data,
          slug
        );

        if (
          !normalizedProject ||
          !normalizedProject.slug
        ) {
          throw new Error(
            "មិនអាចរកឃើញទិន្នន័យកម្មវិធីមង្គលការនេះបានទេ។"
          );
        }

        // -----------------------------------------------
        // 2. Validate public project status.
        // -----------------------------------------------

        const projectStatus = String(
          normalizedProject.status || ""
        )
          .toLowerCase()
          .trim();

        if (
          projectStatus &&
          ![
            "published",
            "public",
            "active",
          ].includes(projectStatus)
        ) {
          throw new Error(
            "កម្មវិធីមង្គលការនេះមិនទាន់បានផ្សព្វផ្សាយជាសាធារណៈទេ។"
          );
        }

        // -----------------------------------------------
        // 3. Fetch Cloudinary uploaded images.
        // -----------------------------------------------

        let finalProject = normalizedProject;

        if (normalizedProject.id) {
          try {
            const apiImages =
              await fetchProjectImages(
                normalizedProject.id
              );

            if (!isMounted) {
              return;
            }

            finalProject = mergeProjectImages(
              normalizedProject,
              apiImages
            );

          } catch (imageError) {
            console.warn(
              "[PublicWedding] Could not fetch public images:",
              imageError
            );

            // Keep images from the project endpoint.
            finalProject = mergeProjectImages(
              normalizedProject,
              []
            );
          }
        } else {
          console.warn(
            "[PublicWedding] Project ID is missing. Public images endpoint was skipped."
          );

          finalProject = mergeProjectImages(
            normalizedProject,
            []
          );
        }

        // -----------------------------------------------
        // 4. Debug final image data.
        // -----------------------------------------------

        console.info(
          "[PublicWedding] Project:",
          finalProject.id,
          finalProject.slug
        );

        console.info(
          "[PublicWedding] Final gallery count:",
          finalProject.gallery.length
        );

        console.table(
          finalProject.gallery.map((image) => ({
            id: image.id,
            public_id: image.public_id,
            category: image.category,
            image_url: image.image_url,
            sort_order: image.sort_order,
          }))
        );

        if (!isMounted) {
          return;
        }

        setProject(finalProject);

      } catch (err) {
        console.error(
          "[PublicWedding] Error:",
          err
        );

        if (!isMounted) {
          return;
        }

        const statusCode =
          err.response?.status;

        let serverMessage =
          err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message;

        if (statusCode === 404) {
          serverMessage =
            "រកមិនឃើញធៀបអញ្ជើញនេះទេ ឬកម្មវិធីមង្គលការនេះមិនទាន់បានផ្សព្វផ្សាយ។";
        }

        if (statusCode === 403) {
          serverMessage =
            "អ្នកមិនមានសិទ្ធិចូលមើលធៀបអញ្ជើញនេះទេ។";
        }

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
            fontFamily:
              "Battambang, sans-serif",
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
            fontFamily:
              "Battambang, sans-serif",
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
            border:
              "1px solid rgba(212,175,55,0.55)",
            backgroundColor:
              "rgba(35,17,30,0.92)",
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
              fontFamily:
                "Moul, Battambang, sans-serif",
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
              fontFamily:
                "Battambang, sans-serif",
            }}
          >
            {error ||
              "រកមិនឃើញកម្មវិធីមង្គលការនេះទេ។"}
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
              fontFamily:
                "Battambang, sans-serif",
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

      wedding={{
        ...project.wedding,
        gallery: project.gallery,
        images: project.gallery,
      }}

      settings={{
        ...project.settings,
        gallery: project.gallery,
        images: project.gallery,
      }}

      events={project.events || []}

      gallery={project.gallery || []}

      images={
        project.images ||
        project.gallery ||
        []
      }

      designSettings={
        project.designSettings || {}
      }
    />
  );
}
