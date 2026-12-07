
import React, { useEffect, useState } from "react";

import {
  useParams,
  Link as RouterLink,
} from "react-router-dom";

import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
} from "@mui/material";

import api from "../api";

import KhmerRoyalFloral3D from "../templates/KhmerRoyalFloral3D";

// =========================================================
// HELPERS
// =========================================================

// Safely extract project data from different API formats.
const extractProjectData = (responseData) => {
  if (!responseData || typeof responseData !== "object") {
    return null;
  }

  return (
    responseData.project ||
    responseData.data?.project ||
    responseData.data ||
    responseData
  );
};

// Normalize gallery image URL.
const normalizeImage = (image) => {
  if (!image) return null;

  if (typeof image === "string") {
    return {
      image_url: image,
      url: image,
    };
  }

  if (typeof image !== "object") {
    return null;
  }

  const imageUrl =
    image.image_url ||
    image.url ||
    image.src ||
    image.file_url ||
    image.path ||
    image.public_url ||
    "";

  if (!imageUrl) return null;

  return {
    ...image,
    image_url: imageUrl,
    url: imageUrl,
  };
};

// Normalize image arrays.
const normalizeImages = (images) => {
  if (!Array.isArray(images)) return [];

  return images
    .map(normalizeImage)
    .filter(Boolean);
};

// Normalize wedding project.
const normalizeProject = (rawData, fallbackSlug = "") => {
  const raw = extractProjectData(rawData);

  if (!raw) return null;

  const wedding =
    raw.wedding ||
    raw.wedding_settings ||
    raw.settings?.wedding ||
    {};

  const settings =
    raw.settings ||
    raw.wedding_settings ||
    wedding ||
    {};

  const designSettings =
    raw.designSettings ||
    raw.design_settings ||
    raw.design ||
    settings.design_settings ||
    settings.design ||
    {};

  const projectSlug =
    raw.slug ||
    raw.project_slug ||
    raw.wedding_slug ||
    fallbackSlug;

  const gallery = normalizeImages(
    raw.gallery ||
    raw.images ||
    raw.public_images ||
    wedding.gallery ||
    settings.gallery ||
    []
  );

  const events = Array.isArray(raw.events)
    ? raw.events
    : Array.isArray(wedding.events)
      ? wedding.events
      : [];

  return {
    ...raw,

    id: raw.id || raw.project_id || raw.wedding_id || null,

    slug: projectSlug,

    status:
      raw.status ||
      raw.project_status ||
      raw.publish_status ||
      "",

    wedding: {
      ...wedding,
      ...settings,

      gallery,
      images: gallery,
    },

    settings: {
      ...settings,
      ...wedding,

      gallery,
      images: gallery,
    },

    designSettings,

    events,

    gallery,

    images: gallery,
  };
};

// =========================================================
// FETCH PUBLIC PROJECT IMAGES
// =========================================================

const fetchProjectImages = async (projectId) => {
  if (!projectId) return [];

  const response = await api.get(
    `/projects/${encodeURIComponent(projectId)}/public-images`
  );

  const payload = response.data || {};

  const images =
    Array.isArray(payload)
      ? payload
      : payload.images ||
        payload.public_images ||
        payload.gallery ||
        payload.data?.images ||
        payload.data?.public_images ||
        [];

  return normalizeImages(images);
};

// =========================================================
// MERGE PROJECT IMAGES
// =========================================================

const mergeProjectImages = (project, apiImages = []) => {
  const existingImages = normalizeImages([
    ...(project.gallery || []),
    ...(project.images || []),
  ]);

  const additionalImages = normalizeImages(apiImages);

  // Remove duplicate image URLs.
  const imageMap = new Map();

  [...existingImages, ...additionalImages].forEach((image) => {
    const url = image.image_url || image.url;

    if (url && !imageMap.has(url)) {
      imageMap.set(url, image);
    }
  });

  const finalGallery = Array.from(imageMap.values());

  return {
    ...project,

    gallery: finalGallery,

    images: finalGallery,

    wedding: {
      ...project.wedding,
      gallery: finalGallery,
      images: finalGallery,
    },

    settings: {
      ...project.settings,
      gallery: finalGallery,
      images: finalGallery,
    },
  };
};

// =========================================================
// PUBLIC WEDDING PAGE
// =========================================================

export default function PublicWedding() {
  const { slug } = useParams();

  const [project, setProject] = useState(null);

  const [guest, setGuest] = useState(null);

  const [invitationToken, setInvitationToken] = useState("");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // =======================================================
  // FETCH PUBLIC WEDDING PROJECT + PERSONAL INVITATION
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
        setProject(null);
        setGuest(null);

        // -------------------------------------------------
        // 1. READ PERSONAL INVITATION TOKEN
        // -------------------------------------------------

        const searchParams = new URLSearchParams(
          window.location.search
        );

        const token = (
          searchParams.get("token") || ""
        ).trim();

        if (isMounted) {
          setInvitationToken(token);
        }

        // -------------------------------------------------
        // 2. FETCH PUBLIC WEDDING PROJECT
        // -------------------------------------------------

        const response = await api.get(
          `/projects/${encodeURIComponent(slug)}`
        );

        if (!isMounted) return;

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

        // -------------------------------------------------
        // 3. VALIDATE PROJECT STATUS
        // -------------------------------------------------

        const projectStatus = String(
          normalizedProject.status || ""
        )
          .toLowerCase()
          .trim();

        if (
          projectStatus &&
          !["published", "public", "active"].includes(
            projectStatus
          )
        ) {
          throw new Error(
            "កម្មវិធីមង្គលការនេះមិនទាន់បានផ្សព្វផ្សាយជាសាធារណៈទេ។"
          );
        }

        // -------------------------------------------------
        // 4. FETCH PERSONAL GUEST INFORMATION
        // -------------------------------------------------

        let personalGuest = null;

        if (token) {
          try {
            const guestResponse = await api.get(
              `/guests/public/${encodeURIComponent(slug)}/${encodeURIComponent(token)}`
            );

            if (!isMounted) return;

            const guestPayload = guestResponse.data || {};

            personalGuest =
              guestPayload.guest ||
              guestPayload.data?.guest ||
              guestPayload.data ||
              guestPayload;

            if (
              !personalGuest ||
              !(
                personalGuest.name ||
                personalGuest.guest_name
              )
            ) {
              throw new Error(
                "មិនអាចរកឃើញព័ត៌មានភ្ញៀវក្នុងធៀបអញ្ជើញនេះទេ។"
              );
            }

            // Verify wedding slug.
            if (
              guestPayload.wedding_slug &&
              String(guestPayload.wedding_slug) !== String(slug)
            ) {
              throw new Error(
                "តំណភ្ជាប់ធៀបអញ្ជើញនេះមិនត្រឹមត្រូវទេ។"
              );
            }

            // Verify wedding ID.
            if (
              guestPayload.wedding_id &&
              normalizedProject.id &&
              Number(guestPayload.wedding_id) !==
                Number(normalizedProject.id)
            ) {
              throw new Error(
                "ធៀបអញ្ជើញនេះមិនត្រូវនឹងកម្មវិធីមង្គលការទេ។"
              );
            }

          } catch (guestError) {
            console.error(
              "[PublicWedding] Guest lookup error:",
              guestError
            );

            if (!isMounted) return;

            const statusCode = guestError.response?.status;

            if (statusCode === 404) {
              throw new Error(
                "តំណភ្ជាប់ធៀបអញ្ជើញនេះមិនត្រឹមត្រូវ ឬមិនមានទៀតទេ។"
              );
            }

            throw new Error(
              guestError.response?.data?.detail ||
              guestError.message ||
              "មិនអាចផ្ទៀងផ្ទាត់ព័ត៌មានភ្ញៀវបានទេ។"
            );
          }
        }

        // -------------------------------------------------
        // 5. FETCH PROJECT GALLERY IMAGES
        // -------------------------------------------------

        let finalProject = normalizedProject;

        if (normalizedProject.id) {
          try {
            const apiImages = await fetchProjectImages(
              normalizedProject.id
            );

            if (!isMounted) return;

            finalProject = mergeProjectImages(
              normalizedProject,
              apiImages
            );

          } catch (imageError) {
            console.warn(
              "[PublicWedding] Could not fetch public images:",
              imageError
            );

            finalProject = mergeProjectImages(
              normalizedProject,
              []
            );
          }

        } else {
          finalProject = mergeProjectImages(
            normalizedProject,
            []
          );
        }

        // -------------------------------------------------
        // 6. SAVE PROJECT AND GUEST
        // -------------------------------------------------

        if (!isMounted) return;

        console.info(
          "[PublicWedding] Project:",
          finalProject.id,
          finalProject.slug
        );

        console.info(
          "[PublicWedding] Gallery count:",
          finalProject.gallery.length
        );

        console.info(
          "[PublicWedding] Personal invitation:",
          Boolean(personalGuest)
        );

        setProject(finalProject);

        setGuest(personalGuest);

      } catch (err) {
        console.error(
          "[PublicWedding] Error:",
          err
        );

        if (!isMounted) return;

        const statusCode = err.response?.status;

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
      key={`${project.id}-${project.slug}-${guest?.id || "public"}`}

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

      // Personal guest information.
      guest={guest}

      invitationGuest={guest}

      // Personal invitation token.
      invitationToken={invitationToken}

      // Wedding project information.
      weddingSlug={project.slug}

      weddingId={project.id}

      isPersonalInvitation={Boolean(guest)}
    />
  );
}
