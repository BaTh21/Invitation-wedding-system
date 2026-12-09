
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

.khmer-royal-root .royal-photo-frame {
  position: relative;
  padding: 9px;
  border: 1px solid var(--royal-gold,#D4AF37);
  background: linear-gradient(135deg,#F8E7A0,#A8791D,#D4AF37);
  box-shadow: 0 15px 35px rgba(0,0,0,.35);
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
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  if (typeof value === "boolean") return value;

  return ["true", "1", "yes", "on"].includes(
    String(value).toLowerCase()
  );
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

// Supports URL string and Cloudinary media object.
const getMediaUrl = (value) => {
  if (!value) return "";

  const url =
    typeof value === "string"
      ? value
      : (
        value?.url ||
        value?.secure_url ||
        value?.image_url ||
        value?.video_url ||
        value?.src ||
        value?.cover_image ||
        ""
      );

  if (typeof url !== "string") return "";

  const trimmed = url.trim();

  return isValidUrl(trimmed) ? trimmed : "";
};

const getImageUrl = getMediaUrl;

// =========================================================
// YOUTUBE VIDEO HELPERS
// =========================================================

const getYouTubeVideoId = (value) => {
  const url = getMediaUrl(value);

  if (!url) return "";

  try {
    const parsed = new URL(url);

    const hostname = parsed.hostname
      .toLowerCase()
      .replace(/^www\./, "");

    let videoId = "";

    if (hostname === "youtu.be") {
      videoId = parsed.pathname
        .split("/")
        .filter(Boolean)[0];
    } else if (
      hostname === "youtube.com" ||
      hostname === "m.youtube.com" ||
      hostname === "youtube-nocookie.com"
    ) {
      if (parsed.pathname === "/watch") {
        videoId = parsed.searchParams.get("v");
      } else if (
        parsed.pathname.startsWith("/embed/") ||
        parsed.pathname.startsWith("/shorts/") ||
        parsed.pathname.startsWith("/live/")
      ) {
        videoId = parsed.pathname
          .split("/")
          .filter(Boolean)[1];
      }
    }

    if (
      !videoId ||
      !/^[a-zA-Z0-9_-]{11}$/.test(videoId)
    ) {
      return "";
    }

    return videoId;
  } catch {
    return "";
  }
};

const getYouTubeEmbedUrl = (value) => {
  const videoId = getYouTubeVideoId(value);

  if (!videoId) return "";

  return (
    `https://www.youtube-nocookie.com/embed/${videoId}` +
    "?rel=0&playsinline=1"
  );
};

const isDirectVideoUrl = (value) => {
  const url = getMediaUrl(value);

  if (!url) return false;

  if (getYouTubeVideoId(url)) return false;

  return /\.(mp4|webm|ogg|mov|m4v)(?:$|[?#])/i.test(
    url
  );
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
          background:
            "linear-gradient(90deg,transparent,#D4AF37)",
        }}
      />

      <KhmerLotus size={38} />

      <Box
        sx={{
          width: 65,
          height: "1px",
          background:
            "linear-gradient(90deg,#D4AF37,transparent)",
        }}
      />
    </Box>
  );
}

function FloralFrame({ children, sx = {} }) {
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
      {children}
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
          initial={{
            y: -40,
            opacity: 0,
            rotate: 0,
          }}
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

function RoyalCard({ children, sx = {} }) {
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

function CouplePhoto({
  src,
  name,
  fallbackColor = "#D4AF37",
}) {
  return (
    <Box
      className="royal-photo-frame"
      sx={{
        width: "100%",
        maxWidth: 330,
        mx: "auto",
        borderRadius: 1,
      }}
    >
      {src ? (
        <Box
          component="img"
          src={src}
          alt={name}
          className="royal-image"
          sx={{
            aspectRatio: "4 / 5",
            width: "100%",
            objectFit: "cover",
          }}
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <Box
          sx={{
            aspectRatio: "4 / 5",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background:
              "linear-gradient(145deg,#401827,#1B0B16)",
          }}
        >
          <KhmerLotus
            size={105}
            color={fallbackColor}
          />
        </Box>
      )}
    </Box>
  );
}

// =========================================================
// MAIN COMPONENT
// =========================================================

export default function KhmerRoyalFloral3D({
  wedding: weddingProp = {},
  settings: settingsProp = {},
  events: eventsProp = [],
  gallery: galleryProp = [],
  images: imagesProp = [],
  designSettings: designSettingsProp = {},

  guest: guestProp = null,
  invitationGuest: invitationGuestProp = null,
  invitationToken: invitationTokenProp = "",
  weddingSlug: weddingSlugProp = "",
  weddingId: weddingIdProp = null,
  isPersonalInvitation: isPersonalInvitationProp = false,
}) {
  const theme = useTheme();

  const isMobile = useMediaQuery(
    theme.breakpoints.down("md")
  );

  const audioRef = useRef(null);

  const rootId = useId().replace(/:/g, "");

  // =======================================================
  // WEDDING DATA
  // =======================================================

  const wedding = useMemo(() => {
    const nestedSettings =
      weddingProp?.settings &&
        typeof weddingProp.settings === "object"
        ? weddingProp.settings
        : {};

    return {
      ...settingsProp,
      ...nestedSettings,
      ...weddingProp,
    };
  }, [settingsProp, weddingProp]);

  const groomName = getValue(
    wedding.groom_name,
    wedding.groom,
    wedding.groom_full_name,
    "កូនប្រុស"
  );

  const brideName = getValue(
    wedding.bride_name,
    wedding.bride,
    wedding.bride_full_name,
    "កូនស្រី"
  );

  const weddingDate = getValue(
    wedding.wedding_date,
    wedding.date,
    wedding.event_date
  );

  const weddingTime = getValue(
    wedding.wedding_time,
    wedding.time
  );

  const venue = getValue(
    wedding.venue,
    wedding.venue_name,
    wedding.location
  );

  const address = getValue(
    wedding.address,
    wedding.venue_address
  );

  const mapUrl = getValue(
    wedding.map_url,
    wedding.google_map_url,
    wedding.location_url
  );

  const phone = getValue(
    wedding.phone,
    wedding.contact_phone
  );

  const message = getValue(
    wedding.message,
    wedding.welcome_message,
    "សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយសចូលរួមក្នុងពិធីអាពាហ៍ពិពាហ៍របស់យើងខ្ញុំ។"
  );

  // =======================================================
  // COVER IMAGE
  // =======================================================

  const coverImage = getImageUrl(
    getValue(
      wedding.cover_image,
      wedding.cover_image_url,
      wedding.background_image
    )
  );

  // =======================================================
  // COUPLE MEDIA
  // =======================================================

  const groomImage = getMediaUrl(
    getValue(
      wedding.groom_image,
      wedding.groom_photo,
      wedding.groom_photo_url,
      settingsProp.groom_image
    )
  );

  const brideImage = getMediaUrl(
    getValue(
      wedding.bride_image,
      wedding.bride_photo,
      wedding.bride_photo_url,
      settingsProp.bride_image
    )
  );

  const introVideoUrl = getMediaUrl(
    getValue(
      wedding.couple_video,
      wedding.intro_video_url,
      wedding.wedding_video_url,
      wedding.video_url,
      settingsProp.couple_video
    )
  );

  // Automatically detect YouTube or direct video.
  const introYouTubeEmbedUrl =
    getYouTubeEmbedUrl(introVideoUrl);

  const introDirectVideo =
    isDirectVideoUrl(introVideoUrl);

  const groomFather = getValue(
    wedding.groom_father,
    wedding.groom_father_name,
    wedding.groom_father_name_kh
  );

  const groomMother = getValue(
    wedding.groom_mother,
    wedding.groom_mother_name,
    wedding.groom_mother_name_kh
  );

  const brideFather = getValue(
    wedding.bride_father,
    wedding.bride_father_name,
    wedding.bride_father_name_kh
  );

  const brideMother = getValue(
    wedding.bride_mother,
    wedding.bride_mother_name,
    wedding.bride_mother_name_kh
  );

  // =======================================================
  // GUEST DATA
  // =======================================================

  const guest =
  guestProp ||
  invitationGuestProp ||
  null;

const guestName = String(
  getValue(
    guest?.name,
    guest?.guest_name,
    guest?.full_name
  )
).trim();

const invitationTitle = String(
  getValue(
    guest?.invitation_title,
    guest?.title,
    guest?.guest_title
  )
).trim();

const honoredGuestName = [
  invitationTitle,
  guestName,
]
  .filter(Boolean)
  .join(" ");

const guestGroup = getValue(
  guest?.group_name,
  guest?.group,
  guest?.guest_group
);

const invitationToken = getValue(
  invitationTokenProp,
  guest?.invitation_token,
  guest?.token
);

const weddingSlug = getValue(
  weddingSlugProp,
  wedding.slug,
  wedding.project_slug
);

const isPersonalInvitation = Boolean(
  isPersonalInvitationProp || guest
);

  // =======================================================
  // DESIGN SETTINGS
  // =======================================================

  const design = useMemo(() => {
    const incoming =
      designSettingsProp?.design_settings ||
      designSettingsProp?.designSettings ||
      designSettingsProp ||
      {};

    const source = {
      ...DEFAULT_DESIGN,
      ...incoming,
    };

    return {
      ...source,

      background_color: getValue(
        source.background_color,
        DEFAULT_DESIGN.background_color
      ),

      primary_color: getValue(
        source.primary_color,
        DEFAULT_DESIGN.primary_color
      ),

      secondary_color: getValue(
        source.secondary_color,
        DEFAULT_DESIGN.secondary_color
      ),

      text_color: getValue(
        source.text_color,
        DEFAULT_DESIGN.text_color
      ),

      accent_color: getValue(
        source.accent_color,
        DEFAULT_DESIGN.accent_color
      ),

      card_color: getValue(
        source.card_color,
        source.card_background_color,
        DEFAULT_DESIGN.card_color
      ),

      border_color: getValue(
        source.border_color,
        DEFAULT_DESIGN.border_color
      ),

      overlay_color: getValue(
        source.overlay_color,
        DEFAULT_DESIGN.overlay_color
      ),

      overlay_opacity: normalizeOpacity(
        source.overlay_opacity,
        DEFAULT_DESIGN.overlay_opacity
      ),

      video_opacity: normalizeOpacity(
        source.video_opacity,
        DEFAULT_DESIGN.video_opacity
      ),

      flower_animation: normalizeBoolean(
        source.flower_animation,
        true
      ),

      flower_density: normalizeDensity(
        source.flower_density,
        7
      ),

      flower_color: getValue(
        source.flower_color,
        DEFAULT_DESIGN.flower_color
      ),

      background_image: getImageUrl(
        source.background_image
      ),

      video_url: getMediaUrl(
        source.video_url
      ),

      music_url: getMediaUrl(
        getValue(
          source.music_url,
          DEFAULT_DESIGN.music_url
        )
      ),
    };
  }, [designSettingsProp]);

  const primaryColor = design.primary_color;
  const secondaryColor = design.secondary_color;
  const textColor = design.text_color;

  const rootStyle = {
    "--royal-background": design.background_color,
    "--royal-gold": secondaryColor,
    "--royal-border": design.border_color,
    "--royal-card": design.card_color,
    "--royal-text": textColor,

    backgroundColor: design.background_color,
    color: textColor,

    backgroundImage: design.background_image
      ? `url("${design.background_image}")`
      : undefined,

    backgroundPosition:
      design.background_position || "center",

    backgroundSize:
      design.background_size || "cover",

    backgroundAttachment: "fixed",
  };

  // =======================================================
  // EVENTS AND GALLERY
  // =======================================================

  const events = useMemo(() => {
    const source = Array.isArray(eventsProp)
      ? eventsProp
      : Array.isArray(wedding.events)
        ? wedding.events
        : [];

    return [...source].sort(
      (a, b) =>
        Number(a.sort_order || 0) -
        Number(b.sort_order || 0)
    );
  }, [eventsProp, wedding.events]);

  const galleryImages = useMemo(
    () =>
      normalizeImages(
        galleryProp,
        imagesProp,
        wedding.gallery,
        wedding.images,
        wedding.project_images
      ),
    [
      galleryProp,
      imagesProp,
      wedding.gallery,
      wedding.images,
      wedding.project_images,
    ]
  );

  // =======================================================
  // UI STATES
  // =======================================================

  const [coverOpened, setCoverOpened] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicVolume, setMusicVolume] = useState(45);

  const [galleryOpen, setGalleryOpen] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  const [now, setNow] = useState(Date.now());

  const [rsvpAttendance, setRsvpAttendance] = useState(
    guest?.attendance || ""
  );

  const [rsvpGuestsCount, setRsvpGuestsCount] = useState(
    Number(guest?.guests_count || 1)
  );

  const [rsvpMessage, setRsvpMessage] = useState(
    guest?.message || ""
  );

  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [rsvpSuccess, setRsvpSuccess] = useState("");
  const [rsvpError, setRsvpError] = useState("");

  // =======================================================
  // COUNTDOWN
  // =======================================================

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const countdown = useMemo(() => {
    if (!weddingDate) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        valid: false,
      };
    }

    const datePart = String(weddingDate).slice(0, 10);

    const timePart = String(
      weddingTime || "00:00:00"
    )
      .trim()
      .match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/);

    let target = NaN;

    if (timePart) {
      const hours = String(timePart[1]).padStart(2, "0");
      const minutes = timePart[2];
      const seconds = String(timePart[3] || "00");

      target = new Date(
        `${datePart}T${hours}:${minutes}:${seconds}`
      ).getTime();
    } else {
      target = new Date(
        `${datePart}T00:00:00`
      ).getTime();
    }

    if (!Number.isFinite(target)) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        valid: false,
      };
    }

    const difference = Math.max(0, target - now);

    return {
      days: Math.floor(difference / 86400000),
      hours: Math.floor(
        (difference % 86400000) / 3600000
      ),
      minutes: Math.floor(
        (difference % 3600000) / 60000
      ),
      seconds: Math.floor(
        (difference % 60000) / 1000
      ),
      valid: true,
    };
  }, [weddingDate, weddingTime, now]);

  // =======================================================
  // AUDIO CONTROL
  // =======================================================

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = musicVolume / 100;
    }
  }, [musicVolume]);

  const toggleMusic = async () => {
    const audio = audioRef.current;

    if (!audio) return;

    try {
      if (musicPlaying) {
        audio.pause();
        setMusicPlaying(false);
      } else {
        await audio.play();
        setMusicPlaying(true);
      }
    } catch (error) {
      console.warn(
        "[KhmerRoyalFloral3D] Audio error:",
        error
      );

      setMusicPlaying(false);
    }
  };

  const openInvitation = async () => {
    setCoverOpened(true);

    if (audioRef.current && design.music_url) {
      try {
        await audioRef.current.play();
        setMusicPlaying(true);
      } catch {
        setMusicPlaying(false);
      }
    }

    window.setTimeout(() => {
      document
        .getElementById("wedding-home")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 500);
  };

  // =======================================================
  // NAVIGATION
  // =======================================================

  const navigationItems = [
    { label: "ទំព័រដើម", id: "wedding-home" },
    { label: "គូស្វាមីភរិយា", id: "wedding-couple" },
    { label: "កម្មវិធី", id: "wedding-events" },
    { label: "ទីតាំង", id: "wedding-venue" },
    { label: "រូបភាព", id: "wedding-gallery" },
    { label: "ការឆ្លើយតប", id: "wedding-rsvp" },
  ];

  const navigateTo = (id) => {
    setMenuOpen(false);

    document
      .getElementById(id)
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  };

  // =======================================================
  // GALLERY
  // =======================================================

  const openGalleryImage = (index) => {
    setActiveImage(index);
    setGalleryOpen(true);
  };

  const closeGallery = () => {
    setGalleryOpen(false);
  };

  const showPreviousImage = () => {
    setActiveImage((current) =>
      current <= 0
        ? galleryImages.length - 1
        : current - 1
    );
  };

  const showNextImage = () => {
    setActiveImage((current) =>
      current >= galleryImages.length - 1
        ? 0
        : current + 1
    );
  };

  // =======================================================
  // RSVP SUBMISSION
  // =======================================================

  const submitRSVP = async (event) => {
    event.preventDefault();

    setRsvpError("");
    setRsvpSuccess("");

    if (!rsvpAttendance) {
      setRsvpError(
        "សូមជ្រើសរើសការឆ្លើយតបរបស់អ្នក។"
      );
      return;
    }

    if (!weddingSlug) {
      setRsvpError(
        "មិនមានលេខសម្គាល់កម្មវិធីមង្គលការទេ។"
      );
      return;
    }

    if (
      isPersonalInvitation &&
      !invitationToken
    ) {
      setRsvpError(
        "មិនមានលេខកូដធៀបអញ្ជើញផ្ទាល់ខ្លួនទេ។"
      );
      return;
    }

    const payload = {
      attendance: rsvpAttendance,

      guests_count:
        rsvpAttendance === "yes"
          ? Math.min(
            20,
            Math.max(
              1,
              Number(rsvpGuestsCount) || 1
            )
          )
          : 1,

      message: rsvpMessage.trim(),
    };

    try {
      setRsvpLoading(true);

      const endpoint = isPersonalInvitation
        ? `/rsvp/public/${encodeURIComponent(weddingSlug)}/${encodeURIComponent(invitationToken)}`
        : `/rsvp/public/${encodeURIComponent(weddingSlug)}`;

      await api.post(endpoint, payload);

      setRsvpSuccess(
        "សូមអរគុណ! ការឆ្លើយតបរបស់អ្នកត្រូវបានរក្សាទុកដោយជោគជ័យ។"
      );
    } catch (error) {
      console.error(
        "[KhmerRoyalFloral3D] RSVP error:",
        error
      );

      setRsvpError(
        error.response?.data?.detail ||
        error.response?.data?.message ||
        "មិនអាចផ្ញើការឆ្លើយតបបានទេ។ សូមព្យាយាមម្ដងទៀត។"
      );
    } finally {
      setRsvpLoading(false);
    }
  };

  // =======================================================
  // RENDER
  // =======================================================

  return (
    <Box
      id={`khmer-royal-${rootId}`}
      className="khmer-royal-root"
      sx={rootStyle}
    >
      <style>{themeFonts}</style>

      {/* BACKGROUND VIDEO */}

      {design.video_url && (
        <Box
          component="video"
          src={design.video_url}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          sx={{
            position: "fixed",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: design.video_opacity,
            zIndex: -1,
            pointerEvents: "none",
          }}
        />
      )}

      {/* BACKGROUND OVERLAY */}

      <Box
        sx={{
          position: "fixed",
          inset: 0,
          zIndex: -1,
          pointerEvents: "none",
          backgroundColor: design.overlay_color,
          opacity: design.overlay_opacity,
        }}
      />

      {/* AUDIO */}

      {design.music_url && (
        <audio
          ref={audioRef}
          src={design.music_url}
          loop
          preload="none"
          onPlay={() => setMusicPlaying(true)}
          onPause={() => setMusicPlaying(false)}
        />
      )}

      {/* FLOATING FLOWERS */}

      <FloatingFlowers
        enabled={design.flower_animation}
        density={design.flower_density}
        color={design.flower_color}
      />

      {/* ===================================================
          OPENING COVER
      =================================================== */}

      <AnimatePresence>
        {!coverOpened && (
          <motion.div
            key="wedding-cover"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              scale: 1.04,
              transition: { duration: 1.1 },
            }}
            style={{
              position: "relative",
              zIndex: 20,
            }}
          >
            <Box
              className="royal-cover"
              sx={{
                backgroundImage: coverImage
                  ? `linear-gradient(rgba(22,11,20,.58),rgba(22,11,20,.78)),url("${coverImage}")`
                  : "radial-gradient(circle at center,#57243A 0%,#2B101B 55%,#160B14 100%)",
                backgroundSize: "cover",
                backgroundPosition: "center",
                px: 2,
              }}
            >
              <FloatingFlowers
                enabled={design.flower_animation}
                density={Math.min(
                  12,
                  design.flower_density
                )}
                color={design.flower_color}
              />

              <motion.div
                initial={{ y: 35, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 1.2 }}
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <FloralFrame
                  sx={{
                    width: "min(90%,720px)",
                    textAlign: "center",
                    py: { xs: 5, md: 7 },
                    px: { xs: 2, md: 5 },
                    background: "rgba(30,8,18,.65)",
                    backdropFilter: "blur(12px)",
                    boxShadow:
                      "0 20px 70px rgba(0,0,0,.4)",
                  }}
                >
                  <KhmerLotus
                    size={90}
                    color={secondaryColor}
                  />

                  <Typography
                    className="khmer-heading"
                    sx={{
                      mt: 2,
                      color: secondaryColor,
                      fontSize: { xs: 18, md: 24 },
                    }}
                  >
                    សិរីមង្គលអាពាហ៍ពិពាហ៍
                  </Typography>

                  <Typography
                    className="script-heading gold-text"
                    sx={{
                      mt: 2,
                      fontSize: { xs: 43, md: 65 },
                    }}
                  >
                    Wedding Invitation
                  </Typography>

                  <Box sx={{ my: 3 }}>
                    <Typography
                      className="khmer-heading"
                      sx={{
                        color: textColor,
                        fontSize: { xs: 22, md: 31 },
                        lineHeight: 1.8,
                      }}
                    >
                      {groomName}
                    </Typography>

                    <Typography
                      sx={{
                        color: secondaryColor,
                        fontSize: 28,
                        my: 0.5,
                      }}
                    >
                      &
                    </Typography>

                    <Typography
                      className="khmer-heading"
                      sx={{
                        color: textColor,
                        fontSize: { xs: 22, md: 31 },
                        lineHeight: 1.8,
                      }}
                    >
                      {brideName}
                    </Typography>
                  </Box>

                  {isPersonalInvitation && honoredGuestName && (
                    <Box
                      sx={{
                        my: 3,
                        py: 2,
                        px: 2,
                        borderTop:
                          "1px solid rgba(212,175,55,.45)",
                        borderBottom:
                          "1px solid rgba(212,175,55,.45)",
                      }}
                    >
                      <Typography
                        sx={{
                          color: secondaryColor,
                          fontFamily: "Battambang",
                          fontSize: 14,
                        }}
                      >
                        សូមគោរពអញ្ជើញ
                      </Typography>

                      <Typography
                        sx={{
                          color: "#FFF1B8",
                          fontFamily: "Moul",
                          fontSize: {
                            xs: 17,
                            md: 20,
                          },
                          mt: 1,
                          lineHeight: 1.9,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {honoredGuestName}
                      </Typography>

                      {guestGroup && (
                        <Typography
                          sx={{
                            color: textColor,
                            fontFamily: "Battambang",
                            fontSize: 13,
                            mt: 0.5,
                          }}
                        >
                          {guestGroup}
                        </Typography>
                      )}
                    </Box>
                  )}

                  {weddingDate && (
                    <Typography
                      sx={{
                        color: "#F8EED8",
                        fontFamily: "Battambang",
                        mt: 2,
                      }}
                    >
                      {formatDate(weddingDate)}
                    </Typography>
                  )}

                  <GoldDivider />

                  <Button
                    onClick={openInvitation}
                    className="royal-button"
                    endIcon={<KeyboardArrowDown />}
                    sx={{
                      mt: 1,
                      minWidth: 190,
                      fontSize: 15,
                    }}
                  >
                    បើកធៀបអញ្ជើញ
                  </Button>
                </FloralFrame>
              </motion.div>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================================================
          MAIN INVITATION
      =================================================== */}

      {coverOpened && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          {/* NAVIGATION */}

          <Box
            className="royal-nav"
            sx={{
              position: "sticky",
              top: 0,
              zIndex: 15,
              px: { xs: 2, md: 4 },
              py: 1.2,
            }}
          >
            <Container maxWidth="xl">
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 2,
                }}
              >
                <Typography
                  className="khmer-heading"
                  sx={{
                    color: secondaryColor,
                    fontSize: { xs: 13, md: 17 },
                  }}
                >
                  {groomName} & {brideName}
                </Typography>

                {isMobile ? (
                  <IconButton
                    onClick={() =>
                      setMenuOpen((value) => !value)
                    }
                    sx={{ color: secondaryColor }}
                    aria-label="Toggle navigation"
                  >
                    {menuOpen ? <Close /> : <Menu />}
                  </IconButton>
                ) : (
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2.5,
                    }}
                  >
                    {navigationItems.map((item) => (
                      <Button
                        key={item.id}
                        onClick={() =>
                          navigateTo(item.id)
                        }
                        sx={{
                          color: textColor,
                          fontFamily: "Battambang",
                          fontSize: 12,
                          minWidth: 0,
                          "&:hover": {
                            color: secondaryColor,
                          },
                        }}
                      >
                        {item.label}
                      </Button>
                    ))}
                  </Box>
                )}

                <IconButton
                  onClick={toggleMusic}
                  sx={{
                    color: secondaryColor,
                    border:
                      "1px solid rgba(212,175,55,.45)",
                  }}
                  aria-label="Toggle wedding music"
                >
                  {musicPlaying ? <Pause /> : <VolumeUp />}
                </IconButton>
              </Box>

              <AnimatePresence>
                {isMobile && menuOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{
                      height: "auto",
                      opacity: 1,
                    }}
                    exit={{
                      height: 0,
                      opacity: 0,
                    }}
                    style={{ overflow: "hidden" }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        py: 1,
                      }}
                    >
                      {navigationItems.map((item) => (
                        <Button
                          key={item.id}
                          onClick={() =>
                            navigateTo(item.id)
                          }
                          sx={{
                            color: textColor,
                            fontFamily: "Battambang",
                            justifyContent: "flex-start",
                            py: 1,
                          }}
                        >
                          {item.label}
                        </Button>
                      ))}
                    </Box>
                  </motion.div>
                )}
              </AnimatePresence>
            </Container>
          </Box>

          {/* HOME / HERO */}

          <Box
            id="wedding-home"
            className="royal-section"
            sx={{
              minHeight: {
                xs: "75vh",
                md: "85vh",
              },
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              px: 2,
              backgroundImage: coverImage
                ? `linear-gradient(rgba(22,11,20,.58),rgba(22,11,20,.76)),url("${coverImage}")`
                : undefined,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <Container maxWidth="md">

              {/* ===================================================
                  COUPLE VIDEO
                  YouTube uses iframe.
                  MP4 / WEBM / OGG uses video.
              =================================================== */}

              {introVideoUrl && (
                <Box
                  sx={{
                    maxWidth: 850,
                    mx: "auto",
                    mb: 5,
                    p: 1,
                    border: `1px solid ${secondaryColor}`,
                    background: "rgba(30,8,18,.75)",
                    boxShadow:
                      "0 15px 45px rgba(0,0,0,.4)",
                  }}
                >
                  {/* YOUTUBE VIDEO */}

                  {introYouTubeEmbedUrl ? (
                    <Box
                      sx={{
                        position: "relative",
                        width: "100%",
                        aspectRatio: "16 / 9",
                        overflow: "hidden",
                        background: "#160B14",
                      }}
                    >
                      <Box
                        component="iframe"
                        src={introYouTubeEmbedUrl}
                        title="Wedding Couple Video"
                        loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                        sx={{
                          position: "absolute",
                          inset: 0,
                          width: "100%",
                          height: "100%",
                          border: 0,
                        }}
                      />
                    </Box>
                  ) : introDirectVideo ? (
                    /* DIRECT VIDEO */

                    <Box
                      component="video"
                      src={introVideoUrl}
                      poster={coverImage || undefined}
                      controls
                      playsInline
                      preload="metadata"
                      sx={{
                        display: "block",
                        width: "100%",
                        aspectRatio: "16 / 9",
                        objectFit: "cover",
                        background: "#160B14",
                      }}
                      onError={(event) => {
                        console.error(
                          "[KhmerRoyalFloral3D] Direct couple video failed:",
                          introVideoUrl,
                          event
                        );
                      }}
                    />
                  ) : (
                    /* UNSUPPORTED VIDEO URL */

                    <Box
                      sx={{
                        width: "100%",
                        aspectRatio: "16 / 9",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexDirection: "column",
                        gap: 1,
                        background: "#160B14",
                        p: 3,
                        textAlign: "center",
                      }}
                    >
                      <Typography
                        sx={{
                          color: secondaryColor,
                          fontFamily: "Battambang",
                        }}
                      >
                        មិនអាចស្គាល់ទម្រង់វីដេអូនេះបានទេ
                      </Typography>

                      <Typography
                        sx={{
                          color: textColor,
                          fontSize: 12,
                          wordBreak: "break-all",
                        }}
                      >
                        {introVideoUrl}
                      </Typography>
                    </Box>
                  )}

                  <Typography
                    className="khmer-heading"
                    sx={{
                      color: secondaryColor,
                      textAlign: "center",
                      mt: 2,
                      fontSize: {
                        xs: 14,
                        md: 18,
                      },
                    }}
                  >
                    វីដេអូអនុស្សាវរីយ៍របស់យើង
                  </Typography>
                </Box>
              )}

              <motion.div
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1 }}
              >
                <KhmerLotus
                  size={100}
                  color={secondaryColor}
                />

                <Typography
                  className="script-heading gold-text"
                  sx={{
                    fontSize: {
                      xs: 43,
                      md: 68,
                    },
                    mt: 2,
                  }}
                >
                  Together Forever
                </Typography>

                <Typography
                  className="khmer-heading"
                  sx={{
                    color: secondaryColor,
                    fontSize: {
                      xs: 19,
                      md: 26,
                    },
                    mt: 2,
                  }}
                >
                  សូមគោរពអញ្ជើញចូលរួមក្នុងពិធីអាពាហ៍ពិពាហ៍
                </Typography>

                <Typography
                  className="khmer-heading"
                  sx={{
                    color: textColor,
                    fontSize: {
                      xs: 25,
                      md: 39,
                    },
                    lineHeight: 1.8,
                    mt: 3,
                  }}
                >
                  {groomName}
                </Typography>

                <Typography
                  className="script-heading"
                  sx={{
                    color: secondaryColor,
                    fontSize: 48,
                  }}
                >
                  &
                </Typography>

                <Typography
                  className="khmer-heading"
                  sx={{
                    color: textColor,
                    fontSize: {
                      xs: 25,
                      md: 39,
                    },
                    lineHeight: 1.8,
                  }}
                >
                  {brideName}
                </Typography>

                <GoldDivider />

                {weddingDate && (
                  <Typography
                    sx={{
                      color: textColor,
                      fontFamily: "Battambang",
                      fontSize: {
                        xs: 15,
                        md: 18,
                      },
                    }}
                  >
                    <CalendarMonth
                      sx={{
                        verticalAlign: "middle",
                        mr: 1,
                        color: secondaryColor,
                      }}
                    />
                    {formatDate(weddingDate)}
                  </Typography>
                )}

                {weddingTime && (
                  <Typography
                    sx={{
                      color: textColor,
                      fontFamily: "Battambang",
                      mt: 1,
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
                  sx={{
                    maxWidth: 700,
                    mx: "auto",
                    mt: 4,
                    lineHeight: 2.1,
                    color: textColor,
                    fontFamily: "Battambang",
                    fontSize: 14,
                  }}
                >
                  {message}
                </Typography>
              </motion.div>
            </Container>
          </Box>

          {/* COUNTDOWN */}

          {countdown.valid && (
            <Box
              className="royal-section"
              sx={{
                py: 7,
                background: "rgba(20,7,15,.48)",
                textAlign: "center",
              }}
            >
              <Container maxWidth="md">
                <SectionTitle
                  english="The Big Day"
                  khmer="រាប់ថយក្រោយទៅកាន់ថ្ងៃមង្គល"
                  color={secondaryColor}
                />

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "repeat(2,1fr)",
                      sm: "repeat(4,1fr)",
                    },
                    gap: 2,
                  }}
                >
                  {[
                    ["ថ្ងៃ", countdown.days],
                    ["ម៉ោង", countdown.hours],
                    ["នាទី", countdown.minutes],
                    ["វិនាទី", countdown.seconds],
                  ].map(([label, value]) => (
                    <RoyalCard
                      key={label}
                      sx={{ textAlign: "center" }}
                    >
                      <Typography
                        className="english-heading gold-text"
                        sx={{
                          fontSize: {
                            xs: 35,
                            md: 48,
                          },
                          fontWeight: 700,
                        }}
                      >
                        {String(value).padStart(2, "0")}
                      </Typography>

                      <Typography
                        sx={{
                          color: textColor,
                          fontFamily: "Battambang",
                          mt: 1,
                        }}
                      >
                        {label}
                      </Typography>
                    </RoyalCard>
                  ))}
                </Box>

                <Box sx={{ mt: 4 }}>
                  <KhmerLotus
                    size={75}
                    color={secondaryColor}
                  />
                </Box>
              </Container>
            </Box>
          )}

          {/* COUPLE */}

          <Box
            id="wedding-couple"
            className="royal-section"
          >
            <Container maxWidth="lg">
              <SectionTitle
                english="The Couple"
                khmer="គូស្វាមីភរិយា"
                color={secondaryColor}
              />

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "1fr 1fr",
                  },
                  gap: {
                    xs: 5,
                    md: 8,
                  },
                  alignItems: "center",
                }}
              >
                {/* GROOM */}

                <Box sx={{ textAlign: "center" }}>
                  <CouplePhoto
                    src={groomImage}
                    name={groomName}
                    fallbackColor={secondaryColor}
                  />

                  <Typography
                    className="script-heading"
                    sx={{
                      color: secondaryColor,
                      fontSize: 40,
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

                  {(groomFather || groomMother) && (
                    <Typography
                      sx={{
                        color: textColor,
                        fontFamily: "Battambang",
                        lineHeight: 2,
                        mt: 2,
                      }}
                    >
                      {groomFather && (
                        <>លោក {groomFather}</>
                      )}

                      {groomFather && groomMother && <br />}

                      {groomMother && (
                        <>លោកស្រី {groomMother}</>
                      )}
                    </Typography>
                  )}
                </Box>

                {/* BRIDE */}

                <Box sx={{ textAlign: "center" }}>
                  <CouplePhoto
                    src={brideImage}
                    name={brideName}
                    fallbackColor={secondaryColor}
                  />

                  <Typography
                    className="script-heading"
                    sx={{
                      color: secondaryColor,
                      fontSize: 40,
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

                  {(brideFather || brideMother) && (
                    <Typography
                      sx={{
                        color: textColor,
                        fontFamily: "Battambang",
                        lineHeight: 2,
                        mt: 2,
                      }}
                    >
                      {brideFather && (
                        <>លោក {brideFather}</>
                      )}

                      {brideFather && brideMother && <br />}

                      {brideMother && (
                        <>លោកស្រី {brideMother}</>
                      )}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Container>
          </Box>

          {/* EVENTS */}

          {events.length > 0 && (
            <Box
              id="wedding-events"
              className="royal-section"
              sx={{
                background: "rgba(20,7,15,.45)",
              }}
            >
              <Container maxWidth="lg">
                <SectionTitle
                  english="Wedding Schedule"
                  khmer="កម្មវិធីពិធីមង្គលការ"
                  color={secondaryColor}
                />

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      md: "repeat(2,1fr)",
                    },
                    gap: 3,
                  }}
                >
                  {events.map((item, index) => (
                    <RoyalCard key={item.id || index}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                          mb: 2,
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
                            border:
                              `1px solid ${secondaryColor}`,
                            color: secondaryColor,
                            fontSize: 20,
                          }}
                        >
                          {index + 1}
                        </Box>

                        <Box sx={{ flex: 1 }}>
                          <Typography
                            className="khmer-heading"
                            sx={{
                              color: secondaryColor,
                              fontSize: 17,
                            }}
                          >
                            {item.title ||
                              item.name ||
                              `កម្មវិធីទី ${index + 1}`}
                          </Typography>

                          {item.event_date && (
                            <Typography
                              sx={{
                                color: textColor,
                                fontFamily: "Battambang",
                                fontSize: 13,
                                mt: 0.5,
                              }}
                            >
                              {formatDate(item.event_date)}
                            </Typography>
                          )}
                        </Box>
                      </Box>

                      {item.time && (
                        <Typography
                          sx={{
                            color: textColor,
                            fontFamily: "Battambang",
                            mb: 1,
                          }}
                        >
                          <AccessTime
                            sx={{
                              fontSize: 17,
                              verticalAlign: "middle",
                              color: secondaryColor,
                              mr: 1,
                            }}
                          />
                          {item.time}
                        </Typography>
                      )}

                      {item.location && (
                        <Typography
                          sx={{
                            color: textColor,
                            fontFamily: "Battambang",
                            mb: 1,
                          }}
                        >
                          <LocationOn
                            sx={{
                              fontSize: 17,
                              verticalAlign: "middle",
                              color: secondaryColor,
                              mr: 1,
                            }}
                          />
                          {item.location}
                        </Typography>
                      )}

                      {item.description && (
                        <Typography
                          sx={{
                            color: textColor,
                            fontFamily: "Battambang",
                            fontSize: 13,
                            lineHeight: 2,
                            mt: 1,
                          }}
                        >
                          {item.description}
                        </Typography>
                      )}
                    </RoyalCard>
                  ))}
                </Box>
              </Container>
            </Box>
          )}

          {/* VENUE */}

          {(venue || address || mapUrl) && (
            <Box
              id="wedding-venue"
              className="royal-section"
            >
              <Container maxWidth="md">
                <SectionTitle
                  english="Wedding Venue"
                  khmer="ទីតាំងប្រារព្ធពិធី"
                  color={secondaryColor}
                />

                <RoyalCard sx={{ textAlign: "center" }}>
                  <LocationOn
                    sx={{
                      color: secondaryColor,
                      fontSize: 48,
                    }}
                  />

                  {venue && (
                    <Typography
                      className="khmer-heading"
                      sx={{
                        color: secondaryColor,
                        fontSize: 20,
                        mt: 2,
                      }}
                    >
                      {venue}
                    </Typography>
                  )}

                  {address && (
                    <Typography
                      sx={{
                        color: textColor,
                        fontFamily: "Battambang",
                        lineHeight: 2,
                        mt: 2,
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
                      endIcon={<OpenInNew />}
                      sx={{ mt: 3 }}
                    >
                      មើលទីតាំងលើផែនទី
                    </Button>
                  )}

                  {phone && (
                    <Typography
                      sx={{
                        color: textColor,
                        fontFamily: "Battambang",
                        mt: 3,
                      }}
                    >
                      <Phone
                        sx={{
                          color: secondaryColor,
                          verticalAlign: "middle",
                          mr: 1,
                        }}
                      />
                      {phone}
                    </Typography>
                  )}
                </RoyalCard>
              </Container>
            </Box>
          )}

          {/* GALLERY */}

          <Box
            id="wedding-gallery"
            className="royal-section"
            sx={{
              background: "rgba(20,7,15,.45)",
            }}
          >
            <Container maxWidth="lg">
              <SectionTitle
                english="Our Memories"
                khmer="រូបភាពអនុស្សាវរីយ៍"
                color={secondaryColor}
              />

              {galleryImages.length > 0 ? (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "repeat(2,1fr)",
                      sm: "repeat(3,1fr)",
                      md: "repeat(4,1fr)",
                    },
                    gap: 2,
                  }}
                >
                  {galleryImages.map((image, index) => (
                    <Box
                      key={image.id || image.image_url}
                      onClick={() =>
                        openGalleryImage(index)
                      }
                      role="button"
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (
                          event.key === "Enter" ||
                          event.key === " "
                        ) {
                          event.preventDefault();
                          openGalleryImage(index);
                        }
                      }}
                      sx={{
                        cursor: "pointer",
                        overflow: "hidden",
                        p: 0.8,
                        border:
                          `1px solid ${secondaryColor}`,
                        background: "rgba(30,8,18,.7)",
                        "&:hover img": {
                          transform: "scale(1.07)",
                        },
                      }}
                    >
                      <Box
                        component="img"
                        src={image.image_url}
                        alt={
                          image.caption ||
                          `Wedding gallery ${index + 1}`
                        }
                        loading="lazy"
                        className="royal-gallery-image"
                        sx={{
                          display: "block",
                          width: "100%",
                          aspectRatio: "1 / 1",
                          objectFit: "cover",
                        }}
                      />

                      {image.caption && (
                        <Typography
                          sx={{
                            color: textColor,
                            textAlign: "center",
                            fontFamily: "Battambang",
                            fontSize: 12,
                            py: 1,
                          }}
                        >
                          {image.caption}
                        </Typography>
                      )}
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box
                  sx={{
                    textAlign: "center",
                    py: 5,
                  }}
                >
                  <KhmerLotus
                    size={85}
                    color={secondaryColor}
                  />

                  <Typography
                    sx={{
                      color: textColor,
                      fontFamily: "Battambang",
                      mt: 2,
                    }}
                  >
                    មិនទាន់មានរូបភាពនៅឡើយទេ
                  </Typography>
                </Box>
              )}
            </Container>
          </Box>

          {/* GALLERY LIGHTBOX */}

          <Dialog
            open={galleryOpen}
            onClose={closeGallery}
            maxWidth="lg"
            fullWidth
            PaperProps={{
              sx: {
                background: "#160B14",
                border: `1px solid ${secondaryColor}`,
              },
            }}
          >
            <DialogContent
              sx={{
                p: { xs: 1, md: 2 },
                position: "relative",
                textAlign: "center",
              }}
            >
              <IconButton
                onClick={closeGallery}
                sx={{
                  position: "absolute",
                  top: 8,
                  right: 8,
                  zIndex: 2,
                  color: secondaryColor,
                  background: "rgba(0,0,0,.55)",
                }}
              >
                <Close />
              </IconButton>

              {galleryImages[activeImage] && (
                <>
                  <Box
                    component="img"
                    src={
                      galleryImages[activeImage].image_url
                    }
                    alt={
                      galleryImages[activeImage].caption ||
                      "Wedding gallery"
                    }
                    sx={{
                      display: "block",
                      maxWidth: "100%",
                      maxHeight: "75vh",
                      objectFit: "contain",
                      mx: "auto",
                    }}
                  />

                  {galleryImages[activeImage].caption && (
                    <Typography
                      sx={{
                        color: textColor,
                        fontFamily: "Battambang",
                        mt: 2,
                      }}
                    >
                      {galleryImages[activeImage].caption}
                    </Typography>
                  )}

                  {galleryImages.length > 1 && (
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        gap: 2,
                        mt: 2,
                      }}
                    >
                      <Button
                        onClick={showPreviousImage}
                        className="royal-outline-button"
                      >
                        រូបមុន
                      </Button>

                      <Button
                        onClick={showNextImage}
                        className="royal-outline-button"
                      >
                        រូបបន្ទាប់
                      </Button>
                    </Box>
                  )}
                </>
              )}
            </DialogContent>
          </Dialog>

          {/* RSVP */}

          <Box
            id="wedding-rsvp"
            className="royal-section"
          >
            <Container maxWidth="sm">
              <SectionTitle
                english="Kindly Respond"
                khmer="សូមមេត្តាឆ្លើយតបការអញ្ជើញ"
                color={secondaryColor}
              />

              <RoyalCard>
                {isPersonalInvitation && honoredGuestName && (
                  <Box
                    sx={{
                      textAlign: "center",
                      mb: 3,
                      pb: 2,
                      borderBottom:
                        "1px solid rgba(212,175,55,.3)",
                    }}
                  >
                    <Typography
                      sx={{
                        color: secondaryColor,
                        fontFamily: "Battambang",
                      }}
                    >
                      ការឆ្លើយតបសម្រាប់
                    </Typography>

                    <Typography
                      className="khmer-heading"
                      sx={{
                        color: textColor,
                        fontSize: 18,
                        mt: 1,
                        lineHeight: 1.9,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {honoredGuestName}
                    </Typography>
                  </Box>
                )}

                <Box
                  component="form"
                  onSubmit={submitRSVP}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 2.5,
                  }}
                >
                  <Typography
                    sx={{
                      color: textColor,
                      fontFamily: "Battambang",
                      textAlign: "center",
                    }}
                  >
                    តើលោកអ្នកអាចចូលរួមក្នុងពិធីមង្គលការបានដែរឬទេ?
                  </Typography>

                  <TextField
                    select
                    fullWidth
                    required
                    label="ការឆ្លើយតប"
                    className="royal-field"
                    value={rsvpAttendance}
                    onChange={(event) => {
                      setRsvpAttendance(
                        event.target.value
                      );

                      setRsvpError("");
                      setRsvpSuccess("");
                    }}
                  >
                    <MenuItem value="yes">
                      បាទ/ចាស ខ្ញុំនឹងចូលរួម
                    </MenuItem>

                    <MenuItem value="no">
                      សូមអភ័យទោស ខ្ញុំមិនអាចចូលរួមបានទេ
                    </MenuItem>
                  </TextField>

                  {rsvpAttendance === "yes" && (
                    <TextField
                      select
                      fullWidth
                      label="ចំនួនអ្នកចូលរួម"
                      className="royal-field"
                      value={rsvpGuestsCount}
                      onChange={(event) =>
                        setRsvpGuestsCount(
                          Number(event.target.value)
                        )
                      }
                    >
                      {Array.from(
                        { length: 20 },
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
                  )}

                  <TextField
                    fullWidth
                    multiline
                    minRows={3}
                    label="សារជូនពរ (បើមាន)"
                    className="royal-field"
                    value={rsvpMessage}
                    onChange={(event) =>
                      setRsvpMessage(event.target.value)
                    }
                  />

                  {rsvpError && (
                    <Alert severity="error">
                      {rsvpError}
                    </Alert>
                  )}

                  {rsvpSuccess && (
                    <Alert
                      severity="success"
                      icon={<CheckCircle />}
                    >
                      {rsvpSuccess}
                    </Alert>
                  )}

                  <Button
                    type="submit"
                    disabled={rsvpLoading}
                    className="royal-button"
                    endIcon={
                      rsvpLoading
                        ? <CircularProgress size={18} />
                        : <Send />
                    }
                    sx={{
                      py: 1.4,
                      fontSize: 15,
                    }}
                  >
                    {rsvpLoading
                      ? "កំពុងផ្ញើ..."
                      : "ផ្ញើការឆ្លើយតប"}
                  </Button>
                </Box>
              </RoyalCard>
            </Container>
          </Box>

          {/* MUSIC CONTROL PANEL */}

          <Box
            sx={{
              position: "fixed",
              right: { xs: 12, md: 22 },
              bottom: { xs: 12, md: 22 },
              zIndex: 14,
              width: { xs: 190, md: 230 },
              p: 1.5,
              borderRadius: 2,
              background: "rgba(30,8,18,.94)",
              border:
                "1px solid rgba(212,175,55,.5)",
              boxShadow:
                "0 8px 25px rgba(0,0,0,.3)",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <IconButton
                onClick={toggleMusic}
                sx={{ color: secondaryColor }}
                size="small"
              >
                {musicPlaying
                  ? <Pause />
                  : <PlayArrow />}
              </IconButton>

              <Typography
                sx={{
                  color: textColor,
                  fontFamily: "Battambang",
                  fontSize: 11,
                  flex: 1,
                }}
              >
                តន្ត្រីមង្គលការ
              </Typography>

              <VolumeUp
                sx={{
                  color: secondaryColor,
                  fontSize: 17,
                }}
              />
            </Box>

            <Slider
              size="small"
              min={0}
              max={100}
              value={musicVolume}
              onChange={(_, value) =>
                setMusicVolume(value)
              }
              sx={{
                color: secondaryColor,
                px: 1,
                py: 0,
              }}
              aria-label="Music volume"
            />
          </Box>

          {/* FOOTER */}

          <Box
            component="footer"
            sx={{
              py: 7,
              px: 2,
              textAlign: "center",
              background: "rgba(15,5,12,.7)",
              borderTop:
                "1px solid rgba(212,175,55,.35)",
            }}
          >
            <KhmerLotus
              size={85}
              color={secondaryColor}
            />

            <Typography
              className="script-heading gold-text"
              sx={{
                fontSize: {
                  xs: 37,
                  md: 52,
                },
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
              sx={{
                color: secondaryColor,
                fontFamily: "Battambang",
                fontSize: 13,
                mt: 3,
              }}
            >
              {groomName} & {brideName}
            </Typography>

            {weddingDate && (
              <Typography
                sx={{
                  color: textColor,
                  fontFamily: "Battambang",
                  fontSize: 12,
                  mt: 1,
                }}
              >
                {formatDate(weddingDate)}
              </Typography>
            )}

            <GoldDivider />

            <Typography
              sx={{
                color: "rgba(248,238,216,.55)",
                fontFamily: "Battambang",
                fontSize: 10,
              }}
            >
              © {new Date().getFullYear()} Khmer Wedding Invitation
            </Typography>
          </Box>
        </motion.div>
      )}
    </Box>
  );
}
