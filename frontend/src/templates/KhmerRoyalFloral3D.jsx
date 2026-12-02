
import React, { useEffect, useMemo, useRef, useState } from "react";

import {
  Box,
  Typography,
  Container,
  Button,
  Divider,
  Slider,
  IconButton,
  Dialog,
  DialogContent,
  useMediaQuery,
} from "@mui/material";

import {
  LocationOn,
  FavoriteBorder,
  VolumeUp,
  VolumeOff,
  PlayArrow,
  Pause,
  KeyboardArrowDown,
  CalendarMonth,
  AccessTime,
  Close,
  Menu,
} from "@mui/icons-material";

import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@mui/material/styles";

// ============================================================
// KHMER ROYAL FLORAL 3D — DEFAULT DESIGN
// ============================================================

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

  background_position: "center center",
  background_size: "cover",

  video_url: "",
  video_opacity: 0.2,

  music_url: "/media/khmer-wedding-music.mp3",

  flower_animation: true,
  flower_color: "#E8A0B0",
  flower_density: 7,

  font_family: "Battambang",
};

const themeFonts = `
@import url('https://fonts.googleapis.com/css2?family=Battambang:wght@300;400;700&family=Moul&family=Playfair+Display:wght@400;500;600;700&family=Great+Vibes&display=swap');

.khmer-royal-root {
  font-family: 'Battambang', sans-serif;
}

.khmer-royal-root .royal-heading {
  font-family: 'Moul', serif;
}

.khmer-royal-root .english-heading {
  font-family: 'Great Vibes', cursive;
}

.khmer-royal-root .english-serif {
  font-family: 'Playfair Display', serif;
}

.khmer-royal-root * {
  box-sizing: border-box;
}

.khmer-royal-root img {
  max-width: 100%;
}

.khmer-royal-root button {
  -webkit-tap-highlight-color: transparent;
}

.khmer-royal-root .gold-text {
  background: linear-gradient(
    120deg,
    #FFF4C2 0%,
    #D4AF37 25%,
    #FFF0A6 48%,
    #B8860B 70%,
    #F8E4A0 100%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.khmer-royal-root .royal-gold-border {
  border: 1px solid rgba(212,175,55,.72);
  box-shadow:
    0 0 0 5px rgba(212,175,55,.045),
    0 15px 45px rgba(0,0,0,.28),
    inset 0 0 25px rgba(212,175,55,.035);
}

.khmer-royal-root .royal-section {
  position: relative;
  overflow: hidden;
}

.khmer-royal-root .royal-section::before {
  content: "";
  position: absolute;
  width: 280px;
  height: 280px;
  border-radius: 50%;
  top: -160px;
  right: -120px;
  border: 1px solid rgba(212,175,55,.08);
  pointer-events: none;
}

.khmer-royal-root .royal-section::after {
  content: "";
  position: absolute;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  bottom: -150px;
  left: -100px;
  border: 1px solid rgba(212,175,55,.07);
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .khmer-royal-root *,
  .khmer-royal-root *::before,
  .khmer-royal-root *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

// ============================================================
// HELPERS
// ============================================================

const getValue = (value, fallback = "") => {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  return value;
};

const normalizeOpacity = (value, fallback = 0.2) => {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  let number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  if (number > 1 && number <= 100) {
    number = number / 100;
  }

  return Math.min(1, Math.max(0, number));
};

const normalizeDensity = (value, fallback = 7) => {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  return Math.min(30, Math.max(0, Math.round(number)));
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

const formatDate = (value) => {
  if (!value) return "";

  const raw = String(value).trim();

  // Parse YYYY-MM-DD as a local date to avoid timezone shifts.
  const dateOnly = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  let date;

  if (dateOnly) {
    date = new Date(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3])
    );
  } else {
    date = new Date(raw);
  }

  if (Number.isNaN(date.getTime())) {
    return raw;
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const formatEventDate = (value) => {
  if (!value) return "";

  return formatDate(value);
};

const getImageUrl = (item) => {
  if (typeof item === "string") return item;

  return (
    item?.image_url ||
    item?.url ||
    item?.image ||
    ""
  );
};

// ============================================================
// KHMER FLORAL ORNAMENT
// ============================================================

function FloralOrnament({
  size = 100,
  opacity = 0.8,
  color = "#D4AF37",
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      style={{
        opacity,
        display: "block",
        flexShrink: 0,
      }}
    >
      <defs>
        <linearGradient id="khmerGoldGradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF1B0" />
          <stop offset="45%" stopColor={color} />
          <stop offset="100%" stopColor="#9C741C" />
        </linearGradient>
      </defs>

      <g
        stroke="url(#khmerGoldGradient)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M100 100 C65 65 65 25 100 8 C135 25 135 65 100 100Z" />
        <path d="M100 100 C135 65 175 65 192 100 C175 135 135 135 100 100Z" />
        <path d="M100 100 C135 135 135 175 100 192 C65 175 65 135 100 100Z" />
        <path d="M100 100 C65 135 25 135 8 100 C25 65 65 65 100 100Z" />

        <path d="M100 100 Q75 55 100 25 Q125 55 100 100Z" />
        <path d="M100 100 Q145 75 175 100 Q145 125 100 100Z" />
        <path d="M100 100 Q125 145 100 175 Q75 145 100 100Z" />
        <path d="M100 100 Q55 125 25 100 Q55 75 100 100Z" />

        <path d="M100 100 C80 75 80 50 100 35 C120 50 120 75 100 100Z" />
        <path d="M100 100 C125 80 150 80 165 100 C150 120 125 120 100 100Z" />
        <path d="M100 100 C120 125 120 150 100 165 C80 150 80 125 100 100Z" />
        <path d="M100 100 C75 120 50 120 35 100 C50 80 75 80 100 100Z" />

        <circle cx="100" cy="100" r="22" />
        <circle cx="100" cy="100" r="10" />
        <circle cx="100" cy="100" r="3" fill={color} />
      </g>
    </svg>
  );
}

// ============================================================
// KHMER LOTUS ORNAMENT
// ============================================================

function KhmerLotus({
  size = 100,
  color = "#D4AF37",
  opacity = 1,
}) {
  return (
    <svg
      width={size}
      height={size * 0.68}
      viewBox="0 0 220 150"
      fill="none"
      style={{ opacity, display: "block" }}
    >
      <g
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M110 130 C75 105 50 75 55 35 C80 48 100 78 110 130Z" />
        <path d="M110 130 C145 105 170 75 165 35 C140 48 120 78 110 130Z" />
        <path d="M110 130 C88 90 90 42 110 10 C130 42 132 90 110 130Z" />
        <path d="M110 130 C55 115 25 95 10 70 C50 72 83 91 110 130Z" />
        <path d="M110 130 C165 115 195 95 210 70 C170 72 137 91 110 130Z" />
        <path d="M25 135 Q110 115 195 135" />
        <path d="M50 143 Q110 130 170 143" />
        <circle cx="110" cy="105" r="5" fill={color} />
      </g>
    </svg>
  );
}

// ============================================================
// KHMER ROYAL FRAME
// ============================================================

function FloralFrame({
  secondaryColor = "#D4AF37",
  inset = { xs: 8, md: 18 },
  ornamentSize = 58,
}) {
  const corners = [
    { top: -12, left: -12, rotate: 0 },
    { top: -12, right: -12, rotate: 90 },
    { bottom: -12, left: -12, rotate: -90 },
    { bottom: -12, right: -12, rotate: 180 },
  ];

  return (
    <Box
      sx={{
        position: "absolute",
        inset,
        pointerEvents: "none",
        border: `1px solid ${secondaryColor}`,
        zIndex: 4,
        opacity: 0.88,

        "&::before": {
          content: '""',
          position: "absolute",
          inset: 6,
          border: "1px solid rgba(212,175,55,.32)",
        },

        "&::after": {
          content: '""',
          position: "absolute",
          inset: 13,
          border: "1px solid rgba(212,175,55,.12)",
        },
      }}
    >
      {corners.map((position, index) => (
        <Box
          key={index}
          sx={{
            position: "absolute",
            ...position,
            transform: `rotate(${position.rotate}deg)`,
            filter: "drop-shadow(0 3px 8px rgba(0,0,0,.6))",
          }}
        >
          <FloralOrnament
            size={ornamentSize}
            color={secondaryColor}
          />
        </Box>
      ))}
    </Box>
  );
}

// ============================================================
// FLOATING FLOWERS
// ============================================================

function FloatingFlowers({
  enabled = true,
  density = 7,
  color = "#E8A0B0",
}) {
  const flowers = useMemo(
    () => Array.from({ length: density }),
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
      {flowers.map((_, index) => {
        const left = (index * 17 + 7) % 100;

        return (
          <motion.div
            key={index}
            initial={{
              y: "110vh",
              x: 0,
              rotate: 0,
              opacity: 0,
            }}
            animate={{
              y: "-15vh",
              x: [0, 20, -15, 0],
              rotate: 360,
              opacity: [0, 0.65, 0.65, 0],
            }}
            transition={{
              duration: 14 + (index % 5) * 3,
              repeat: Infinity,
              delay: index * 1.15,
              ease: "linear",
            }}
            style={{
              position: "absolute",
              left: `${left}%`,
              fontSize: 18 + (index % 4) * 7,
              color,
              textShadow: "0 0 12px rgba(212,175,55,.45)",
            }}
          >
            {index % 3 === 0 ? "✿" : index % 3 === 1 ? "❀" : "✧"}
          </motion.div>
        );
      })}
    </Box>
  );
}

// ============================================================
// GOLD DIVIDER
// ============================================================

function GoldDivider({ color = "#D4AF37" }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 1.5,
        width: "100%",
        maxWidth: 300,
        mx: "auto",
        my: 3,
      }}
    >
      <Box
        sx={{
          height: "1px",
          flex: 1,
          background: `linear-gradient(90deg, transparent, ${color})`,
        }}
      />

      <Box
        sx={{
          width: 9,
          height: 9,
          border: `1px solid ${color}`,
          transform: "rotate(45deg)",
        }}
      />

      <Box
        sx={{
          height: "1px",
          flex: 1,
          background: `linear-gradient(90deg, ${color}, transparent)`,
        }}
      />
    </Box>
  );
}

// ============================================================
// SECTION TITLE
// ============================================================

function SectionTitle({
  khmer,
  english,
  secondaryColor = "#D4AF37",
  accentColor = "#E8C77A",
}) {
  return (
    <Box
      sx={{
        textAlign: "center",
        mb: { xs: 5, md: 7 },
        position: "relative",
        zIndex: 2,
      }}
    >
      <Typography
        className="english-heading"
        sx={{
          fontSize: { xs: 39, md: 55 },
          mb: 0.5,
          color: accentColor,
          lineHeight: 1.2,
        }}
      >
        {english}
      </Typography>

      <Typography
        className="royal-heading"
        sx={{
          fontSize: { xs: 17, md: 23 },
          color: secondaryColor,
          lineHeight: 1.9,
        }}
      >
        {khmer}
      </Typography>

      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          mt: 2,
        }}
      >
        <FloralOrnament
          size={43}
          color={secondaryColor}
        />
      </Box>
    </Box>
  );
}

// ============================================================
// DECORATIVE CARD
// ============================================================

function RoyalCard({
  children,
  design,
  sx = {},
}) {
  return (
    <Box
      sx={{
        position: "relative",
        p: { xs: 3, md: 5 },
        background: `
          linear-gradient(
            145deg,
            rgba(255,255,255,.055),
            rgba(255,255,255,.015)
          ),
          ${design.card_color}
        `,
        border: `1px solid ${design.secondary_color}`,
        boxShadow: `
          0 20px 55px rgba(0,0,0,.28),
          inset 0 0 35px rgba(212,175,55,.035)
        `,
        "&::before": {
          content: '""',
          position: "absolute",
          inset: 7,
          border: "1px solid rgba(212,175,55,.2)",
          pointerEvents: "none",
        },
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

// ============================================================
// MAIN TEMPLATE
// ============================================================

export default function KhmerRoyalFloral3D({
  settings = {},
  events = [],
  gallery = [],
  designSettings = {},
  wedding = {},
}) {
  const audioRef = useRef(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicVolume, setMusicVolume] = useState(45);
  const [showInvitation, setShowInvitation] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  // ----------------------------------------------------------
  // WEDDING DATA
  // ----------------------------------------------------------

  const weddingData = {
    ...wedding,
    ...settings,
  };

  // ----------------------------------------------------------
  // DESIGN SETTINGS
  // ----------------------------------------------------------

  const design = {
    ...DEFAULT_DESIGN,
    ...(settings || {}),
    ...(designSettings || {}),
  };

  // Support old and new card color field names.
  design.card_color =
    design.card_background_color ||
    design.card_color ||
    DEFAULT_DESIGN.card_color;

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

  design.flower_density = normalizeDensity(
    design.flower_density,
    DEFAULT_DESIGN.flower_density
  );

  // ----------------------------------------------------------
  // WEDDING INFORMATION
  // ----------------------------------------------------------

  const groomName = getValue(
    weddingData.groom_name,
    "កូនប្រុស"
  );

  const brideName = getValue(
    weddingData.bride_name,
    "កូនស្រី"
  );

  const weddingDate = getValue(
    weddingData.wedding_date,
    ""
  );

  const weddingTime = getValue(
    weddingData.wedding_time,
    ""
  );

  const venue = getValue(
    weddingData.venue,
    ""
  );

  const address = getValue(
    weddingData.address,
    ""
  );

  const mapUrl = getValue(
    weddingData.map_url,
    ""
  );

  const phone = getValue(
    weddingData.phone,
    ""
  );

  const message = getValue(
    weddingData.message,
    "សូមគោរពអញ្ជើញ លោកអ្នកចូលរួមជាអធិបតីក្នុងពិធីមង្គលការរបស់យើងខ្ញុំ។"
  );

  const coverImage = getValue(
    weddingData.cover_image,
    "/images/khmer-wedding-cover.jpg"
  );

  const backgroundImage = getValue(
    design.background_image,
    coverImage
  );

  const musicUrl = getValue(
    design.music_url,
    DEFAULT_DESIGN.music_url
  );

  const videoUrl = getValue(
    design.video_url,
    ""
  );

  const eventList = Array.isArray(events)
    ? [...events].sort(
        (a, b) =>
          Number(a.sort_order || 0) -
          Number(b.sort_order || 0)
      )
    : [];

  const galleryList = Array.isArray(gallery)
    ? gallery
        .map((item, index) => ({
          ...item,
          id: item.id || index + 1,
          image_url: getImageUrl(item),
        }))
        .filter((item) => item.image_url)
        .sort(
          (a, b) =>
            Number(a.sort_order || 0) -
            Number(b.sort_order || 0)
        )
    : [];

  // ----------------------------------------------------------
  // AUDIO
  // ----------------------------------------------------------

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = musicVolume / 100;
    }
  }, [musicVolume]);

  useEffect(() => {
    const audio = audioRef.current;

    return () => {
      if (audio) {
        audio.pause();
      }
    };
  }, []);

  const toggleMusic = async () => {
    if (!audioRef.current) return;

    try {
      if (musicPlaying) {
        audioRef.current.pause();
        setMusicPlaying(false);
      } else {
        await audioRef.current.play();
        setMusicPlaying(true);
      }
    } catch (error) {
      console.error("Audio playback error:", error);
      setMusicPlaying(false);
    }
  };

  const openInvitation = async () => {
    setShowInvitation(true);

    if (audioRef.current && !musicPlaying) {
      try {
        await audioRef.current.play();
        setMusicPlaying(true);
      } catch (error) {
        console.log(
          "Music playback requires user interaction."
        );
      }
    }
  };

  // ----------------------------------------------------------
  // NAVIGATION
  // ----------------------------------------------------------

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);

    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const navItems = [
    { id: "home", label: "ទំព័រដើម" },
    { id: "invitation", label: "សេចក្តីអញ្ជើញ" },
    { id: "couple", label: "គូស្វាមីភរិយា" },
    { id: "events", label: "កម្មវិធី" },
    { id: "venue", label: "ទីតាំង" },
    ...(galleryList.length > 0
      ? [{ id: "gallery", label: "រូបភាព" }]
      : []),
  ];

  // ----------------------------------------------------------
  // GLOBAL STYLES
  // ----------------------------------------------------------

  const globalStyles = {
    fontFamily: `'${design.font_family || "Battambang"}', sans-serif`,
    color: design.text_color,
    backgroundColor: design.background_color,
    minHeight: "100vh",
    overflowX: "hidden",
    position: "relative",
    "& *": {
      boxSizing: "border-box",
    },
    "& .royal-heading": {
      fontFamily: "'Moul', serif",
      color: design.secondary_color,
    },
    "& .english-heading": {
      fontFamily: "'Great Vibes', cursive",
      color: design.accent_color,
    },
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <Box
      className="khmer-royal-root"
      sx={globalStyles}
    >
      <style>{themeFonts}</style>

      {/* MUSIC */}
      <audio
        ref={audioRef}
        src={musicUrl}
        loop
        preload="none"
        onPlay={() => setMusicPlaying(true)}
        onPause={() => setMusicPlaying(false)}
      />

      {/* FLOATING DECORATIONS */}
      <FloatingFlowers
        enabled={design.flower_animation}
        density={design.flower_density}
        color={design.flower_color}
      />

      {/* ======================================================
          MUSIC CONTROL
      ====================================================== */}

      <Box
        sx={{
          position: "fixed",
          right: { xs: 12, md: 22 },
          bottom: { xs: 14, md: 22 },
          zIndex: 120,
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          px: 1,
          py: 0.5,
          borderRadius: 10,
          background: "rgba(35,10,20,.92)",
          border: `1px solid ${design.secondary_color}`,
          backdropFilter: "blur(14px)",
          boxShadow: "0 8px 25px rgba(0,0,0,.3)",
        }}
      >
        <IconButton
          onClick={toggleMusic}
          sx={{
            color: design.secondary_color,
          }}
          aria-label="Toggle music"
        >
          {musicPlaying ? <Pause /> : <PlayArrow />}
        </IconButton>

        {musicPlaying ? (
          <VolumeUp
            sx={{
              color: design.secondary_color,
              fontSize: 19,
            }}
          />
        ) : (
          <VolumeOff
            sx={{
              color: design.secondary_color,
              fontSize: 19,
            }}
          />
        )}

        <Box sx={{ width: { xs: 58, md: 78 }, mr: 1 }}>
          <Slider
            size="small"
            value={musicVolume}
            min={0}
            max={100}
            onChange={(_, value) => setMusicVolume(value)}
            aria-label="Music volume"
            sx={{
              color: design.secondary_color,
              "& .MuiSlider-thumb": {
                width: 11,
                height: 11,
              },
            }}
          />
        </Box>
      </Box>

      {/* ======================================================
          OPENING COVER
      ====================================================== */}

      <AnimatePresence>
        {!showInvitation && (
          <motion.div
            key="opening"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              scale: 1.06,
              filter: "blur(8px)",
            }}
            transition={{ duration: 1.25 }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 80,
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: design.background_color,
            }}
          >
            {/* COVER IMAGE */}
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                backgroundImage: `
                  linear-gradient(
                    ${design.overlay_color || "#160B14"},
                    ${design.overlay_color || "#160B14"}
                  ),
                  url("${backgroundImage}")
                `,
                backgroundSize:
                  design.background_size || "cover",
                backgroundPosition:
                  design.background_position || "center",
                opacity: 1,
                "&::after": {
                  content: '""',
                  position: "absolute",
                  inset: 0,
                  background: `
                    radial-gradient(
                      ellipse at center,
                      transparent 5%,
                      rgba(15,4,10,.55) 100%
                    )
                  `,
                },
              }}
            />

            {/* OPTIONAL BACKGROUND VIDEO */}
            {videoUrl && (
              <Box
                component="video"
                src={videoUrl}
                autoPlay
                muted
                loop
                playsInline
                sx={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: design.video_opacity,
                  zIndex: 1,
                }}
              />
            )}

            <Box
              sx={{
                position: "absolute",
                inset: 0,
                background: `
                  linear-gradient(
                    180deg,
                    rgba(20,4,12,.5),
                    ${design.overlay_color || "#160B14"}
                  )
                `,
                opacity: design.overlay_opacity,
                zIndex: 2,
              }}
            />

            <FloralFrame
              secondaryColor={design.secondary_color}
              ornamentSize={isMobile ? 43 : 65}
            />

            <Box
              sx={{
                position: "relative",
                zIndex: 5,
                width: "100%",
                maxWidth: 850,
                textAlign: "center",
                px: { xs: 4, md: 7 },
                py: { xs: 5, md: 7 },
              }}
            >
              {/* TOP DECORATION */}
              <motion.div
                animate={{
                  rotateY: [0, 12, -12, 0],
                  y: [0, -5, 0],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                style={{
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <FloralOrnament
                  size={isMobile ? 95 : 145}
                  color={design.secondary_color}
                />
              </motion.div>

              <Typography
                sx={{
                  mt: 2,
                  color: design.accent_color,
                  fontSize: { xs: 12, md: 15 },
                  letterSpacing: { xs: 2, md: 4 },
                }}
              >
                THE WEDDING CELEBRATION
              </Typography>

              <Typography
                className="royal-heading gold-text"
                sx={{
                  fontSize: { xs: 19, md: 31 },
                  mt: 2,
                  mb: 1,
                  lineHeight: 2,
                  textShadow: "0 4px 20px rgba(0,0,0,.4)",
                }}
              >
                សិរីមង្គលអាពាហ៍ពិពាហ៍
              </Typography>

              <Typography
                className="english-heading"
                sx={{
                  fontSize: { xs: 47, md: 82 },
                  mb: 2,
                  lineHeight: 1.2,
                  color: design.accent_color,
                  textShadow: "0 5px 25px rgba(0,0,0,.5)",
                }}
              >
                Wedding Invitation
              </Typography>

              <KhmerLotus
                size={isMobile ? 130 : 190}
                color={design.secondary_color}
              />

              <Typography
                className="royal-heading"
                sx={{
                  mt: 1,
                  fontSize: { xs: 18, md: 30 },
                  lineHeight: 2,
                  color: design.text_color,
                  textShadow: "0 3px 15px rgba(0,0,0,.7)",
                }}
              >
                {groomName}
                <Box
                  component="span"
                  sx={{
                    mx: 1.5,
                    color: design.secondary_color,
                    fontFamily: "'Playfair Display', serif",
                  }}
                >
                  &
                </Box>
                {brideName}
              </Typography>

              {weddingDate && (
                <Typography
                  className="english-serif"
                  sx={{
                    mt: 2,
                    color: design.accent_color,
                    fontSize: { xs: 15, md: 20 },
                    letterSpacing: 2,
                  }}
                >
                  {formatDate(weddingDate)}
                </Typography>
              )}

              <GoldDivider color={design.secondary_color} />

              <Button
                onClick={openInvitation}
                variant="outlined"
                sx={{
                  mt: 2,
                  px: { xs: 4, md: 6 },
                  py: 1.5,
                  color: design.secondary_color,
                  borderColor: design.secondary_color,
                  borderWidth: 1.5,
                  borderRadius: 0,
                  fontFamily: "'Moul', serif",
                  fontSize: { xs: 12, md: 14 },
                  letterSpacing: 1,
                  background: "rgba(40,10,22,.35)",
                  boxShadow: "0 8px 25px rgba(0,0,0,.25)",
                  "&:hover": {
                    backgroundColor: "rgba(212,175,55,.16)",
                    borderColor: "#F6D982",
                    transform: "translateY(-3px)",
                  },
                  transition: "all .3s ease",
                }}
              >
                បើកធៀបអញ្ជើញ
              </Button>

              <Typography
                sx={{
                  mt: 3,
                  color: design.text_color,
                  opacity: 0.7,
                  fontSize: 11,
                  letterSpacing: 1,
                }}
              >
                WITH LOVE AND BLESSINGS
              </Typography>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ======================================================
          MAIN INVITATION
      ====================================================== */}

      {showInvitation && (
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1 }}
        >
          {/* ==================================================
              NAVIGATION
          ================================================== */}

          <Box
            sx={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              zIndex: 100,
              background: "rgba(30,8,18,.91)",
              borderBottom: "1px solid rgba(212,175,55,.35)",
              backdropFilter: "blur(16px)",
            }}
          >
            <Container maxWidth="lg">
              <Box
                sx={{
                  minHeight: 66,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 2,
                }}
              >
                <Typography
                  className="royal-heading"
                  sx={{
                    color: design.secondary_color,
                    fontSize: { xs: 12, md: 15 },
                  }}
                >
                  {groomName} & {brideName}
                </Typography>

                {isMobile ? (
                  <IconButton
                    onClick={() =>
                      setMobileMenuOpen((prev) => !prev)
                    }
                    sx={{ color: design.secondary_color }}
                    aria-label="Open navigation"
                  >
                    {mobileMenuOpen ? <Close /> : <Menu />}
                  </IconButton>
                ) : (
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: { md: 2.5, lg: 3 },
                    }}
                  >
                    {navItems.map((item) => (
                      <Button
                        key={item.id}
                        onClick={() => scrollToSection(item.id)}
                        sx={{
                          minWidth: 0,
                          px: 0.5,
                          color: design.text_color,
                          fontFamily: "Battambang, sans-serif",
                          fontSize: 12,
                          "&:hover": {
                            color: design.secondary_color,
                            background: "transparent",
                          },
                        }}
                      >
                        {item.label}
                      </Button>
                    ))}
                  </Box>
                )}
              </Box>
            </Container>

            <AnimatePresence>
              {isMobile && mobileMenuOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  style={{ overflow: "hidden" }}
                >
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 1,
                      px: 2,
                      pb: 2,
                    }}
                  >
                    {navItems.map((item) => (
                      <Button
                        key={item.id}
                        onClick={() => scrollToSection(item.id)}
                        sx={{
                          color: design.text_color,
                          border: "1px solid rgba(212,175,55,.2)",
                          fontFamily: "Battambang, sans-serif",
                          fontSize: 12,
                        }}
                      >
                        {item.label}
                      </Button>
                    ))}
                  </Box>
                </motion.div>
              )}
            </AnimatePresence>
          </Box>

          {/* ==================================================
              HERO
          ================================================== */}

          <Box
            id="home"
            className="royal-section"
            sx={{
              minHeight: { xs: "100svh", md: "100vh" },
              pt: { xs: 12, md: 13 },
              pb: 8,
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              backgroundColor: design.background_color,
              backgroundImage: `
                linear-gradient(
                  ${design.overlay_color || "#160B14"},
                  ${design.overlay_color || "#160B14"}
                ),
                url("${backgroundImage}")
              `,
              backgroundSize:
                design.background_size || "cover",
              backgroundPosition:
                design.background_position || "center",
            }}
          >
            {videoUrl && (
              <Box
                component="video"
                src={videoUrl}
                autoPlay
                muted
                loop
                playsInline
                sx={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: design.video_opacity,
                  zIndex: 0,
                }}
              />
            )}

            <Box
              sx={{
                position: "absolute",
                inset: 0,
                background: `
                  linear-gradient(
                    180deg,
                    rgba(25,5,14,.55),
                    rgba(25,5,14,.82)
                  )
                `,
                opacity: design.overlay_opacity,
                zIndex: 1,
              }}
            />

            <FloralFrame
              secondaryColor={design.secondary_color}
              ornamentSize={isMobile ? 40 : 58}
            />

            <Container
              maxWidth="md"
              sx={{ position: "relative", zIndex: 5 }}
            >
              <motion.div
                initial={{ y: 35, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 1.2 }}
              >
                <FloralOrnament
                  size={isMobile ? 90 : 120}
                  color={design.secondary_color}
                />

                <Typography
                  className="royal-heading"
                  sx={{
                    mt: 3,
                    fontSize: { xs: 18, md: 28 },
                    lineHeight: 2,
                  }}
                >
                  សូមគោរពអញ្ជើញ
                </Typography>

                <Typography
                  sx={{
                    mt: 1,
                    fontSize: { xs: 12, md: 16 },
                    color: design.accent_color,
                  }}
                >
                  លោក លោកស្រី អ្នកនាងកញ្ញា និងភ្ញៀវកិត្តិយស
                </Typography>

                <Typography
                  className="english-heading"
                  sx={{
                    fontSize: { xs: 49, md: 82 },
                    mt: 3,
                    mb: 2,
                    lineHeight: 1.2,
                    textShadow: "0 4px 20px rgba(0,0,0,.5)",
                  }}
                >
                  Together Forever
                </Typography>

                <KhmerLotus
                  size={isMobile ? 130 : 180}
                  color={design.secondary_color}
                />

                <Typography
                  className="royal-heading gold-text"
                  sx={{
                    mt: 2,
                    fontSize: { xs: 22, md: 38 },
                    lineHeight: 1.9,
                  }}
                >
                  {groomName}
                  <Box
                    component="span"
                    sx={{
                      mx: 1.5,
                      color: design.accent_color,
                      fontFamily: "'Playfair Display', serif",
                    }}
                  >
                    &
                  </Box>
                  {brideName}
                </Typography>

                <GoldDivider color={design.secondary_color} />

                {weddingDate && (
                  <Typography
                    className="english-serif"
                    sx={{
                      color: design.accent_color,
                      fontSize: { xs: 17, md: 23 },
                      letterSpacing: 2,
                    }}
                  >
                    {formatDate(weddingDate)}
                  </Typography>
                )}

                {venue && (
                  <Typography
                    sx={{
                      mt: 1.5,
                      color: design.text_color,
                      fontSize: { xs: 13, md: 16 },
                    }}
                  >
                    {venue}
                  </Typography>
                )}

                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                  }}
                >
                  <IconButton
                    onClick={() => scrollToSection("invitation")}
                    sx={{
                      color: design.secondary_color,
                      mt: 4,
                      border: "1px solid rgba(212,175,55,.4)",
                    }}
                    aria-label="Scroll to invitation"
                  >
                    <KeyboardArrowDown fontSize="large" />
                  </IconButton>
                </motion.div>
              </motion.div>
            </Container>
          </Box>

          {/* ==================================================
              INVITATION MESSAGE
          ================================================== */}

          <Box
            id="invitation"
            className="royal-section"
            sx={{
              py: { xs: 9, md: 14 },
              px: 2,
              background: `
                radial-gradient(
                  ellipse at center,
                  ${design.card_color},
                  ${design.background_color} 75%
                )
              `,
            }}
          >
            <Container maxWidth="md">
              <SectionTitle
                khmer="សេចក្តីគោរពអញ្ជើញ"
                english="The Invitation"
                secondaryColor={design.secondary_color}
                accentColor={design.accent_color}
              />

              <RoyalCard
                design={design}
                sx={{
                  textAlign: "center",
                  py: { xs: 4, md: 7 },
                  px: { xs: 3, md: 7 },
                }}
              >
                <Box
                  sx={{
                    position: "absolute",
                    top: 15,
                    left: 15,
                    opacity: 0.45,
                  }}
                >
                  <FloralOrnament
                    size={42}
                    color={design.secondary_color}
                  />
                </Box>

                <Box
                  sx={{
                    position: "absolute",
                    top: 15,
                    right: 15,
                    opacity: 0.45,
                  }}
                >
                  <FloralOrnament
                    size={42}
                    color={design.secondary_color}
                  />
                </Box>

                <FloralOrnament
                  size={isMobile ? 70 : 90}
                  color={design.secondary_color}
                />

                <Typography
                  className="royal-heading"
                  sx={{
                    mt: 3,
                    color: design.secondary_color,
                    fontSize: { xs: 17, md: 23 },
                    lineHeight: 2,
                  }}
                >
                  សូមគោរពអញ្ជើញ
                </Typography>

                <Typography
                  sx={{
                    mt: 2,
                    fontSize: { xs: 14, md: 18 },
                    lineHeight: { xs: 2.4, md: 2.7 },
                    color: design.text_color,
                    whiteSpace: "pre-line",
                  }}
                >
                  {message}
                </Typography>

                <GoldDivider color={design.secondary_color} />

                <Typography
                  className="royal-heading"
                  sx={{
                    mt: 3,
                    fontSize: { xs: 19, md: 28 },
                    lineHeight: 2,
                    color: design.secondary_color,
                  }}
                >
                  {groomName} & {brideName}
                </Typography>

                <FavoriteBorder
                  sx={{
                    mt: 2,
                    color: design.secondary_color,
                    fontSize: 30,
                  }}
                />

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    mt: 2,
                  }}
                >
                  <KhmerLotus
                    size={isMobile ? 115 : 150}
                    color={design.secondary_color}
                    opacity={0.8}
                  />
                </Box>
              </RoyalCard>
            </Container>
          </Box>

          {/* ==================================================
              THE COUPLE
          ================================================== */}

          <Box
            id="couple"
            className="royal-section"
            sx={{
              py: { xs: 9, md: 14 },
              backgroundColor: design.background_color,
            }}
          >
            <Container maxWidth="lg">
              <SectionTitle
                khmer="គូស្វាមីភរិយាថ្មី"
                english="The Couple"
                secondaryColor={design.secondary_color}
                accentColor={design.accent_color}
              />

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "1fr auto 1fr",
                  },
                  alignItems: "center",
                  gap: { xs: 5, md: 4 },
                  textAlign: "center",
                  position: "relative",
                  zIndex: 2,
                }}
              >
                {/* GROOM */}
                <motion.div
                  initial={{ opacity: 0, x: -45 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                >
                  <Box
                    sx={{
                      width: { xs: 205, md: 275 },
                      height: { xs: 205, md: 275 },
                      mx: "auto",
                      p: 1.2,
                      borderRadius: "50%",
                      border: `2px solid ${design.secondary_color}`,
                      background: `
                        linear-gradient(
                          145deg,
                          ${design.card_color},
                          ${design.background_color}
                        )
                      `,
                      boxShadow: `
                        0 15px 45px rgba(0,0,0,.4),
                        0 0 35px rgba(212,175,55,.12)
                      `,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative",
                      "&::before": {
                        content: '""',
                        position: "absolute",
                        inset: 8,
                        borderRadius: "50%",
                        border: "1px solid rgba(212,175,55,.45)",
                      },
                    }}
                  >
                    <FloralOrnament
                      size={isMobile ? 105 : 145}
                      color={design.secondary_color}
                    />
                  </Box>

                  <Typography
                    className="royal-heading"
                    sx={{
                      fontSize: { xs: 19, md: 25 },
                      mt: 3,
                      color: design.secondary_color,
                    }}
                  >
                    {groomName}
                  </Typography>

                  <Typography
                    className="english-heading"
                    sx={{
                      fontSize: 35,
                      mt: 0.5,
                      color: design.accent_color,
                    }}
                  >
                    The Groom
                  </Typography>

                  <Typography
                    sx={{
                      color: design.text_color,
                      opacity: 0.7,
                      fontSize: 13,
                      mt: 1,
                    }}
                  >
                    កូនប្រុស
                  </Typography>
                </motion.div>

                {/* HEART */}
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <Typography
                    className="english-heading"
                    sx={{
                      fontSize: { xs: 65, md: 85 },
                      color: design.secondary_color,
                      lineHeight: 1,
                    }}
                  >
                    &
                  </Typography>

                  <FavoriteBorder
                    sx={{
                      fontSize: 27,
                      color: design.accent_color,
                    }}
                  />
                </Box>

                {/* BRIDE */}
                <motion.div
                  initial={{ opacity: 0, x: 45 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                >
                  <Box
                    sx={{
                      width: { xs: 205, md: 275 },
                      height: { xs: 205, md: 275 },
                      mx: "auto",
                      p: 1.2,
                      borderRadius: "50%",
                      border: `2px solid ${design.secondary_color}`,
                      background: `
                        linear-gradient(
                          145deg,
                          ${design.card_color},
                          ${design.background_color}
                        )
                      `,
                      boxShadow: `
                        0 15px 45px rgba(0,0,0,.4),
                        0 0 35px rgba(212,175,55,.12)
                      `,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative",
                      "&::before": {
                        content: '""',
                        position: "absolute",
                        inset: 8,
                        borderRadius: "50%",
                        border: "1px solid rgba(212,175,55,.45)",
                      },
                    }}
                  >
                    <FloralOrnament
                      size={isMobile ? 105 : 145}
                      color={design.secondary_color}
                    />
                  </Box>

                  <Typography
                    className="royal-heading"
                    sx={{
                      fontSize: { xs: 19, md: 25 },
                      mt: 3,
                      color: design.secondary_color,
                    }}
                  >
                    {brideName}
                  </Typography>

                  <Typography
                    className="english-heading"
                    sx={{
                      fontSize: 35,
                      mt: 0.5,
                      color: design.accent_color,
                    }}
                  >
                    The Bride
                  </Typography>

                  <Typography
                    sx={{
                      color: design.text_color,
                      opacity: 0.7,
                      fontSize: 13,
                      mt: 1,
                    }}
                  >
                    កូនស្រី
                  </Typography>
                </motion.div>
              </Box>
            </Container>
          </Box>

          {/* ==================================================
              WEDDING EVENTS
          ================================================== */}

          <Box
            id="events"
            className="royal-section"
            sx={{
              py: { xs: 9, md: 14 },
              background: `
                linear-gradient(
                  180deg,
                  ${design.card_color},
                  ${design.background_color}
                )
              `,
            }}
          >
            <Container maxWidth="md">
              <SectionTitle
                khmer="កម្មវិធីពិធីមង្គលការ"
                english="Wedding Celebration"
                secondaryColor={design.secondary_color}
                accentColor={design.accent_color}
              />

              {eventList.length > 0 ? (
                <Box
                  sx={{
                    position: "relative",
                    zIndex: 2,
                    display: "grid",
                    gap: 3,
                  }}
                >
                  {eventList.map((event, index) => (
                    <motion.div
                      key={event.id || index}
                      initial={{
                        opacity: 0,
                        y: 30,
                      }}
                      whileInView={{
                        opacity: 1,
                        y: 0,
                      }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.6,
                        delay: index * 0.08,
                      }}
                    >
                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: {
                            xs: "65px 1fr",
                            md: "90px 1fr",
                          },
                          alignItems: "center",
                          gap: { xs: 2, md: 3 },
                          p: { xs: 2, md: 3 },
                          border: "1px solid rgba(212,175,55,.48)",
                          background: "rgba(255,255,255,.035)",
                          boxShadow: "0 12px 35px rgba(0,0,0,.15)",
                          position: "relative",
                          "&:hover": {
                            background: "rgba(212,175,55,.07)",
                            borderColor: design.secondary_color,
                          },
                          transition: "all .3s ease",
                        }}
                      >
                        <Box
                          sx={{
                            width: { xs: 60, md: 78 },
                            height: { xs: 60, md: 78 },
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            border: `1px solid ${design.secondary_color}`,
                            background: "rgba(212,175,55,.06)",
                          }}
                        >
                          <Typography
                            className="english-serif"
                            sx={{
                              fontSize: { xs: 23, md: 31 },
                              color: design.secondary_color,
                            }}
                          >
                            {String(index + 1).padStart(2, "0")}
                          </Typography>
                        </Box>

                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            className="royal-heading"
                            sx={{
                              fontSize: { xs: 15, md: 19 },
                              lineHeight: 1.9,
                              color: design.secondary_color,
                            }}
                          >
                            {event.title}
                          </Typography>

                          <Box
                            sx={{
                              display: "flex",
                              flexWrap: "wrap",
                              alignItems: "center",
                              gap: 1.5,
                              mt: 1,
                              color: design.accent_color,
                              fontSize: 13,
                            }}
                          >
                            {(event.event_date || weddingDate) && (
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 0.5,
                                }}
                              >
                                <CalendarMonth sx={{ fontSize: 16 }} />
                                {formatEventDate(
                                  event.event_date || weddingDate
                                )}
                              </Box>
                            )}

                            {(event.time || event.event_time) && (
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 0.5,
                                }}
                              >
                                <AccessTime sx={{ fontSize: 16 }} />
                                {event.time || event.event_time}
                              </Box>
                            )}
                          </Box>

                          {event.location && (
                            <Typography
                              sx={{
                                mt: 1,
                                fontSize: 13,
                                color: design.text_color,
                                opacity: 0.85,
                              }}
                            >
                              <LocationOn
                                sx={{
                                  fontSize: 15,
                                  verticalAlign: "middle",
                                  mr: 0.5,
                                }}
                              />
                              {event.location}
                            </Typography>
                          )}

                          {event.description && (
                            <Typography
                              sx={{
                                mt: 1,
                                fontSize: 13,
                                lineHeight: 2,
                                color: design.text_color,
                                opacity: 0.75,
                              }}
                            >
                              {event.description}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </motion.div>
                  ))}
                </Box>
              ) : (
                <RoyalCard
                  design={design}
                  sx={{
                    textAlign: "center",
                    position: "relative",
                    zIndex: 2,
                  }}
                >
                  <CalendarMonth
                    sx={{
                      color: design.secondary_color,
                      fontSize: 48,
                    }}
                  />

                  <Typography
                    className="royal-heading"
                    sx={{
                      mt: 2,
                      fontSize: 18,
                      color: design.secondary_color,
                    }}
                  >
                    {formatDate(weddingDate)}
                  </Typography>

                  {weddingTime && (
                    <Typography
                      sx={{
                        mt: 1,
                        color: design.accent_color,
                      }}
                    >
                      {weddingTime}
                    </Typography>
                  )}

                  <Typography
                    sx={{
                      mt: 2,
                      color: design.text_color,
                    }}
                  >
                    សូមអញ្ជើញចូលរួមអបអរសាទរថ្ងៃដ៏មានអត្ថន័យនេះ។
                  </Typography>
                </RoyalCard>
              )}
            </Container>
          </Box>

          {/* ==================================================
              VENUE
          ================================================== */}

          <Box
            id="venue"
            className="royal-section"
            sx={{
              py: { xs: 9, md: 14 },
              backgroundColor: design.background_color,
            }}
          >
            <Container maxWidth="md">
              <SectionTitle
                khmer="ទីតាំងប្រារព្ធពិធី"
                english="Wedding Venue"
                secondaryColor={design.secondary_color}
                accentColor={design.accent_color}
              />

              <RoyalCard
                design={design}
                sx={{
                  textAlign: "center",
                  position: "relative",
                  zIndex: 2,
                }}
              >
                <LocationOn
                  sx={{
                    color: design.secondary_color,
                    fontSize: 54,
                  }}
                />

                <Typography
                  className="royal-heading"
                  sx={{
                    fontSize: { xs: 18, md: 25 },
                    mt: 2,
                    lineHeight: 2,
                    color: design.secondary_color,
                  }}
                >
                  {venue || "ទីតាំងប្រារព្ធពិធី"}
                </Typography>

                {address && (
                  <Typography
                    sx={{
                      mt: 2,
                      lineHeight: 2.2,
                      color: design.text_color,
                      fontSize: { xs: 13, md: 16 },
                    }}
                  >
                    {address}
                  </Typography>
                )}

                {weddingTime && (
                  <Typography
                    sx={{
                      mt: 2,
                      color: design.accent_color,
                    }}
                  >
                    <AccessTime
                      sx={{
                        fontSize: 18,
                        verticalAlign: "middle",
                        mr: 1,
                      }}
                    />
                    {weddingTime}
                  </Typography>
                )}

                {mapUrl && (
                  <Button
                    component="a"
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                    startIcon={<LocationOn />}
                    sx={{
                      mt: 4,
                      px: 4,
                      py: 1.3,
                      color: design.secondary_color,
                      borderColor: design.secondary_color,
                      borderRadius: 0,
                      fontFamily: "Battambang, sans-serif",
                      "&:hover": {
                        background: "rgba(212,175,55,.1)",
                        borderColor: design.accent_color,
                      },
                    }}
                  >
                    មើលទីតាំងលើផែនទី
                  </Button>
                )}

                {phone && (
                  <Typography
                    sx={{
                      mt: 3,
                      color: design.text_color,
                      fontSize: 14,
                    }}
                  >
                    ទំនាក់ទំនង៖ {phone}
                  </Typography>
                )}

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    mt: 3,
                  }}
                >
                  <KhmerLotus
                    size={150}
                    color={design.secondary_color}
                  />
                </Box>
              </RoyalCard>
            </Container>
          </Box>

          {/* ==================================================
              GALLERY
          ================================================== */}

          {galleryList.length > 0 && (
            <Box
              id="gallery"
              className="royal-section"
              sx={{
                py: { xs: 9, md: 14 },
                background: `
                  linear-gradient(
                    180deg,
                    ${design.card_color},
                    ${design.background_color}
                  )
                `,
              }}
            >
              <Container maxWidth="lg">
                <SectionTitle
                  khmer="រូបភាពអនុស្សាវរីយ៍"
                  english="Our Memories"
                  secondaryColor={design.secondary_color}
                  accentColor={design.accent_color}
                />

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr 1fr",
                      sm: "repeat(2, 1fr)",
                      md: "repeat(3, 1fr)",
                    },
                    gap: { xs: 1.5, md: 3 },
                    position: "relative",
                    zIndex: 2,
                  }}
                >
                  {galleryList.map((item, index) => (
                    <motion.div
                      key={item.id || index}
                      initial={{
                        opacity: 0,
                        y: 25,
                      }}
                      whileInView={{
                        opacity: 1,
                        y: 0,
                      }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.5,
                        delay: (index % 3) * 0.08,
                      }}
                      whileHover={{ y: -5 }}
                    >
                      <Box
                        onClick={() =>
                          setSelectedImage(item.image_url)
                        }
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (
                            event.key === "Enter" ||
                            event.key === " "
                          ) {
                            setSelectedImage(item.image_url);
                          }
                        }}
                        sx={{
                          position: "relative",
                          overflow: "hidden",
                          border: `1px solid ${design.secondary_color}`,
                          aspectRatio: index % 4 === 0 ? "4 / 5" : "1 / 1",
                          cursor: "pointer",
                          background: design.card_color,
                          boxShadow: "0 12px 30px rgba(0,0,0,.25)",
                          "&:hover img": {
                            transform: "scale(1.08)",
                          },
                          "&:hover .gallery-overlay": {
                            opacity: 1,
                          },
                        }}
                      >
                        <Box
                          component="img"
                          src={item.image_url}
                          alt={item.caption || "Wedding gallery"}
                          loading="lazy"
                          sx={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            display: "block",
                            transition: "transform .6s ease",
                          }}
                        />

                        <Box
                          className="gallery-overlay"
                          sx={{
                            position: "absolute",
                            inset: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            background: "rgba(20,5,12,.3)",
                            opacity: 0,
                            transition: "opacity .3s ease",
                          }}
                        >
                          <FavoriteBorder
                            sx={{
                              color: "#FFF4D0",
                              fontSize: 35,
                            }}
                          />
                        </Box>

                        {item.caption && (
                          <Box
                            sx={{
                              position: "absolute",
                              bottom: 0,
                              left: 0,
                              right: 0,
                              p: 1.5,
                              background:
                                "linear-gradient(transparent, rgba(15,4,10,.88))",
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: 12,
                                textAlign: "center",
                                color: "#FFF4EA",
                              }}
                            >
                              {item.caption}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </motion.div>
                  ))}
                </Box>
              </Container>
            </Box>
          )}

          {/* ==================================================
              IMAGE LIGHTBOX
          ================================================== */}

          <Dialog
            open={Boolean(selectedImage)}
            onClose={() => setSelectedImage(null)}
            maxWidth="lg"
            fullWidth
            PaperProps={{
              sx: {
                background: "#160B14",
                border: `1px solid ${design.secondary_color}`,
                borderRadius: 0,
                overflow: "hidden",
              },
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                p: 1,
              }}
            >
              <IconButton
                onClick={() => setSelectedImage(null)}
                sx={{ color: design.secondary_color }}
                aria-label="Close image"
              >
                <Close />
              </IconButton>
            </Box>

            <DialogContent
              sx={{
                pt: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              {selectedImage && (
                <Box
                  component="img"
                  src={selectedImage}
                  alt="Wedding memory"
                  sx={{
                    display: "block",
                    maxWidth: "100%",
                    maxHeight: "75vh",
                    objectFit: "contain",
                  }}
                />
              )}
            </DialogContent>
          </Dialog>

          {/* ==================================================
              FOOTER
          ================================================== */}

          <Box
            className="royal-section"
            sx={{
              py: { xs: 8, md: 11 },
              px: 2,
              textAlign: "center",
              background: `
                radial-gradient(
                  ellipse at center,
                  ${design.card_color},
                  #1A0911 75%
                )
              `,
              position: "relative",
            }}
          >
            <FloralFrame
              secondaryColor={design.secondary_color}
              inset={{ xs: 8, md: 18 }}
              ornamentSize={isMobile ? 38 : 52}
            />

            <Box
              sx={{
                position: "relative",
                zIndex: 5,
              }}
            >
              <FloralOrnament
                size={isMobile ? 80 : 105}
                color={design.secondary_color}
              />

              <Typography
                className="english-heading"
                sx={{
                  fontSize: { xs: 48, md: 70 },
                  mt: 2,
                  color: design.accent_color,
                }}
              >
                Thank You
              </Typography>

              <Typography
                className="royal-heading"
                sx={{
                  mt: 2,
                  fontSize: { xs: 15, md: 21 },
                  lineHeight: 2.4,
                  color: design.secondary_color,
                }}
              >
                សូមអរគុណចំពោះវត្តមានដ៏មានតម្លៃរបស់លោកអ្នក
              </Typography>

              <Typography
                sx={{
                  mt: 2,
                  color: design.text_color,
                  fontSize: 14,
                  opacity: 0.85,
                }}
              >
                ដែលបានចូលរួមជាសាក្សីក្នុងថ្ងៃដ៏មានអត្ថន័យរបស់យើងខ្ញុំ។
              </Typography>

              <GoldDivider color={design.secondary_color} />

              <Typography
                className="royal-heading"
                sx={{
                  mt: 3,
                  fontSize: { xs: 17, md: 23 },
                  color: design.secondary_color,
                }}
              >
                {groomName} & {brideName}
              </Typography>

              {weddingDate && (
                <Typography
                  className="english-serif"
                  sx={{
                    mt: 2,
                    color: design.accent_color,
                    letterSpacing: 2,
                  }}
                >
                  {formatDate(weddingDate)}
                </Typography>
              )}

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  mt: 3,
                }}
              >
                <KhmerLotus
                  size={isMobile ? 125 : 170}
                  color={design.secondary_color}
                />
              </Box>

              <Typography
                sx={{
                  mt: 3,
                  color: design.text_color,
                  opacity: 0.45,
                  fontSize: 11,
                  letterSpacing: 1,
                }}
              >
                KHMER ROYAL FLORAL 3D WEDDING INVITATION
              </Typography>
            </Box>
          </Box>
        </motion.div>
      )}
    </Box>
  );
}
