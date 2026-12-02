
import React from "react";
import { Box } from "@mui/material";
import { motion } from "framer-motion";
import Tilt from "react-parallax-tilt";

// ======================================================
// KHMER ROYAL LUXURY COLORS
// ======================================================

const COLORS = {
  background: "#2B101B",
  backgroundDark: "#1A0911",
  primary: "#8B1735",
  gold: "#D4AF37",
  goldLight: "#F8E7B8",
  accent: "#E8C77A",
  text: "#F8EED8",
  border: "rgba(212,175,55,0.45)",
};

// ======================================================
// ANIMATION
// ======================================================

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 35,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.85,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

// ======================================================
// KHMER FLORAL DECORATION
// ======================================================

const FloralDecoration = ({ position = "top-left" }) => {
  const positions = {
    "top-left": {
      top: -20,
      left: -20,
      rotate: 0,
    },
    "top-right": {
      top: -20,
      right: -20,
      rotate: 90,
    },
    "bottom-left": {
      bottom: -20,
      left: -20,
      rotate: -90,
    },
    "bottom-right": {
      bottom: -20,
      right: -20,
      rotate: 180,
    },
  };

  return (
    <Box
      component="svg"
      viewBox="0 0 120 120"
      sx={{
        position: "absolute",
        ...positions[position],
        width: { xs: 65, sm: 85 },
        height: { xs: 65, sm: 85 },
        transform: `rotate(${positions[position].rotate}deg)`,
        opacity: 0.45,
        pointerEvents: "none",
      }}
    >
      <g
        fill="none"
        stroke={COLORS.gold}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 115V45Q5 5 45 5H115" />

        <path d="M12 85Q35 85 40 60Q45 35 68 40Q88 45 75 62Q65 73 56 62Q53 55 62 52" />

        <path d="M12 105Q35 100 48 80Q63 63 78 76Q91 89 77 99Q65 106 64 92" />

        <path d="M45 10Q43 33 65 32Q83 30 76 15Q70 6 62 17" />

        <path d="M10 45Q32 44 31 65Q30 82 15 76Q5 70 17 62" />

        <path d="M30 110Q40 90 60 91" />
      </g>

      <g fill={COLORS.accent}>
        <circle cx="12" cy="12" r="2.5" />
        <circle cx="108" cy="12" r="2" />
        <path d="M42 55Q50 38 62 42Q56 56 42 55Z" />
      </g>
    </Box>
  );
};

// ======================================================
// MAIN LUXURY CARD
// ======================================================

export default function LuxuryCard({
  children,
  color = "rgba(64,24,39,0.78)",
  padding,
  maxWidth,
  tilt = true,
  className,
}) {
  const cardContent = (
    <Box
      className={className}
      sx={{
        width: "100%",
        maxWidth: maxWidth || "100%",
        mx: "auto",
        boxSizing: "border-box",

        position: "relative",
        overflow: "hidden",

        bgcolor: color,

        background: `
          linear-gradient(
            145deg,
            rgba(91,35,55,0.78),
            rgba(43,16,27,0.90) 55%,
            rgba(26,9,17,0.94)
          )
        `,

        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",

        border: "1px solid rgba(212,175,55,0.48)",
        borderRadius: {
          xs: 3,
          sm: 4,
          md: 5,
        },

        p: padding || {
          xs: 3,
          sm: 4,
          md: 5,
        },

        textAlign: "center",

        boxShadow: `
          0 12px 35px rgba(0,0,0,0.38),
          inset 0 1px 0 rgba(248,231,184,0.10),
          inset 0 0 25px rgba(212,175,55,0.035)
        `,

        transition: "border-color 0.4s ease, box-shadow 0.4s ease",

        "&:hover": {
          borderColor: "rgba(248,231,184,0.85)",
          boxShadow: `
            0 18px 45px rgba(0,0,0,0.45),
            0 0 22px rgba(212,175,55,0.12),
            inset 0 1px 0 rgba(248,231,184,0.15)
          `,
        },

        // Gold inner frame
        "&::before": {
          content: '""',
          position: "absolute",
          inset: 7,
          border: "1px solid rgba(212,175,55,0.22)",
          borderRadius: "inherit",
          pointerEvents: "none",
          zIndex: 0,
        },

        // Soft gold light
        "&::after": {
          content: '""',
          position: "absolute",
          inset: 0,
          background: `
            linear-gradient(
              135deg,
              rgba(248,231,184,0.08),
              transparent 35%,
              transparent 70%,
              rgba(212,175,55,0.05)
            )
          `,
          pointerEvents: "none",
          zIndex: 0,
        },

        // Keep content above decoration
        "& > *:not(.khmer-card-decoration)": {
          position: "relative",
          zIndex: 2,
        },
      }}
    >
      {/* ============================================ */}
      {/* KHMER FLORAL CORNERS */}
      {/* ============================================ */}

      <Box className="khmer-card-decoration">
        <FloralDecoration position="top-left" />
        <FloralDecoration position="top-right" />
        <FloralDecoration position="bottom-left" />
        <FloralDecoration position="bottom-right" />
      </Box>

      {/* ============================================ */}
      {/* CONTENT */}
      {/* ============================================ */}

      {children}

      {/* ============================================ */}
      {/* BOTTOM GOLD ACCENT */}
      {/* ============================================ */}

      <Box
        sx={{
          position: "absolute",
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: "35%",
          height: "2px",
          background: `
            linear-gradient(
              90deg,
              transparent,
              ${COLORS.goldLight},
              ${COLORS.gold},
              transparent
            )
          `,
          opacity: 0.8,
          pointerEvents: "none",
        }}
      />
    </Box>
  );

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{
        once: true,
        amount: 0.15,
      }}
      variants={fadeUp}
      style={{
        width: "100%",
        maxWidth: maxWidth || "100%",
        margin: "0 auto 40px",
      }}
    >
      {tilt ? (
        <Tilt
          tiltMaxAngleX={4}
          tiltMaxAngleY={4}
          scale={1.015}
          transitionSpeed={1800}
          glareEnable
          glareMaxOpacity={0.12}
          glareColor={COLORS.goldLight}
          glarePosition="all"
          glareBorderRadius="20px"
          style={{
            width: "100%",
          }}
          tiltReverse
        >
          {cardContent}
        </Tilt>
      ) : (
        cardContent
      )}
    </motion.div>
  );
}
