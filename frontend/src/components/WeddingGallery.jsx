
import React, { useState } from "react";

import {
  Box,
  Typography,
} from "@mui/material";

import {
  motion,
  AnimatePresence,
} from "framer-motion";

// ======================================================
// KHMER ROYAL COLORS
// ======================================================

const COLORS = {
  background: "#2B101B",
  backgroundDark: "#1A0911",
  primary: "#8B1735",
  burgundy: "#650F22",
  gold: "#D4AF37",
  goldLight: "#F8E7B8",
  accent: "#E8C77A",
  text: "#F8EED8",
  muted: "#C8B89D",
  border: "rgba(212,175,55,0.45)",
};

// ======================================================
// KHMER ROYAL LOTUS
// ======================================================

const KhmerLotus = ({ size = 70, glow = false }) => (
  <motion.svg
    initial={{ opacity: 0, scale: 0.5, rotate: -8 }}
    whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 1.2 }}
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    style={{
      display: "block",
      margin: "auto",
      overflow: "visible",
      filter: glow
        ? "drop-shadow(0 0 12px rgba(212,175,55,0.55))"
        : "none",
    }}
  >
    <defs>
      <linearGradient id="galleryLotusGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#F8E7B8" />
        <stop offset="50%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#9C7040" />
      </linearGradient>

      <linearGradient id="galleryLotusRed" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#B54A65" />
        <stop offset="100%" stopColor="#650F22" />
      </linearGradient>
    </defs>

    <g
      stroke="url(#galleryLotusGold)"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path
        d="M50 85 Q15 65 10 40 Q40 45 50 85Z"
        fill="url(#galleryLotusRed)"
      />

      <path
        d="M50 85 Q85 65 90 40 Q60 45 50 85Z"
        fill="url(#galleryLotusRed)"
      />

      <path
        d="M50 80 Q15 55 30 25 Q45 40 50 80Z"
        fill="url(#galleryLotusGold)"
      />

      <path
        d="M50 80 Q85 55 70 25 Q55 40 50 80Z"
        fill="url(#galleryLotusGold)"
      />

      <path
        d="M50 80 Q30 35 50 10 Q70 35 50 80Z"
        fill="#F8E7B8"
      />

      <path
        d="M50 80 Q40 50 50 10"
        fill="none"
      />

      <path
        d="M50 80 Q60 50 50 10"
        fill="none"
      />
    </g>
  </motion.svg>
);

// ======================================================
// KHMER FLORAL DIVIDER
// ======================================================

const SmallFloralDivider = () => (
  <Box
    sx={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      gap: 1.5,
      my: 3,
    }}
  >
    <Box
      component="svg"
      viewBox="0 0 50 24"
      sx={{ width: 48, height: 22 }}
    >
      <path
        d="M0 12Q12 0 25 12Q38 24 50 12"
        stroke={COLORS.gold}
        strokeWidth="1.3"
        fill="none"
      />
      <path
        d="M8 12Q17 5 25 12"
        stroke={COLORS.goldLight}
        fill="none"
      />
    </Box>

    <KhmerLotus size={34} />

    <Box
      component="svg"
      viewBox="0 0 50 24"
      sx={{ width: 48, height: 22 }}
    >
      <path
        d="M0 12Q12 24 25 12Q38 0 50 12"
        stroke={COLORS.gold}
        strokeWidth="1.3"
        fill="none"
      />
      <path
        d="M25 12Q33 5 42 12"
        stroke={COLORS.goldLight}
        fill="none"
      />
    </Box>
  </Box>
);

// ======================================================
// DEFAULT PHOTOS
// ======================================================

const defaultPhotos = [
  { src: "/images/couple-1.jpg", title: "Our Love Story" },
  { src: "/images/couple-2.jpg", title: "Forever Together" },
  { src: "/images/couple-3.jpg", title: "Beautiful Memories" },
  { src: "/images/couple-4.jpg", title: "Our Happiness" },
];

// ======================================================
// GOLD CORNER ORNAMENT
// ======================================================

const GoldCorner = ({ rotate = 0 }) => (
  <Box
    component="svg"
    viewBox="0 0 45 45"
    sx={{
      position: "absolute",
      width: 38,
      height: 38,
      transform: `rotate(${rotate}deg)`,
      zIndex: 3,
      pointerEvents: "none",
    }}
  >
    <path
      d="M3 40V15Q3 3 15 3H40"
      stroke={COLORS.goldLight}
      strokeWidth="2"
      fill="none"
    />

    <path
      d="M8 35V17Q8 8 17 8H35"
      stroke={COLORS.gold}
      strokeWidth="1"
      fill="none"
    />

    <path
      d="M3 15Q15 15 15 3"
      stroke={COLORS.accent}
      strokeWidth="1.5"
      fill="none"
    />

    <circle cx="7" cy="7" r="2" fill={COLORS.goldLight} />
  </Box>
);

// ======================================================
// GALLERY IMAGE CARD
// ======================================================

function GalleryCard({ photo, index }) {
  const [imageError, setImageError] = useState(false);

  const imageSrc = photo.src || photo.image_url;
  const imageTitle =
    photo.title || photo.caption || "Wedding memory";

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 40,
        scale: 0.94,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.75,
        delay: (index % 4) * 0.12,
      }}
      whileHover={{
        y: -10,
        scale: 1.025,
        transition: { duration: 0.3 },
      }}
      style={{
        height: "100%",
        perspective: "1000px",
      }}
    >
      <Box
        sx={{
          position: "relative",
          height: "100%",
          p: 1,
          borderRadius: "13px",
          background: `
            linear-gradient(
              145deg,
              #F8E7B8 0%,
              #D4AF37 25%,
              #8C6032 55%,
              #D4AF37 80%,
              #F8E7B8 100%
            )
          `,
          boxShadow: `
            0 12px 30px rgba(0,0,0,0.45),
            inset 0 1px 2px rgba(255,255,255,0.65),
            0 0 18px rgba(212,175,55,0.08)
          `,
          transition: "box-shadow .35s ease",

          "&:hover": {
            boxShadow: `
              0 18px 38px rgba(0,0,0,0.55),
              0 0 24px rgba(212,175,55,0.28),
              inset 0 1px 2px rgba(255,255,255,0.65)
            `,
          },
        }}
      >
        {/* Inner burgundy frame */}
        <Box
          sx={{
            position: "relative",
            height: "100%",
            p: 0.7,
            borderRadius: "9px",
            background: COLORS.backgroundDark,
            border: "1px solid rgba(212,175,55,0.55)",
            overflow: "hidden",
          }}
        >
          {/* Corner ornaments */}
          <GoldCorner />
          <GoldCorner rotate={90} />
          <Box
            sx={{
              position: "absolute",
              right: 0,
              bottom: 0,
              zIndex: 3,
            }}
          >
            <GoldCorner rotate={180} />
          </Box>
          <Box
            sx={{
              position: "absolute",
              left: 0,
              bottom: 0,
              zIndex: 3,
            }}
          >
            <GoldCorner rotate={270} />
          </Box>

          {/* Image */}
          <Box
            sx={{
              position: "relative",
              overflow: "hidden",
              borderRadius: "5px",
              background: COLORS.burgundy,
              lineHeight: 0,
            }}
          >
            {imageSrc && !imageError ? (
              <Box
                component="img"
                src={imageSrc}
                alt={imageTitle}
                loading="lazy"
                onError={() => setImageError(true)}
                sx={{
                  display: "block",
                  width: "100%",
                  aspectRatio: "3 / 4",
                  objectFit: "cover",
                  transition: "transform .8s ease, filter .5s ease",
                  filter: "saturate(.92) contrast(1.03)",

                  "&:hover": {
                    transform: "scale(1.09)",
                    filter: "saturate(1.12) contrast(1.05)",
                  },
                }}
              />
            ) : (
              <Box
                sx={{
                  aspectRatio: "3 / 4",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "column",
                  background: `
                    linear-gradient(
                      145deg,
                      #401827,
                      #1A0911
                    )
                  `,
                  color: COLORS.gold,
                  gap: 1,
                }}
              >
                <KhmerLotus size={48} />
                <Typography
                  sx={{
                    color: COLORS.muted,
                    fontSize: ".7rem",
                  }}
                >
                  Photo unavailable
                </Typography>
              </Box>
            )}
          </Box>

          {/* Photo caption */}
          <Box
            sx={{
              position: "relative",
              py: 1.5,
              px: 0.5,
              textAlign: "center",
              background: `
                linear-gradient(
                  180deg,
                  rgba(43,16,27,0.98),
                  rgba(26,9,17,1)
                )
              `,
            }}
          >
            <Typography
              sx={{
                color: COLORS.goldLight,
                fontFamily: '"Playfair Display", serif',
                fontSize: {
                  xs: ".75rem",
                  md: ".95rem",
                },
                fontWeight: 600,
                letterSpacing: ".04em",
                lineHeight: 1.5,
              }}
            >
              {imageTitle}
            </Typography>

            <Box
              sx={{
                width: 35,
                height: "1px",
                background: COLORS.gold,
                mx: "auto",
                mt: 1,
                opacity: 0.8,
              }}
            />
          </Box>
        </Box>
      </Box>
    </motion.div>
  );
}

// ======================================================
// MAIN WEDDING GALLERY
// ======================================================

export default function WeddingGallery({
  photos = defaultPhotos,
  khmerTitle = "អនុស្សាវរីយ៍នៃសេចក្តីស្រឡាញ់",
  englishTitle = "OUR LOVE STORY",
  description = "Every picture tells a beautiful story of love.",
}) {
  const galleryPhotos = Array.isArray(photos)
    ? photos
    : [];

  return (
    <Box
      sx={{
        my: {
          xs: 6,
          md: 10,
        },
        px: {
          xs: 1,
          sm: 2,
          md: 3,
        },
        textAlign: "center",
        position: "relative",
      }}
    >
      {/* ========================================== */}
      {/* BACKGROUND GLOW */}
      {/* ========================================== */}

      <Box
        sx={{
          position: "absolute",
          top: "12%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "80%",
          height: 280,
          borderRadius: "50%",
          background:
            "radial-gradient(ellipse,rgba(212,175,55,0.07),transparent 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* ========================================== */}
      {/* SECTION HEADER */}
      {/* ========================================== */}

      <Box
        sx={{
          position: "relative",
          zIndex: 1,
        }}
      >
        <KhmerLotus size={76} glow />

        <Typography
          sx={{
            color: COLORS.accent,
            fontFamily: '"Moul", serif',
            fontSize: {
              xs: "1rem",
              md: "1.3rem",
            },
            lineHeight: 2,
            mt: 2,
            mb: 1,
            textShadow: "0 2px 12px rgba(212,175,55,0.2)",
          }}
        >
          {khmerTitle}
        </Typography>

        <Typography
          sx={{
            color: COLORS.goldLight,
            fontFamily: '"Playfair Display", serif',
            fontSize: {
              xs: "1.5rem",
              md: "2rem",
            },
            fontWeight: 700,
            letterSpacing: {
              xs: 2,
              md: 4,
            },
            mb: 2,
          }}
        >
          {englishTitle}
        </Typography>

        <Typography
          sx={{
            color: COLORS.muted,
            fontSize: {
              xs: ".85rem",
              md: "1rem",
            },
            fontStyle: "italic",
            mb: 1,
          }}
        >
          {description}
        </Typography>

        <SmallFloralDivider />
      </Box>

      {/* ========================================== */}
      {/* GALLERY GRID */}
      {/* ========================================== */}

      {galleryPhotos.length > 0 ? (
        <Box
          sx={{
            position: "relative",
            zIndex: 1,
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2,minmax(0,1fr))",
              sm: "repeat(2,minmax(0,1fr))",
              md: "repeat(4,minmax(0,1fr))",
            },
            gap: {
              xs: 1.5,
              sm: 2,
              md: 3,
            },
            alignItems: "stretch",
          }}
        >
          {galleryPhotos.map((photo, index) => (
            <GalleryCard
              key={photo.id || photo.src || photo.image_url || index}
              photo={photo}
              index={index}
            />
          ))}
        </Box>
      ) : (
        <Box
          sx={{
            py: 6,
            px: 2,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 3,
            background: "rgba(43,16,27,0.65)",
          }}
        >
          <KhmerLotus size={55} />

          <Typography
            sx={{
              color: COLORS.goldLight,
              fontFamily: '"Moul", serif',
              mt: 2,
              lineHeight: 2,
            }}
          >
            មិនទាន់មានរូបភាពអនុស្សាវរីយ៍នៅឡើយទេ
          </Typography>
        </Box>
      )}

      {/* ========================================== */}
      {/* FOOTER DECORATION */}
      {/* ========================================== */}

      <Box sx={{ mt: 3 }}>
        <SmallFloralDivider />
      </Box>
    </Box>
  );
}
