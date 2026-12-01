
import React from "react";
import { Box } from "@mui/material";
import { motion } from "framer-motion";
import Tilt from "react-parallax-tilt";

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 40,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: "easeOut",
    },
  },
};

export default function LuxuryCard({
  children,
  color = "rgba(255,255,255,.08)",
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
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        bgcolor: color,
        border: "1px solid rgba(197,168,128,.4)",
        borderRadius: 6,
        p: padding || {
          xs: 3,
          sm: 4,
          md: 5,
        },
        textAlign: "center",
        boxShadow: "0 8px 32px rgba(0,0,0,.5)",
        position: "relative",
        overflow: "hidden",

        "&::before": {
          content: '""',
          position: "absolute",
          inset: 0,
          borderRadius: "inherit",
          background:
            "linear-gradient(135deg,rgba(255,255,255,.08),transparent 45%,rgba(197,168,128,.04))",
          pointerEvents: "none",
        },

        "& > *": {
          position: "relative",
        },
      }}
    >
      {children}
    </Box>
  );

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{
        once: true,
        amount: 0.2,
      }}
      variants={fadeUp}
      style={{
        width: "100%",
        marginBottom: 40,
      }}
    >
      {tilt ? (
        <Tilt
          tiltMaxAngleX={5}
          tiltMaxAngleY={5}
          scale={1.02}
          transitionSpeed={2000}
          glareEnable
          glareMaxOpacity={0.15}
          glareColor="#fff"
          glarePosition="all"
          style={{
            width: "100%",
          }}
        >
          {cardContent}
        </Tilt>
      ) : (
        cardContent
      )}
    </motion.div>
  );
}
