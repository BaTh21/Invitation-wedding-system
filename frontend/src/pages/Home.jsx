
import React from "react";

import {
  Box,
  Button,
  Typography,
  Container,
} from "@mui/material";

import {
  Login,
  ArrowForward,
  Favorite,
  AutoAwesome,
} from "@mui/icons-material";

import { Link } from "react-router-dom";

import { motion } from "framer-motion";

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
};

// ======================================================
// KHMER LOTUS ORNAMENT
// ======================================================

const KhmerLotus = ({ size = 100 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
  >
    <g
      stroke={COLORS.goldLight}
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path
        d="M50 85 Q15 65 10 40 Q40 45 50 85Z"
        fill="#650F22"
      />
      <path
        d="M50 85 Q85 65 90 40 Q60 45 50 85Z"
        fill="#650F22"
      />
      <path
        d="M50 80 Q15 55 30 25 Q45 40 50 80Z"
        fill={COLORS.gold}
      />
      <path
        d="M50 80 Q85 55 70 25 Q55 40 50 80Z"
        fill={COLORS.gold}
      />
      <path
        d="M50 80 Q30 35 50 10 Q70 35 50 80Z"
        fill={COLORS.goldLight}
      />
      <path d="M50 85 L50 96" />
      <path d="M35 91 Q50 85 65 91" />
    </g>
  </svg>
);

// ======================================================
// KHMER ROYAL DECORATIVE FRAME
// ======================================================

const RoyalFrame = () => (
  <Box
    sx={{
      position: "fixed",
      inset: {
        xs: 7,
        sm: 12,
        md: 18,
      },
      border: "1px solid rgba(212,175,55,0.55)",
      pointerEvents: "none",
      zIndex: 5,

      "&::before": {
        content: '""',
        position: "absolute",
        inset: 5,
        border: "1px solid rgba(212,175,55,0.22)",
      },
    }}
  >
    {[
      { top: 5, left: 5 },
      { top: 5, right: 5, rotate: "90deg" },
      { bottom: 5, right: 5, rotate: "180deg" },
      { bottom: 5, left: 5, rotate: "270deg" },
    ].map((item, index) => (
      <Box
        key={index}
        sx={{
          position: "absolute",
          width: 35,
          height: 35,
          top: item.top,
          left: item.left,
          right: item.right,
          bottom: item.bottom,
          transform: `rotate(${item.rotate || "0deg"})`,
        }}
      >
        <svg viewBox="0 0 40 40" width="100%" height="100%">
          <path
            d="M3 37 Q3 12 37 3 Q24 22 3 37Z"
            fill="none"
            stroke={COLORS.gold}
            strokeWidth="1.5"
          />
          <path
            d="M3 37 Q15 22 37 3"
            stroke={COLORS.goldLight}
            strokeWidth="1"
            fill="none"
          />
          <circle cx="5" cy="35" r="2" fill={COLORS.gold} />
        </svg>
      </Box>
    ))}
  </Box>
);

// ======================================================
// BACKGROUND PARTICLES
// ======================================================

const FloatingParticles = () => (
  <Box
    sx={{
      position: "absolute",
      inset: 0,
      overflow: "hidden",
      pointerEvents: "none",
    }}
  >
    {[...Array(22)].map((_, index) => (
      <motion.div
        key={index}
        initial={{
          opacity: 0,
          y: 30,
        }}
        animate={{
          opacity: [0.1, 0.7, 0.1],
          y: [-20, -120, -220],
          x: [0, index % 2 === 0 ? 25 : -25, 0],
        }}
        transition={{
          duration: 7 + (index % 5) * 2,
          repeat: Infinity,
          delay: index * 0.45,
          ease: "easeInOut",
        }}
        style={{
          position: "absolute",
          left: `${(index * 37) % 100}%`,
          top: `${45 + (index * 17) % 55}%`,
          width: index % 3 === 0 ? 5 : 3,
          height: index % 3 === 0 ? 5 : 3,
          borderRadius: "50%",
          background: COLORS.goldLight,
          boxShadow: "0 0 12px rgba(212,175,55,0.8)",
        }}
      />
    ))}
  </Box>
);

// ======================================================
// MAIN HOME PAGE
// ======================================================

export default function Home() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        position: "relative",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",

        background: `
          radial-gradient(
            ellipse at 50% 40%,
            rgba(139,23,53,0.65),
            transparent 55%
          ),
          linear-gradient(
            135deg,
            #1A0911 0%,
            #401827 50%,
            #1A0911 100%
          )
        `,

        color: COLORS.text,
        textAlign: "center",
        py: 8,
      }}
    >
      {/* BACKGROUND GLOW */}

      <Box
        sx={{
          position: "absolute",
          width: {
            xs: 280,
            md: 520,
          },
          height: {
            xs: 280,
            md: 520,
          },
          borderRadius: "50%",
          background: "rgba(212,175,55,0.07)",
          filter: "blur(80px)",
          pointerEvents: "none",
        }}
      />

      <FloatingParticles />
      <RoyalFrame />

      <Container
        maxWidth="md"
        sx={{
          position: "relative",
          zIndex: 2,
        }}
      >
        {/* TOP ORNAMENT */}

        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              mb: 2,
            }}
          >
            <KhmerLotus size={85} />
          </Box>
        </motion.div>

        {/* KHMER BRAND */}

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 1,
            delay: 0.25,
          }}
        >
          <Typography
            sx={{
              fontFamily: "'Moul', serif",
              fontSize: {
                xs: "1.45rem",
                sm: "2rem",
                md: "2.5rem",
              },
              color: COLORS.goldLight,
              lineHeight: 1.8,
              textShadow: "0 3px 20px rgba(212,175,55,0.3)",
              mb: 1,
            }}
          >
            អាពាហ៍ពិពាហ៍ខ្មែរ
          </Typography>

          <Typography
            sx={{
              fontFamily: "'Playfair Display', serif",
              fontSize: {
                xs: "2.4rem",
                sm: "3.5rem",
                md: "4.5rem",
              },
              fontWeight: 700,
              letterSpacing: {
                xs: 2,
                md: 5,
              },
              lineHeight: 1.2,
              background: `
                linear-gradient(
                  180deg,
                  #FFF4D4,
                  #D4AF37 55%,
                  #A87943
                )
              `,
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: "drop-shadow(0 5px 15px rgba(0,0,0,0.4))",
            }}
          >
            KHMER WEDDING
          </Typography>
        </motion.div>

        {/* DIVIDER */}

        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{
            duration: 1.1,
            delay: 0.6,
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 2,
              my: 3,
            }}
          >
            <Box
              sx={{
                width: {
                  xs: 55,
                  sm: 100,
                },
                height: "1px",
                background: `linear-gradient(90deg, transparent, ${COLORS.gold})`,
              }}
            />

            <AutoAwesome
              sx={{
                color: COLORS.gold,
                fontSize: 22,
              }}
            />

            <Box
              sx={{
                width: {
                  xs: 55,
                  sm: 100,
                },
                height: "1px",
                background: `linear-gradient(90deg, ${COLORS.gold}, transparent)`,
              }}
            />
          </Box>
        </motion.div>

        {/* DESCRIPTION */}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 1,
            delay: 0.8,
          }}
        >
          <Typography
            sx={{
              fontFamily: "'Playfair Display', serif",
              fontSize: {
                xs: "1rem",
                sm: "1.2rem",
              },
              letterSpacing: 2,
              color: COLORS.goldLight,
              mb: 1.5,
            }}
          >
            Traditional Cambodian Wedding Invitation
          </Typography>

          <Typography
            sx={{
              maxWidth: 550,
              mx: "auto",
              color: COLORS.muted,
              fontSize: {
                xs: ".85rem",
                sm: ".95rem",
              },
              lineHeight: 2,
              px: 2,
            }}
          >
            Celebrate the beauty of Khmer culture with
            elegant traditional wedding invitations,
            inspired by Cambodian royal art and timeless
            craftsmanship.
          </Typography>
        </motion.div>

        {/* ADMIN LOGIN BUTTON */}

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: 0.8,
            delay: 1.1,
          }}
        >
          <Button
            component={Link}
            to="/admin/login"
            variant="contained"
            endIcon={<ArrowForward />}
            startIcon={<Login />}
            sx={{
              mt: 5,
              px: {
                xs: 3.5,
                sm: 5,
              },
              py: 1.7,
              borderRadius: "50px",
              fontWeight: 700,
              fontSize: ".9rem",
              letterSpacing: 1.2,
              color: COLORS.backgroundDark,

              background: `
                linear-gradient(
                  135deg,
                  #FFF0C5,
                  #D4AF37 55%,
                  #A87943
                )
              `,

              border: "1px solid rgba(255,241,199,0.8)",

              boxShadow: `
                0 8px 30px rgba(0,0,0,0.35),
                0 0 25px rgba(212,175,55,0.15),
                inset 0 1px 2px rgba(255,255,255,0.8)
              `,

              transition: "all .35s ease",

              "&:hover": {
                transform: "translateY(-4px)",
                background: `
                  linear-gradient(
                    135deg,
                    #FFF8DE,
                    #E8C77A 55%,
                    #C49A55
                  )
                `,
                boxShadow: `
                  0 12px 35px rgba(0,0,0,0.4),
                  0 0 30px rgba(212,175,55,0.3)
                `,
              },
            }}
          >
            ADMIN LOGIN
          </Button>
        </motion.div>

        {/* FOOTER */}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: 1,
            delay: 1.5,
          }}
        >
          <Box
            sx={{
              mt: 7,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 1,
            }}
          >
            <Favorite
              sx={{
                fontSize: 13,
                color: COLORS.gold,
              }}
            />

            <Typography
              sx={{
                fontSize: ".7rem",
                color: COLORS.muted,
                letterSpacing: 1.2,
              }}
            >
              MADE WITH LOVE · KHMER TRADITION
            </Typography>

            <Favorite
              sx={{
                fontSize: 13,
                color: COLORS.gold,
              }}
            />
          </Box>
        </motion.div>
      </Container>
    </Box>
  );
}
