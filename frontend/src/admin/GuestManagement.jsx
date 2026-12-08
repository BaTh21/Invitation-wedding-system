
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import {
  Add,
  ArrowBack,
  Close,
  ContentCopy,
  Delete,
  Download,
  Edit,
  Groups,
  Person,
  Refresh,
  Search,
  QrCode2,
} from "@mui/icons-material";

import { QRCodeCanvas } from "qrcode.react";

import {
  useParams,
  useNavigate,
} from "react-router-dom";

import api from "../api";

// ======================================================
// KHMER ROYAL COLORS
// ======================================================

const COLORS = {
  background: "#2B101B",
  backgroundDark: "#1A0911",
  burgundy: "#650F22",
  primary: "#8B1735",
  gold: "#D4AF37",
  goldLight: "#E8C77A",
  text: "#3B2530",
  muted: "#82717A",
  border: "#E8D9C5",
  cream: "#FFFDF8",
};

// ======================================================
// INITIAL FORM
// ======================================================

const INITIAL_FORM = {
  name: "",
  phone: "",
  email: "",
  group_name: "",
  invitation_type: "individual",
  max_guests: 1,
  invitation_title: "",
};

// ======================================================
// HELPER FUNCTIONS
// ======================================================

function getInvitationUrl(guest, weddingSlug) {
  if (!guest) return "";

  const invitationUrl = guest.invitation_url;

  if (invitationUrl) {
    if (
      invitationUrl.startsWith("http://") ||
      invitationUrl.startsWith("https://")
    ) {
      return invitationUrl;
    }

    return `${window.location.origin}${
      invitationUrl.startsWith("/")
        ? invitationUrl
        : `/${invitationUrl}`
    }`;
  }

  if (guest.invitation_token && weddingSlug) {
    return (
      `${window.location.origin}/w/` +
      `${weddingSlug}?token=${encodeURIComponent(
        guest.invitation_token
      )}`
    );
  }

  return "";
}

function getGuestInitial(name) {
  return name?.trim()?.charAt(0)?.toUpperCase() || "?";
}

// ======================================================
// MAIN COMPONENT
// ======================================================

export default function GuestManagement({
  weddingId: weddingIdProp,
}) {
  const params = useParams();
  const navigate = useNavigate();

  const weddingId =
    weddingIdProp ||
    params.weddingId ||
    params.projectId ||
    params.id;

  // ----------------------------------------------------
  // NAVIGATION
  // ----------------------------------------------------

  const handleBackToProject = () => {
    navigate(-1);
  };

  // ----------------------------------------------------
  // STATES
  // ----------------------------------------------------

  const [guests, setGuests] = useState([]);
  const [weddingSlug, setWeddingSlug] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [selectedGuest, setSelectedGuest] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const qrCanvasRef = useRef(null);

  // ----------------------------------------------------
  // NOTIFICATION
  // ----------------------------------------------------

  const showMessage = useCallback(
    (message, severity = "success") => {
      setSnackbar({
        open: true,
        message,
        severity,
      });
    },
    []
  );

  // ----------------------------------------------------
  // LOAD GUESTS
  // ----------------------------------------------------

  const loadGuests = useCallback(async () => {
    if (!weddingId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const response = await api.get("/guests", {
        params: {
          wedding_id: weddingId,
        },
      });

      const data = response.data;

      const guestList = Array.isArray(data)
        ? data
        : data?.guests || [];

      setGuests(guestList);

      if (data?.wedding_slug) {
        setWeddingSlug(data.wedding_slug);
      }
    } catch (error) {
      console.error("Load guests error:", error);

      showMessage(
        error.response?.data?.detail ||
          "មិនអាចទាញយកបញ្ជីភ្ញៀវបានទេ",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [weddingId, showMessage]);

  useEffect(() => {
    loadGuests();
  }, [loadGuests]);

  // ----------------------------------------------------
  // FILTER GUESTS
  // ----------------------------------------------------

  const filteredGuests = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return guests;

    return guests.filter((guest) => {
      return (
        guest.name?.toLowerCase().includes(keyword) ||
        guest.phone?.toLowerCase().includes(keyword) ||
        guest.email?.toLowerCase().includes(keyword) ||
        guest.group_name?.toLowerCase().includes(keyword)
      );
    });
  }, [guests, search]);

  // ----------------------------------------------------
  // SUMMARY
  // ----------------------------------------------------

  const totalGuests = guests.length;

  const individualCount = guests.filter(
    (guest) => guest.invitation_type === "individual"
  ).length;

  const familyCount = guests.filter(
    (guest) => guest.invitation_type === "family"
  ).length;

  // ----------------------------------------------------
  // OPEN ADD FORM
  // ----------------------------------------------------

  const handleOpenAdd = () => {
    setEditingGuest(null);
    setForm({ ...INITIAL_FORM });
    setFormOpen(true);
  };

  // ----------------------------------------------------
  // OPEN EDIT FORM
  // ----------------------------------------------------

  const handleOpenEdit = (guest) => {
    setEditingGuest(guest);

    setForm({
      name: guest.name || "",
      phone: guest.phone || "",
      email: guest.email || "",
      group_name: guest.group_name || "",
      invitation_type: guest.invitation_type || "individual",
      max_guests: guest.max_guests || 1,
      invitation_title: guest.invitation_title || "",
    });

    setFormOpen(true);
  };

  // ----------------------------------------------------
  // CLOSE FORM
  // ----------------------------------------------------

  const handleCloseForm = () => {
    if (saving) return;

    setFormOpen(false);
    setEditingGuest(null);
    setForm({ ...INITIAL_FORM });
  };

  // ----------------------------------------------------
  // FORM INPUT
  // ----------------------------------------------------

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => {
      const next = {
        ...previous,
        [name]: value,
      };

      if (
        name === "invitation_type" &&
        value === "individual"
      ) {
        next.max_guests = 1;
      }

      return next;
    });
  };

  // ----------------------------------------------------
  // SAVE GUEST
  // ----------------------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!weddingId) {
      showMessage(
        "មិនមាន Wedding Project ID ទេ",
        "error"
      );
      return;
    }

    if (!form.name.trim()) {
      showMessage(
        "សូមបញ្ចូលឈ្មោះភ្ញៀវ",
        "warning"
      );
      return;
    }

    const maxGuests =
      form.invitation_type === "individual"
        ? 1
        : Number(form.max_guests);

    if (
      !Number.isInteger(maxGuests) ||
      maxGuests < 1 ||
      maxGuests > 1000
    ) {
      showMessage(
        "ចំនួនភ្ញៀវត្រូវតែចាប់ពី 1 ដល់ 1000",
        "warning"
      );
      return;
    }

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
      group_name: form.group_name.trim() || null,
      invitation_type: form.invitation_type,
      max_guests: maxGuests,
      invitation_title: form.invitation_title.trim() || null,
    };

    try {
      setSaving(true);

      if (editingGuest) {
        await api.put(
          `/guests/${editingGuest.id}`,
          payload,
          {
            params: {
              wedding_id: weddingId,
            },
          }
        );

        showMessage("កែប្រែព័ត៌មានភ្ញៀវជោគជ័យ");
      } else {
        const response = await api.post(
          "/guests",
          payload,
          {
            params: {
              wedding_id: weddingId,
            },
          }
        );

        const createdGuest = response.data?.guest;

        if (response.data?.project?.slug) {
          setWeddingSlug(response.data.project.slug);
        }

        if (createdGuest) {
          setSelectedGuest(createdGuest);
        }

        showMessage(
          "បង្កើតភ្ញៀវ និង Invitation Link ជោគជ័យ"
        );
      }

      setFormOpen(false);
      setEditingGuest(null);
      setForm({ ...INITIAL_FORM });

      await loadGuests();
    } catch (error) {
      console.error("Save guest error:", error);

      showMessage(
        error.response?.data?.detail ||
          "មិនអាចរក្សាទុកព័ត៌មានភ្ញៀវបានទេ",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  // ----------------------------------------------------
  // DELETE GUEST
  // ----------------------------------------------------

  const handleDelete = async (guest) => {
    const confirmed = window.confirm(
      `តើអ្នកចង់លុបភ្ញៀវ "${guest.name}" មែនទេ?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/guests/${guest.id}`, {
        params: {
          wedding_id: weddingId,
        },
      });

      setGuests((previous) =>
        previous.filter(
          (item) => item.id !== guest.id
        )
      );

      if (selectedGuest?.id === guest.id) {
        setSelectedGuest(null);
      }

      showMessage("លុបភ្ញៀវជោគជ័យ");
    } catch (error) {
      console.error("Delete guest error:", error);

      showMessage(
        error.response?.data?.detail ||
          "មិនអាចលុបភ្ញៀវបានទេ",
        "error"
      );
    }
  };

  // ----------------------------------------------------
  // COPY INVITATION LINK
  // ----------------------------------------------------

  const handleCopyLink = async (guest) => {
    const url = getInvitationUrl(
      guest,
      weddingSlug
    );

    if (!url) {
      showMessage(
        "មិនទាន់មាន Invitation URL សម្រាប់ភ្ញៀវនេះទេ",
        "warning"
      );
      return;
    }

    try {
      await navigator.clipboard.writeText(url);

      showMessage("បាន Copy Invitation Link ហើយ");
    } catch (error) {
      console.error("Copy link error:", error);

      showMessage(
        "មិនអាច Copy Link បានទេ",
        "error"
      );
    }
  };

  // ----------------------------------------------------
  // OPEN QR CODE
  // ----------------------------------------------------

  const handleOpenQR = (guest) => {
    setSelectedGuest(guest);
  };

  // ----------------------------------------------------
  // DOWNLOAD QR CODE
  // ----------------------------------------------------

  const handleDownloadQR = () => {
    const canvas = qrCanvasRef.current;

    if (!canvas) {
      showMessage(
        "មិនអាចបង្កើត QR Code បានទេ",
        "error"
      );
      return;
    }

    const url = canvas.toDataURL("image/png");

    const link = document.createElement("a");

    link.href = url;

    link.download =
      `wedding-invitation-${selectedGuest?.id || "guest"}.png`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    showMessage("បានទាញយក QR Code ជោគជ័យ");
  };

  // ----------------------------------------------------
  // CLOSE QR DIALOG
  // ----------------------------------------------------

  const handleCloseQR = () => {
    setSelectedGuest(null);
  };

  // ----------------------------------------------------
  // PROJECT ID CHECK
  // ----------------------------------------------------

  if (!weddingId) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          មិនមាន Wedding Project ID ទេ។
          សូមបើក Guest Management ពីក្នុង Wedding Project
          ដែលអ្នកបានជ្រើសរើស។
        </Alert>

        <Button
          startIcon={<ArrowBack />}
          onClick={handleBackToProject}
          sx={{
            mt: 2,
            color: COLORS.burgundy,
          }}
        >
          Back
        </Button>
      </Box>
    );
  }

  // ====================================================
  // RENDER
  // ====================================================

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 2, md: 3 },
        background: "#FAF7F2",
      }}
    >
      {/* ============================================= */}
      {/* HEADER */}
      {/* ============================================= */}

      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Typography
            variant="h5"
            fontWeight={800}
            sx={{ color: COLORS.burgundy }}
          >
            Guest Management
          </Typography>

          <Typography
            variant="body2"
            sx={{ color: COLORS.muted, mt: 0.5 }}
          >
            គ្រប់គ្រងបញ្ជីភ្ញៀវ និង Wedding Invitation
          </Typography>
        </Box>

        <Stack
          direction="row"
          spacing={1}
          flexWrap="wrap"
          useFlexGap
        >
          {/* BACK TO PROJECT */}

          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={handleBackToProject}
            sx={{
              borderColor: COLORS.gold,
              color: COLORS.burgundy,
              fontWeight: 700,
              "&:hover": {
                background: "#F5EBDD",
                borderColor: COLORS.burgundy,
              },
            }}
          >
            Back to Project
          </Button>

          {/* REFRESH */}

          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={loadGuests}
            sx={{
              borderColor: COLORS.gold,
              color: COLORS.burgundy,
            }}
          >
            Refresh
          </Button>

          {/* ADD GUEST */}

          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleOpenAdd}
            sx={{
              background: COLORS.burgundy,
              "&:hover": {
                background: COLORS.primary,
              },
              fontWeight: 700,
            }}
          >
            Add New Guest
          </Button>
        </Stack>
      </Stack>

      {/* ============================================= */}
      {/* SUMMARY CARDS */}
      {/* ============================================= */}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(3, 1fr)",
          },
          gap: 2,
          mb: 3,
        }}
      >
        <Card
          elevation={0}
          sx={{
            border: `1px solid ${COLORS.border}`,
            borderRadius: 3,
            background: COLORS.cream,
          }}
        >
          <CardContent>
            <Stack
              direction="row"
              alignItems="center"
              spacing={2}
            >
              <Avatar
                sx={{
                  background: COLORS.burgundy,
                  width: 48,
                  height: 48,
                }}
              >
                <Groups />
              </Avatar>

              <Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Total Guests
                </Typography>

                <Typography
                  variant="h4"
                  fontWeight={800}
                  color={COLORS.burgundy}
                >
                  {totalGuests}
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        <Card
          elevation={0}
          sx={{
            border: `1px solid ${COLORS.border}`,
            borderRadius: 3,
            background: COLORS.cream,
          }}
        >
          <CardContent>
            <Stack
              direction="row"
              alignItems="center"
              spacing={2}
            >
              <Avatar
                sx={{
                  background: "#A87928",
                  width: 48,
                  height: 48,
                }}
              >
                <Person />
              </Avatar>

              <Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Individual Invitations
                </Typography>

                <Typography
                  variant="h4"
                  fontWeight={800}
                  color={COLORS.burgundy}
                >
                  {individualCount}
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        <Card
          elevation={0}
          sx={{
            border: `1px solid ${COLORS.border}`,
            borderRadius: 3,
            background: COLORS.cream,
          }}
        >
          <CardContent>
            <Stack
              direction="row"
              alignItems="center"
              spacing={2}
            >
              <Avatar
                sx={{
                  background: "#496C52",
                  width: 48,
                  height: 48,
                }}
              >
                <Groups />
              </Avatar>

              <Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Family Invitations
                </Typography>

                <Typography
                  variant="h4"
                  fontWeight={800}
                  color={COLORS.burgundy}
                >
                  {familyCount}
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Box>

      {/* ============================================= */}
      {/* GUEST LIST */}
      {/* ============================================= */}

      <Paper
        elevation={0}
        sx={{
          border: `1px solid ${COLORS.border}`,
          borderRadius: 3,
          overflow: "hidden",
          background: COLORS.cream,
        }}
      >
        <Box
          sx={{
            p: 2.5,
            display: "flex",
            flexDirection: {
              xs: "column",
              sm: "row",
            },
            justifyContent: "space-between",
            alignItems: {
              xs: "stretch",
              sm: "center",
            },
            gap: 2,
          }}
        >
          <Box>
            <Typography
              variant="h6"
              fontWeight={800}
              color={COLORS.burgundy}
            >
              Wedding Guest List
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              បញ្ជីភ្ញៀវក្នុង Wedding Project នេះ
            </Typography>
          </Box>

          <TextField
            size="small"
            placeholder="ស្វែងរកឈ្មោះ លេខទូរស័ព្ទ..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            sx={{
              width: {
                xs: "100%",
                sm: 320,
              },
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        <Divider sx={{ borderColor: COLORS.border }} />

        {loading ? (
          <Box
            sx={{
              py: 8,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <CircularProgress
              sx={{ color: COLORS.burgundy }}
            />
          </Box>
        ) : filteredGuests.length === 0 ? (
          <Box
            sx={{
              py: 8,
              px: 2,
              textAlign: "center",
            }}
          >
            <Avatar
              sx={{
                width: 64,
                height: 64,
                mx: "auto",
                mb: 2,
                background: "#F1E6D7",
                color: COLORS.burgundy,
              }}
            >
              <Groups fontSize="large" />
            </Avatar>

            <Typography
              fontWeight={700}
              color={COLORS.burgundy}
            >
              {search
                ? "រកមិនឃើញភ្ញៀវទេ"
                : "មិនទាន់មានភ្ញៀវនៅឡើយទេ"}
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 1, mb: 2 }}
            >
              ចុច Add New Guest ដើម្បីបន្ថែមភ្ញៀវដំបូង
            </Typography>

            {!search && (
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={handleOpenAdd}
                sx={{
                  background: COLORS.burgundy,
                }}
              >
                Add First Guest
              </Button>
            )}
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow
                  sx={{
                    background: "#F5EBDD",
                  }}
                >
                  <TableCell sx={{ fontWeight: 800 }}>
                    Guest
                  </TableCell>

                  <TableCell sx={{ fontWeight: 800 }}>
                    Phone
                  </TableCell>

                  <TableCell sx={{ fontWeight: 800 }}>
                    Type
                  </TableCell>

                  <TableCell sx={{ fontWeight: 800 }}>
                    Max Guests
                  </TableCell>

                  <TableCell sx={{ fontWeight: 800 }}>
                    Invitation
                  </TableCell>

                  <TableCell
                    align="right"
                    sx={{ fontWeight: 800 }}
                  >
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {filteredGuests.map((guest) => {
                  const invitationUrl =
                    getInvitationUrl(
                      guest,
                      weddingSlug
                    );

                  return (
                    <TableRow
                      key={guest.id}
                      hover
                      sx={{
                        "&:last-child td": {
                          borderBottom: 0,
                        },
                      }}
                    >
                      <TableCell>
                        <Stack
                          direction="row"
                          spacing={1.5}
                          alignItems="center"
                        >
                          <Avatar
                            sx={{
                              background: COLORS.burgundy,
                              width: 38,
                              height: 38,
                              fontWeight: 700,
                            }}
                          >
                            {getGuestInitial(guest.name)}
                          </Avatar>

                          <Box>
                            <Typography
                              fontWeight={700}
                              color={COLORS.text}
                            >
                              {guest.name}
                            </Typography>

                            {guest.group_name && (
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {guest.group_name}
                              </Typography>
                            )}
                          </Box>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        {guest.phone || "-"}
                      </TableCell>

                      <TableCell>
                        <Chip
                          size="small"
                          icon={
                            guest.invitation_type === "family"
                              ? <Groups />
                              : <Person />
                          }
                          label={
                            guest.invitation_type === "family"
                              ? "Family"
                              : "Individual"
                          }
                          sx={{
                            background:
                              guest.invitation_type === "family"
                                ? "#E8F0E6"
                                : "#F5EBDD",
                            color: COLORS.burgundy,
                            fontWeight: 700,
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        {guest.max_guests || 1}
                      </TableCell>

                      <TableCell>
                        <Stack
                          direction="row"
                          spacing={0.5}
                          alignItems="center"
                        >
                          <Tooltip title="Show QR Code">
                            <IconButton
                              size="small"
                              onClick={() =>
                                handleOpenQR(guest)
                              }
                              sx={{
                                color: COLORS.burgundy,
                              }}
                            >
                              <QrCode2 />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Copy Invitation Link">
                            <IconButton
                              size="small"
                              disabled={!invitationUrl}
                              onClick={() =>
                                handleCopyLink(guest)
                              }
                              sx={{
                                color: COLORS.burgundy,
                              }}
                            >
                              <ContentCopy />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>

                      <TableCell align="right">
                        <Stack
                          direction="row"
                          justifyContent="flex-end"
                          spacing={0.5}
                        >
                          <Tooltip title="Edit Guest">
                            <IconButton
                              size="small"
                              onClick={() =>
                                handleOpenEdit(guest)
                              }
                              sx={{
                                color: "#A87928",
                              }}
                            >
                              <Edit />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Delete Guest">
                            <IconButton
                              size="small"
                              onClick={() =>
                                handleDelete(guest)
                              }
                              sx={{
                                color: "#B3261E",
                              }}
                            >
                              <Delete />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        <Divider sx={{ borderColor: COLORS.border }} />

        <Box
          sx={{
            px: 2.5,
            py: 1.5,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
          >
            Showing {filteredGuests.length} of {totalGuests} guests
          </Typography>
        </Box>
      </Paper>

      {/* ============================================= */}
      {/* ADD / EDIT GUEST DIALOG */}
      {/* ============================================= */}

      <Dialog
        open={formOpen}
        onClose={handleCloseForm}
        fullWidth
        maxWidth="sm"
      >
        <Box
          component="form"
          onSubmit={handleSubmit}
        >
          <DialogTitle
            sx={{
              background: COLORS.burgundy,
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Typography
                fontWeight={800}
                variant="h6"
              >
                {editingGuest
                  ? "Edit Guest"
                  : "Add New Guest"}
              </Typography>

              <Typography
                variant="caption"
                sx={{ color: COLORS.goldLight }}
              >
                Khmer Wedding Invitation Management
              </Typography>
            </Box>

            <IconButton
              onClick={handleCloseForm}
              disabled={saving}
              sx={{ color: "#FFFFFF" }}
            >
              <Close />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ pt: 3 }}>
            <Stack spacing={2.5} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                required
                label="Guest Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="ឧ. លី ណារិន"
              />

              <FormControl fullWidth>
                <InputLabel>
                  Invitation Type
                </InputLabel>

                <Select
                  name="invitation_type"
                  value={form.invitation_type}
                  label="Invitation Type"
                  onChange={handleChange}
                >
                  <MenuItem value="individual">
                    Individual - ភ្ញៀវម្នាក់
                  </MenuItem>

                  <MenuItem value="family">
                    Family - គ្រួសារ
                  </MenuItem>
                </Select>
              </FormControl>

              {form.invitation_type === "family" && (
                <TextField
                  fullWidth
                  required
                  type="number"
                  label="Maximum Guests"
                  name="max_guests"
                  value={form.max_guests}
                  onChange={handleChange}
                  inputProps={{
                    min: 1,
                    max: 1000,
                  }}
                  helperText="ចំនួនអ្នកអតិបរមាដែលអាចចូលរួមតាម Invitation នេះ"
                />
              )}

              {form.invitation_type === "individual" && (
                <Alert severity="info">
                  Individual Invitation កំណត់ចំនួនភ្ញៀវ
                  អតិបរមា 1 នាក់ដោយស្វ័យប្រវត្តិ។
                </Alert>
              )}

              <TextField
                fullWidth
                label="Phone Number"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="012 345 678"
              />

              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="guest@example.com"
              />

              <TextField
                fullWidth
                label="Group Name"
                name="group_name"
                value={form.group_name}
                onChange={handleChange}
                placeholder="ឧ. ខាងប្រុស / ខាងស្រី / មិត្តភក្តិ"
              />

              <TextField
                fullWidth
                label="Invitation Title"
                name="invitation_title"
                value={form.invitation_title}
                onChange={handleChange}
                placeholder="ឧ. ឯកឧត្តម / លោក / លោកស្រី"
                helperText="ចំណងជើង ឬគោរមងារដែលបង្ហាញលើសំបុត្រអញ្ជើញ"
              />
            </Stack>
          </DialogContent>

          <DialogActions
            sx={{
              px: 3,
              pb: 3,
            }}
          >
            <Button
              onClick={handleCloseForm}
              disabled={saving}
              color="inherit"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              startIcon={
                saving ? (
                  <CircularProgress
                    size={18}
                    color="inherit"
                  />
                ) : (
                  <Add />
                )
              }
              sx={{
                background: COLORS.burgundy,
                "&:hover": {
                  background: COLORS.primary,
                },
                minWidth: 140,
              }}
            >
              {saving
                ? "Saving..."
                : editingGuest
                  ? "Update Guest"
                  : "Create Invitation"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* ============================================= */}
      {/* QR CODE DIALOG */}
      {/* ============================================= */}

      <Dialog
        open={Boolean(selectedGuest)}
        onClose={handleCloseQR}
        fullWidth
        maxWidth="xs"
      >
        {selectedGuest && (
          <>
            <DialogTitle
              sx={{
                background: COLORS.burgundy,
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Box>
                <Typography
                  fontWeight={800}
                  variant="h6"
                >
                  Wedding Invitation
                </Typography>

                <Typography
                  variant="caption"
                  sx={{ color: COLORS.goldLight }}
                >
                  Personal Guest QR Code
                </Typography>
              </Box>

              <IconButton
                onClick={handleCloseQR}
                sx={{ color: "#FFFFFF" }}
              >
                <Close />
              </IconButton>
            </DialogTitle>

            <DialogContent>
              <Box
                sx={{
                  textAlign: "center",
                  py: 3,
                }}
              >
                <Typography
                  variant="h6"
                  fontWeight={800}
                  color={COLORS.burgundy}
                  mb={1}
                >
                  {selectedGuest.name}
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  mb={3}
                >
                  {selectedGuest.invitation_type === "family"
                    ? "Family Invitation"
                    : "Individual Invitation"}
                </Typography>

                <Box
                  sx={{
                    display: "inline-flex",
                    p: 2,
                    background: "#FFFFFF",
                    border: `2px solid ${COLORS.gold}`,
                    borderRadius: 2,
                  }}
                >
                  {getInvitationUrl(
                    selectedGuest,
                    weddingSlug
                  ) ? (
                    <QRCodeCanvas
                      ref={qrCanvasRef}
                      value={getInvitationUrl(
                        selectedGuest,
                        weddingSlug
                      )}
                      size={220}
                      level="H"
                      includeMargin
                    />
                  ) : (
                    <Alert severity="warning">
                      មិនទាន់មាន Invitation URL ទេ
                    </Alert>
                  )}
                </Box>

                <Typography
                  variant="caption"
                  display="block"
                  color="text.secondary"
                  sx={{
                    mt: 2,
                    wordBreak: "break-all",
                  }}
                >
                  {getInvitationUrl(
                    selectedGuest,
                    weddingSlug
                  )}
                </Typography>
              </Box>
            </DialogContent>

            <DialogActions
              sx={{
                px: 3,
                pb: 3,
                flexDirection: {
                  xs: "column",
                  sm: "row",
                },
                gap: 1,
              }}
            >
              <Button
                fullWidth
                variant="outlined"
                startIcon={<ContentCopy />}
                onClick={() =>
                  handleCopyLink(selectedGuest)
                }
                sx={{
                  borderColor: COLORS.gold,
                  color: COLORS.burgundy,
                }}
              >
                Copy Link
              </Button>

              <Button
                fullWidth
                variant="contained"
                startIcon={<Download />}
                onClick={handleDownloadQR}
                disabled={
                  !getInvitationUrl(
                    selectedGuest,
                    weddingSlug
                  )
                }
                sx={{
                  background: COLORS.burgundy,
                }}
              >
                Download QR
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* ============================================= */}
      {/* SNACKBAR */}
      {/* ============================================= */}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() =>
          setSnackbar((previous) => ({
            ...previous,
            open: false,
          }))
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "center",
        }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() =>
            setSnackbar((previous) => ({
              ...previous,
              open: false,
            }))
          }
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
