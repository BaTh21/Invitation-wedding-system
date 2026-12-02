
import React from "react";
import { Box } from "@mui/material";
import { motion } from "framer-motion";

// ======================================================
// KHMER ROYAL GOLD COLORS
// ======================================================

const GOLD = {
  light: "#F8E7B8",
  main: "#DDB978",
  deep: "#B88A48",
  dark: "#9C7040",
  glow: "rgba(221,185,120,0.35)",
};

// ======================================================
// KHMER KBACH CORNER
// ======================================================

const KbachCorner = ({ flip = false }) => (
  <svg
    viewBox="0 0 180 180"
    width="100%"
    height="100%"
    fill="none"
    aria-hidden="true"
    style={{
      transform: flip ? "scaleX(-1)" : "none",
      overflow: "visible",
    }}
  >
    <defs>
      <linearGradient
        id="khmerCornerGold"
        x1="0"
        y1="0"
        x2="1"
        y2="1"
      >
        <stop offset="0%" stopColor={GOLD.light} />
        <stop offset="48%" stopColor={GOLD.main} />
        <stop offset="100%" stopColor={GOLD.dark} />
      </linearGradient>

      <filter id="khmerGoldGlow">
        <feGaussianBlur stdDeviation="1.8" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <g
      stroke="url(#khmerCornerGold)"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      filter="url(#khmerGoldGlow)"
    >
      {/* Outer Frame */}
      <path d="M7 174V69C7 29 29 7 69 7H174" />
      <path d="M17 164V72C17 37 37 17 72 17H164" opacity=".72" />

      {/* Main Kbach Floral */}
      <path d="M13 111C36 110 40 88 53 75C67 61 89 63 94 78C99 94 83 105 72 96C65 90 70 80 79 81" />
      <path d="M23 139C48 137 53 114 69 102C84 90 106 94 109 109C112 123 98 132 88 124C82 119 86 110 94 111" />

      {/* Upper Floral */}
      <path d="M47 18C47 39 65 44 78 34C90 25 83 11 72 13C64 14 64 24 71 26" />
      <path d="M17 73C38 73 43 54 34 42C25 30 10 37 13 49C15 57 25 57 27 50" />
      <path d="M91 17C112 17 116 38 103 51C91 63 74 54 80 42C84 34 94 37 94 44" />

      {/* Lower Floral */}
      <path d="M18 157C41 151 51 133 66 130C83 127 91 143 81 155C73 164 61 158 65 149" />
      <path d="M17 91C2 80 3 62 15 55M34 165C27 151 30 140 42 132" opacity=".8" />

      {/* Decorative Leaves */}
      <path d="M113 18C128 5 151 12 151 29C151 43 135 49 128 39C123 32 130 25 136 29" />
      <path d="M18 116Q35 121 38 139Q21 138 18 116Z" />
      <path d="M55 17Q65 30 82 28Q75 12 55 17Z" />
    </g>

    <g fill="#E8C783">
      <circle cx="17" cy="17" r="3" />
      <circle cx="163" cy="17" r="2" />
      <circle cx="17" cy="163" r="2" />
      <path d="M43 88Q51 72 63 72Q59 86 43 88Z" />
      <path d="M72 145Q82 129 95 132Q89 147 72 145Z" />
    </g>
  </svg>
);

// ======================================================
// CENTER KHMER LOTUS ORNAMENT
// ======================================================

const CenterOrnament = () => (
  <svg
    viewBox="0 0 240 72"
    width="100%"
    height="100%"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="centerGold" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor={GOLD.dark} />
        <stop offset="50%" stopColor={GOLD.light} />
        <stop offset="100%" stopColor={GOLD.dark} />
      </linearGradient>
    </defs>

    <g
      stroke="url(#centerGold)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 36H75M165 36H235" />

      {/* Lotus Main Shape */}
      <path d="M75 36C91 36 94 13 120 8C146 13 149 36 165 36" />
      <path d="M83 36Q96 19 108 36Q96 53 83 36Z" />
      <path d="M157 36Q144 19 132 36Q144 53 157 36Z" />

      <path d="M120 8C105 20 108 45 120 63C132 45 135 20 120 8Z" />
      <path d="M120 18Q96 3 94 20Q105 30 120 27Q135 30 146 20Q144 3 120 18Z" />
      <path d="M120 63Q102 49 91 57Q102 70 120 63Q138 70 149 57Q138 49 120 63Z" />

      {/* Side Leaves */}
      <path d="M5 30Q20 18 35 30Q20 42 5 30Z" />
      <path d="M235 30Q220 18 205 30Q220 42 235 30Z" />

      <path d="M35 36Q48 23 62 36Q48 49 35 36Z" />
      <path d="M205 36Q192 23 178 36Q192 49 205 36Z" />
    </g>

    <g fill="#E8C783">
      <circle cx="120" cy="36" r="3" />
      <circle cx="5" cy="36" r="2" />
      <circle cx="235" cy="36" r="2" />
    </g>
  </svg>
);

// ======================================================
// SMALL DECORATIVE DIAMOND
// ======================================================

const GoldDiamond = () => (
  <Box
    sx={{
      width: 7,
      height: 7,
      border: `1px solid ${GOLD.main}`,
      transform: "rotate(45deg)",
      boxShadow: `0 0 8px ${GOLD.glow}`,
    }}
  />
);

// ======================================================
// MAIN KHMER ART FRAME
// ======================================================

export default function KhmerArtFrame() {
  const cornerSize = {
    xs: 82,
    sm: 116,
    md: 154,
  };

  const cornerPositions = [
    {
      name: "top-left",
      top: -3,
      left: -3,
      rotate: 0,
      flip: false,
    },
    {
      name: "top-right",
      top: -3,
      right: -3,
      rotate: 0,
      flip: true,
    },
    {
      name: "bottom-left",
      bottom: -3,
      left: -3,
      rotate: -90,
      flip: false,
    },
    {
      name: "bottom-right",
      bottom: -3,
      right: -3,
      rotate: 90,
      flip: true,
    },
  ];

  return (
    <Box
      aria-hidden="true"
      sx={{
        position: "fixed",
        inset: { xs: 5, sm: 9, md: 13 },
        zIndex: 30,
        pointerEvents: "none",
        overflow: "visible",

        border: "1px solid rgba(222,184,116,.88)",

        boxShadow: `
          inset 0 0 0 3px rgba(222,184,116,.10),
          inset 0 0 28px rgba(222,184,116,.06),
          0 0 16px rgba(0,0,0,.18)
        `,

        "&::before": {
          content: '""',
          position: "absolute",
          inset: 5,
          border: "1px solid rgba(222,184,116,.38)",
        },

        "&::after": {
          content: '""',
          position: "absolute",
          inset: 11,
          border: "1px solid rgba(222,184,116,.16)",
        },
      }}
    >
      {/* ============================================ */}
      {/* FOUR KHMER KBACH CORNERS */}
      {/* ============================================ */}

      {cornerPositions.map((corner) => (
        <Box
          key={corner.name}
          sx={{
            position: "absolute",
            top: corner.top,
            bottom: corner.bottom,
            left: corner.left,
            right: corner.right,
            width: cornerSize,
            height: cornerSize,
            transform: `rotate(${corner.rotate}deg)`,
            filter: `drop-shadow(0 0 5px ${GOLD.glow})`,
          }}
        >
          <KbachCorner flip={corner.flip} />
        </Box>
      ))}

      {/* ============================================ */}
      {/* TOP CENTER ORNAMENT */}
      {/* ============================================ */}

      <Box
        sx={{
          position: "absolute",
          top: { xs: 4, md: 7 },
          left: "50%",
          transform: "translateX(-50%)",
          width: { xs: 138, sm: 190, md: 230 },
          height: 62,
          filter: `drop-shadow(0 0 5px ${GOLD.glow})`,
        }}
      >
        <CenterOrnament />
      </Box>

      {/* ============================================ */}
      {/* BOTTOM CENTER ORNAMENT */}
      {/* ============================================ */}

      <Box
        sx={{
          position: "absolute",
          bottom: { xs: 4, md: 7 },
          left: "50%",
          transform: "translateX(-50%) rotate(180deg)",
          width: { xs: 138, sm: 190, md: 230 },
          height: 62,
          filter: `drop-shadow(0 0 5px ${GOLD.glow})`,
        }}
      >
        <CenterOrnament />
      </Box>

      {/* ============================================ */}
      {/* LEFT SIDE ORNAMENT */}
      {/* ============================================ */}

      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: { xs: -19, md: -23 },
          transform: "translateY(-50%) rotate(90deg)",
          width: 90,
          height: 34,
          opacity: 0.85,
        }}
      >
        <CenterOrnament />
      </Box>

      {/* ============================================ */}
      {/* RIGHT SIDE ORNAMENT */}
      {/* ============================================ */}

      <Box
        sx={{
          position: "absolute",
          top: "50%",
          right: { xs: -19, md: -23 },
          transform: "translateY(-50%) rotate(-90deg)",
          width: 90,
          height: 34,
          opacity: 0.85,
        }}
      >
        <CenterOrnament />
      </Box>

      {/* ============================================ */}
      {/* GOLD SIDE LINES */}
      {/* ============================================ */}

      <Box
        sx={{
          position: "absolute",
          top: 18,
          bottom: 18,
          left: { xs: 5, md: 8 },
          width: 2,
          background:
            "repeating-linear-gradient(180deg,#DDB978 0 3px,transparent 3px 9px)",
          opacity: 0.65,
        }}
      />

      <Box
        sx={{
          position: "absolute",
          top: 18,
          bottom: 18,
          right: { xs: 5, md: 8 },
          width: 2,
          background:
            "repeating-linear-gradient(180deg,#DDB978 0 3px,transparent 3px 9px)",
          opacity: 0.65,
        }}
      />

      {/* ============================================ */}
      {/* TOP AND BOTTOM GOLD DIAMONDS */}
      {/* ============================================ */}

      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          height: "calc(100% - 90px)",
          py: 1,
        }}
      >
        <GoldDiamond />
        <GoldDiamond />
      </Box>

      {/* ============================================ */}
      {/* SUBTLE GOLD SHIMMER */}
      {/* ============================================ */}

      <motion.div
        animate={{
          opacity: [0.18, 0.42, 0.18],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          position: "absolute",
          inset: 0,
          border: "1px solid rgba(248,231,184,0.22)",
          pointerEvents: "none",
        }}
      />
    </Box>
  );
}
