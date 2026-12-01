
import React, { useEffect, useRef, useState } from "react";
import { Box, Button, Slider, Typography } from "@mui/material";
import {
  VolumeUp,
  Pause,
  PlayArrow,
} from "@mui/icons-material";

export default function WeddingMusicPlayer({
  musicUrl = "/media/khmer-wedding-music.mp3",
  initialVolume = 0.45,
  eventName = "start-wedding-music",
}) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(initialVolume);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;

    if (!audio) return undefined;

    const handleStartMusic = async () => {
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
  }, [eventName]);

  const toggleMusic = async () => {
    const audio = audioRef.current;

    if (!audio || !musicUrl) return;

    if (!audio.paused) {
      audio.pause();
      setPlaying(false);
    } else {
      try {
        await audio.play();
        setPlaying(true);
      } catch (error) {
        console.error("Unable to play wedding music:", error);
        setPlaying(false);
      }
    }
  };

  return (
    <Box
      sx={{
        position: "fixed",
        top: { xs: 70, md: 25 },
        right: { xs: 14, md: 28 },
        zIndex: 60,
        display: "flex",
        alignItems: "center",
        gap: 1,
        p: 1,
        pr: 1.8,
        border: "1px solid rgba(197,168,128,.7)",
        borderRadius: 50,
        background: "rgba(33,23,37,.94)",
        backdropFilter: "blur(15px)",
        boxShadow: "0 5px 25px rgba(0,0,0,.4)",
      }}
    >
      <audio
        ref={audioRef}
        src={musicUrl || undefined}
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />

      <Button
        onClick={toggleMusic}
        aria-label={playing ? "Pause wedding music" : "Play wedding music"}
        disabled={!musicUrl}
        sx={{
          minWidth: 42,
          width: 42,
          height: 42,
          p: 0,
          borderRadius: "50%",
          color: "#F2D99D",
          border: "1px solid #C5A880",
        }}
      >
        {playing ? <Pause /> : <PlayArrow />}
      </Button>

      <Box sx={{ width: { xs: 78, sm: 105 } }}>
        <Typography
          sx={{
            color: "#F2D99D",
            fontSize: ".62rem",
            letterSpacing: 1,
            mb: 0.2,
          }}
        >
          {playing ? "NOW PLAYING" : "WEDDING MUSIC"}
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.6 }}>
          <VolumeUp sx={{ color: "#C5A880", fontSize: 16 }} />

          <Slider
            size="small"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(_, value) => setVolume(value)}
            aria-label="Music volume"
            sx={{
              color: "#D9B875",
              py: 0,
              "& .MuiSlider-thumb": {
                width: 10,
                height: 10,
              },
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}
