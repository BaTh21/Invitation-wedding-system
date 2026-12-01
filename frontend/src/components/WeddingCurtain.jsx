
import React, { useState } from "react";
import { Box, Button } from "@mui/material";
import { motion } from "framer-motion";

const KhmerKbach = ({ size = 100 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    <g
      stroke="#C5A880"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M50 95 C50 65 15 65 15 35 C15 15 35 5 50 25" />
      <path d="M50 95 C50 65 85 65 85 35 C85 15 65 5 50 25" />
      <path d="M50 95 C35 65 35 45 50 25 C65 45 65 65 50 95Z" />
      <path d="M15 35 Q35 35 40 55 M85 35 Q65 35 60 55" />
      <path d="M50 25 Q35 5 25 20 Q40 25 50 25" />
      <path d="M50 25 Q65 5 75 20 Q60 25 50 25" />
      <circle cx="50" cy="25" r="3" fill="#C5A880" />
      <circle cx="50" cy="95" r="3" fill="#C5A880" />
    </g>
  </svg>
);

const KhmerLotus = ({ size = 76 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    <g stroke="#C5A880" strokeWidth="1.5">
      <path d="M50 85 Q15 65 10 40 Q40 45 50 85Z" fill="#8B6A83" />
      <path d="M50 85 Q85 65 90 40 Q60 45 50 85Z" fill="#8B6A83" />
      <path d="M50 80 Q15 55 30 25 Q45 40 50 80Z" fill="#C5A880" />
      <path d="M50 80 Q85 55 70 25 Q55 40 50 80Z" fill="#C5A880" />
      <path d="M50 80 Q30 35 50 10 Q70 35 50 80Z" fill="#E5C99A" />
    </g>
  </svg>
);

const panelTransition = {
  duration: 2.1,
  ease: [0.76, 0, 0.24, 1],
};

const leftPanelVariants = {
  closed: { x: "0%", rotateY: 0, scaleX: 1 },
  open: {
    x: "-108%",
    rotateY: 16,
    scaleX: 0.92,
    transition: panelTransition,
  },
};

const rightPanelVariants = {
  closed: { x: "0%", rotateY: 0, scaleX: 1 },
  open: {
    x: "108%",
    rotateY: -16,
    scaleX: 0.92,
    transition: panelTransition,
  },
};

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

      if (onOpen) onOpen();
    } else {
      setIsOpen(false);

      if (onClose) onClose();
    }
  };

  const panelTexture = (reverse = false) => `
    repeating-linear-gradient(
      ${reverse ? "45deg" : "135deg"},
      transparent 0 22px,
      rgba(242,217,157,.12) 23px 25px,
      transparent 26px 46px
    ),
    repeating-linear-gradient(
      90deg,
      rgba(255,226,177,.13) 0,
      rgba(255,226,177,.02) 10px,
      rgba(31,15,27,.28) 22px,
      rgba(255,226,177,.08) 34px
    ),
    linear-gradient(
      ${reverse ? "255deg" : "105deg"},
      #281A25 0%,
      #65445D 24%,
      #493044 58%,
      #211725 100%
    )
  `;

  const panelDecor = (right = false) => (
    <>
      <Box sx={{
        position: "absolute",
        inset: "0 14px",
        borderLeft: "1px solid rgba(242,217,157,.38)",
        borderRight: "1px solid rgba(242,217,157,.38)",
        background: "repeating-linear-gradient(90deg,transparent 0 28px,rgba(242,217,157,.10) 29px,transparent 34px)",
      }} />

      <Box sx={{
        position: "absolute",
        top: 22,
        [right ? "right" : "left"]: 18,
        transform: right ? "scaleX(-1)" : "none",
      }}>
        <KhmerKbach size={112} />
      </Box>

      <Box sx={{
        position: "absolute",
        bottom: 22,
        [right ? "right" : "left"]: 20,
        transform: right ? "scaleX(-1)" : "rotate(180deg)",
        opacity: 0.8,
      }}>
        <KhmerKbach size={90} />
      </Box>

      <Box sx={{
        position: "absolute",
        bottom: 28,
        left: 0,
        width: "100%",
        height: 18,
        background: "repeating-linear-gradient(90deg,transparent 0 12px,rgba(232,201,135,.8) 13px 15px,transparent 16px 27px)",
      }} />
    </>
  );

  return (
    <Box sx={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: { xs: 420, md: 560 },
      zIndex: 40,
      pointerEvents: "none",
      perspective: "1600px",
      overflow: "visible",
    }}>
      {/* Background glow */}
      <motion.div
        animate={{ opacity: isOpen ? 0 : 0.96 }}
        transition={{ duration: 1.2 }}
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at 50% 38%,rgba(197,168,128,.20),transparent 48%),linear-gradient(180deg,#211725,#100D13)",
          pointerEvents: "none",
        }}
      />

      {/* Floating golden particles */}
      {Array.from({ length: 18 }).map((_, i) => (
        <motion.div
          key={i}
          animate={{
            y: [0, -90, -160],
            opacity: [0, 0.7, 0],
          }}
          transition={{
            duration: 5 + (i % 4),
            repeat: Infinity,
            delay: i * 0.35,
            ease: "easeOut",
          }}
          style={{
            position: "absolute",
            left: `${5 + (i * 17) % 90}%`,
            top: `${35 + (i * 11) % 55}%`,
            width: 3,
            height: 3,
            borderRadius: "50%",
            background: "#F2D99D",
            boxShadow: "0 0 9px rgba(242,217,157,.9)",
          }}
        />
      ))}

      {/* Left curtain */}
      <motion.div
        variants={leftPanelVariants}
        initial="closed"
        animate={isOpen ? "open" : "closed"}
        style={{
          position: "absolute",
          inset: "0 auto 0 0",
          width: "54%",
          transformOrigin: "left center",
          transformStyle: "preserve-3d",
          clipPath: "polygon(0 0,100% 0,94% 100%,0 94%)",
          background: panelTexture(false),
          borderRight: "3px solid rgba(220,184,112,.85)",
          boxShadow: "inset -24px 0 32px rgba(12,7,13,.55),16px 0 40px rgba(0,0,0,.42)",
          pointerEvents: "none",
        }}
      >
        {panelDecor(false)}

        <Box sx={{
          position: "absolute",
          top: 0,
          right: 8,
          width: 10,
          height: "100%",
          background: "repeating-linear-gradient(180deg,#F2D99D 0 5px,#8B6A83 5px 8px,#D4AF70 8px 11px)",
        }} />
      </motion.div>

      {/* Right curtain */}
      <motion.div
        variants={rightPanelVariants}
        initial="closed"
        animate={isOpen ? "open" : "closed"}
        style={{
          position: "absolute",
          inset: "0 0 0 auto",
          width: "54%",
          transformOrigin: "right center",
          transformStyle: "preserve-3d",
          clipPath: "polygon(0 0,100% 0,100% 94%,6% 100%)",
          background: panelTexture(true),
          borderLeft: "3px solid rgba(220,184,112,.85)",
          boxShadow: "inset 24px 0 32px rgba(12,7,13,.55),-16px 0 40px rgba(0,0,0,.42)",
          pointerEvents: "none",
        }}
      >
        {panelDecor(true)}

        <Box sx={{
          position: "absolute",
          top: 0,
          left: 8,
          width: 10,
          height: "100%",
          background: "repeating-linear-gradient(180deg,#F2D99D 0 5px,#8B6A83 5px 8px,#D4AF70 8px 11px)",
        }} />
      </motion.div>

      {/* Top golden curtain rail */}
      <motion.div
        animate={{
          y: isOpen ? -90 : 0,
          opacity: isOpen ? 0 : 1,
        }}
        transition={{ duration: 1.2, delay: isOpen ? 0.25 : 0 }}
        style={{
          position: "absolute",
          top: 0,
          left: "3%",
          width: "94%",
          height: 54,
          zIndex: 2,
          borderBottom: "2px solid #F2D99D",
          background: "linear-gradient(180deg,#F4DCA7 0%,#A87943 42%,#4A3046 75%,#D8B777 100%)",
          boxShadow: "0 9px 22px rgba(0,0,0,.4)",
          clipPath: "polygon(0 0,100% 0,100% 68%,94% 100%,88% 68%,82% 100%,76% 68%,70% 100%,64% 68%,58% 100%,52% 68%,46% 100%,40% 68%,34% 100%,28% 68%,22% 100%,16% 68%,10% 100%,4% 68%,0 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Center decoration */}
      <motion.div
        animate={{
          opacity: isOpen ? 0 : 1,
          scale: isOpen ? 0.7 : 1,
          y: isOpen ? -12 : 0,
        }}
        transition={{ duration: 0.55 }}
        style={{
          position: "absolute",
          top: "34%",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 4,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          pointerEvents: "none",
          filter: "drop-shadow(0 4px 14px rgba(0,0,0,.55))",
        }}
      >
        <KhmerLotus size={76} />

        <div style={{
          color: "#F2D99D",
          fontFamily: "serif",
          fontSize: "clamp(12px,2vw,16px)",
          letterSpacing: ".22em",
          whiteSpace: "nowrap",
        }}>
          A CELEBRATION OF LOVE
        </div>

        <KhmerKbach size={58} />
      </motion.div>

      {/* Open / Close button */}
      <motion.div
        animate={{
          top: isOpen ? 14 : "auto",
          bottom: isOpen ? "auto" : 22,
          left: isOpen ? "auto" : "50%",
          right: isOpen ? 16 : "auto",
          x: isOpen ? 0 : "-50%",
        }}
        transition={{ duration: 0.55, ease: "easeInOut" }}
        style={{
          position: "absolute",
          zIndex: 20,
          pointerEvents: "auto",
        }}
      >
        <Button
          onClick={handleCurtainClick}
          variant="contained"
          aria-label={isOpen ? "Close wedding curtains" : "Open wedding curtains"}
          sx={{
            px: { xs: 3, md: 4 },
            py: 1.25,
            borderRadius: "999px",
            color: "#241725",
            fontWeight: 700,
            letterSpacing: ".12em",
            fontSize: { xs: ".68rem", md: ".78rem" },
            background: "linear-gradient(135deg,#F8E8BC,#C5A16A 55%,#F2D99D)",
            border: "1px solid rgba(255,239,197,.9)",
            boxShadow: "0 5px 24px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.8)",
            whiteSpace: "nowrap",
            "&:hover": {
              background: "linear-gradient(135deg,#FFF1CC,#D6B77F 55%,#F8E5B2)",
            },
          }}
        >
          {isOpen ? "CLOSE CURTAIN" : "OPEN INVITATION"}
        </Button>
      </motion.div>
    </Box>
  );
}
