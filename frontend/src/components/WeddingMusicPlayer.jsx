
import React, { useEffect, useRef, useState } from "react";

import {
  Box,
  Button,
  Slider,
  Typography,
  Tooltip,
} from "@mui/material";

import {
  VolumeUp,
  VolumeOff,
  Pause,
  PlayArrow,
  MusicNote,
} from "@mui/icons-material";

import { motion, AnimatePresence } from "framer-motion";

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
  border: "rgba(212,175,55,0.55)",
};

// ======================================================
// KHMER LOTUS ORNAMENT
// ======================================================

const MiniKhmerLotus = ({ size = 28 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
  >
    <g
      stroke={COLORS.goldLight}
      strokeWidth="2"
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
    </g>
  </svg>
);

// ======================================================
// GOLD ORNAMENT
// ======================================================

const GoldLine = () => (
  <Box
    sx={{
      width: 1,
      height: 25,
      background: `linear-gradient(
        180deg,
        transparent,
        ${COLORS.gold},
        transparent
      )`,
      mx: 0.4,
    }}
  />
);

// ======================================================
// MAIN MUSIC PLAYER
// ======================================================

export default function WeddingMusicPlayer({
  musicUrl = "/media/khmer-wedding-music.mp3",
  initialVolume = 0.45,
  eventName = "start-wedding-music",
}) {
  const audioRef = useRef(null);

  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(initialVolume);

  // Keep volume synchronized with audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Start music when wedding curtain opens
  useEffect(() => {
    const audio = audioRef.current;

    if (!audio) return undefined;

    const handleStartMusic = async () => {
      if (!musicUrl) return;

      try {
        await audio.play();
        setPlaying(true);
      } catch (error) {
        console.error("Unable to play wedding music:", error);
        setPlaying(false);
      }
    };

    window.addEventListener(eventName, handleStartMusic);

    return () => {
      window.removeEventListener(eventName, handleStartMusic);
    };
  }, [eventName, musicUrl]);

  // Play / Pause
  const toggleMusic = async () => {
    const audio = audioRef.current;

    if (!audio || !musicUrl) return;

    if (!audio.paused) {
      audio.pause();
      setPlaying(false);
      return;
    }

    try {
      await audio.play();
      setPlaying(true);
    } catch (error) {
      console.error("Unable to play wedding music:", error);
      setPlaying(false);
    }
  };

  // Volume
  const handleVolumeChange = (_, newValue) => {
    setVolume(newValue);
  };

  // Mute / Unmute
  const toggleMute = () => {
    if (volume > 0) {
      setVolume(0);
    } else {
      setVolume(initialVolume > 0 ? initialVolume : 0.45);
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={musicUrl || undefined}
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />

      {/* ========================================== */}
      {/* ROYAL FLOATING MUSIC PLAYER */}
      {/* ========================================== */}

      <motion.div
        initial={{
          opacity: 0,
          x: 35,
          scale: 0.85,
        }}
        animate={{
          opacity: 1,
          x: 0,
          scale: 1,
        }}
        transition={{
          duration: 0.8,
          ease: "easeOut",
        }}
        style={{
          position: "fixed",
          top: "auto",
          right: 0,
          zIndex: 60,
        }}
      >
        <Box
          sx={{
            position: "fixed",
            top: {
              xs: 70,
              md: 25,
            },
            right: {
              xs: 12,
              md: 26,
            },
            display: "flex",
            alignItems: "center",
            gap: {
              xs: 0.8,
              sm: 1.2,
            },
            p: 0.8,
            pr: {
              xs: 1,
              sm: 1.8,
            },
            borderRadius: "50px",
            border: `1px solid ${COLORS.border}`,
            background: `
              linear-gradient(
                135deg,
                rgba(65,24,39,0.97),
                rgba(26,9,17,0.97)
              )
            `,
            backdropFilter: "blur(18px)",
            boxShadow: `
              0 7px 28px rgba(0,0,0,0.48),
              inset 0 1px 0 rgba(248,231,184,0.16),
              0 0 18px rgba(212,175,55,0.12)
            `,
            "&::before": {
              content: '""',
              position: "absolute",
              inset: 3,
              borderRadius: "50px",
              border: "1px solid rgba(212,175,55,0.15)",
              pointerEvents: "none",
            },
          }}
        >
          {/* ====================================== */}
          {/* PLAY / PAUSE BUTTON */}
          {/* ====================================== */}

          <Tooltip
            title={playing ? "Pause music" : "Play music"}
            placement="bottom"
          >
            <span>
              <Button
                onClick={toggleMusic}
                aria-label={
                  playing
                    ? "Pause wedding music"
                    : "Play wedding music"
                }
                disabled={!musicUrl}
                sx={{
                  position: "relative",
                  minWidth: 43,
                  width: 43,
                  height: 43,
                  p: 0,
                  borderRadius: "50%",
                  color: COLORS.backgroundDark,
                  background: `
                    linear-gradient(
                      145deg,
                      #FFF0C5,
                      #D4AF37 55%,
                      #A87943
                    )
                  `,
                  border: "1px solid rgba(255,241,199,0.9)",
                  boxShadow: `
                    0 3px 12px rgba(0,0,0,0.35),
                    inset 0 1px 2px rgba(255,255,255,0.8)
                  `,
                  "&:hover": {
                    background: `
                      linear-gradient(
                        145deg,
                        #FFF6D9,
                        #E8C77A 55%,
                        #C49A55
                      )
                    `,
                    transform: "scale(1.06)",
                  },
                  "&.Mui-disabled": {
                    color: "rgba(26,9,17,0.4)",
                    background: "#806B48",
                  },
                  transition: "all .3s ease",
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={playing ? "pause" : "play"}
                    initial={{
                      opacity: 0,
                      scale: 0.5,
                      rotate: -40,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      rotate: 0,
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.5,
                      rotate: 40,
                    }}
                    transition={{ duration: 0.2 }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    {playing ? (
                      <Pause />
                    ) : (
                      <PlayArrow />
                    )}
                  </motion.span>
                </AnimatePresence>
              </Button>
            </span>
          </Tooltip>

          <GoldLine />

          {/* ====================================== */}
          {/* MUSIC INFORMATION */}
          {/* ====================================== */}

          <Box
            sx={{
              width: {
                xs: 77,
                sm: 105,
              },
              minWidth: 0,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                mb: 0.35,
              }}
            >
              <MiniKhmerLotus size={17} />

              <Typography
                sx={{
                  color: COLORS.goldLight,
                  fontSize: {
                    xs: ".55rem",
                    sm: ".62rem",
                  },
                  fontWeight: 700,
                  letterSpacing: {
                    xs: ".5px",
                    sm: "1px",
                  },
                  whiteSpace: "nowrap",
                }}
              >
                {playing ? "NOW PLAYING" : "WEDDING MUSIC"}
              </Typography>
            </Box>

            {/* Animated music wave */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                height: 9,
                gap: "3px",
                mb: 0.5,
              }}
            >
              {[4, 8, 5, 9, 6, 4, 8, 5].map((height, index) => (
                <motion.div
                  key={index}
                  animate={
                    playing
                      ? {
                          height: [
                            height,
                            height + 5,
                            3,
                            height + 3,
                            height,
                          ],
                        }
                      : {
                          height: 2,
                        }
                  }
                  transition={{
                    duration: 0.65 + index * 0.07,
                    repeat: playing ? Infinity : 0,
                    repeatType: "mirror",
                    ease: "easeInOut",
                  }}
                  style={{
                    width: 3,
                    height,
                    borderRadius: 5,
                    background: COLORS.gold,
                  }}
                />
              ))}
            </Box>

            {/* Volume slider */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.5,
              }}
            >
              <Button
                onClick={toggleMute}
                aria-label={
                  volume === 0 ? "Unmute music" : "Mute music"
                }
                sx={{
                  minWidth: 17,
                  width: 17,
                  height: 20,
                  p: 0,
                  color: COLORS.accent,
                  "&:hover": {
                    color: COLORS.goldLight,
                    background: "transparent",
                  },
                }}
              >
                {volume === 0 ? (
                  <VolumeOff sx={{ fontSize: 16 }} />
                ) : (
                  <VolumeUp sx={{ fontSize: 16 }} />
                )}
              </Button>

              <Slider
                size="small"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={handleVolumeChange}
                aria-label="Music volume"
                sx={{
                  color: COLORS.gold,
                  py: 0,

                  "& .MuiSlider-rail": {
                    backgroundColor: "rgba(248,231,184,0.25)",
                    opacity: 1,
                  },

                  "& .MuiSlider-track": {
                    border: "none",
                    background: `
                      linear-gradient(
                        90deg,
                        #9C7040,
                        #F8E7B8
                      )
                    `,
                  },

                  "& .MuiSlider-thumb": {
                    width: 9,
                    height: 9,
                    backgroundColor: COLORS.goldLight,
                    border: "1px solid #A87943",
                    boxShadow: "0 0 8px rgba(212,175,55,0.6)",

                    "&:hover, &.Mui-focusVisible": {
                      boxShadow: "0 0 0 6px rgba(212,175,55,0.15)",
                    },
                  },
                }}
              />
            </Box>
          </Box>
        </Box>
      </motion.div>
    </>
  );
}
