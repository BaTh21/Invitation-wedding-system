
import React, { useEffect, useMemo, useState } from "react";

import {
  Box,
  Typography,
  Divider,
} from "@mui/material";

import {
  motion,
  AnimatePresence,
} from "framer-motion";

import LuxuryCard from "./LuxuryCard";

// ======================================================
// KHMER ROYAL COLORS
// ======================================================

const COLORS = {
  background: "#2B101B",
  backgroundDark: "#1A0911",
  primary: "#8B1735",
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

const KhmerLotus = ({ size = 75 }) => (
  <Box
    component="svg"
    viewBox="0 0 120 120"
    width={size}
    height={size}
    sx={{
      display: "block",
      mx: "auto",
      overflow: "visible",
      filter: "drop-shadow(0 0 9px rgba(212,175,55,0.22))",
    }}
  >
    <defs>
      <linearGradient id="lotusGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#F8E7B8" />
        <stop offset="50%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#9C7040" />
      </linearGradient>

      <linearGradient id="lotusBurgundy" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#B54A65" />
        <stop offset="100%" stopColor="#650F22" />
      </linearGradient>
    </defs>

    <g
      stroke="url(#lotusGold)"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      {/* Outer Lotus Petals */}
      <path
        d="M60 103Q15 75 10 42Q45 49 60 103Z"
        fill="url(#lotusBurgundy)"
      />

      <path
        d="M60 103Q105 75 110 42Q75 49 60 103Z"
        fill="url(#lotusBurgundy)"
      />

      {/* Middle Lotus Petals */}
      <path
        d="M60 99Q22 65 38 25Q58 47 60 99Z"
        fill="url(#lotusGold)"
      />

      <path
        d="M60 99Q98 65 82 25Q62 47 60 99Z"
        fill="url(#lotusGold)"
      />

      {/* Center Petal */}
      <path
        d="M60 100Q31 35 60 8Q89 35 60 100Z"
        fill="#E8C77A"
      />

      {/* Inner Details */}
      <path d="M60 95Q47 48 60 23Q73 48 60 95Z" fill="none" />

      {/* Base */}
      <path
        d="M30 103Q60 91 90 103Q60 117 30 103Z"
        fill="url(#lotusGold)"
      />
    </g>

    <circle cx="60" cy="103" r="3" fill="#F8E7B8" />
  </Box>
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
      viewBox="0 0 70 24"
      sx={{ width: 55, height: 22 }}
    >
      <path
        d="M0 12Q18 -3 35 12Q52 27 70 12"
        stroke={COLORS.gold}
        strokeWidth="1.3"
        fill="none"
      />
      <path
        d="M10 12Q22 4 35 12"
        stroke={COLORS.goldLight}
        strokeWidth="1"
        fill="none"
      />
    </Box>

    <KhmerLotus size={32} />

    <Box
      component="svg"
      viewBox="0 0 70 24"
      sx={{ width: 55, height: 22 }}
    >
      <path
        d="M0 12Q18 27 35 12Q52 -3 70 12"
        stroke={COLORS.gold}
        strokeWidth="1.3"
        fill="none"
      />
      <path
        d="M35 12Q48 4 60 12"
        stroke={COLORS.goldLight}
        strokeWidth="1"
        fill="none"
      />
    </Box>
  </Box>
);

// ======================================================
// COUNTDOWN CALCULATION
// ======================================================

function getCountdown(targetDate) {
  const difference = Math.max(
    0,
    targetDate.getTime() - Date.now()
  );

  return {
    days: Math.floor(difference / 86400000),
    hours: Math.floor((difference / 3600000) % 24),
    minutes: Math.floor((difference / 60000) % 60),
    seconds: Math.floor((difference / 1000) % 60),
    completed: difference === 0,
  };
}

// ======================================================
// COUNTDOWN UNIT
// ======================================================

function CountdownUnit({ value, label }) {
  return (
    <Box
      sx={{
        flex: "1 1 105px",
        minWidth: { xs: 65, sm: 95 },
        maxWidth: 135,
        p: { xs: 1.5, sm: 2.2 },
        position: "relative",
        overflow: "hidden",

        border: `1px solid ${COLORS.border}`,
        borderRadius: 2.5,

        background: `
          linear-gradient(
            145deg,
            rgba(91,29,51,0.98),
            rgba(43,16,27,0.98)
          )
        `,

        boxShadow: `
          inset 0 0 18px rgba(212,175,55,0.07),
          0 8px 24px rgba(0,0,0,0.28)
        `,

        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: "20%",
          right: "20%",
          height: "1px",
          background: COLORS.goldLight,
          opacity: 0.65,
        },
      }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={value}
          initial={{
            opacity: 0,
            rotateX: -80,
            y: -8,
          }}
          animate={{
            opacity: 1,
            rotateX: 0,
            y: 0,
          }}
          exit={{
            opacity: 0,
            rotateX: 80,
            y: 8,
          }}
          transition={{ duration: 0.22 }}
        >
          <Typography
            sx={{
              color: COLORS.goldLight,
              fontFamily: '"Playfair Display", serif',
              fontSize: {
                xs: "2rem",
                sm: "2.8rem",
              },
              fontWeight: 700,
              lineHeight: 1.15,
              fontVariantNumeric: "tabular-nums",
              textShadow: "0 2px 15px rgba(212,175,55,0.20)",
            }}
          >
            {String(value).padStart(2, "0")}
          </Typography>
        </motion.div>
      </AnimatePresence>

      <Typography
        sx={{
          color: COLORS.accent,
          fontSize: {
            xs: ".62rem",
            sm: ".75rem",
          },
          letterSpacing: {
            xs: 1,
            sm: 2,
          },
          textTransform: "uppercase",
          mt: 1,
          fontWeight: 600,
        }}
      >
        {label}
      </Typography>
    </Box>
  );
}

// ======================================================
// DECORATIVE GOLD LIGHT
// ======================================================

const GoldLight = ({ top, left, delay = 0 }) => (
  <motion.div
    animate={{
      opacity: [0.15, 0.7, 0.15],
      scale: [0.8, 1.25, 0.8],
    }}
    transition={{
      duration: 3,
      repeat: Infinity,
      delay,
      ease: "easeInOut",
    }}
    style={{
      position: "absolute",
      top,
      left,
      width: 5,
      height: 5,
      borderRadius: "50%",
      background: COLORS.goldLight,
      boxShadow: "0 0 12px rgba(248,231,184,0.8)",
      pointerEvents: "none",
    }}
  />
);

// ======================================================
// MAIN WEDDING COUNTDOWN
// ======================================================

export default function WeddingCountdown({
  weddingDate,
  khmerTitle = "រាប់ថយក្រោយទៅកាន់ថ្ងៃមង្គលការ",
  englishTitle = "ROYAL KHMER COUNTDOWN",
  description = "The countdown to our forever begins",
  dateLabel = "",
}) {
  // Parse date when input changes.
  const targetDate = useMemo(() => {
    if (!weddingDate) return null;

    const parsed = new Date(weddingDate);

    return Number.isNaN(parsed.getTime())
      ? null
      : parsed;
  }, [weddingDate]);

  const validDate = Boolean(targetDate);

  const [timeLeft, setTimeLeft] = useState(() =>
    targetDate ? getCountdown(targetDate) : null
  );

  // ----------------------------------------------------
  // UPDATE COUNTDOWN EVERY SECOND
  // ----------------------------------------------------

  useEffect(() => {
    if (!targetDate) {
      setTimeLeft(null);
      return undefined;
    }

    const updateCountdown = () => {
      setTimeLeft(getCountdown(targetDate));
    };

    updateCountdown();

    const intervalId = window.setInterval(
      updateCountdown,
      1000
    );

    return () => window.clearInterval(intervalId);
  }, [targetDate]);

  // ----------------------------------------------------
  // DATE DISPLAY
  // ----------------------------------------------------

  const displayDate =
    dateLabel ||
    (targetDate
      ? targetDate.toLocaleString("km-KH", {
          timeZone: "Asia/Phnom_Penh",
          dateStyle: "long",
          timeStyle: "short",
        })
      : "");

  // ----------------------------------------------------
  // RENDER
  // ----------------------------------------------------

  return (
    <LuxuryCard
      color="rgba(43,16,27,0.90)"
      padding={{
        xs: 3,
        sm: 4,
        md: 5,
      }}
    >
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Gold Decorations */}
        <GoldLight top="15%" left="12%" />
        <GoldLight top="30%" left="85%" delay={1} />
        <GoldLight top="75%" left="18%" delay={1.5} />
        <GoldLight top="80%" left="80%" delay={0.5} />

        {/* ========================================== */}
        {/* LOTUS */}
        {/* ========================================== */}

        <motion.div
          initial={{ opacity: 0, y: -15, scale: 0.8 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
        >
          <KhmerLotus size={75} />
        </motion.div>

        {/* ========================================== */}
        {/* KHMER TITLE */}
        {/* ========================================== */}

        <Typography
          sx={{
            color: COLORS.accent,
            fontFamily: '"Moul", serif',
            fontSize: {
              xs: "1rem",
              sm: "1.2rem",
            },
            lineHeight: 2,
            mt: 2,
            mb: 1,
            textShadow: "0 2px 12px rgba(212,175,55,0.18)",
          }}
        >
          {khmerTitle}
        </Typography>

        {/* ========================================== */}
        {/* ENGLISH TITLE */}
        {/* ========================================== */}

        <Typography
          sx={{
            color: COLORS.goldLight,
            fontFamily: '"Playfair Display", serif',
            fontSize: {
              xs: "1.35rem",
              sm: "2rem",
            },
            fontWeight: 700,
            letterSpacing: {
              xs: 2,
              sm: 4,
            },
            mb: 1,
          }}
        >
          {englishTitle}
        </Typography>

        {/* ========================================== */}
        {/* DESCRIPTION */}
        {/* ========================================== */}

        <Typography
          sx={{
            color: COLORS.muted,
            mb: 4,
            fontSize: {
              xs: ".85rem",
              sm: "1rem",
            },
            fontStyle: "italic",
          }}
        >
          {description}
        </Typography>

        {/* ========================================== */}
        {/* COUNTDOWN CONTENT */}
        {/* ========================================== */}

        {!validDate ? (
          <Typography
            sx={{
              color: COLORS.goldLight,
              py: 4,
              fontFamily: '"Moul", serif',
              lineHeight: 2,
            }}
          >
            សូមកំណត់ថ្ងៃមង្គលការ
          </Typography>
        ) : timeLeft?.completed ? (
          <Box sx={{ py: 2 }}>
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.85,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              transition={{
                duration: 0.8,
              }}
            >
              <Typography
                sx={{
                  color: COLORS.goldLight,
                  fontFamily: '"Playfair Display", serif',
                  fontWeight: 700,
                  fontSize: {
                    xs: "1.7rem",
                    sm: "2.5rem",
                  },
                  textShadow:
                    "0 0 20px rgba(212,175,55,0.25)",
                }}
              >
                IT'S OUR WEDDING DAY!
              </Typography>

              <Typography
                sx={{
                  color: COLORS.accent,
                  fontFamily: '"Moul", serif',
                  mt: 2,
                  lineHeight: 2.2,
                }}
              >
                សូមអបអរសាទរថ្ងៃមង្គលការរបស់យើង
              </Typography>
            </motion.div>
          </Box>
        ) : timeLeft ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              flexWrap: "wrap",
              gap: {
                xs: 1,
                sm: 2,
              },
              perspective: "1000px",
            }}
          >
            <CountdownUnit
              value={timeLeft.days}
              label="Days"
            />

            <CountdownUnit
              value={timeLeft.hours}
              label="Hours"
            />

            <CountdownUnit
              value={timeLeft.minutes}
              label="Minutes"
            />

            <CountdownUnit
              value={timeLeft.seconds}
              label="Seconds"
            />
          </Box>
        ) : null}

        {/* ========================================== */}
        {/* DECORATIVE DIVIDER */}
        {/* ========================================== */}

        <Divider
          sx={{
            borderColor: "rgba(212,175,55,0.30)",
            my: 3,
          }}
        />

        <SmallFloralDivider />

        {/* ========================================== */}
        {/* WEDDING DATE */}
        {/* ========================================== */}

        {displayDate && (
          <Typography
            sx={{
              color: COLORS.goldLight,
              letterSpacing: 1,
              fontSize: {
                xs: ".85rem",
                sm: "1rem",
              },
              fontWeight: 600,
            }}
          >
            {displayDate}
          </Typography>
        )}

        {/* ========================================== */}
        {/* TIMEZONE */}
        {/* ========================================== */}

        <Typography
          sx={{
            color: COLORS.muted,
            fontSize: ".75rem",
            mt: 1.5,
            letterSpacing: 1,
          }}
        >
          Cambodia Standard Time (UTC+7)
        </Typography>

        {/* ========================================== */}
        {/* FOOTER LOTUS */}
        {/* ========================================== */}

        <Box sx={{ mt: 2 }}>
          <KhmerLotus size={35} />
        </Box>
      </Box>
    </LuxuryCard>
  );
}
