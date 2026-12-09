
import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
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
  AddPhotoAlternate,
  Delete,
  CloudUpload,
  Image as ImageIcon,
  CheckCircle,
} from "@mui/icons-material";

import api from "../api";

// =====================================================
// CONFIGURATION
// =====================================================

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const UPLOAD_TIMEOUT = 300000;
const REQUEST_TIMEOUT = 180000;

// =====================================================
// HELPERS
// =====================================================

const revokePreviewUrls = (items = []) => {
  items.forEach((item) => {
    if (item?.previewUrl) {
      URL.revokeObjectURL(item.previewUrl);
    }
  });
};

// =====================================================
// IMAGE URL NORMALIZATION
// =====================================================

const getImageUrl = (image) => {
  if (!image) return "";

  if (typeof image === "string") {
    return image.trim();
  }

  if (typeof image !== "object") {
    return "";
  }

  const url =
    image.image_url ||
    image.secure_url ||
    image.url ||
    image.file_url ||
    image.public_url ||
    image.src ||
    image.path ||
    "";

  return typeof url === "string" ? url.trim() : "";
};

// =====================================================
// NORMALIZE IMAGE RESPONSE
// =====================================================

const normalizeImages = (responseData) => {
  if (Array.isArray(responseData)) {
    return responseData;
  }

  const data = responseData?.data || {};

  const images =
    responseData?.images ||
    responseData?.gallery ||
    responseData?.project_images ||
    data?.images ||
    data?.gallery ||
    data?.project_images ||
    [];

  if (!Array.isArray(images)) {
    return [];
  }

  return images
    .filter((image) => Boolean(getImageUrl(image)))
    .map((image, index) => {
      if (typeof image === "string") {
        return {
          image_url: image,
          public_id: `image-${index}`,
          sort_order: index,
        };
      }

      return {
        ...image,
        image_url: getImageUrl(image),
        public_id:
          image.public_id ||
          image.id ||
          `image-${index}`,
        sort_order:
          image.sort_order ?? index,
      };
    });
};

// =====================================================
// COMPONENT
// =====================================================

const ProjectImageManager = ({ projectId }) => {
  const fileInputRef = useRef(null);

  const selectedFilesRef = useRef([]);

  const uploadingRef = useRef(false);

  const imagesRequestRef = useRef(null);

  const imagesRequestIdRef = useRef(0);

  const currentProjectIdRef = useRef(projectId);

  const [images, setImages] = useState([]);

  const [selectedFiles, setSelectedFiles] = useState([]);

  const [loading, setLoading] = useState(false);

  const [uploading, setUploading] = useState(false);

  const [uploadProgress, setUploadProgress] = useState({
    current: 0,
    total: 0,
    percent: 0,
    fileName: "",
  });

  const [deletingId, setDeletingId] = useState("");

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  // =====================================================
  // SYNC REFS
  // =====================================================

  selectedFilesRef.current = selectedFiles;

  // =====================================================
  // LOAD PROJECT IMAGES
  // =====================================================

  const fetchImages = useCallback(async () => {
    if (!projectId) {
      setImages([]);
      setLoading(false);
      return false;
    }

    if (imagesRequestRef.current) {
      imagesRequestRef.current.abort();
      imagesRequestRef.current = null;
    }

    const controller = new AbortController();

    const requestId = ++imagesRequestIdRef.current;

    imagesRequestRef.current = controller;

    setLoading(true);

    try {
      console.log("[PROJECT IMAGES LOAD START]", {
        projectId,
        requestId,
      });

      const response = await api.get(
        `/projects/${encodeURIComponent(projectId)}/images`,
        {
          signal: controller.signal,
          timeout: REQUEST_TIMEOUT,
        }
      );

      if (
        controller.signal.aborted ||
        requestId !== imagesRequestIdRef.current ||
        String(currentProjectIdRef.current) !== String(projectId)
      ) {
        return false;
      }

      const receivedImages = normalizeImages(
        response.data
      );

      console.log(
        "[PROJECT IMAGE DATA STRUCTURE]",
        JSON.stringify(receivedImages, null, 2)
      );

      setImages(receivedImages);

      setError("");

      console.log("[PROJECT IMAGES LOAD SUCCESS]", {
        projectId,
        total: receivedImages.length,
      });

      return true;
    } catch (err) {
      if (
        err?.code === "ERR_CANCELED" ||
        err?.name === "CanceledError" ||
        controller.signal.aborted
      ) {
        console.log("[PROJECT IMAGES LOAD CANCELED]", {
          projectId,
          requestId,
        });

        return false;
      }

      if (
        requestId === imagesRequestIdRef.current &&
        String(currentProjectIdRef.current) === String(projectId)
      ) {
        console.error("[PROJECT IMAGES LOAD ERROR]", {
          projectId,
          status: err.response?.status,
          detail: err.response?.data?.detail,
          message: err.message,
        });

        setError(
          err.response?.data?.detail ||
          err.message ||
          "Unable to load project images."
        );
      }

      return false;
    } finally {
      if (requestId === imagesRequestIdRef.current) {
        setLoading(false);

        if (imagesRequestRef.current === controller) {
          imagesRequestRef.current = null;
        }
      }
    }
  }, [projectId]);

  // =====================================================
  // PROJECT CHANGE + INITIAL LOAD
  // =====================================================

  useEffect(() => {
    currentProjectIdRef.current = projectId;

    if (imagesRequestRef.current) {
      imagesRequestRef.current.abort();
      imagesRequestRef.current = null;
    }

    imagesRequestIdRef.current += 1;

    setImages([]);

    setLoading(false);

    setError("");

    setSuccess("");

    setDeletingId("");

    revokePreviewUrls(selectedFilesRef.current);

    selectedFilesRef.current = [];

    setSelectedFiles([]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (projectId) {
      fetchImages();
    }

    return () => {
      if (imagesRequestRef.current) {
        imagesRequestRef.current.abort();
        imagesRequestRef.current = null;
      }

      imagesRequestIdRef.current += 1;
    };
  }, [projectId, fetchImages]);

  // =====================================================
  // FINAL CLEANUP
  // =====================================================

  useEffect(() => {
    return () => {
      if (imagesRequestRef.current) {
        imagesRequestRef.current.abort();
      }

      revokePreviewUrls(selectedFilesRef.current);
    };
  }, []);

  // =====================================================
  // SELECT FILES
  // =====================================================

  const handleSelectFiles = (event) => {
    const files = Array.from(event.target.files || []);

    console.log("[IMAGE FILES SELECTED]", {
      projectId,
      total: files.length,
      files: files.map((file) => ({
        name: file.name,
        type: file.type,
        size: file.size,
      })),
    });

    setError("");

    setSuccess("");

    const validFiles = [];

    const rejectedFiles = [];

    files.forEach((file) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        rejectedFiles.push(
          `${file.name}: Unsupported image format.`
        );
        return;
      }

      if (file.size === 0) {
        rejectedFiles.push(
          `${file.name}: File is empty.`
        );
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        rejectedFiles.push(
          `${file.name}: File exceeds 10 MB.`
        );
        return;
      }

      const uniqueId =
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;

      validFiles.push({
        file,
        previewUrl: URL.createObjectURL(file),
        id: `${file.name}-${file.lastModified}-${uniqueId}`,
      });
    });

    if (rejectedFiles.length > 0) {
      setError(rejectedFiles.join(" | "));
    }

    setSelectedFiles((previous) => [
      ...previous,
      ...validFiles,
    ]);

    event.target.value = "";
  };

  // =====================================================
  // REMOVE SELECTED FILE
  // =====================================================

  const removeSelectedFile = (id) => {
    const target = selectedFilesRef.current.find(
      (item) => item.id === id
    );

    if (target?.previewUrl) {
      URL.revokeObjectURL(target.previewUrl);
    }

    setSelectedFiles((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  // =====================================================
  // UPLOAD FILES
  // =====================================================

  const handleUpload = async () => {
    const uploadProjectId = projectId;

    if (uploadingRef.current) {
      return;
    }

    if (!uploadProjectId) {
      setError(
        "Please save the wedding project before uploading images."
      );
      return;
    }

    const filesToUpload = [
      ...selectedFilesRef.current,
    ];

    if (filesToUpload.length === 0) {
      setError("Please select at least one image.");
      return;
    }

    uploadingRef.current = true;

    setUploading(true);

    setError("");

    setSuccess("");

    const successfulItems = [];

    const failedItems = [];

    setUploadProgress({
      current: 0,
      total: filesToUpload.length,
      percent: 0,
      fileName: "",
    });

    console.log("[UPLOAD PROCESS START]", {
      projectId: uploadProjectId,
      total: filesToUpload.length,
    });

    try {
      for (
        let index = 0;
        index < filesToUpload.length;
        index++
      ) {
        if (
          String(currentProjectIdRef.current) !==
          String(uploadProjectId)
        ) {
          console.warn("[UPLOAD STOPPED] Project changed.");
          break;
        }

        const item = filesToUpload[index];

        const formData = new FormData();

        formData.append("file", item.file);

        setUploadProgress({
          current: index + 1,
          total: filesToUpload.length,
          percent: Math.round(
            (index / filesToUpload.length) * 100
          ),
          fileName: item.file.name,
        });

        try {
          const response = await api.post(
            `/projects/${encodeURIComponent(uploadProjectId)}/images`,
            formData,
            {
              timeout: UPLOAD_TIMEOUT,

              onUploadProgress: (event) => {
                if (!event.total) return;

                const filePercent = Math.round(
                  (event.loaded * 100) / event.total
                );

                const overallPercent = Math.round(
                  (
                    index * 100 +
                    filePercent
                  ) / filesToUpload.length
                );

                setUploadProgress({
                  current: index + 1,
                  total: filesToUpload.length,
                  percent: Math.min(
                    overallPercent,
                    99
                  ),
                  fileName: item.file.name,
                });
              },
            }
          );

          if (
            response.status < 200 ||
            response.status >= 300
          ) {
            throw new Error(
              "The server did not confirm the upload."
            );
          }

          successfulItems.push(item);

          console.log("[UPLOAD SUCCESS]", {
            projectId: uploadProjectId,
            fileName: item.file.name,
            response: response.data,
          });
        } catch (err) {
          const message =
            err.response?.data?.detail ||
            err.response?.data?.message ||
            err.message ||
            "Upload failed.";

          console.error("[UPLOAD FAILED]", {
            projectId: uploadProjectId,
            fileName: item.file.name,
            status: err.response?.status,
            response: err.response?.data,
            message,
          });

          failedItems.push({
            ...item,
            message,
          });
        }
      }

      successfulItems.forEach((item) => {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });

      const failedIds = new Set(
        failedItems.map((item) => item.id)
      );

      if (
        String(currentProjectIdRef.current) ===
        String(uploadProjectId)
      ) {
        setSelectedFiles((previous) =>
          previous.filter((item) =>
            failedIds.has(item.id)
          )
        );
      }

      let reloadSuccess = true;

      if (
        successfulItems.length > 0 &&
        String(currentProjectIdRef.current) ===
          String(uploadProjectId)
      ) {
        reloadSuccess = await fetchImages();
      }

      if (
        String(currentProjectIdRef.current) ===
        String(uploadProjectId)
      ) {
        if (failedItems.length > 0) {
          const failureMessages = failedItems
            .map(
              (item) =>
                `${item.file.name}: ${item.message}`
            )
            .join(" | ");

          setError(
            `${successfulItems.length} uploaded successfully. ` +
            `${failedItems.length} failed. ${failureMessages}`
          );
        } else if (
          successfulItems.length > 0 &&
          reloadSuccess
        ) {
          setSuccess(
            `Success! ${successfulItems.length} image(s) uploaded successfully.`
          );
        } else if (
          successfulItems.length > 0 &&
          !reloadSuccess
        ) {
          setError(
            "Upload succeeded, but the gallery could not be refreshed. Please reload the gallery."
          );
        } else {
          setError(
            "No images were uploaded. Please try again."
          );
        }

        setUploadProgress({
          current: filesToUpload.length,
          total: filesToUpload.length,
          percent: 100,
          fileName: "",
        });
      }

      console.log("[UPLOAD PROCESS FINISHED]", {
        projectId: uploadProjectId,
        uploaded: successfulItems.length,
        failed: failedItems.length,
      });
    } catch (err) {
      console.error("[UPLOAD PROCESS ERROR]", err);

      if (
        String(currentProjectIdRef.current) ===
        String(uploadProjectId)
      ) {
        setError(
          err.response?.data?.detail ||
          err.message ||
          "An unexpected upload error occurred."
        );
      }
    } finally {
      uploadingRef.current = false;

      setUploading(false);

      console.log("[UPLOAD PROCESS RELEASED]", {
        projectId: uploadProjectId,
      });
    }
  };

  // =====================================================
  // DELETE SAVED IMAGE
  // =====================================================

  const handleDelete = async (image) => {
    const deleteProjectId = projectId;

    if (!image.public_id) {
      setError("Image public ID is missing.");
      return;
    }

    if (!deleteProjectId) {
      setError("Wedding project ID is missing.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this image?"
    );

    if (!confirmed) return;

    setDeletingId(image.public_id);

    setError("");

    setSuccess("");

    try {
      console.log("[DELETE IMAGE START]", {
        projectId: deleteProjectId,
        publicId: image.public_id,
      });

      await api.delete(
        `/projects/${encodeURIComponent(deleteProjectId)}/images/${encodeURIComponent(
          image.public_id
        )}`,
        {
          timeout: REQUEST_TIMEOUT,
        }
      );

      if (
        String(currentProjectIdRef.current) !==
        String(deleteProjectId)
      ) {
        return;
      }

      setImages((previous) =>
        previous.filter(
          (item) =>
            item.public_id !== image.public_id
        )
      );

      setSuccess("Image deleted successfully.");

      console.log("[DELETE IMAGE SUCCESS]", {
        projectId: deleteProjectId,
        publicId: image.public_id,
      });
    } catch (err) {
      console.error("[DELETE IMAGE ERROR]", {
        projectId: deleteProjectId,
        publicId: image.public_id,
        status: err.response?.status,
        detail: err.response?.data?.detail,
        message: err.message,
      });

      if (
        String(currentProjectIdRef.current) ===
        String(deleteProjectId)
      ) {
        setError(
          err.response?.data?.detail ||
          err.message ||
          "Unable to delete image."
        );
      }
    } finally {
      if (
        String(currentProjectIdRef.current) ===
        String(deleteProjectId)
      ) {
        setDeletingId("");
      }
    }
  };

  // =====================================================
  // PROJECT NOT SAVED
  // =====================================================

  if (!projectId) {
    return (
      <Alert severity="info">
        Please save the wedding project first.
        Then you can upload wedding photos.
      </Alert>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <Stack spacing={3}>
      {/* HEADER */}

      <Box>
        <Typography
          variant="h5"
          fontWeight={800}
          sx={{
            color: "#650F22",
            mb: 1,
          }}
        >
          Wedding Photo Gallery
        </Typography>

        <Typography color="text.secondary">
          Upload and manage all wedding photos
          for this wedding invitation in one place.
        </Typography>
      </Box>

      {/* ALERTS */}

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

      {/* UPLOAD AREA */}

      <Card
        variant="outlined"
        sx={{
          p: 3,
          border: "2px dashed #D4AF37",
          borderRadius: 3,
          textAlign: "center",
          background: "#FFFBF5",
        }}
      >
        <AddPhotoAlternate
          sx={{
            fontSize: 60,
            color: "#B58A36",
            mb: 1,
          }}
        />

        <Typography
          variant="h6"
          fontWeight={800}
          color="#650F22"
          mb={1}
        >
          Upload Wedding Photos
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          mb={2}
        >
          Select multiple wedding photos.
          JPG, PNG, WEBP or GIF.
          Maximum 10 MB per image.
        </Typography>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          hidden
          onChange={handleSelectFiles}
        />

        <Button
          type="button"
          variant="outlined"
          startIcon={<AddPhotoAlternate />}
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          sx={{
            borderColor: "#650F22",
            color: "#650F22",
            "&:hover": {
              borderColor: "#4A0B19",
              background: "#F8EDEF",
            },
          }}
        >
          Select Photos
        </Button>
      </Card>

      {/* SELECTED FILE PREVIEW */}

      {selectedFiles.length > 0 && (
        <Box>
          <Typography
            fontWeight={800}
            color="#650F22"
            mb={2}
          >
            Selected Photos ({selectedFiles.length})
          </Typography>

          <Grid container spacing={2}>
            {selectedFiles.map((item) => (
              <Grid
                item
                xs={6}
                sm={4}
                md={3}
                key={item.id}
              >
                <Card
                  sx={{
                    position: "relative",
                    borderRadius: 2,
                    overflow: "hidden",
                  }}
                >
                  <CardMedia
                    component="img"
                    height="150"
                    image={item.previewUrl}
                    alt={item.file.name}
                    sx={{
                      objectFit: "cover",
                    }}
                  />

                  <IconButton
                    type="button"
                    size="small"
                    onClick={() =>
                      removeSelectedFile(item.id)
                    }
                    disabled={uploading}
                    sx={{
                      position: "absolute",
                      top: 5,
                      right: 5,
                      bgcolor: "white",
                      "&:hover": {
                        bgcolor: "#FFE5E5",
                      },
                    }}
                  >
                    <Delete color="error" />
                  </IconButton>

                  <Box p={1}>
                    <Typography
                      variant="caption"
                      noWrap
                      display="block"
                    >
                      {item.file.name}
                    </Typography>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      {(
                        item.file.size /
                        1024 /
                        1024
                      ).toFixed(2)} MB
                    </Typography>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* UPLOAD PROGRESS */}

          {uploading && (
            <Box mt={3}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                mb={1}
              >
                <Typography
                  fontWeight={700}
                  color="#650F22"
                >
                  Uploading...
                </Typography>

                <Typography
                  fontWeight={800}
                  color="#650F22"
                >
                  {uploadProgress.percent}%
                </Typography>
              </Stack>

              <LinearProgress
                variant="determinate"
                value={uploadProgress.percent}
                sx={{
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: "#EADBD0",
                  "& .MuiLinearProgress-bar": {
                    backgroundColor: "#650F22",
                    borderRadius: 5,
                  },
                }}
              />

              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
                mt={1}
              >
                File {uploadProgress.current} of{" "}
                {uploadProgress.total}
                {uploadProgress.fileName
                  ? ` — ${uploadProgress.fileName}`
                  : ""}
              </Typography>
            </Box>
          )}

          {/* UPLOAD BUTTON */}

          <Button
            fullWidth
            type="button"
            variant="contained"
            startIcon={
              uploading ? (
                <CircularProgress
                  size={18}
                  color="inherit"
                />
              ) : (
                <CloudUpload />
              )
            }
            disabled={
              uploading ||
              selectedFiles.length === 0
            }
            onClick={handleUpload}
            sx={{
              mt: 2,
              py: 1.5,
              fontWeight: 800,
              fontSize: "15px",
              bgcolor: "#650F22",
              color: "#FFFFFF",
              borderRadius: 2,
              "&:hover": {
                bgcolor: "#4A0B19",
              },
              "&.Mui-disabled": {
                bgcolor: "#BCA6AA",
                color: "#FFFFFF",
              },
            }}
          >
            {uploading
              ? "Uploading..."
              : `Upload ${selectedFiles.length} Photo(s)`}
          </Button>
        </Box>
      )}

      {/* SAVED PHOTOS */}

      <Box>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          mb={2}
        >
          <Box>
            <Typography
              fontWeight={800}
              color="#650F22"
            >
              All Wedding Photos
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
            >
              All uploaded photos are stored together.
            </Typography>
          </Box>

          <Typography
            color="text.secondary"
            variant="body2"
            fontWeight={700}
          >
            {images.length} photo(s)
          </Typography>
        </Stack>

        {loading ? (
          <Box
            display="flex"
            justifyContent="center"
            py={5}
          >
            <CircularProgress />
          </Box>
        ) : images.length === 0 ? (
          <Box
            sx={{
              textAlign: "center",
              py: 5,
              border: "1px dashed #D8C7B2",
              borderRadius: 3,
            }}
          >
            <ImageIcon
              sx={{
                fontSize: 50,
                color: "#BDAA91",
              }}
            />

            <Typography color="text.secondary">
              No wedding photos uploaded yet.
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Select photos above to get started.
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={2}>
            {images.map((image, index) => {
              const imageUrl = getImageUrl(image);

              return (
                <Grid
                  item
                  xs={6}
                  sm={4}
                  md={3}
                  key={
                    image.public_id ||
                    image.id ||
                    index
                  }
                >
                  <Card
                    sx={{
                      borderRadius: 2,
                      overflow: "hidden",
                    }}
                  >
                    {imageUrl ? (
                      <CardMedia
                        component="img"
                        image={imageUrl}
                        alt="Wedding photo"
                        height="160"
                        sx={{
                          objectFit: "cover",
                          backgroundColor: "#F5EFE7",
                        }}
                        onError={() => {
                          console.error(
                            "[PROJECT IMAGE LOAD FAILED]",
                            {
                              public_id: image.public_id,
                              imageUrl,
                              image,
                            }
                          );
                        }}
                      />
                    ) : (
                      <Box
                        sx={{
                          height: 160,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: "#F5EFE7",
                        }}
                      >
                        <ImageIcon
                          sx={{
                            fontSize: 45,
                            color: "#BDAA91",
                          }}
                        />
                      </Box>
                    )}

                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      px={1}
                      py={0.5}
                    >
                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Photo #
                        {Number(image.sort_order || 0) + 1}
                      </Typography>

                      <IconButton
                        type="button"
                        color="error"
                        size="small"
                        onClick={() =>
                          handleDelete(image)
                        }
                        disabled={
                          deletingId === image.public_id ||
                          uploading
                        }
                      >
                        {deletingId === image.public_id ? (
                          <CircularProgress size={18} />
                        ) : (
                          <Delete />
                        )}
                      </IconButton>
                    </Stack>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Box>
    </Stack>
  );
};

export default ProjectImageManager;
