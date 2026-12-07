
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useId,
} from "react";

import {
  Box,
  Typography,
  Container,
  Button,
  Slider,
  IconButton,
  Dialog,
  DialogContent,
  useMediaQuery,
  TextField,
  MenuItem,
  Alert,
  CircularProgress,
} from "@mui/material";

import {
  LocationOn,
  FavoriteBorder,
  VolumeUp,
  PlayArrow,
  Pause,
  KeyboardArrowDown,
  CalendarMonth,
  AccessTime,
  Close,
  Menu,
  Phone,
  OpenInNew,
  Send,
  CheckCircle,
} from "@mui/icons-material";

import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@mui/material/styles";
import api from "../api";

// =========================================================
// DEFAULT DESIGN
// =========================================================

const DEFAULT_DESIGN = {
  background_color: "#2B101B",
  primary_color: "#8B1735",
  secondary_color: "#D4AF37",
  text_color: "#F8EED8",
  accent_color: "#E8C77A",
  card_color: "#401827",
  card_background_color: "#401827",
  border_color: "#D4AF37",
  overlay_color: "#160B14",
  overlay_opacity: 0.48,
  background_position: "center",
  background_size: "cover",
  background_image: "",
  video_url: "",
  video_opacity: 0.2,
  music_url: "/media/khmer-wedding-music.mp3",
  flower_animation: true,
  flower_color: "#E8A0B0",
  flower_density: 7,
  font_family: "Battambang",
};

// =========================================================
// GLOBAL CSS
// =========================================================

const themeFonts = `
@import url('https://fonts.googleapis.com/css2?family=Battambang:wght@300;400;500;600;700&family=Moul&family=Playfair+Display:wght@400;500;600;700&family=Great+Vibes&display=swap');

.khmer-royal-root {
  position: relative;
  min-height: 100vh;
  overflow-x: clip;
  overflow-y: visible;
  font-family: 'Battambang', serif;
  isolation: isolate;
}

.khmer-royal-root * {
  box-sizing: border-box;
}

.khmer-royal-root .khmer-heading {
  font-family: 'Moul', serif;
}

.khmer-royal-root .english-heading {
  font-family: 'Playfair Display', serif;
}

.khmer-royal-root .script-heading {
  font-family: 'Great Vibes', cursive;
}

.khmer-royal-root .gold-text {
  background: linear-gradient(
    120deg,
    #9D6C16,
    #F8E7A0,
    var(--royal-gold, #D4AF37),
    #FFF1B8,
    #A8791D
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.khmer-royal-root .gold-border {
  border: 1px solid var(--royal-border, rgba(212,175,55,.75));
  box-shadow:
    0 0 0 4px rgba(212,175,55,.07),
    inset 0 0 20px rgba(212,175,55,.06);
}

.khmer-royal-root .royal-section {
  position: relative;
  padding: 90px 0;
  scroll-margin-top: 75px;
}

.khmer-royal-root .royal-card {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--royal-border, rgba(212,175,55,.45));
  background: var(--royal-card, rgba(64,24,39,.82));
  backdrop-filter: blur(12px);
  box-shadow: 0 18px 55px rgba(0,0,0,.28);
}

.khmer-royal-root .royal-card::before {
  content: "";
  position: absolute;
  inset: 7px;
  border: 1px solid rgba(212,175,55,.18);
  pointer-events: none;
}

.khmer-royal-root .royal-button {
  color: var(--royal-background, #2B101B);
  background: linear-gradient(
    135deg,
    #F8E7A0,
    var(--royal-gold,#D4AF37),
    #A8791D
  );
  font-family: 'Battambang', serif;
  font-weight: 700;
  border-radius: 30px;
  padding: 10px 25px;
  transition: .3s ease;
}

.khmer-royal-root .royal-button:hover {
  background: linear-gradient(135deg,#FFF1B8,#E8C77A,#C59A2E);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(212,175,55,.25);
}

.khmer-royal-root .royal-outline-button {
  border: 1px solid var(--royal-gold,#D4AF37);
  color: var(--royal-text,#F8EED8);
  border-radius: 30px;
  padding: 9px 22px;
}

.khmer-royal-root .royal-outline-button:hover {
  background: rgba(212,175,55,.12);
}

.khmer-royal-root .section-ornament {
  width: 180px;
  max-width: 55%;
  height: 1px;
  margin: 20px auto;
  background: linear-gradient(
    90deg,
    transparent,
    #D4AF37,
    #F8E7A0,
    #D4AF37,
    transparent
  );
}

.khmer-royal-root .royal-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.khmer-royal-root .royal-nav {
  background: rgba(30,8,18,.9);
  border-bottom: 1px solid rgba(212,175,55,.35);
  backdrop-filter: blur(14px);
}

.khmer-royal-root .flower-particle {
  position: absolute;
  top: -50px;
  pointer-events: none;
  user-select: none;
  z-index: 2;
}

.khmer-royal-root .royal-gallery-image {
  transition: transform .5s ease, filter .5s ease;
}

.khmer-royal-root .royal-gallery-image:hover {
  transform: scale(1.07);
  filter: brightness(1.12);
}

.khmer-royal-root .royal-cover {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.khmer-royal-root .royal-cover-frame {
  position: relative;
  width: min(88%,700px);
  padding: 55px 30px;
  border: 1px solid rgba(212,175,55,.85);
  outline: 1px solid rgba(212,175,55,.25);
  outline-offset: 8px;
  text-align: center;
  background: rgba(30,8,18,.55);
  backdrop-filter: blur(8px);
}

.khmer-royal-root .royal-cover-frame::before,
.khmer-royal-root .royal-cover-frame::after {
  content: "❧";
  position: absolute;
  color: var(--royal-gold,#D4AF37);
  font-size: 35px;
}

.khmer-royal-root .royal-cover-frame::before {
  top: 5px;
  left: 15px;
}

.khmer-royal-root .royal-cover-frame::after {
  bottom: 5px;
  right: 15px;
  transform: rotate(180deg);
}

.khmer-royal-root .royal-photo-frame {
  position: relative;
  padding: 9px;
  border: 1px solid var(--royal-gold,#D4AF37);
  background: linear-gradient(135deg,#F8E7A0,#A8791D,#D4AF37);
  box-shadow: 0 15px 35px rgba(0,0,0,.35);
}

.khmer-royal-root .royal-photo-frame img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
}

.khmer-royal-root .royal-audio-panel {
  background: rgba(30,8,18,.92);
  border: 1px solid rgba(212,175,55,.5);
  backdrop-filter: blur(12px);
}

.khmer-royal-root .royal-field .MuiInputBase-root {
  color: #F8EED8;
  font-family: 'Battambang', serif;
}

.khmer-royal-root .royal-field .MuiInputLabel-root {
  color: #E8C77A;
  font-family: 'Battambang', serif;
}

.khmer-royal-root .royal-field .MuiOutlinedInput-notchedOutline {
  border-color: rgba(212,175,55,.55);
}

.khmer-royal-root .royal-field .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline {
  border-color: #D4AF37;
}

.khmer-royal-root .royal-field .MuiSvgIcon-root {
  color: #D4AF37;
}

.khmer-royal-root .royal-field .MuiFormLabel-root.Mui-focused {
  color: #D4AF37;
}

@media (max-width:600px) {
  .khmer-royal-root .royal-section {
    padding: 60px 0;
  }

  .khmer-royal-root .royal-cover-frame {
    width: 84%;
    padding: 40px 18px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .khmer-royal-root *,
  .khmer-royal-root *::before,
  .khmer-royal-root *::after {
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
`;

// =========================================================
// HELPERS
// =========================================================

const getValue = (...values) => {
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
};

const normalizeOpacity = (value, fallback = 0.5) => {
  const number = Number(value);

  if (!Number.isFinite(number)) return fallback;

  return Math.min(1, Math.max(0, number));
};

const normalizeDensity = (value, fallback = 7) => {
  const number = Number(value);

  if (!Number.isFinite(number)) return fallback;

  return Math.min(25, Math.max(0, Math.round(number)));
};

const normalizeBoolean = (value, fallback = true) => {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return fallback;
  }

  if (typeof value === "boolean") return value;

  return [
    "true",
    "1",
    "yes",
    "on",
  ].includes(String(value).toLowerCase());
};

const isValidUrl = (value) => {
  if (!value || typeof value !== "string") return false;

  const trimmed = value.trim();

  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//")
  ) {
    return true;
  }

  try {
    const url = new URL(trimmed);

    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
};

const getImageUrl = (value) => {
  if (!value) return "";

  const url = typeof value === "string"
    ? value
    : (
      value?.image_url ||
      value?.url ||
      value?.src ||
      value?.secure_url ||
      value?.cover_image ||
      ""
    );

  if (typeof url !== "string") return "";

  const trimmed = url.trim();

  return isValidUrl(trimmed) ? trimmed : "";
};

const formatDate = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat("km-KH", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
};

const formatEventDate = formatDate;

// =========================================================
// IMAGE NORMALIZATION
// =========================================================

const normalizeImages = (...sources) => {
  const result = [];
  const seen = new Set();

  sources.forEach((source) => {
    if (!Array.isArray(source)) return;

    source.forEach((item, index) => {
      const imageUrl = getImageUrl(item);

      if (!imageUrl || seen.has(imageUrl)) return;

      seen.add(imageUrl);

      const objectItem =
        typeof item === "object" && item !== null
          ? item
          : {};

      result.push({
        ...objectItem,
        id:
          objectItem.id ||
          objectItem.public_id ||
          objectItem.publicId ||
          imageUrl ||
          index,
        image_url: imageUrl,
        caption:
          objectItem.caption ||
          objectItem.name ||
          "",
        sort_order: Number(
          objectItem.sort_order ?? result.length
        ),
      });
    });
  });

  return result.sort(
    (a, b) => a.sort_order - b.sort_order
  );
};

// =========================================================
// DECORATIVE COMPONENTS
// =========================================================

function FloralOrnament({
  color = "#D4AF37",
  size = 100,
}) {
  const id = useId().replace(/:/g, "");

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`floral-${id}`}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop offset="0%" stopColor="#FFF1B8" />
          <stop offset="50%" stopColor={color} />
          <stop offset="100%" stopColor="#9D6C16" />
        </linearGradient>
      </defs>

      <g
        stroke={`url(#floral-${id})`}
        strokeWidth="1.7"
        strokeLinecap="round"
      >
        <path d="M80 145 C40 120 35 85 80 15 C125 85 120 120 80 145Z" />
        <path d="M80 140 C65 100 65 60 80 20" />
        <path d="M80 140 C95 100 95 60 80 20" />
        <path d="M80 115 C45 110 25 90 30 65 C55 70 72 88 80 115Z" />
        <path d="M80 115 C115 110 135 90 130 65 C105 70 88 88 80 115Z" />
        <path d="M80 90 C52 75 50 48 80 25 C110 48 108 75 80 90Z" />
        <path d="M80 65 C65 55 66 38 80 27 C94 38 95 55 80 65Z" />
        <path d="M80 145 C55 150 42 140 35 125" />
        <path d="M80 145 C105 150 118 140 125 125" />
      </g>

      <circle cx="80" cy="80" r="4" fill={color} />
    </svg>
  );
}

function KhmerLotus({
  color = "#D4AF37",
  size = 70,
}) {
  const id = useId().replace(/:/g, "");

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 100"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`lotus-${id}`}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop offset="0%" stopColor="#FFF1B8" />
          <stop offset="100%" stopColor={color} />
        </linearGradient>
      </defs>

      <g
        stroke={`url(#lotus-${id})`}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M60 85 C40 65 42 40 60 10 C78 40 80 65 60 85Z" />
        <path d="M60 85 C15 85 10 55 25 40 C42 50 55 65 60 85Z" />
        <path d="M60 85 C105 85 110 55 95 40 C78 50 65 65 60 85Z" />
        <path d="M60 85 C35 100 18 88 10 75" />
        <path d="M60 85 C85 100 102 88 110 75" />
        <path d="M20 90 H100" />
      </g>
    </svg>
  );
}

function GoldDivider() {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 1.5,
        my: 3,
      }}
    >
      <Box
        sx={{
          width: 65,
          height: "1px",
          background: "linear-gradient(90deg,transparent,#D4AF37)",
        }}
      />

      <KhmerLotus size={38} />

      <Box
        sx={{
          width: 65,
          height: "1px",
          background: "linear-gradient(90deg,#D4AF37,transparent)",
        }}
      />
    </Box>
  );
}

function FloralFrame({
  children,
  sx = {},
}) {
  return (
    <Box
      sx={{
        position: "relative",
        p: { xs: 2, md: 3 },
        border: "1px solid rgba(212,175,55,.65)",
        outline: "1px solid rgba(212,175,55,.2)",
        outlineOffset: "-7px",
        ...sx,
      }}
    >
      <Box sx={{ position: "absolute", top: 0, left: 0 }}>
        <FloralOrnament size={48} />
      </Box>

      <Box
        sx={{
          position: "absolute",
          top: 0,
          right: 0,
          transform: "scaleX(-1)",
        }}
      >
        <FloralOrnament size={48} />
      </Box>

      {children}

      <Box
        sx={{
          position: "absolute",
          bottom: 0,
          left: 0,
          transform: "scaleY(-1)",
        }}
      >
        <FloralOrnament size={48} />
      </Box>

      <Box
        sx={{
          position: "absolute",
          bottom: 0,
          right: 0,
          transform: "scale(-1)",
        }}
      >
        <FloralOrnament size={48} />
      </Box>
    </Box>
  );
}

function FloatingFlowers({
  enabled = true,
  density = 7,
  color = "#E8A0B0",
}) {
  const flowers = useMemo(
    () =>
      Array.from({ length: density }, (_, index) => ({
        id: index,
        left: `${(index * 17 + 7) % 100}%`,
        duration: 9 + (index % 5) * 2,
        delay: index * 0.8,
        size: 12 + (index % 4) * 5,
      })),
    [density]
  );

  if (!enabled || density <= 0) return null;

  return (
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 2,
      }}
    >
      {flowers.map((flower) => (
        <motion.div
          key={flower.id}
          className="flower-particle"
          style={{
            left: flower.left,
            color,
            fontSize: flower.size,
          }}
          initial={{ y: -40, opacity: 0, rotate: 0 }}
          animate={{
            y: "110vh",
            opacity: [0, 0.8, 0.8, 0],
            rotate: 360,
            x: [0, 20, -15, 10],
          }}
          transition={{
            duration: flower.duration,
            delay: flower.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          ❀
        </motion.div>
      ))}
    </Box>
  );
}

function SectionTitle({
  khmer,
  english,
  color = "#D4AF37",
}) {
  return (
    <Box sx={{ textAlign: "center", mb: 5 }}>
      {english && (
        <Typography
          className="script-heading"
          sx={{
            color,
            fontSize: { xs: 34, md: 46 },
            lineHeight: 1.2,
          }}
        >
          {english}
        </Typography>
      )}

      {khmer && (
        <Typography
          className="khmer-heading"
          sx={{
            color: "#F8EED8",
            fontSize: { xs: 20, md: 25 },
            mt: 1,
          }}
        >
          {khmer}
        </Typography>
      )}

      <GoldDivider />
    </Box>
  );
}

function RoyalCard({
  children,
  sx = {},
}) {
  return (
    <Box
      className="royal-card"
      sx={{
        borderRadius: 2,
        p: { xs: 2.5, md: 3.5 },
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

// =========================================================
// MAIN TEMPLATE
// =========================================================

export default function KhmerRoyalFloral3D({
  settings = {},
  events = [],
  gallery = [],
  images = [],
  publicImages = [],
  designSettings = {},
  wedding = {},

  // PERSONAL INVITATION PROPS
  guest = null,
  invitationGuest = null,
  invitationToken = "",
  weddingSlug = "",
  weddingId = null,
  isPersonalInvitation = false,
}) {
  const theme = useTheme();

  const isMobile = useMediaQuery(
    theme.breakpoints.down("sm")
  );

  const audioRef = useRef(null);
  const videoRef = useRef(null);

  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.45);
  const [showInvitation, setShowInvitation] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [audioError, setAudioError] = useState(false);
  const [countdownNow, setCountdownNow] = useState(new Date());

  // RSVP STATES
  const [rsvpAttendance, setRsvpAttendance] = useState("yes");
  const [rsvpGuestsCount, setRsvpGuestsCount] = useState(1);
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [rsvpSuccess, setRsvpSuccess] = useState("");
  const [rsvpError, setRsvpError] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  // =======================================================
  // PERSONAL GUEST
  // =======================================================

  const currentGuest = invitationGuest || guest || null;

  const guestName = getValue(
    currentGuest?.name,
    ""
  );

  const guestTitle = getValue(
    currentGuest?.invitation_title,
    guestName
  );

  const guestMaxGuests = Math.max(
    1,
    Math.min(
      1000,
      Number(currentGuest?.max_guests) || 1
    )
  );

  const hasPersonalInvitation = Boolean(
    isPersonalInvitation &&
    currentGuest &&
    guestName &&
    invitationToken &&
    weddingSlug
  );

  // =======================================================
  // WEDDING DATA
  // =======================================================

  const weddingData = useMemo(
    () => ({
      ...settings,
      ...wedding,
    }),
    [settings, wedding]
  );

  // =======================================================
  // DESIGN SETTINGS
  // =======================================================

  const design = useMemo(
    () => ({
      ...DEFAULT_DESIGN,
      ...(settings?.design_settings || {}),
      ...(settings?.design || {}),
      ...(designSettings || {}),
    }),
    [settings, designSettings]
  );

  const backgroundColor =
    design.background_color ||
    DEFAULT_DESIGN.background_color;

  const primaryColor =
    design.primary_color ||
    DEFAULT_DESIGN.primary_color;

  const secondaryColor =
    design.secondary_color ||
    DEFAULT_DESIGN.secondary_color;

  const textColor =
    design.text_color ||
    DEFAULT_DESIGN.text_color;

  const accentColor =
    design.accent_color ||
    DEFAULT_DESIGN.accent_color;

  const cardColor =
    design.card_background_color ||
    design.card_color ||
    DEFAULT_DESIGN.card_color;

  const borderColor =
    design.border_color ||
    secondaryColor;

  const overlayOpacity = normalizeOpacity(
    design.overlay_opacity,
    0.48
  );

  const videoOpacity = normalizeOpacity(
    design.video_opacity,
    0.2
  );

  const flowerDensity = normalizeDensity(
    design.flower_density,
    7
  );

  const flowerAnimation = normalizeBoolean(
    design.flower_animation,
    true
  );

  const backgroundImage = getImageUrl(
    getValue(
      design.background_image,
      weddingData.background_image
    )
  );

  const videoUrl = isValidUrl(design.video_url)
    ? design.video_url
    : "";

  const musicUrl = isValidUrl(design.music_url)
    ? design.music_url
    : "";

  // =======================================================
  // WEDDING INFORMATION
  // =======================================================

  const groomName = getValue(
    weddingData.groom_name,
    weddingData.groom,
    "កូនកំលោះ"
  );

  const brideName = getValue(
    weddingData.bride_name,
    weddingData.bride,
    "កូនក្រមុំ"
  );

  const weddingDate = getValue(weddingData.wedding_date);
  const weddingTime = getValue(weddingData.wedding_time);
  const venue = getValue(weddingData.venue);
  const address = getValue(weddingData.address);
  const mapUrl = getValue(weddingData.map_url);
  const phone = getValue(weddingData.phone);

  const message = getValue(
    weddingData.message,
    "យើងខ្ញុំសូមគោរពអញ្ជើញលោកអ្នកចូលរួមជាអធិបតីក្នុងពិធីមង្គលការរបស់យើងខ្ញុំ។"
  );

  const coverImage = getImageUrl(
    getValue(
      weddingData.cover_image,
      design.cover_image
    )
  );

  const groomImage = getImageUrl(
    getValue(
      weddingData.groom_image,
      weddingData.groom_photo
    )
  );

  const brideImage = getImageUrl(
    getValue(
      weddingData.bride_image,
      weddingData.bride_photo
    )
  );

  // =======================================================
  // PARENTS
  // =======================================================

  const groomFatherName = getValue(
    weddingData.groom_father_name,
    weddingData.groom_father,
    weddingData.groom_father_full_name,
    weddingData.father_groom_name,
    weddingData.groom_fathername,
    weddingData.groom_parents?.father_name
  );

  const groomMotherName = getValue(
    weddingData.groom_mother_name,
    weddingData.groom_mother,
    weddingData.groom_mother_full_name,
    weddingData.mother_groom_name,
    weddingData.groom_mothername,
    weddingData.groom_parents?.mother_name
  );

  const brideFatherName = getValue(
    weddingData.bride_father_name,
    weddingData.bride_father,
    weddingData.bride_father_full_name,
    weddingData.father_bride_name,
    weddingData.bride_fathername,
    weddingData.bride_parents?.father_name
  );

  const brideMotherName = getValue(
    weddingData.bride_mother_name,
    weddingData.bride_mother,
    weddingData.bride_mother_full_name,
    weddingData.mother_bride_name,
    weddingData.bride_mothername,
    weddingData.bride_parents?.mother_name
  );

  const hasGroomParents = Boolean(
    groomFatherName || groomMotherName
  );

  const hasBrideParents = Boolean(
    brideFatherName || brideMotherName
  );

  const hasParents =
    hasGroomParents || hasBrideParents;

  // =======================================================
  // COUNTDOWN
  // =======================================================

  const weddingTargetDate = useMemo(() => {
    if (!weddingDate) return null;

    try {
      const dateString = String(weddingDate).trim();

      const match = dateString.match(
        /^(\d{4})-(\d{1,2})-(\d{1,2})$/
      );

      if (match) {
        const [, year, month, day] = match;

        const timeMatch = String(
          weddingTime || "00:00"
        )
          .trim()
          .match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);

        const target = new Date(
          Number(year),
          Number(month) - 1,
          Number(day),
          timeMatch ? Number(timeMatch[1]) : 0,
          timeMatch ? Number(timeMatch[2]) : 0,
          timeMatch ? Number(timeMatch[3] || 0) : 0
        );

        return Number.isNaN(target.getTime())
          ? null
          : target;
      }

      const parsed = new Date(dateString);

      return Number.isNaN(parsed.getTime())
        ? null
        : parsed;
    } catch {
      return null;
    }
  }, [weddingDate, weddingTime]);

  useEffect(() => {
    const timer = window.setInterval(
      () => setCountdownNow(new Date()),
      1000
    );

    return () => window.clearInterval(timer);
  }, []);

  const countdown = useMemo(() => {
    if (!weddingTargetDate) return null;

    const difference =
      weddingTargetDate.getTime() -
      countdownNow.getTime();

    if (difference <= 0) {
      return {
        expired: true,
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
      };
    }

    const totalSeconds = Math.floor(difference / 1000);

    return {
      expired: false,
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
    };
  }, [weddingTargetDate, countdownNow]);

  // =======================================================
  // NORMALIZE EVENTS
  // =======================================================

  const normalizedEvents = useMemo(() => {
    if (!Array.isArray(events)) return [];

    return [...events].sort(
      (a, b) =>
        Number(a?.sort_order ?? 0) -
        Number(b?.sort_order ?? 0)
    );
  }, [events]);

  // =======================================================
  // NORMALIZE ALL IMAGE SOURCES
  // =======================================================

  const normalizedGallery = useMemo(() => {
    const projectImages = weddingData?.images || [];
    const weddingGallery = weddingData?.gallery || [];

    const publicImageList =
      weddingData?.public_images ||
      weddingData?.publicImages ||
      [];

    return normalizeImages(
      gallery,
      images,
      publicImages,
      projectImages,
      weddingGallery,
      publicImageList
    );
  }, [
    gallery,
    images,
    publicImages,
    weddingData,
  ]);

  // =======================================================
  // AUDIO
  // =======================================================

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = musicVolume;
    }
  }, [musicVolume]);

  useEffect(() => {
    const audio = audioRef.current;

    if (!audio) return;

    if (musicUrl) {
      audio.src = musicUrl;
      audio.load();
    } else {
      audio.pause();
      audio.removeAttribute("src");
      setMusicPlaying(false);
    }
  }, [musicUrl]);

  const toggleMusic = async () => {
    const audio = audioRef.current;

    if (!audio || !musicUrl) return;

    try {
      if (musicPlaying) {
        audio.pause();
        setMusicPlaying(false);
      } else {
        await audio.play();
        setMusicPlaying(true);
        setAudioError(false);
      }
    } catch (error) {
      console.error("Audio playback error:", error);
      setAudioError(true);
      setMusicPlaying(false);
    }
  };

  const openInvitation = async () => {
    setShowInvitation(true);

    if (!musicUrl || !audioRef.current) return;

    try {
      await audioRef.current.play();
      setMusicPlaying(true);
      setAudioError(false);
    } catch (error) {
      console.warn(
        "Browser requires manual audio playback:",
        error
      );
    }
  };

  const handleAudioEnded = () => {
    setMusicPlaying(false);
  };

  // =======================================================
  // VIDEO
  // =======================================================

  useEffect(() => {
    const video = videoRef.current;

    if (video) {
      video.play().catch(() => {});
    }
  }, [videoUrl]);

  // =======================================================
  // RSVP SUBMISSION
  // =======================================================

  const handleSubmitRSVP = async (event) => {
    event.preventDefault();

    if (!hasPersonalInvitation) {
      setRsvpError(
        "ធៀបអញ្ជើញនេះមិនមានព័ត៌មានភ្ញៀវត្រឹមត្រូវទេ។"
      );
      return;
    }

    if (rsvpLoading || rsvpSubmitted) return;

    const count = Number(rsvpGuestsCount);

    if (
      !Number.isInteger(count) ||
      count < 1 ||
      count > guestMaxGuests
    ) {
      setRsvpError(
        `ចំនួនអ្នកចូលរួមត្រូវមានចាប់ពី ១ ដល់ ${guestMaxGuests} នាក់។`
      );
      return;
    }

    if (!["yes", "no", "maybe"].includes(rsvpAttendance)) {
      setRsvpError("សូមជ្រើសរើសចម្លើយ RSVP។");
      return;
    }

    setRsvpLoading(true);
    setRsvpError("");
    setRsvpSuccess("");

    try {
      const response = await api.post(
        `/rsvp/public/${encodeURIComponent(
          weddingSlug
        )}/${encodeURIComponent(invitationToken)}`,
        {
          attendance: rsvpAttendance,
          guests_count: count,
          message: rsvpMessage.trim(),
        }
      );

      const responseMessage =
        response.data?.message ||
        "សូមអរគុណ! យើងខ្ញុំបានទទួលការឆ្លើយតបរបស់អ្នករួចរាល់ហើយ។";

      setRsvpSuccess(responseMessage);
      setRsvpSubmitted(true);

    } catch (error) {
      console.error(
        "[KhmerRoyalFloral3D] RSVP error:",
        error
      );

      const statusCode = error.response?.status;

      let errorMessage =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.message ||
        "មិនអាចបញ្ជូនការឆ្លើយតបបានទេ។ សូមព្យាយាមម្ដងទៀត។";

      if (statusCode === 404) {
        errorMessage =
          "រកមិនឃើញធៀបអញ្ជើញនេះទេ។ សូមពិនិត្យតំណភ្ជាប់របស់អ្នក។";
      } else if (statusCode === 403) {
        errorMessage =
          "ធៀបអញ្ជើញនេះមិនអាចទទួលការឆ្លើយតបបានទេ។";
      } else if (statusCode === 422) {
        errorMessage =
          typeof error.response?.data?.detail === "string"
            ? error.response.data.detail
            : "ព័ត៌មានដែលបានបញ្ចូលមិនត្រឹមត្រូវទេ។";
      }

      setRsvpError(errorMessage);

    } finally {
      setRsvpLoading(false);
    }
  };

  // =======================================================
  // NAVIGATION
  // =======================================================

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);

    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // =======================================================
  // ROOT STYLE
  // =======================================================

  const rootStyle = {
    "--royal-background": backgroundColor,
    "--royal-primary": primaryColor,
    "--royal-gold": secondaryColor,
    "--royal-text": textColor,
    "--royal-accent": accentColor,
    "--royal-card": cardColor,
    "--royal-border": borderColor,
    backgroundColor,
    color: textColor,
  };

  const navItems = [
    ["home", "ទំព័រដើម"],
    ["couple", "គូស្វាមីភរិយា"],
    ["parents", "មាតាបិតា"],
    ["countdown", "រាប់ថយក្រោយ"],
    ["events", "កម្មវិធី"],
    ["venue", "ទីតាំង"],
    ["gallery", "រូបភាព"],
    ...(hasPersonalInvitation
      ? [["rsvp", "ការឆ្លើយតប"]]
      : []),
  ];

  // =======================================================
  // SMALL COMPONENTS
  // =======================================================

  const CountdownItem = ({
    value,
    label,
  }) => (
    <Box
      className="royal-card"
      sx={{
        minWidth: { xs: 65, sm: 100 },
        p: { xs: 1.5, sm: 2.5 },
        textAlign: "center",
        borderRadius: 2,
      }}
    >
      <Typography
        className="english-heading gold-text"
        sx={{
          fontSize: { xs: 27, sm: 42 },
          fontWeight: 700,
          lineHeight: 1.2,
        }}
      >
        {String(value).padStart(2, "0")}
      </Typography>

      <Typography
        sx={{
          color: textColor,
          fontSize: { xs: 11, sm: 14 },
          mt: 1,
        }}
      >
        {label}
      </Typography>
    </Box>
  );

  const ParentCard = ({
    title,
    fatherName,
    motherName,
  }) => (
    <RoyalCard
      sx={{
        textAlign: "center",
        height: "100%",
      }}
    >
      <KhmerLotus size={55} />

      <Typography
        className="khmer-heading gold-text"
        sx={{
          fontSize: { xs: 17, md: 20 },
          mt: 1,
          mb: 3,
        }}
      >
        {title}
      </Typography>

      {fatherName && (
        <Box sx={{ mb: 2 }}>
          <Typography
            sx={{
              color: accentColor,
              fontSize: 13,
              mb: 0.5,
            }}
          >
            លោកឪពុក
          </Typography>

          <Typography
            className="khmer-heading"
            sx={{
              color: textColor,
              fontSize: { xs: 15, md: 18 },
            }}
          >
            {fatherName}
          </Typography>
        </Box>
      )}

      {motherName && (
        <Box>
          <Typography
            sx={{
              color: accentColor,
              fontSize: 13,
              mb: 0.5,
            }}
          >
            អ្នកម្ដាយ
          </Typography>

          <Typography
            className="khmer-heading"
            sx={{
              color: textColor,
              fontSize: { xs: 15, md: 18 },
            }}
          >
            {motherName}
          </Typography>
        </Box>
      )}

      <GoldDivider />
    </RoyalCard>
  );

  // =======================================================
  // RENDER
  // =======================================================

  return (
    <Box
      className="khmer-royal-root"
      style={rootStyle}
    >
      <style>{themeFonts}</style>

      {/* AUDIO */}

      {musicUrl && (
        <audio
          ref={audioRef}
          src={musicUrl}
          loop
          preload="none"
          onEnded={handleAudioEnded}
          onError={() => setAudioError(true)}
        />
      )}

      {/* BACKGROUND VIDEO */}

      {videoUrl && (
        <Box
          component="video"
          ref={videoRef}
          src={videoUrl}
          autoPlay
          muted
          loop
          playsInline
          sx={{
            position: "fixed",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: videoOpacity,
            zIndex: -2,
            pointerEvents: "none",
          }}
        />
      )}

      {/* BACKGROUND IMAGE */}

      {backgroundImage && (
        <Box
          sx={{
            position: "fixed",
            inset: 0,
            backgroundImage: `url("${backgroundImage}")`,
            backgroundPosition:
              design.background_position || "center",
            backgroundSize:
              design.background_size || "cover",
            backgroundRepeat: "no-repeat",
            zIndex: -3,
            pointerEvents: "none",
          }}
        />
      )}

      {/* OVERLAY */}

      <Box
        sx={{
          position: "fixed",
          inset: 0,
          backgroundColor:
            design.overlay_color || "#160B14",
          opacity: overlayOpacity,
          zIndex: -1,
          pointerEvents: "none",
        }}
      />

      {/* FLOWERS */}

      <FloatingFlowers
        enabled={flowerAnimation}
        density={flowerDensity}
        color={design.flower_color || "#E8A0B0"}
      />

      {/* ===================================================
          OPENING COVER
      =================================================== */}

      <AnimatePresence>
        {!showInvitation && (
          <motion.div
            key="invitation-cover"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              scale: 1.08,
              transition: { duration: 1.2 },
            }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 1000,
              background:
                `linear-gradient(rgba(30,8,18,.76),rgba(30,8,18,.88)),url("${coverImage || backgroundImage}") center/cover`,
            }}
          >
            <Box className="royal-cover">
              <motion.div
                initial={{ opacity: 0, y: 35 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.2 }}
                className="royal-cover-frame"
              >
                <FloralOrnament size={90} />

                <Typography
                  className="khmer-heading gold-text"
                  sx={{
                    fontSize: { xs: 19, md: 27 },
                    mt: 2,
                  }}
                >
                  សិរីសួស្តីអាពាហ៍ពិពាហ៍
                </Typography>

                <Typography
                  sx={{
                    color: "#F8EED8",
                    mt: 2,
                    fontSize: { xs: 15, md: 18 },
                  }}
                >
                  {hasPersonalInvitation
                    ? "សូមគោរពអញ្ជើញ"
                    : "សូមអញ្ជើញ"}
                </Typography>

                {hasPersonalInvitation && (
                  <Typography
                    className="khmer-heading gold-text"
                    sx={{
                      fontSize: { xs: 18, md: 23 },
                      mt: 1,
                      lineHeight: 2,
                    }}
                  >
                    {guestTitle}
                  </Typography>
                )}

                <Typography
                  className="script-heading gold-text"
                  sx={{
                    fontSize: { xs: 43, md: 65 },
                    mt: 2,
                  }}
                >
                  Wedding Invitation
                </Typography>

                <Typography
                  className="english-heading"
                  sx={{
                    fontSize: { xs: 23, md: 32 },
                    mt: 3,
                    color: "#F8E7A0",
                  }}
                >
                  {groomName}
                </Typography>

                <Typography
                  className="script-heading"
                  sx={{
                    fontSize: 34,
                    color: secondaryColor,
                    my: 1,
                  }}
                >
                  &amp;
                </Typography>

                <Typography
                  className="english-heading"
                  sx={{
                    fontSize: { xs: 23, md: 32 },
                    color: "#F8E7A0",
                  }}
                >
                  {brideName}
                </Typography>

                <GoldDivider />

                <Typography
                  sx={{
                    color: "#F8EED8",
                    fontSize: 15,
                    mb: 3,
                  }}
                >
                  {formatDate(weddingDate)}
                </Typography>

                <Button
                  className="royal-button"
                  onClick={openInvitation}
                  startIcon={<FavoriteBorder />}
                  sx={{ mt: 1 }}
                >
                  បើកធៀបអាពាហ៍ពិពាហ៍
                </Button>

                <Typography
                  sx={{
                    color: "rgba(248,238,216,.65)",
                    fontSize: 11,
                    mt: 3,
                  }}
                >
                  KHMER ROYAL WEDDING INVITATION
                </Typography>
              </motion.div>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================================================
          MAIN INVITATION
      =================================================== */}

      <AnimatePresence>
        {showInvitation && (
          <motion.div
            key="main-invitation"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            {/* NAVIGATION */}

            <Box
              component="header"
              className="royal-nav"
              sx={{
                position: "sticky",
                top: 0,
                zIndex: 50,
              }}
            >
              <Container maxWidth="lg">
                <Box
                  sx={{
                    minHeight: 70,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 2,
                  }}
                >
                  <Typography
                    className="english-heading gold-text"
                    sx={{
                      fontSize: { xs: 21, md: 27 },
                      fontWeight: 600,
                    }}
                  >
                    {groomName} &amp; {brideName}
                  </Typography>

                  {isMobile ? (
                    <IconButton
                      onClick={() =>
                        setMobileMenuOpen((previous) => !previous)
                      }
                      sx={{ color: secondaryColor }}
                      aria-label="Toggle navigation"
                    >
                      {mobileMenuOpen ? <Close /> : <Menu />}
                    </IconButton>
                  ) : (
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                      }}
                    >
                      {navItems.map(([id, label]) => (
                        <Button
                          key={id}
                          onClick={() => scrollToSection(id)}
                          sx={{
                            color: textColor,
                            fontFamily: "Battambang",
                            fontSize: 13,
                            "&:hover": {
                              color: secondaryColor,
                            },
                          }}
                        >
                          {label}
                        </Button>
                      ))}
                    </Box>
                  )}
                </Box>

                <AnimatePresence>
                  {mobileMenuOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      style={{ overflow: "hidden" }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          pb: 2,
                        }}
                      >
                        {navItems.map(([id, label]) => (
                          <Button
                            key={id}
                            onClick={() => scrollToSection(id)}
                            sx={{
                              color: textColor,
                              justifyContent: "flex-start",
                              fontFamily: "Battambang",
                            }}
                          >
                            {label}
                          </Button>
                        ))}
                      </Box>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Container>
            </Box>

            {/* MUSIC CONTROL */}

            <Box
              sx={{
                position: "fixed",
                right: { xs: 12, md: 25 },
                bottom: { xs: 15, md: 25 },
                zIndex: 100,
              }}
            >
              <Box
                className="royal-audio-panel"
                sx={{
                  borderRadius: 5,
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  px: 1.5,
                  py: 0.8,
                }}
              >
                <IconButton
                  onClick={toggleMusic}
                  disabled={!musicUrl}
                  sx={{ color: secondaryColor }}
                  aria-label="Toggle music"
                >
                  {musicPlaying ? <Pause /> : <PlayArrow />}
                </IconButton>

                {!isMobile && (
                  <Box sx={{ width: 95 }}>
                    <Slider
                      size="small"
                      min={0}
                      max={1}
                      step={0.05}
                      value={musicVolume}
                      onChange={(_, value) =>
                        setMusicVolume(value)
                      }
                      sx={{
                        color: secondaryColor,
                        "& .MuiSlider-thumb": {
                          width: 10,
                          height: 10,
                        },
                      }}
                    />
                  </Box>
                )}

                <VolumeUp
                  sx={{
                    color: secondaryColor,
                    fontSize: 18,
                  }}
                />
              </Box>

              {audioError && (
                <Typography
                  sx={{
                    color: "#F8EED8",
                    fontSize: 10,
                    mt: 0.5,
                    textAlign: "center",
                  }}
                >
                  មិនអាចចាក់តន្ត្រីបានទេ
                </Typography>
              )}
            </Box>

            {/* HERO */}

            <Box
              id="home"
              sx={{
                minHeight: {
                  xs: "85vh",
                  md: "95vh",
                },
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                textAlign: "center",
                py: 8,
                backgroundImage: coverImage
                  ? `linear-gradient(rgba(25,5,15,.45),rgba(25,5,15,.7)),url("${coverImage}")`
                  : "none",
                backgroundPosition: "center",
                backgroundSize: "cover",
              }}
            >
              <Container maxWidth="md">
                <motion.div
                  initial={{ opacity: 0, y: 35 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1 }}
                >
                  <FloralOrnament size={100} />

                  <Typography
                    className="khmer-heading gold-text"
                    sx={{
                      fontSize: { xs: 21, md: 30 },
                      mt: 2,
                    }}
                  >
                    សិរីមង្គលអាពាហ៍ពិពាហ៍
                  </Typography>

                  <Typography
                    className="script-heading gold-text"
                    sx={{
                      fontSize: { xs: 52, md: 85 },
                      mt: 2,
                      lineHeight: 1.2,
                    }}
                  >
                    Wedding Invitation
                  </Typography>

                  <Typography
                    className="english-heading"
                    sx={{
                      fontSize: { xs: 29, md: 52 },
                      color: "#F8E7A0",
                      mt: 4,
                    }}
                  >
                    {groomName}
                  </Typography>

                  <Typography
                    className="script-heading"
                    sx={{
                      fontSize: 43,
                      color: secondaryColor,
                    }}
                  >
                    &amp;
                  </Typography>

                  <Typography
                    className="english-heading"
                    sx={{
                      fontSize: { xs: 29, md: 52 },
                      color: "#F8E7A0",
                    }}
                  >
                    {brideName}
                  </Typography>

                  <GoldDivider />

                  <Typography sx={{ fontSize: 18 }}>
                    {formatDate(weddingDate)}
                  </Typography>

                  <Button
                    onClick={() => scrollToSection("couple")}
                    className="royal-outline-button"
                    endIcon={<KeyboardArrowDown />}
                    sx={{ mt: 4 }}
                  >
                    ស្វែងយល់បន្ថែម
                  </Button>
                </motion.div>
              </Container>
            </Box>

            {/* INVITATION MESSAGE */}

            <Box className="royal-section">
              <Container maxWidth="md">
                <SectionTitle
                  khmer="សេចក្តីគោរពអញ្ជើញ"
                  english="With Love & Blessings"
                />

                <RoyalCard>
                  <FloralFrame
                    sx={{
                      textAlign: "center",
                      p: { xs: 3, md: 5 },
                    }}
                  >
                    <Typography
                      className="khmer-heading gold-text"
                      sx={{
                        fontSize: { xs: 18, md: 23 },
                        mb: 3,
                      }}
                    >
                      សូមគោរពអញ្ជើញ
                    </Typography>

                    {/* PERSONAL GUEST NAME */}

                    {hasPersonalInvitation && (
                      <Box sx={{ mb: 3 }}>
                        <Typography
                          className="khmer-heading"
                          sx={{
                            color: secondaryColor,
                            fontSize: {
                              xs: 19,
                              md: 25,
                            },
                            lineHeight: 2,
                          }}
                        >
                          {guestTitle}
                        </Typography>

                        {guestTitle !== guestName && (
                          <Typography
                            className="khmer-heading"
                            sx={{
                              color: textColor,
                              fontSize: {
                                xs: 16,
                                md: 19,
                              },
                              mt: 1,
                            }}
                          >
                            {guestName}
                          </Typography>
                        )}

                        <Typography
                          sx={{
                            color: accentColor,
                            fontSize: 13,
                            mt: 1,
                          }}
                        >
                          {currentGuest?.invitation_type === "family"
                            ? "ធៀបអញ្ជើញជាលក្ខណៈគ្រួសារ"
                            : "ធៀបអញ្ជើញជាលក្ខណៈបុគ្គល"}
                        </Typography>
                      </Box>
                    )}

                    <Typography
                      sx={{
                        fontSize: { xs: 15, md: 18 },
                        lineHeight: 2.2,
                        color: textColor,
                        whiteSpace: "pre-line",
                      }}
                    >
                      {message}
                    </Typography>

                    <Typography
                      className="khmer-heading"
                      sx={{
                        color: secondaryColor,
                        mt: 4,
                        fontSize: 17,
                      }}
                    >
                      ដោយក្តីគោរព និងស្រឡាញ់
                    </Typography>
                  </FloralFrame>
                </RoyalCard>
              </Container>
            </Box>

            {/* COUPLE */}

            <Box
              id="couple"
              className="royal-section"
              sx={{
                background:
                  "linear-gradient(180deg,rgba(80,20,42,.12),rgba(80,20,42,.35))",
              }}
            >
              <Container maxWidth="lg">
                <SectionTitle
                  khmer="គូស្វាមីភរិយា"
                  english="The Happy Couple"
                />

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      md: "1fr 100px 1fr",
                    },
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <Box sx={{ textAlign: "center" }}>
                    <RoyalCard>
                      {groomImage ? (
                        <Box
                          className="royal-photo-frame"
                          sx={{
                            maxWidth: 300,
                            mx: "auto",
                          }}
                        >
                          <img
                            src={groomImage}
                            alt={groomName}
                            loading="lazy"
                          />
                        </Box>
                      ) : (
                        <FloralOrnament size={150} />
                      )}

                      <Typography
                        className="script-heading gold-text"
                        sx={{
                          fontSize: 42,
                          mt: 3,
                        }}
                      >
                        The Groom
                      </Typography>

                      <Typography
                        className="khmer-heading"
                        sx={{
                          color: textColor,
                          fontSize: 23,
                          mt: 1,
                        }}
                      >
                        {groomName}
                      </Typography>
                    </RoyalCard>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <motion.div
                      animate={{
                        scale: [1, 1.15, 1],
                        rotate: [0, 5, -5, 0],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                      }}
                    >
                      <FavoriteBorder
                        sx={{
                          color: secondaryColor,
                          fontSize: { xs: 55, md: 70 },
                        }}
                      />
                    </motion.div>
                  </Box>

                  <Box sx={{ textAlign: "center" }}>
                    <RoyalCard>
                      {brideImage ? (
                        <Box
                          className="royal-photo-frame"
                          sx={{
                            maxWidth: 300,
                            mx: "auto",
                          }}
                        >
                          <img
                            src={brideImage}
                            alt={brideName}
                            loading="lazy"
                          />
                        </Box>
                      ) : (
                        <FloralOrnament size={150} />
                      )}

                      <Typography
                        className="script-heading gold-text"
                        sx={{
                          fontSize: 42,
                          mt: 3,
                        }}
                      >
                        The Bride
                      </Typography>

                      <Typography
                        className="khmer-heading"
                        sx={{
                          color: textColor,
                          fontSize: 23,
                          mt: 1,
                        }}
                      >
                        {brideName}
                      </Typography>
                    </RoyalCard>
                  </Box>
                </Box>
              </Container>
            </Box>

            {/* PARENTS */}

            {hasParents && (
              <Box
                id="parents"
                className="royal-section"
                sx={{
                  background:
                    "linear-gradient(180deg,rgba(43,16,27,.2),rgba(80,20,42,.25))",
                }}
              >
                <Container maxWidth="lg">
                  <SectionTitle
                    khmer="មាតាបិតាទាំងសងខាង"
                    english="Our Beloved Parents"
                  />

                  <Typography
                    sx={{
                      color: textColor,
                      textAlign: "center",
                      fontSize: { xs: 14, md: 16 },
                      lineHeight: 2,
                      mb: 4,
                    }}
                  >
                    ដោយមានការគាំទ្រ និងពរជ័យពីមាតាបិតាជាទីគោរព
                  </Typography>

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "1fr",
                        md: "1fr 1fr",
                      },
                      gap: 3,
                    }}
                  >
                    {hasGroomParents && (
                      <ParentCard
                        title="មាតាបិតាខាងកូនកំលោះ"
                        fatherName={groomFatherName}
                        motherName={groomMotherName}
                      />
                    )}

                    {hasBrideParents && (
                      <ParentCard
                        title="មាតាបិតាខាងកូនក្រមុំ"
                        fatherName={brideFatherName}
                        motherName={brideMotherName}
                      />
                    )}
                  </Box>
                </Container>
              </Box>
            )}

            {/* COUNTDOWN */}

            <Box
              id="countdown"
              className="royal-section"
              sx={{
                background:
                  "linear-gradient(180deg,rgba(80,20,42,.25),rgba(20,5,15,.35))",
              }}
            >
              <Container maxWidth="md">
                <SectionTitle
                  khmer="រាប់ថយក្រោយទៅកាន់ថ្ងៃមង្គលការ"
                  english="The Wedding Countdown"
                />

                <RoyalCard sx={{ textAlign: "center" }}>
                  <FloralOrnament size={75} />

                  <Typography
                    className="khmer-heading"
                    sx={{
                      color: textColor,
                      fontSize: { xs: 16, md: 20 },
                      mt: 2,
                      mb: 3,
                    }}
                  >
                    {groomName} &amp; {brideName}
                  </Typography>

                  {countdown && !countdown.expired ? (
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: { xs: 1, sm: 2 },
                      }}
                    >
                      <CountdownItem value={countdown.days} label="ថ្ងៃ" />
                      <CountdownItem value={countdown.hours} label="ម៉ោង" />
                      <CountdownItem value={countdown.minutes} label="នាទី" />
                      <CountdownItem value={countdown.seconds} label="វិនាទី" />
                    </Box>
                  ) : countdown?.expired ? (
                    <Typography
                      className="khmer-heading gold-text"
                      sx={{
                        fontSize: { xs: 20, md: 27 },
                        lineHeight: 2,
                      }}
                    >
                      រីករាយថ្ងៃអាពាហ៍ពិពាហ៍!
                    </Typography>
                  ) : (
                    <Typography
                      sx={{
                        color: textColor,
                        lineHeight: 2,
                      }}
                    >
                      សូមបញ្ចូលថ្ងៃមង្គលការឱ្យបានត្រឹមត្រូវ
                      ដើម្បីបង្ហាញការរាប់ថយក្រោយ។
                    </Typography>
                  )}

                  <GoldDivider />

                  <Typography
                    className="english-heading gold-text"
                    sx={{
                      fontSize: { xs: 20, md: 27 },
                    }}
                  >
                    {formatDate(weddingDate)}
                  </Typography>

                  {weddingTime && (
                    <Typography
                      sx={{
                        color: textColor,
                        mt: 1,
                      }}
                    >
                      {weddingTime}
                    </Typography>
                  )}
                </RoyalCard>
              </Container>
            </Box>

            {/* SAVE THE DATE */}

            <Box className="royal-section">
              <Container maxWidth="md">
                <SectionTitle
                  khmer="ថ្ងៃដ៏មានអត្ថន័យ"
                  english="Save The Date"
                />

                <RoyalCard sx={{ textAlign: "center" }}>
                  <CalendarMonth
                    sx={{
                      fontSize: 55,
                      color: secondaryColor,
                    }}
                  />

                  <Typography
                    className="english-heading gold-text"
                    sx={{
                      fontSize: { xs: 28, md: 45 },
                      mt: 2,
                    }}
                  >
                    {formatDate(weddingDate) || "Wedding Day"}
                  </Typography>

                  {weddingTime && (
                    <Typography
                      sx={{
                        color: textColor,
                        fontSize: 18,
                        mt: 2,
                      }}
                    >
                      <AccessTime
                        sx={{
                          verticalAlign: "middle",
                          mr: 1,
                          color: secondaryColor,
                        }}
                      />

                      {weddingTime}
                    </Typography>
                  )}

                  <Typography
                    className="khmer-heading"
                    sx={{
                      color: secondaryColor,
                      mt: 3,
                    }}
                  >
                    រីករាយក្នុងថ្ងៃពិសេសរបស់យើង
                  </Typography>
                </RoyalCard>
              </Container>
            </Box>

            {/* EVENTS */}

            <Box
              id="events"
              className="royal-section"
              sx={{
                background: "rgba(20,5,15,.25)",
              }}
            >
              <Container maxWidth="md">
                <SectionTitle
                  khmer="កម្មវិធីមង្គលការ"
                  english="Wedding Events"
                />

                {normalizedEvents.length > 0 ? (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 3,
                    }}
                  >
                    {normalizedEvents.map((event, index) => (
                      <motion.div
                        key={event.id || index}
                        initial={{
                          opacity: 0,
                          x: index % 2 ? 30 : -30,
                        }}
                        whileInView={{
                          opacity: 1,
                          x: 0,
                        }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                      >
                        <RoyalCard>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 2,
                            }}
                          >
                            <Box
                              sx={{
                                width: 48,
                                height: 48,
                                flexShrink: 0,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                borderRadius: "50%",
                                border: `1px solid ${secondaryColor}`,
                                color: secondaryColor,
                                fontSize: 19,
                                fontWeight: 700,
                              }}
                            >
                              {index + 1}
                            </Box>

                            <Box sx={{ flex: 1 }}>
                              <Typography
                                className="khmer-heading"
                                sx={{
                                  color: secondaryColor,
                                  fontSize: { xs: 16, md: 19 },
                                }}
                              >
                                {event.title || "កម្មវិធី"}
                              </Typography>

                              {event.event_date && (
                                <Typography
                                  sx={{
                                    color: textColor,
                                    fontSize: 14,
                                    mt: 1,
                                  }}
                                >
                                  <CalendarMonth
                                    sx={{
                                      fontSize: 16,
                                      verticalAlign: "middle",
                                      mr: 1,
                                    }}
                                  />
                                  {formatEventDate(event.event_date)}
                                </Typography>
                              )}

                              {(event.time || event.event_time) && (
                                <Typography
                                  sx={{
                                    color: textColor,
                                    fontSize: 14,
                                    mt: 0.5,
                                  }}
                                >
                                  <AccessTime
                                    sx={{
                                      fontSize: 16,
                                      verticalAlign: "middle",
                                      mr: 1,
                                    }}
                                  />
                                  {event.time || event.event_time}
                                </Typography>
                              )}

                              {event.location && (
                                <Typography
                                  sx={{
                                    color: textColor,
                                    fontSize: 14,
                                    mt: 0.5,
                                  }}
                                >
                                  <LocationOn
                                    sx={{
                                      fontSize: 16,
                                      verticalAlign: "middle",
                                      mr: 1,
                                    }}
                                  />
                                  {event.location}
                                </Typography>
                              )}

                              {event.description && (
                                <Typography
                                  sx={{
                                    color: "rgba(248,238,216,.8)",
                                    mt: 1,
                                    lineHeight: 1.9,
                                  }}
                                >
                                  {event.description}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        </RoyalCard>
                      </motion.div>
                    ))}
                  </Box>
                ) : (
                  <RoyalCard sx={{ textAlign: "center" }}>
                    <Typography sx={{ color: textColor }}>
                      កម្មវិធីមង្គលការនឹងត្រូវប្រកាសនៅពេលក្រោយ។
                    </Typography>
                  </RoyalCard>
                )}
              </Container>
            </Box>

            {/* VENUE */}

            <Box
              id="venue"
              className="royal-section"
            >
              <Container maxWidth="md">
                <SectionTitle
                  khmer="ទីតាំងពិធីមង្គលការ"
                  english="Wedding Venue"
                />

                <RoyalCard sx={{ textAlign: "center" }}>
                  <LocationOn
                    sx={{
                      color: secondaryColor,
                      fontSize: 55,
                    }}
                  />

                  <Typography
                    className="khmer-heading gold-text"
                    sx={{
                      fontSize: 23,
                      mt: 2,
                    }}
                  >
                    {venue || "ទីតាំងពិធីមង្គលការ"}
                  </Typography>

                  {address && (
                    <Typography
                      sx={{
                        color: textColor,
                        mt: 2,
                        lineHeight: 2,
                      }}
                    >
                      {address}
                    </Typography>
                  )}

                  {mapUrl && isValidUrl(mapUrl) && (
                    <Button
                      component="a"
                      href={mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="royal-button"
                      startIcon={<LocationOn />}
                      endIcon={<OpenInNew />}
                      sx={{ mt: 3 }}
                    >
                      មើលទីតាំងលើផែនទី
                    </Button>
                  )}

                  {phone && (
                    <Box sx={{ mt: 3 }}>
                      <Button
                        component="a"
                        href={`tel:${phone}`}
                        className="royal-outline-button"
                        startIcon={<Phone />}
                      >
                        {phone}
                      </Button>
                    </Box>
                  )}
                </RoyalCard>
              </Container>
            </Box>

            {/* GALLERY */}

            <Box
              id="gallery"
              className="royal-section"
              sx={{
                background: "rgba(20,5,15,.3)",
              }}
            >
              <Container maxWidth="lg">
                <SectionTitle
                  khmer="អនុស្សាវរីយ៍ដ៏ស្រស់ស្អាត"
                  english="Beautiful Memories"
                />

                {normalizedGallery.length > 0 ? (
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "repeat(2,1fr)",
                        sm: "repeat(3,1fr)",
                        md: "repeat(3,1fr)",
                      },
                      gap: {
                        xs: 1.5,
                        md: 3,
                      },
                    }}
                  >
                    {normalizedGallery.map((item, index) => {
                      const imageUrl = item.image_url;

                      const openImage = () => {
                        setSelectedImage({
                          url: imageUrl,
                          caption: item.caption || "",
                        });
                      };

                      return (
                        <motion.div
                          key={item.id || imageUrl || index}
                          initial={{
                            opacity: 0,
                            y: 25,
                          }}
                          whileInView={{
                            opacity: 1,
                            y: 0,
                          }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5 }}
                        >
                          <Box
                            role="button"
                            tabIndex={0}
                            aria-label={`Open gallery image ${index + 1}`}
                            onClick={openImage}
                            onKeyDown={(event) => {
                              if (
                                event.key === "Enter" ||
                                event.key === " "
                              ) {
                                event.preventDefault();
                                openImage();
                              }
                            }}
                            sx={{
                              cursor: "pointer",
                              overflow: "hidden",
                              border: `1px solid ${borderColor}`,
                              p: 0.7,
                              background: cardColor,
                              "&:focus-visible": {
                                outline: `2px solid ${secondaryColor}`,
                                outlineOffset: 3,
                              },
                            }}
                          >
                            <Box
                              component="img"
                              src={imageUrl}
                              alt={
                                item.caption ||
                                `Wedding gallery ${index + 1}`
                              }
                              loading="lazy"
                              className="royal-gallery-image"
                              onError={(event) => {
                                console.error(
                                  "Gallery image failed:",
                                  imageUrl
                                );

                                event.currentTarget.style.display = "none";
                              }}
                              sx={{
                                display: "block",
                                width: "100%",
                                aspectRatio: "4/5",
                                objectFit: "cover",
                              }}
                            />

                            {item.caption && (
                              <Typography
                                sx={{
                                  color: textColor,
                                  fontSize: 12,
                                  textAlign: "center",
                                  p: 1,
                                }}
                              >
                                {item.caption}
                              </Typography>
                            )}
                          </Box>
                        </motion.div>
                      );
                    })}
                  </Box>
                ) : (
                  <RoyalCard sx={{ textAlign: "center" }}>
                    <FloralOrnament size={75} />

                    <Typography
                      className="english-heading gold-text"
                      sx={{
                        fontSize: 25,
                        mt: 2,
                      }}
                    >
                      Beautiful Memories
                    </Typography>

                    <Typography
                      sx={{
                        color: textColor,
                        mt: 2,
                        lineHeight: 2,
                      }}
                    >
                      រូបភាពអនុស្សាវរីយ៍នឹងត្រូវបង្ហាញនៅទីនេះ។
                    </Typography>
                  </RoyalCard>
                )}
              </Container>
            </Box>

            {/* =================================================
                PERSONAL RSVP SECTION
            ================================================= */}

            {hasPersonalInvitation && (
              <Box
                id="rsvp"
                className="royal-section"
                sx={{
                  background:
                    "linear-gradient(180deg,rgba(80,20,42,.2),rgba(20,5,15,.4))",
                }}
              >
                <Container maxWidth="md">
                  <SectionTitle
                    khmer="ការឆ្លើយតបចំពោះការអញ្ជើញ"
                    english="Kindly Reply"
                  />

                  <RoyalCard>
                    <FloralFrame
                      sx={{
                        p: { xs: 2.5, md: 4 },
                      }}
                    >
                      <Box
                        sx={{
                          textAlign: "center",
                          mb: 3,
                        }}
                      >
                        <KhmerLotus
                          size={65}
                          color={secondaryColor}
                        />

                        <Typography
                          className="khmer-heading gold-text"
                          sx={{
                            fontSize: {
                              xs: 18,
                              md: 23,
                            },
                            mt: 2,
                            lineHeight: 2,
                          }}
                        >
                          សូមមេត្តាបញ្ជាក់ការចូលរួម
                        </Typography>

                        <Typography
                          sx={{
                            color: textColor,
                            mt: 1,
                            lineHeight: 2,
                          }}
                        >
                          សូមគោរពជូន
                        </Typography>

                        <Typography
                          className="khmer-heading"
                          sx={{
                            color: secondaryColor,
                            fontSize: {
                              xs: 17,
                              md: 21,
                            },
                            mt: 1,
                          }}
                        >
                          {guestTitle}
                        </Typography>

                        <Typography
                          sx={{
                            color: accentColor,
                            fontSize: 13,
                            mt: 2,
                          }}
                        >
                          ចំនួនភ្ញៀវអតិបរមាដែលអាចចូលរួម៖{" "}
                          {guestMaxGuests} នាក់
                        </Typography>
                      </Box>

                      {rsvpSuccess ? (
                        <Box
                          sx={{
                            textAlign: "center",
                            py: 3,
                          }}
                        >
                          <CheckCircle
                            sx={{
                              color: "#81C784",
                              fontSize: 65,
                              mb: 2,
                            }}
                          />

                          <Typography
                            className="khmer-heading"
                            sx={{
                              color: "#A5D6A7",
                              fontSize: {
                                xs: 18,
                                md: 22,
                              },
                              mb: 2,
                            }}
                          >
                            បានទទួលការឆ្លើយតបរួចរាល់!
                          </Typography>

                          <Alert
                            severity="success"
                            sx={{
                              textAlign: "left",
                              fontFamily: "Battambang",
                              lineHeight: 1.9,
                            }}
                          >
                            {rsvpSuccess}
                          </Alert>

                          <Typography
                            sx={{
                              color: textColor,
                              mt: 3,
                              lineHeight: 2,
                            }}
                          >
                            សូមអរគុណចំពោះការឆ្លើយតបរបស់លោកអ្នក។
                            យើងខ្ញុំសង្ឃឹមថានឹងបានជួបលោកអ្នកក្នុងថ្ងៃដ៏ពិសេសនេះ។
                          </Typography>
                        </Box>
                      ) : (
                        <Box
                          component="form"
                          onSubmit={handleSubmitRSVP}
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 3,
                          }}
                        >
                          {rsvpError && (
                            <Alert
                              severity="error"
                              onClose={() => setRsvpError("")}
                              sx={{
                                fontFamily: "Battambang",
                                lineHeight: 1.8,
                              }}
                            >
                              {rsvpError}
                            </Alert>
                          )}

                          <TextField
                            select
                            fullWidth
                            className="royal-field"
                            label="តើលោកអ្នកអាចចូលរួមបានដែរឬទេ?"
                            value={rsvpAttendance}
                            onChange={(event) => {
                              setRsvpAttendance(event.target.value);
                              setRsvpError("");
                            }}
                            disabled={rsvpLoading}
                          >
                            <MenuItem value="yes">
                              ខ្ញុំនឹងចូលរួម
                            </MenuItem>

                            <MenuItem value="no">
                              សូមអភ័យទោស ខ្ញុំមិនអាចចូលរួមបានទេ
                            </MenuItem>

                            <MenuItem value="maybe">
                              ខ្ញុំមិនទាន់អាចបញ្ជាក់បានទេ
                            </MenuItem>
                          </TextField>

                          <TextField
                            select
                            fullWidth
                            className="royal-field"
                            label="ចំនួនអ្នកចូលរួម"
                            value={rsvpGuestsCount}
                            onChange={(event) => {
                              setRsvpGuestsCount(
                                Number(event.target.value)
                              );
                              setRsvpError("");
                            }}
                            disabled={rsvpLoading}
                            helperText={`អាចជ្រើសរើសបានច្រើនបំផុត ${guestMaxGuests} នាក់`}
                            FormHelperTextProps={{
                              sx: {
                                color: accentColor,
                                fontFamily: "Battambang",
                              },
                            }}
                          >
                            {Array.from(
                              { length: guestMaxGuests },
                              (_, index) => index + 1
                            ).map((count) => (
                              <MenuItem
                                key={count}
                                value={count}
                              >
                                {count} នាក់
                              </MenuItem>
                            ))}
                          </TextField>

                          <TextField
                            fullWidth
                            multiline
                            minRows={3}
                            maxRows={6}
                            className="royal-field"
                            label="សារជូនពរ ឬមតិបន្ថែម (មិនចាំបាច់)"
                            placeholder="សូមសរសេរសាររបស់លោកអ្នក..."
                            value={rsvpMessage}
                            onChange={(event) =>
                              setRsvpMessage(
                                event.target.value.slice(0, 2000)
                              )
                            }
                            disabled={rsvpLoading}
                            inputProps={{
                              maxLength: 2000,
                            }}
                          />

                          <Typography
                            sx={{
                              color: "rgba(248,238,216,.6)",
                              fontSize: 12,
                              textAlign: "right",
                              mt: -2,
                            }}
                          >
                            {rsvpMessage.length}/2000
                          </Typography>

                          <Button
                            type="submit"
                            className="royal-button"
                            disabled={rsvpLoading}
                            startIcon={
                              rsvpLoading
                                ? (
                                  <CircularProgress
                                    size={18}
                                    color="inherit"
                                  />
                                )
                                : <Send />
                            }
                            sx={{
                              py: 1.5,
                              fontSize: 15,
                              alignSelf: "center",
                              minWidth: {
                                xs: "100%",
                                sm: 240,
                              },
                            }}
                          >
                            {rsvpLoading
                              ? "កំពុងបញ្ជូន..."
                              : "បញ្ជូនការឆ្លើយតប"}
                          </Button>

                          <Typography
                            sx={{
                              color: "rgba(248,238,216,.55)",
                              fontSize: 11,
                              textAlign: "center",
                              lineHeight: 1.8,
                            }}
                          >
                            ព័ត៌មាននេះនឹងត្រូវរក្សាទុកជាមួយធៀបអញ្ជើញផ្ទាល់ខ្លួនរបស់លោកអ្នក។
                          </Typography>
                        </Box>
                      )}
                    </FloralFrame>
                  </RoyalCard>
                </Container>
              </Box>
            )}

            {/* LIGHTBOX */}

            <Dialog
              open={Boolean(selectedImage)}
              onClose={() => setSelectedImage(null)}
              maxWidth="lg"
              fullWidth
              fullScreen={isMobile}
              PaperProps={{
                sx: {
                  background: "#160B14",
                  border: "1px solid rgba(212,175,55,.6)",
                },
              }}
            >
              <DialogContent
                sx={{
                  p: { xs: 1, md: 2 },
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <IconButton
                  onClick={() => setSelectedImage(null)}
                  aria-label="Close image"
                  sx={{
                    position: "absolute",
                    top: 10,
                    right: 10,
                    zIndex: 2,
                    color: "#F8EED8",
                    background: "rgba(0,0,0,.55)",
                  }}
                >
                  <Close />
                </IconButton>

                {selectedImage && (
                  <>
                    <Box
                      component="img"
                      src={selectedImage.url}
                      alt={
                        selectedImage.caption ||
                        "Wedding gallery"
                      }
                      onError={(event) => {
                        console.error(
                          "Lightbox image failed:",
                          selectedImage.url
                        );

                        event.currentTarget.style.display = "none";
                      }}
                      sx={{
                        display: "block",
                        maxWidth: "100%",
                        maxHeight: isMobile
                          ? "82vh"
                          : "78vh",
                        objectFit: "contain",
                        mt: 4,
                      }}
                    />

                    {selectedImage.caption && (
                      <Typography
                        sx={{
                          color: textColor,
                          textAlign: "center",
                          mt: 2,
                        }}
                      >
                        {selectedImage.caption}
                      </Typography>
                    )}
                  </>
                )}
              </DialogContent>
            </Dialog>

            {/* FOOTER */}

            <Box
              component="footer"
              sx={{
                py: 8,
                textAlign: "center",
                background:
                  "linear-gradient(180deg,rgba(30,8,18,.3),rgba(15,4,10,.95))",
                borderTop: "1px solid rgba(212,175,55,.35)",
              }}
            >
              <Container maxWidth="md">
                <FloralOrnament size={85} />

                <Typography
                  className="script-heading gold-text"
                  sx={{
                    fontSize: { xs: 42, md: 60 },
                    mt: 2,
                  }}
                >
                  Thank You
                </Typography>

                <Typography
                  className="khmer-heading"
                  sx={{
                    color: textColor,
                    fontSize: 17,
                    mt: 2,
                  }}
                >
                  សូមអរគុណចំពោះវត្តមានដ៏មានតម្លៃរបស់លោកអ្នក
                </Typography>

                <Typography
                  className="english-heading gold-text"
                  sx={{
                    fontSize: { xs: 22, md: 30 },
                    mt: 3,
                  }}
                >
                  {groomName} &amp; {brideName}
                </Typography>

                <GoldDivider />

                <Typography
                  sx={{
                    color: "rgba(248,238,216,.5)",
                    fontSize: 11,
                    letterSpacing: 2,
                  }}
                >
                  KHMER ROYAL WEDDING INVITATION
                </Typography>
              </Container>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
}
