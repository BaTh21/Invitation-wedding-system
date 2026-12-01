
import React from "react";
import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";

const KhmerLotus = ({ size = 70, glow = false }) => (
  <motion.svg
    initial={{ opacity: 0, scale: 0.5 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 1.2 }}
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    style={
      glow
        ? { filter: "drop-shadow(0 0 12px rgba(197,168,128,0.6))" }
        : {}
    }
  >
    <g stroke="#C5A880" strokeWidth="1.5">
      <path d="M50 85 Q15 65 10 40 Q40 45 50 85Z" fill="#8B6A83" />
      <path d="M50 85 Q85 65 90 40 Q60 45 50 85Z" fill="#8B6A83" />
      <path d="M50 80 Q15 55 30 25 Q45 40 50 80Z" fill="#C5A880" />
      <path d="M50 80 Q85 55 70 25 Q55 40 50 80Z" fill="#C5A880" />
      <path d="M50 80 Q30 35 50 10 Q70 35 50 80Z" fill="#E5C99A" />
      <path d="M50 80 Q40 50 50 10 M50 80 Q60 50 50 10" />
    </g>
  </motion.svg>
);

const SmallFloralDivider = () => (
  <Box
    sx={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      gap: 1,
      my: 2,
    }}
  >
    <svg width="40" height="20" viewBox="0 0 40 20">
      <path
        d="M0 10Q10 0 20 10Q30 20 40 10"
        stroke="#C5A880"
        fill="none"
      />
    </svg>

    <KhmerLotus size={30} />

    <svg width="40" height="20" viewBox="0 0 40 20">
      <path
        d="M0 10Q10 20 20 10Q30 0 40 10"
        stroke="#C5A880"
        fill="none"
      />
    </svg>
  </Box>
);

const defaultPhotos = [
  { src: "/images/couple-1.jpg", title: "Our Love Story" },
  { src: "/images/couple-2.jpg", title: "Forever Together" },
  { src: "/images/couple-3.jpg", title: "Beautiful Memories" },
  { src: "/images/couple-4.jpg", title: "Our Happiness" },
];

export default function WeddingGallery({
  photos = defaultPhotos,
  khmerTitle = "អនុស្សាវរីយ៍នៃសេចក្តីស្រឡាញ់",
  englishTitle = "OUR LOVE STORY",
  description = "Every picture tells a beautiful story of love.",
}) {
  const galleryPhotos = Array.isArray(photos) ? photos : [];

  return (
    <Box
      sx={{
        my: 8,
        textAlign: "center",
        position: "relative",
      }}
    >
      <KhmerLotus size={70} glow />

      <Typography
        sx={{
          color: "#C5A880",
          fontFamily: '"Moul", serif',
          fontSize: { xs: "1rem", md: "1.3rem" },
          mt: 2,
          mb: 1,
        }}
      >
        {khmerTitle}
      </Typography>

      <Typography
        sx={{
          color: "#FDFBF7",
          fontFamily: '"Playfair Display", serif',
          fontSize: { xs: "1.5rem", md: "2rem" },
          mb: 2,
        }}
      >
        {englishTitle}
      </Typography>

      <Typography
        sx={{
          color: "#E8D8BD",
          mb: 5,
        }}
      >
        {description}
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2,minmax(0,1fr))",
            md: "repeat(4,minmax(0,1fr))",
          },
          gap: { xs: 2, md: 3 },
        }}
      >
        {galleryPhotos.map((photo, index) => (
          <motion.div
            key={photo.id || photo.src || index}
            initial={{ opacity: 0, y: 35, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{
              duration: 0.7,
              delay: index * 0.12,
            }}
            whileHover={{ y: -9, scale: 1.035 }}
          >
            <Box
              sx={{
                p: 1,
                border: "2px solid #C5A880",
                borderRadius: "12px",
                background: "linear-gradient(145deg,#D9B875,#493044)",
                boxShadow: "0 12px 30px rgba(0,0,0,.5)",
              }}
            >
              <Box
                component="img"
                src={photo.src || photo.image_url}
                alt={photo.title || photo.caption || "Wedding memory"}
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.style.visibility = "hidden";
                }}
                sx={{
                  display: "block",
                  width: "100%",
                  aspectRatio: "3 / 4",
                  objectFit: "cover",
                  borderRadius: "7px",
                  background: "#493044",
                }}
              />

              <Typography
                sx={{
                  color: "#F8E8BC",
                  fontFamily: '"Playfair Display", serif',
                  fontSize: { xs: ".75rem", md: ".95rem" },
                  py: 1.5,
                }}
              >
                {photo.title || photo.caption || ""}
              </Typography>
            </Box>
          </motion.div>
        ))}
      </Box>

      <SmallFloralDivider />
    </Box>
  );
}
