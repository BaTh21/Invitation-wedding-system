
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardMedia,
  CircularProgress,
  Grid,
  IconButton,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";

import {
  Person,
  Female,
  Male,
  VideoLibrary,
  CloudUpload,
  Delete,
  CheckCircle,
  Edit,
} from "@mui/icons-material";

import api from "../api";

// =====================================================
// CONFIGURATION
// =====================================================

const MEDIA_CONFIG = {
  groom_image: {
    title: "Groom Photo",
    description: "រូបភាពកូនកំលោះ",
    accept: "image/jpeg,image/png,image/webp",
    types: ["image/jpeg", "image/png", "image/webp"],
    maxSize: 10 * 1024 * 1024,
    maxLabel: "10 MB",
    resource: "image",
  },

  bride_image: {
    title: "Bride Photo",
    description: "រូបភាពកូនក្រមុំ",
    accept: "image/jpeg,image/png,image/webp",
    types: ["image/jpeg", "image/png", "image/webp"],
    maxSize: 10 * 1024 * 1024,
    maxLabel: "10 MB",
    resource: "image",
  },

  couple_video: {
    title: "Couple Video",
    description: "វីដេអូកូនកំលោះ និងកូនក្រមុំរួមគ្នា",
    accept: "video/mp4,video/webm,video/quicktime",
    types: ["video/mp4", "video/webm", "video/quicktime"],
    maxSize: 100 * 1024 * 1024,
    maxLabel: "100 MB",
    resource: "video",
  },
};

const EMPTY_MEDIA = {
  groom_image: null,
  bride_image: null,
  couple_video: null,
};

// =====================================================
// COMPONENT
// =====================================================

const ProjectMediaManager = ({ projectId }) => {
  const inputRefs = useRef({});
  const previewUrlsRef = useRef([]);

  const [media, setMedia] = useState(EMPTY_MEDIA);
  const [selectedFiles, setSelectedFiles] = useState({});

  const [loading, setLoading] = useState(false);
  const [uploadingType, setUploadingType] = useState("");
  const [deletingType, setDeletingType] = useState("");

  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ===================================================
  // PREVIEW URL CLEANUP
  // ===================================================

  const revokePreview = useCallback((url) => {
    if (!url) return;

    URL.revokeObjectURL(url);

    previewUrlsRef.current =
      previewUrlsRef.current.filter(
        (item) => item !== url
      );
  }, []);

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });
    };
  }, []);

  // ===================================================
  // LOAD MEDIA
  // ===================================================

  const fetchMedia = useCallback(async () => {
    if (!projectId) {
      setMedia(EMPTY_MEDIA);
      return false;
    }

    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        `/projects/${encodeURIComponent(projectId)}/couple-media`
      );

      const received = response.data?.media || {};

      setMedia({
        groom_image: received.groom_image || null,
        bride_image: received.bride_image || null,
        couple_video: received.couple_video || null,
      });

      return true;
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to load wedding media."
      );

      return false;
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  // ===================================================
  // SELECT FILE
  // ===================================================

  const handleSelectFile = (mediaType, event) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    const config = MEDIA_CONFIG[mediaType];

    setError("");
    setSuccess("");

    if (!config.types.includes(file.type)) {
      setError(
        `${config.title}: Unsupported file format.`
      );
      return;
    }

    if (file.size <= 0) {
      setError("The selected file is empty.");
      return;
    }

    if (file.size > config.maxSize) {
      setError(
        `${config.title}: File must not exceed ${config.maxLabel}.`
      );
      return;
    }

    const oldPreview = selectedFiles[mediaType]?.previewUrl;

    if (oldPreview) {
      revokePreview(oldPreview);
    }

    const previewUrl = URL.createObjectURL(file);

    previewUrlsRef.current.push(previewUrl);

    setSelectedFiles((previous) => ({
      ...previous,
      [mediaType]: {
        file,
        previewUrl,
      },
    }));
  };

  // ===================================================
  // CANCEL SELECTED FILE
  // ===================================================

  const cancelSelectedFile = (mediaType) => {
    const item = selectedFiles[mediaType];

    if (item?.previewUrl) {
      revokePreview(item.previewUrl);
    }

    setSelectedFiles((previous) => ({
      ...previous,
      [mediaType]: null,
    }));
  };

  // ===================================================
  // UPLOAD / REPLACE MEDIA
  // ===================================================

  const handleUpload = async (mediaType) => {
    if (!projectId) {
      setError("Please save the wedding project first.");
      return;
    }

    const selected = selectedFiles[mediaType];

    if (!selected?.file) {
      setError("Please select a file first.");
      return;
    }

    if (uploadingType || deletingType) return;

    setUploadingType(mediaType);
    setProgress(0);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();

      formData.append("file", selected.file);

      const response = await api.post(
        `/projects/${encodeURIComponent(projectId)}/couple-media/${mediaType}`,
        formData,
        {
          timeout: 180000,

          onUploadProgress: (event) => {
            if (!event.total) return;

            setProgress(
              Math.min(
                99,
                Math.round(
                  (event.loaded * 100) / event.total
                )
              )
            );
          },
        }
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message ||
          "The server did not confirm the upload."
        );
      }

      if (selected.previewUrl) {
        revokePreview(selected.previewUrl);
      }

      setSelectedFiles((previous) => ({
        ...previous,
        [mediaType]: null,
      }));

      setProgress(100);

      await fetchMedia();

      setSuccess(
        `${MEDIA_CONFIG[mediaType].title} uploaded successfully.`
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        "Media upload failed."
      );
    } finally {
      setUploadingType("");
    }
  };

  // ===================================================
  // DELETE MEDIA
  // ===================================================

  const handleDelete = async (mediaType) => {
    const current = media[mediaType];

    if (!current?.url && !current?.image_url) {
      setError("Media URL was not found.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${MEDIA_CONFIG[mediaType].title}?`
    );

    if (!confirmed) return;

    if (uploadingType || deletingType) return;

    setDeletingType(mediaType);
    setError("");
    setSuccess("");

    try {
      await api.delete(
        `/projects/${encodeURIComponent(projectId)}/couple-media/${mediaType}`
      );

      setMedia((previous) => ({
        ...previous,
        [mediaType]: null,
      }));

      setSuccess(
        `${MEDIA_CONFIG[mediaType].title} deleted successfully.`
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to delete media."
      );
    } finally {
      setDeletingType("");
    }
  };

  // ===================================================
  // PROJECT NOT SAVED
  // ===================================================

  if (!projectId) {
    return (
      <Alert severity="info">
        Please save the wedding project first.
        Then you can upload groom photo, bride photo,
        and couple video.
      </Alert>
    );
  }

  // ===================================================
  // MEDIA CARD
  // ===================================================

  const renderMediaCard = (mediaType) => {
    const config = MEDIA_CONFIG[mediaType];
    const current = media[mediaType];
    const selected = selectedFiles[mediaType];

    const isVideo = mediaType === "couple_video";
    const isUploading = uploadingType === mediaType;
    const isDeleting = deletingType === mediaType;

    const currentUrl =
      current?.url ||
      current?.image_url ||
      current?.secure_url ||
      "";

    const previewUrl = selected?.previewUrl;

    return (
      <Grid item xs={12} md={4} key={mediaType}>
        <Card
          variant="outlined"
          sx={{
            height: "100%",
            borderRadius: 3,
            overflow: "hidden",
            borderColor: "#D4AF37",
            background: "#FFFCF7",
          }}
        >
          <Box
            sx={{
              p: 2,
              background: "#650F22",
              color: "#FFFFFF",
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
            >
              {mediaType === "groom_image" ? (
                <Male />
              ) : mediaType === "bride_image" ? (
                <Female />
              ) : (
                <VideoLibrary />
              )}

              <Box>
                <Typography fontWeight={800}>
                  {config.title}
                </Typography>

                <Typography
                  variant="caption"
                  sx={{ opacity: 0.85 }}
                >
                  {config.description}
                </Typography>
              </Box>
            </Stack>
          </Box>

          <Box sx={{ p: 2 }}>
            <Box
              sx={{
                width: "100%",
                height: 220,
                borderRadius: 2,
                overflow: "hidden",
                background: "#F0E9DF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 2,
              }}
            >
              {previewUrl ? (
                isVideo ? (
                  <Box
                    component="video"
                    src={previewUrl}
                    controls
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                    }}
                  />
                ) : (
                  <CardMedia
                    component="img"
                    image={previewUrl}
                    alt={config.title}
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                )
              ) : currentUrl ? (
                isVideo ? (
                  <Box
                    component="video"
                    src={currentUrl}
                    controls
                    preload="metadata"
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                    }}
                  />
                ) : (
                  <CardMedia
                    component="img"
                    image={currentUrl}
                    alt={config.title}
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                )
              ) : (
                <Stack
                  alignItems="center"
                  spacing={1}
                >
                  {isVideo ? (
                    <VideoLibrary
                      sx={{
                        fontSize: 55,
                        color: "#BDAA91",
                      }}
                    />
                  ) : (
                    <Person
                      sx={{
                        fontSize: 55,
                        color: "#BDAA91",
                      }}
                    />
                  )}

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    No media uploaded
                  </Typography>
                </Stack>
              )}
            </Box>

            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
              mb={1}
            >
              {isVideo
                ? "MP4, WEBM or MOV — Maximum 100 MB"
                : "JPG, PNG or WEBP — Maximum 10 MB"}
            </Typography>

            <input
              ref={(element) => {
                inputRefs.current[mediaType] = element;
              }}
              type="file"
              accept={config.accept}
              hidden
              onChange={(event) =>
                handleSelectFile(mediaType, event)
              }
            />

            {selected && (
              <Alert
                severity="info"
                sx={{ mb: 1 }}
              >
                Selected: {selected.file.name}
              </Alert>
            )}

            {isUploading && (
              <Box mb={2}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  mb={0.5}
                >
                  <Typography variant="caption">
                    Uploading...
                  </Typography>

                  <Typography
                    variant="caption"
                    fontWeight={800}
                  >
                    {progress}%
                  </Typography>
                </Stack>

                <LinearProgress
                  variant="determinate"
                  value={progress}
                />
              </Box>
            )}

            <Stack spacing={1}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={
                  currentUrl ? <Edit /> : <CloudUpload />
                }
                disabled={
                  Boolean(uploadingType || deletingType)
                }
                onClick={() =>
                  inputRefs.current[mediaType]?.click()
                }
                sx={{
                  borderColor: "#650F22",
                  color: "#650F22",
                  fontWeight: 700,
                }}
              >
                {currentUrl ? "Choose / Replace" : "Select File"}
              </Button>

              {selected && (
                <>
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={
                      isUploading ? (
                        <CircularProgress
                          size={18}
                          color="inherit"
                        />
                      ) : (
                        <CloudUpload />
                      )
                    }
                    disabled={
                      Boolean(uploadingType || deletingType)
                    }
                    onClick={() => handleUpload(mediaType)}
                    sx={{
                      bgcolor: "#650F22",
                      fontWeight: 800,
                      "&:hover": {
                        bgcolor: "#4A0B19",
                      },
                    }}
                  >
                    {isUploading ? "Uploading..." : "Upload Media"}
                  </Button>

                  <Button
                    color="inherit"
                    disabled={
                      Boolean(uploadingType || deletingType)
                    }
                    onClick={() =>
                      cancelSelectedFile(mediaType)
                    }
                  >
                    Cancel Selection
                  </Button>
                </>
              )}

              {currentUrl && !selected && (
                <Button
                  fullWidth
                  color="error"
                  variant="outlined"
                  startIcon={
                    isDeleting ? (
                      <CircularProgress size={18} />
                    ) : (
                      <Delete />
                    )
                  }
                  disabled={
                    Boolean(uploadingType || deletingType)
                  }
                  onClick={() => handleDelete(mediaType)}
                >
                  {isDeleting ? "Deleting..." : "Delete Media"}
                </Button>
              )}
            </Stack>

            {currentUrl && !selected && (
              <Stack
                direction="row"
                alignItems="center"
                spacing={0.5}
                mt={2}
              >
                <CheckCircle
                  color="success"
                  fontSize="small"
                />

                <Typography
                  variant="caption"
                  color="success.main"
                  fontWeight={700}
                >
                  Uploaded to Cloudinary
                </Typography>
              </Stack>
            )}
          </Box>
        </Card>
      </Grid>
    );
  };

  // ===================================================
  // MAIN UI
  // ===================================================

  return (
    <Stack spacing={3}>
      <Box>
        <Typography
          variant="h5"
          fontWeight={800}
          sx={{
            color: "#650F22",
            mb: 1,
          }}
        >
          Wedding Couple Media Manager
        </Typography>

        <Typography color="text.secondary">
          Manage groom photo, bride photo, and one
          shared couple video for this wedding project.
        </Typography>
      </Box>

      {error && (
        <Alert
          severity="error"
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      {success && (
        <Alert
          severity="success"
          icon={<CheckCircle />}
          onClose={() => setSuccess("")}
        >
          {success}
        </Alert>
      )}

      {loading ? (
        <Box
          display="flex"
          justifyContent="center"
          py={5}
        >
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={2}>
          {Object.keys(MEDIA_CONFIG).map((mediaType) =>
            renderMediaCard(mediaType)
          )}
        </Grid>
      )}

      <Alert severity="info">
        រូបកូនកំលោះ រូបកូនក្រមុំ និងវីដេអូគូស្វាមីភរិយា
        ត្រូវបានរក្សាទុកដោយឡែកពី Wedding Photo Gallery។
      </Alert>
    </Stack>
  );
};

export default ProjectMediaManager;
