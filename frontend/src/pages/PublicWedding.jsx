
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useParams,
  useSearchParams,
} from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Typography,
} from "@mui/material";

import api, {
  isCanceledError,
  isTimeoutError,
} from "../api";

import KhmerRoyalFloral3D from "../templates/KhmerRoyalFloral3D";

// =========================================================
// 1. BASIC HELPERS
// =========================================================

const firstValue = (...values) => {
  for (const value of values) {
    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ""
    ) {
      return value;
    }
  }

  return "";
};

const getObject = (...values) => {
  for (const value of values) {
    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value)
    ) {
      return value;
    }
  }

  return {};
};

const getArray = (...values) => {
  for (const value of values) {
    if (
      Array.isArray(value) &&
      value.length > 0
    ) {
      return value;
    }
  }

  return [];
};

const hasProjectIdentity = (value) => {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    return false;
  }

  return (
    value.id != null ||
    value.wedding_id != null ||
    value.project_id != null ||
    Boolean(value.slug)
  );
};

// =========================================================
// 2. MEDIA NORMALIZATION
// =========================================================

const normalizeMedia = (value) => {
  if (!value) return "";

  if (typeof value === "string") {
    return value.trim();
  }

  if (typeof value === "object") {
    return firstValue(
      value.url,
      value.secure_url,
      value.image_url,
      value.video_url,
      value.src,
      value.file_url,
      value.public_url,
      value.path
    );
  }

  return "";
};

// =========================================================
// 3. PROJECT RESPONSE EXTRACTION
// =========================================================

const extractProject = (responseData) => {
  if (
    !responseData ||
    typeof responseData !== "object" ||
    Array.isArray(responseData)
  ) {
    return {};
  }

  const root = responseData;

  const data = getObject(root.data);
  const result = getObject(root.result);

  const candidates = [
    root.project,
    data.project,
    result.project,

    root.wedding,
    data.wedding,

    data,
    result,
    root,
  ];

  for (const candidate of candidates) {
    if (hasProjectIdentity(candidate)) {
      return candidate;
    }
  }

  return {};
};

// =========================================================
// 4. GALLERY HELPERS
// =========================================================

const getGalleryImageUrl = (image) => {
  return normalizeMedia(image);
};

const normalizeGallery = (...sources) => {
  const result = [];
  const seen = new Set();

  sources.forEach((source) => {
    if (!Array.isArray(source)) return;

    source.forEach((image) => {
      const imageUrl = getGalleryImageUrl(image);

      if (!imageUrl) return;

      const key = imageUrl.trim();

      if (seen.has(key)) return;

      seen.add(key);

      if (typeof image === "string") {
        result.push({
          image_url: imageUrl,
          url: imageUrl,
        });
      } else {
        result.push({
          ...image,
          image_url: imageUrl,
          url: imageUrl,
        });
      }
    });
  });

  return result;
};

// =========================================================
// 5. NORMALIZE PROJECT
// =========================================================

const normalizeProject = (responseData) => {
  const raw = extractProject(responseData);

  const projectId =
    raw.id ??
    raw.wedding_id ??
    raw.project_id ??
    null;

  if (
    !hasProjectIdentity(raw) ||
    projectId == null
  ) {
    console.error(
      "[INVALID PROJECT RESPONSE]",
      {
        responseData,
        extractedProject: raw,
      }
    );

    throw new Error(
      "Wedding Project API មិនបានផ្ញើ Project ID ត្រឹមត្រូវទេ។"
    );
  }

  // -------------------------------------------------------
  // SOURCE OBJECTS
  // -------------------------------------------------------

  const rawWedding = getObject(
    raw.wedding
  );

  const rawSettings = getObject(
    raw.settings
  );

  const weddingSettings = getObject(
    raw.wedding_settings
  );

  const settings = {
    ...weddingSettings,
    ...rawSettings,
  };

  // -------------------------------------------------------
  // COUPLE MEDIA
  // -------------------------------------------------------

  const groomImage = normalizeMedia(
    firstValue(
      raw.groom_image,
      rawWedding.groom_image,
      settings.groom_image,

      raw.groom_photo,
      rawWedding.groom_photo,
      settings.groom_photo,

      raw.groom_photo_url,
      rawWedding.groom_photo_url,
      settings.groom_photo_url
    )
  );

  const brideImage = normalizeMedia(
    firstValue(
      raw.bride_image,
      rawWedding.bride_image,
      settings.bride_image,

      raw.bride_photo,
      rawWedding.bride_photo,
      settings.bride_photo,

      raw.bride_photo_url,
      rawWedding.bride_photo_url,
      settings.bride_photo_url
    )
  );

  // Use only couple-specific video fields.
  const coupleVideo = normalizeMedia(
    firstValue(
      raw.couple_video,
      rawWedding.couple_video,
      settings.couple_video,

      raw.wedding_video_url,
      rawWedding.wedding_video_url,
      settings.wedding_video_url
    )
  );

  // -------------------------------------------------------
  // SHARED WEDDING FIELDS
  // -------------------------------------------------------

  const sharedFields = [
    "groom_name",
    "bride_name",
    "groom_father",
    "groom_mother",
    "bride_father",
    "bride_mother",
    "wedding_date",
    "wedding_time",
    "venue",
    "address",
    "map_url",
    "phone",
    "message",
  ];

  sharedFields.forEach((field) => {
    const value = firstValue(
      raw[field],
      rawWedding[field],
      settings[field]
    );

    if (value !== "") {
      settings[field] = value;
    }
  });

  // -------------------------------------------------------
  // GALLERY
  // -------------------------------------------------------

  const legacyGallery = getArray(
    raw.gallery,
    rawWedding.gallery,
    settings.gallery
  );

  const projectImages = getArray(
    raw.images,
    raw.project_images,

    rawWedding.images,
    rawWedding.project_images,

    settings.images,
    settings.project_images
  );

  const gallery = normalizeGallery(
    legacyGallery,
    projectImages
  );

  // -------------------------------------------------------
  // EVENTS
  // -------------------------------------------------------

  const events = getArray(
    raw.events,
    rawWedding.events,
    settings.events
  );

  // -------------------------------------------------------
  // DESIGN SETTINGS
  // -------------------------------------------------------

  const designSettings = getObject(
    raw.designSettings,
    raw.design_settings,
    raw.invitation_design,

    rawWedding.designSettings,
    rawWedding.design_settings,

    settings.designSettings,
    settings.design_settings,
    settings.invitation_design
  );

  // -------------------------------------------------------
  // NORMALIZED SETTINGS
  // -------------------------------------------------------

  const normalizedSettings = {
    ...settings,

    groom_image: groomImage,
    bride_image: brideImage,
    couple_video: coupleVideo,

    gallery,
    images: gallery,
  };

  // -------------------------------------------------------
  // NORMALIZED WEDDING
  // -------------------------------------------------------

  const wedding = {
    ...raw,
    ...rawWedding,
    ...normalizedSettings,

    groom_image: groomImage,
    bride_image: brideImage,
    couple_video: coupleVideo,

    gallery,
    images: gallery,

    settings: normalizedSettings,
  };

  // -------------------------------------------------------
  // FINAL PROJECT
  // -------------------------------------------------------

  return {
    ...raw,

    id: projectId,

    slug: firstValue(
      raw.slug,
      raw.project_slug,
      raw.wedding_slug
    ),

    settings: normalizedSettings,

    wedding,

    events,

    gallery,

    images: gallery,

    designSettings,
  };
};

// =========================================================
// 6. GUEST RESPONSE EXTRACTION
// =========================================================

const extractGuest = (responseData) => {
  if (
    !responseData ||
    typeof responseData !== "object" ||
    Array.isArray(responseData)
  ) {
    return null;
  }

  const root = responseData;

  const data = getObject(root.data);
  const result = getObject(root.result);

  const guest = getObject(
    root.guest,
    root.invitation_guest,

    data.guest,
    data.invitation_guest,

    result.guest,
    result.invitation_guest,

    // Some APIs return the guest object directly.
    data,
    result,
    root
  );

  // Avoid treating unrelated API response objects as guests.
  const hasGuestIdentity = Boolean(
    guest.name ||
    guest.guest_name ||
    guest.full_name ||
    guest.invitation_token ||
    guest.token ||
    guest.invitation_title
  );

  return hasGuestIdentity ? guest : null;
};

// =========================================================
// 7. ERROR MESSAGE
// =========================================================

const getErrorMessage = (error) => {
  const statusCode = error?.response?.status;

  if (isCanceledError(error)) {
    return "";
  }

  if (isTimeoutError(error)) {
    return "Server ឆ្លើយតបយឺតពេក។ សូមព្យាយាមម្ដងទៀត។";
  }

  if (statusCode === 404) {
    return "រកមិនឃើញ Wedding Invitation នេះទេ ឬ Project មិនទាន់បាន Publish។";
  }

  if (statusCode === 401) {
    return "មិនអាចផ្ទៀងផ្ទាត់ការចូលប្រើប្រាស់បានទេ។";
  }

  if (statusCode === 403) {
    return "អ្នកមិនមានសិទ្ធិចូលមើល Invitation នេះទេ។";
  }

  if (statusCode >= 500) {
    return "មានបញ្ហានៅលើ Backend Server។";
  }

  if (error?.response) {
    return (
      error.response.data?.detail ||
      error.response.data?.message ||
      `មានបញ្ហា HTTP ${statusCode}`
    );
  }

  if (error?.request) {
    return "មិនទទួលបានការឆ្លើយតបពី Server ទេ។ សូមពិនិត្យ API URL និង Backend។";
  }

  return (
    error?.message ||
    "មិនអាចបើក Wedding Invitation បានទេ។"
  );
};

// =========================================================
// 8. MAIN COMPONENT
// =========================================================

export default function PublicWedding() {
  const params = useParams();

  const [searchParams] = useSearchParams();

  // -------------------------------------------------------
  // PROJECT SLUG
  // -------------------------------------------------------

  const slug = useMemo(() => {
    return (
      params.slug ||
      params.weddingSlug ||
      params.projectSlug ||
      ""
    );
  }, [
    params.slug,
    params.weddingSlug,
    params.projectSlug,
  ]);

  // -------------------------------------------------------
  // INVITATION TOKEN
  // -------------------------------------------------------

  const invitationToken = useMemo(() => {
    return (
      params.invitationToken ||
      params.token ||
      searchParams.get("invitation_token") ||
      searchParams.get("invitationToken") ||
      searchParams.get("token") ||
      ""
    );
  }, [
    params.invitationToken,
    params.token,
    searchParams,
  ]);

  // -------------------------------------------------------
  // STATES
  // -------------------------------------------------------

  const [project, setProject] = useState(null);

  const [guest, setGuest] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [retryKey, setRetryKey] = useState(0);

  // =======================================================
  // 9. LOAD PUBLIC PROJECT AND GUEST
  // =======================================================

  const loadProject = useCallback(
    async (signal) => {
      if (!slug) {
        setProject(null);
        setGuest(null);
        setLoading(false);

        setError(
          "Wedding URL មិនត្រឹមត្រូវទេ។"
        );

        return;
      }

      try {
        setLoading(true);
        setError("");

        setProject(null);
        setGuest(null);

        // -------------------------------------------------
        // PUBLIC PROJECT API
        // -------------------------------------------------

        const endpoint =
          `/projects/${encodeURIComponent(slug)}`;

        console.log(
          "[PUBLIC PROJECT REQUEST]",
          {
            slug,
            endpoint,
          }
        );

        const response = await api.get(
          endpoint,
          {
            signal,
            timeout: 180000,
          }
        );

        if (signal.aborted) return;

        const responseData = response?.data;

        // -------------------------------------------------
        // DEBUG RAW RESPONSE
        // -------------------------------------------------

        console.log(
          "[PUBLIC PROJECT RAW RESPONSE]",
          responseData
        );

        console.log(
          "[PUBLIC PROJECT RESPONSE KEYS]",
          responseData &&
            typeof responseData === "object"
            ? Object.keys(responseData)
            : []
        );

        // -------------------------------------------------
        // NORMALIZE PROJECT
        // -------------------------------------------------

        const normalizedProject = normalizeProject(
          responseData
        );

        if (signal.aborted) return;

        // -------------------------------------------------
        // GUEST DATA
        // -------------------------------------------------

        let projectGuest = null;

        // -------------------------------------------------
        // CASE 1: PERSONAL INVITATION WITH TOKEN
        // -------------------------------------------------

        if (invitationToken) {
          try {
            const guestEndpoint =
              `/guests/public/${encodeURIComponent(slug)}/${encodeURIComponent(invitationToken)}`;

            console.log(
              "[PUBLIC GUEST REQUEST]",
              {
                slug,
                guestEndpoint,
              }
            );

            const guestResponse = await api.get(
              guestEndpoint,
              {
                signal,
                timeout: 180000,
              }
            );

            if (signal.aborted) return;

            console.log(
              "[PUBLIC GUEST RAW RESPONSE]",
              guestResponse?.data
            );

            projectGuest = extractGuest(
              guestResponse?.data
            );

            console.log(
              "[PUBLIC GUEST SUCCESS]",
              {
                guest: projectGuest,
                name:
                  projectGuest?.name ||
                  projectGuest?.guest_name ||
                  projectGuest?.full_name,

                invitation_title:
                  projectGuest?.invitation_title,

                token:
                  projectGuest?.invitation_token ||
                  projectGuest?.token,
              }
            );

          } catch (guestError) {
            if (
              isCanceledError(guestError) ||
              signal.aborted
            ) {
              return;
            }

            console.error(
              "[PUBLIC GUEST ERROR]",
              {
                message: guestError?.message,
                code: guestError?.code,
                status:
                  guestError?.response?.status,
                response:
                  guestError?.response?.data,
                url:
                  guestError?.config?.url,
                baseURL:
                  guestError?.config?.baseURL,
              }
            );

            // Guest error should not block the
            // public wedding project.
            projectGuest = null;
          }
        }

        // -------------------------------------------------
        // CASE 2: GUEST EMBEDDED IN PROJECT RESPONSE
        // -------------------------------------------------

        if (!projectGuest) {
          const responseRoot = getObject(
            responseData
          );

          const responseDataRoot = getObject(
            responseRoot.data,
            responseRoot.result
          );

          const rawProject = extractProject(
            responseData
          );

          const embeddedGuest = getObject(
            responseRoot.guest,
            responseRoot.invitation_guest,

            responseDataRoot.guest,
            responseDataRoot.invitation_guest,

            rawProject.guest,
            rawProject.invitation_guest
          );

          if (
            Object.keys(embeddedGuest).length > 0
          ) {
            projectGuest = embeddedGuest;
          }
        }

        if (signal.aborted) return;

        // -------------------------------------------------
        // SET PROJECT AND GUEST
        // -------------------------------------------------

        setProject(normalizedProject);

        setGuest(projectGuest);

        // -------------------------------------------------
        // SUCCESS LOGS
        // -------------------------------------------------

        console.log(
          "[PUBLIC WEDDING SUCCESS]",
          {
            id: normalizedProject.id,
            slug: normalizedProject.slug,
          }
        );

        console.log(
          "[PUBLIC FINAL GUEST]",
          projectGuest
        );

        console.log(
          "[PUBLIC GUEST DISPLAY DATA]",
          {
            title:
              projectGuest?.invitation_title || "",

            name:
              projectGuest?.name ||
              projectGuest?.guest_name ||
              projectGuest?.full_name ||
              "",

            fullName: [
              projectGuest?.invitation_title,
              projectGuest?.name ||
                projectGuest?.guest_name ||
                projectGuest?.full_name,
            ]
              .filter(Boolean)
              .join(" "),
          }
        );

        console.log(
          "[PUBLIC WEDDING MEDIA]",
          {
            groom_image:
              normalizedProject.settings.groom_image,

            bride_image:
              normalizedProject.settings.bride_image,

            couple_video:
              normalizedProject.settings.couple_video,
          }
        );

        console.log(
          "[PUBLIC WEDDING GALLERY]",
          {
            total:
              normalizedProject.gallery.length,

            images:
              normalizedProject.gallery,
          }
        );

        console.log(
          "[PUBLIC WEDDING EVENTS]",
          normalizedProject.events
        );

      } catch (err) {
        if (
          isCanceledError(err) ||
          signal.aborted
        ) {
          return;
        }

        console.error(
          "[PUBLIC WEDDING ERROR]",
          {
            message: err?.message,
            code: err?.code,
            status: err?.response?.status,
            response: err?.response?.data,
            url: err?.config?.url,
            baseURL: err?.config?.baseURL,
            error: err,
          }
        );

        setProject(null);
        setGuest(null);

        setError(
          getErrorMessage(err)
        );

      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [
      slug,
      invitationToken,
    ]
  );

  // =======================================================
  // 10. LOAD EFFECT
  // =======================================================

  useEffect(() => {
    const controller = new AbortController();

    loadProject(controller.signal);

    return () => {
      controller.abort();
    };
  }, [
    loadProject,
    retryKey,
  ]);

  // =======================================================
  // 11. RETRY
  // =======================================================

  const handleRetry = () => {
    setRetryKey((previous) => previous + 1);
  };

  // =======================================================
  // 12. LOADING SCREEN
  // =======================================================

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 2,

          background:
            "linear-gradient(135deg, #21121f, #4b1729)",

          color: "#D4AF37",
        }}
      >
        <CircularProgress
          size={55}
          thickness={3}
          sx={{
            color: "#D4AF37",
          }}
        />

        <Typography
          sx={{
            fontFamily: "Battambang, sans-serif",
            fontSize: 16,
            color: "#F5D98B",
          }}
        >
          កំពុងរៀបចំ Wedding Invitation...
        </Typography>

        <Typography
          sx={{
            fontFamily: "Playfair Display, serif",
            fontSize: 13,
            color: "rgba(255,255,255,0.65)",
          }}
        >
          Please wait...
        </Typography>
      </Box>
    );
  }

  // =======================================================
  // 13. ERROR SCREEN
  // =======================================================

  if (error || !project) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",

          background:
            "linear-gradient(135deg, #21121f, #4b1729)",

          px: 2,
        }}
      >
        <Container maxWidth="sm">
          <Box
            sx={{
              textAlign: "center",

              p: {
                xs: 3,
                sm: 5,
              },

              border:
                "1px solid rgba(212,175,55,0.45)",

              borderRadius: 3,

              background:
                "rgba(255,255,255,0.045)",

              boxShadow:
                "0 15px 50px rgba(0,0,0,0.35)",
            }}
          >
            <Typography
              sx={{
                fontSize: 48,
                mb: 2,
              }}
            >
              💐
            </Typography>

            <Typography
              sx={{
                fontFamily: "Moul, serif",
                color: "#D4AF37",

                fontSize: {
                  xs: 18,
                  sm: 22,
                },

                mb: 2,
              }}
            >
              Wedding Invitation
            </Typography>

            <Alert
              severity="error"
              sx={{
                mb: 3,
                textAlign: "left",
                fontFamily: "Battambang, sans-serif",
              }}
            >
              {error ||
                "មិនមានទិន្នន័យ Wedding Project ទេ។"}
            </Alert>

            <Button
              variant="contained"
              onClick={handleRetry}
              sx={{
                background:
                  "linear-gradient(135deg, #D4AF37, #AA8125)",

                color: "#321321",
                fontWeight: 700,
                px: 4,
                py: 1.2,
                borderRadius: 2,

                fontFamily: "Battambang, sans-serif",

                "&:hover": {
                  background:
                    "linear-gradient(135deg, #E7C65C, #C49A35)",
                },
              }}
            >
              ព្យាយាមម្ដងទៀត
            </Button>
          </Box>
        </Container>
      </Box>
    );
  }

  // =======================================================
  // 14. WEDDING DATA
  // =======================================================

  const wedding = {
    ...project.settings,
    ...project.wedding,

    groom_image:
      project.settings.groom_image,

    bride_image:
      project.settings.bride_image,

    couple_video:
      project.settings.couple_video,

    gallery:
      project.gallery,

    images:
      project.images,

    settings:
      project.settings,
  };

  // =======================================================
  // 15. RENDER
  // =======================================================

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        overflow: "hidden",
        backgroundColor: "#21121f",
      }}
    >
      <KhmerRoyalFloral3D
        wedding={wedding}
        settings={project.settings}
        events={project.events}
        gallery={project.gallery}
        images={project.images}
        designSettings={project.designSettings}

        // Guest information
        guest={guest}
        invitationGuest={guest}

        // Personal invitation information
        invitationToken={invitationToken}
        weddingSlug={project.slug || slug}
        weddingId={project.id}

        isPersonalInvitation={Boolean(
          invitationToken && guest
        )}
      />
    </Box>
  );
}
