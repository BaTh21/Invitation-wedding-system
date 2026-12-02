
import React, { useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";

// ======================================================
// KHMER ROYAL COLOR PALETTE
// ======================================================

const COLORS = {
  background: "#1A0911",
  burgundy: "#650F22",
  wine: "#8B1735",
  rose: "#C66B80",
  blush: "#F1B9C4",
  gold: "#D4AF37",
  goldLight: "#F8E7B8",
  cream: "#FFF4EA",
  leaf: "#82966B",
};

// ======================================================
// FLOWER SVG
// ======================================================

const Flower = ({
  size = 60,
  color = "#E9A6B5",
  center = COLORS.goldLight,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    style={{
      display: "block",
      overflow: "visible",
      filter: "drop-shadow(0 3px 7px rgba(0,0,0,.3))",
    }}
  >
    <g transform="translate(50 50)">
      {Array.from({ length: 8 }).map((_, i) => (
        <ellipse
          key={i}
          cx="0"
          cy="-23"
          rx="11"
          ry="25"
          fill={color}
          stroke={COLORS.goldLight}
          strokeWidth="1.1"
          transform={`rotate(${i * 45})`}
        />
      ))}

      {Array.from({ length: 6 }).map((_, i) => (
        <ellipse
          key={`inner-${i}`}
          cx="0"
          cy="-13"
          rx="8"
          ry="17"
          fill="#F8C8CF"
          opacity=".9"
          transform={`rotate(${i * 60 + 30})`}
        />
      ))}

      <circle
        r="11"
        fill={center}
        stroke="#A87943"
        strokeWidth="1.5"
      />

      <circle r="4" fill="#FFF8DF" />
    </g>
  </svg>
);

// ======================================================
// KHMER LOTUS
// ======================================================

const KhmerLotus = ({ size = 75 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
  >
    <g stroke={COLORS.gold} strokeWidth="1.4">
      <path
        d="M50 83 Q10 58 19 35 Q42 44 50 83Z"
        fill={COLORS.wine}
      />
      <path
        d="M50 83 Q90 58 81 35 Q58 44 50 83Z"
        fill={COLORS.wine}
      />
      <path
        d="M50 80 Q23 47 38 20 Q49 39 50 80Z"
        fill={COLORS.gold}
      />
      <path
        d="M50 80 Q77 47 62 20 Q51 39 50 80Z"
        fill="#E8C77A"
      />
      <path
        d="M50 80 Q30 35 50 9 Q70 35 50 80Z"
        fill={COLORS.goldLight}
      />
      <path
        d="M50 80 Q42 46 50 20 Q58 46 50 80Z"
        fill="none"
      />
    </g>
  </svg>
);

// ======================================================
// FLORAL VINE
// ======================================================

const FloralVine = ({ flip = false }) => (
  <Box
    sx={{
      position: "absolute",
      top: 0,
      left: flip ? "auto" : 0,
      right: flip ? 0 : "auto",
      width: { xs: 125, md: 175 },
      height: { xs: 165, md: 220 },
      transform: flip ? "scaleX(-1)" : "none",
      pointerEvents: "none",
      opacity: 0.95,
    }}
  >
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 175 220"
      fill="none"
    >
      <path
        d="M8 10 C80 15 30 90 105 110 C145 125 115 175 165 205"
        stroke={COLORS.gold}
        strokeWidth="1.5"
      />

      <path
        d="M8 10 C60 40 70 75 105 110"
        stroke={COLORS.goldLight}
        strokeWidth=".7"
        opacity=".6"
      />

      <g fill={COLORS.leaf} stroke={COLORS.gold} strokeWidth="1">
        <path d="M43 40 Q10 20 15 58 Q38 59 43 40Z" />
        <path d="M58 76 Q87 45 91 83 Q75 96 58 76Z" />
        <path d="M95 112 Q126 88 126 126 Q107 134 95 112Z" />
        <path d="M118 151 Q88 136 96 174 Q115 176 118 151Z" />
        <path d="M145 184 Q165 160 168 197 Q151 207 145 184Z" />
      </g>

      <g fill="#E8A5B5">
        <circle cx="40" cy="38" r="7" />
        <circle cx="90" cy="83" r="6" />
        <circle cx="124" cy="124" r="8" />
        <circle cx="105" cy="169" r="6" />
      </g>

      <g fill={COLORS.goldLight}>
        <circle cx="40" cy="38" r="2.5" />
        <circle cx="90" cy="83" r="2" />
        <circle cx="124" cy="124" r="2.5" />
        <circle cx="105" cy="169" r="2" />
      </g>
    </svg>

    <Box sx={{ position: "absolute", top: 2, left: 2 }}>
      <Flower size={53} color="#D98D9E" />
    </Box>
  </Box>
);

// ======================================================
// 3D FABRIC TEXTURE
// ======================================================

const FabricTexture = ({ right = false }) => (
  <>
    {/* Main fabric folds */}
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        background: `
          repeating-linear-gradient(
            90deg,
            rgba(255,255,255,.13) 0px,
            rgba(255,255,255,.035) 5px,
            rgba(0,0,0,.18) 13px,
            rgba(255,255,255,.06) 22px,
            rgba(0,0,0,.12) 32px
          ),
          linear-gradient(
            135deg,
            #2B101B 0%,
            #650F22 25%,
            #9A3150 48%,
            #650F22 75%,
            #1A0911 100%
          )
        `,
      }}
    />

    {/* Large soft fabric highlights */}
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        background: right
          ? `
            linear-gradient(
              90deg,
              rgba(0,0,0,.45),
              transparent 22%,
              rgba(255,255,255,.12) 45%,
              transparent 70%,
              rgba(0,0,0,.3)
            )
          `
          : `
            linear-gradient(
              90deg,
              rgba(0,0,0,.3),
              transparent 25%,
              rgba(255,255,255,.12) 55%,
              transparent 78%,
              rgba(0,0,0,.45)
            )
          `,
        mixBlendMode: "screen",
      }}
    />

    {/* Fine velvet texture */}
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        opacity: 0.22,
        background: `
          repeating-linear-gradient(
            0deg,
            transparent 0px,
            rgba(255,255,255,.06) 1px,
            transparent 3px
          )
        `,
      }}
    />
  </>
);

// ======================================================
// CURTAIN PANEL
// ======================================================

const CurtainPanel = ({ right = false }) => (
  <Box
    sx={{
      position: "absolute",
      inset: 0,
      overflow: "hidden",
      background: COLORS.burgundy,
      boxShadow: right
        ? `
          inset 28px 0 45px rgba(0,0,0,.48),
          -12px 0 30px rgba(0,0,0,.28)
        `
        : `
          inset -28px 0 45px rgba(0,0,0,.48),
          12px 0 30px rgba(0,0,0,.28)
        `,
    }}
  >
    <FabricTexture right={right} />

    {/* Inner gold frame */}
    <Box
      sx={{
        position: "absolute",
        inset: { xs: 9, md: 15 },
        border: "1px solid rgba(248,231,184,.48)",
        boxShadow: "inset 0 0 15px rgba(0,0,0,.2)",
        pointerEvents: "none",
      }}
    />

    {/* Royal floral decorations */}
    <FloralVine flip={right} />

    <Box
      sx={{
        position: "absolute",
        bottom: { xs: 18, md: 30 },
        [right ? "left" : "right"]: 5,
      }}
    >
      <Flower size={95} color="#C66B80" />
    </Box>

    <Box
      sx={{
        position: "absolute",
        bottom: 20,
        left: "50%",
        transform: "translateX(-50%)",
        opacity: 0.85,
      }}
    >
      <KhmerLotus size={55} />
    </Box>

    {/* Side gold trim */}
    <Box
      sx={{
        position: "absolute",
        top: 0,
        [right ? "left" : "right"]: 0,
        width: { xs: 5, md: 8 },
        height: "100%",
        background: `
          linear-gradient(
            180deg,
            #F8E7B8,
            #D4AF37,
            #9C7040,
            #F8E7B8
          )
        `,
        boxShadow: "0 0 12px rgba(212,175,55,.35)",
      }}
    />

    {/* Bottom gold border */}
    <Box
      sx={{
        position: "absolute",
        bottom: 0,
        left: 0,
        width: "100%",
        height: 9,
        background:
          "linear-gradient(90deg,#9C7040,#F8E7B8,#D4AF37,#F8E7B8,#9C7040)",
      }}
    />

    {/* 3D center edge shadow */}
    <Box
      sx={{
        position: "absolute",
        top: 0,
        [right ? "right" : "left"]: 0,
        width: { xs: 16, md: 28 },
        height: "100%",
        background: right
          ? "linear-gradient(270deg,rgba(0,0,0,.38),transparent)"
          : "linear-gradient(90deg,rgba(0,0,0,.38),transparent)",
      }}
    />
  </Box>
);

// ======================================================
// FLOATING PETALS
// ======================================================

const FloatingPetals = () => (
  <Box
    sx={{
      position: "absolute",
      inset: 0,
      overflow: "hidden",
      pointerEvents: "none",
    }}
  >
    {Array.from({ length: 20 }).map((_, i) => (
      <motion.div
        key={i}
        initial={{ y: -30, x: 0, rotate: 0, opacity: 0 }}
        animate={{
          y: ["0vh", "75vh"],
          x: [0, i % 2 === 0 ? 55 : -55, 15],
          rotate: [0, 180, 360],
          opacity: [0, 0.9, 0.65, 0],
        }}
        transition={{
          duration: 7 + (i % 5),
          repeat: Infinity,
          delay: i * 0.45,
          ease: "linear",
        }}
        style={{
          position: "absolute",
          left: `${(i * 19) % 100}%`,
          top: `${-10 - (i % 5) * 12}%`,
          width: i % 3 === 0 ? 12 : 8,
          height: i % 3 === 0 ? 17 : 12,
          borderRadius: "80% 10% 80% 10%",
          background:
            i % 3 === 0
              ? "#E8A5B5"
              : i % 3 === 1
              ? "#F8E7B8"
              : COLORS.gold,
          boxShadow: "0 0 8px rgba(248,231,184,.35)",
        }}
      />
    ))}
  </Box>
);

// ======================================================
// GOLD SPARKLES
// ======================================================

const GoldSparkles = () => (
  <>
    {Array.from({ length: 22 }).map((_, i) => (
      <motion.div
        key={i}
        animate={{
          opacity: [0.15, 0.9, 0.15],
          scale: [0.6, 1.4, 0.6],
          y: [0, -25, 0],
        }}
        transition={{
          duration: 3 + (i % 4),
          repeat: Infinity,
          delay: i * 0.25,
        }}
        style={{
          position: "absolute",
          left: `${(i * 23) % 100}%`,
          top: `${(i * 17) % 100}%`,
          width: 4,
          height: 4,
          borderRadius: "50%",
          background: COLORS.goldLight,
          boxShadow: "0 0 12px #D4AF37",
          pointerEvents: "none",
        }}
      />
    ))}
  </>
);

// ======================================================
// 3D CURTAIN ANIMATION
// ======================================================

const curtainTransition = {
  duration: 2.5,
  ease: [0.76, 0, 0.24, 1],
};

const leftVariants = {
  closed: {
    x: "0%",
    rotateY: 0,
    rotateZ: 0,
    scaleX: 1,
    opacity: 1,
  },
  open: {
    x: "-105%",
    rotateY: -32,
    rotateZ: -1.5,
    scaleX: 0.88,
    opacity: 0.96,
    transition: curtainTransition,
  },
};

const rightVariants = {
  closed: {
    x: "0%",
    rotateY: 0,
    rotateZ: 0,
    scaleX: 1,
    opacity: 1,
  },
  open: {
    x: "105%",
    rotateY: 32,
    rotateZ: 1.5,
    scaleX: 0.88,
    opacity: 0.96,
    transition: curtainTransition,
  },
};

// ======================================================
// MAIN WEDDING CURTAIN
// ======================================================

export default function WeddingCurtain({
  onOpen,
  onClose,
  musicEventName = "start-wedding-music",
}) {
  const [isOpen, setIsOpen] = useState(false);

  const handleCurtainClick = () => {
    if (!isOpen) {
      setIsOpen(true);

      window.dispatchEvent(new Event(musicEventName));

      onOpen?.();
    } else {
      setIsOpen(false);
      onClose?.();
    }
  };

  return (
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        height: "100vh",
        minHeight: 420,
        zIndex: 40,
        perspective: "1800px",
        perspectiveOrigin: "50% 50%",
        transformStyle: "preserve-3d",
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      {/* Background glow */}
      <motion.div
        animate={{ opacity: isOpen ? 0 : 1 }}
        transition={{ duration: 1.5 }}
        style={{
          position: "absolute",
          inset: 0,
          background: `
            radial-gradient(
              ellipse at center,
              rgba(212,175,55,.2),
              transparent 60%
            ),
            linear-gradient(
              180deg,
              #2B101B,
              #1A0911
            )
          `,
        }}
      />

      {/* Golden sparkles */}
      <GoldSparkles />

      {/* LEFT 3D CURTAIN */}
      <motion.div
        variants={leftVariants}
        initial="closed"
        animate={isOpen ? "open" : "closed"}
        style={{
          position: "absolute",
          inset: "0 auto 0 0",
          width: "51%",
          height: "100%",
          transformOrigin: "left center",
          transformStyle: "preserve-3d",
          backfaceVisibility: "hidden",
          willChange: "transform",
          zIndex: 3,
          pointerEvents: "none",
        }}
      >
        <CurtainPanel />
      </motion.div>

      {/* RIGHT 3D CURTAIN */}
      <motion.div
        variants={rightVariants}
        initial="closed"
        animate={isOpen ? "open" : "closed"}
        style={{
          position: "absolute",
          inset: "0 0 0 auto",
          width: "51%",
          height: "100%",
          transformOrigin: "right center",
          transformStyle: "preserve-3d",
          backfaceVisibility: "hidden",
          willChange: "transform",
          zIndex: 3,
          pointerEvents: "none",
        }}
      >
        <CurtainPanel right />
      </motion.div>

      {/* CENTER GOLD SEAM */}
      <motion.div
        animate={{
          opacity: isOpen ? 0 : 1,
          scaleY: isOpen ? 0.8 : 1,
        }}
        transition={{ duration: 0.7 }}
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: 5,
          height: "100%",
          zIndex: 5,
          background:
            "linear-gradient(90deg,#9C7040,#FFF1CC,#D4AF37,#FFF1CC,#9C7040)",
          boxShadow: "0 0 22px rgba(212,175,55,.55)",
          pointerEvents: "none",
        }}
      />

      {/* TOP ROYAL RAIL */}
      <motion.div
        animate={{
          y: isOpen ? -100 : 0,
          opacity: isOpen ? 0 : 1,
        }}
        transition={{
          duration: 1.2,
          delay: isOpen ? 0.3 : 0,
        }}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: 15,
          zIndex: 6,
          background:
            "linear-gradient(90deg,#9C7040,#F8E7B8,#D4AF37,#F8E7B8,#9C7040)",
          boxShadow: "0 4px 18px rgba(0,0,0,.5)",
          pointerEvents: "none",
        }}
      />

      {/* CENTER FLORAL LOGO */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: -20 }}
            transition={{ duration: 0.8 }}
            style={{
              position: "absolute",
              top: "27%",
              left: "50%",
              x: "-50%",
              zIndex: 8,
              display: "flex",
              alignItems: "center",
              flexDirection: "column",
              gap: 12,
              pointerEvents: "none",
              width: "min(90%, 360px)",
            }}
          >
            <motion.div
              animate={{
                y: [0, -8, 0],
                rotate: [0, 3, 0, -3, 0],
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <KhmerLotus size={92} />
            </motion.div>

            <Typography
              sx={{
                color: COLORS.goldLight,
                fontFamily: '"Playfair Display", serif',
                fontSize: { xs: 12, md: 16 },
                letterSpacing: ".24em",
                textAlign: "center",
                textShadow: "0 3px 15px rgba(0,0,0,.5)",
              }}
            >
              A CELEBRATION OF LOVE
            </Typography>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                width: "100%",
              }}
            >
              <Box sx={{ flex: 1, height: 1, bgcolor: COLORS.gold }} />
              <Flower size={34} />
              <Box sx={{ flex: 1, height: 1, bgcolor: COLORS.gold }} />
            </Box>

            <Typography
              sx={{
                color: COLORS.cream,
                fontFamily: '"Battambang", sans-serif',
                fontSize: { xs: 13, md: 17 },
                textAlign: "center",
                textShadow: "0 2px 10px rgba(0,0,0,.6)",
              }}
            >
              សូមបើកទ្វារនៃក្តីស្រឡាញ់
            </Typography>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PETALS AFTER OPENING */}
      <AnimatePresence>
        {isOpen && <FloatingPetals />}
      </AnimatePresence>

      {/* OPEN / CLOSE BUTTON */}
      <motion.div
        animate={{
          top: isOpen ? 18 : "auto",
          bottom: isOpen ? "auto" : 35,
          left: isOpen ? "auto" : "50%",
          right: isOpen ? 18 : "auto",
          x: isOpen ? 0 : "-50%",
        }}
        transition={{
          duration: 0.65,
          ease: "easeInOut",
        }}
        style={{
          position: "absolute",
          zIndex: 20,
          pointerEvents: "auto",
        }}
      >
        <Button
          onClick={handleCurtainClick}
          variant="contained"
          sx={{
            px: { xs: 3, md: 4.5 },
            py: 1.5,
            borderRadius: "50px",
            color: "#32131B",
            fontFamily: '"Playfair Display", serif',
            fontWeight: 700,
            fontSize: { xs: 10, md: 12 },
            letterSpacing: ".14em",
            background: `
              linear-gradient(
                135deg,
                #FFF1CC,
                #D4AF37 50%,
                #F8E7B8
              )
            `,
            border: "1px solid rgba(255,255,255,.65)",
            boxShadow: `
              0 7px 30px rgba(0,0,0,.4),
              0 0 25px rgba(212,175,55,.25),
              inset 0 1px 2px rgba(255,255,255,.8)
            `,
            whiteSpace: "nowrap",
            transition: "all .35s ease",

            "&:hover": {
              background:
                "linear-gradient(135deg,#FFF8E5,#F1D27B,#FFF1CC)",
              transform: "translateY(-3px)",
              boxShadow: "0 10px 35px rgba(212,175,55,.4)",
            },
          }}
        >
          {isOpen ? "✦ CLOSE CURTAIN ✦" : "✦ OPEN INVITATION ✦"}
        </Button>
      </motion.div>
    </Box>
  );
}
