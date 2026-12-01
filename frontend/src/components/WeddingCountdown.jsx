
import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Divider,
} from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import LuxuryCard from "./LuxuryCard";

const KhmerLotus = ({ size = 65 }) => (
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

function CountdownUnit({ value, label }) {
  return (
    <Box
      sx={{
        flex: "1 1 105px",
        minWidth: { xs: 65, sm: 95 },
        maxWidth: 130,
        p: { xs: 1.5, sm: 2 },
        border: "1px solid rgba(197,168,128,.75)",
        borderRadius: 2,
        background: "linear-gradient(145deg,rgba(91,61,67,.96),rgba(35,25,34,.97))",
        boxShadow: "inset 0 0 18px rgba(197,168,128,.08),0 8px 24px rgba(0,0,0,.25)",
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
              color: "#FDF3D8",
              fontFamily: '"Playfair Display", serif',
              fontSize: { xs: "2rem", sm: "2.8rem" },
              fontWeight: 700,
              lineHeight: 1.15,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {String(value).padStart(2, "0")}
          </Typography>
        </motion.div>
      </AnimatePresence>

      <Typography
        sx={{
          color: "#C5A880",
          fontSize: { xs: ".62rem", sm: ".75rem" },
          letterSpacing: { xs: 1, sm: 2 },
          textTransform: "uppercase",
          mt: 1,
        }}
      >
        {label}
      </Typography>
    </Box>
  );
}

export default function WeddingCountdown({
  weddingDate,
  khmerTitle = "រាប់ថយក្រោយទៅកាន់ថ្ងៃមង្គលការ",
  englishTitle = "ROYAL KHMER COUNTDOWN",
  description = "The countdown to our forever begins",
  dateLabel = "",
}) {
  const targetDate = weddingDate
    ? new Date(weddingDate)
    : null;

  const validDate =
    targetDate && !Number.isNaN(targetDate.getTime());

  const [timeLeft, setTimeLeft] = useState(() =>
    validDate
      ? getCountdown(targetDate)
      : null
  );

  useEffect(() => {
    if (!validDate) {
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
  }, [weddingDate]);

  const displayDate = dateLabel || (
    validDate
      ? targetDate.toLocaleString("km-KH", {
          timeZone: "Asia/Phnom_Penh",
          dateStyle: "long",
          timeStyle: "short",
        })
      : ""
  );

  return (
    <LuxuryCard color="rgba(35,25,34,.88)">
      <KhmerLotus size={65} />

      <Typography
        sx={{
          color: "#C5A880",
          fontFamily: '"Moul", serif',
          fontSize: { xs: "1rem", sm: "1.2rem" },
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
          fontSize: { xs: "1.5rem", sm: "2rem" },
          letterSpacing: { xs: 2, sm: 4 },
          mb: 1,
        }}
      >
        {englishTitle}
      </Typography>

      <Typography sx={{ color: "#E8D8BD", mb: 4 }}>
        {description}
      </Typography>

      {!validDate ? (
        <Typography sx={{ color: "#F2D99D", py: 3 }}>
          សូមកំណត់ថ្ងៃមង្គលការ
        </Typography>
      ) : timeLeft?.completed ? (
        <Box sx={{ py: 2 }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Typography
              sx={{
                color: "#F5DFA8",
                fontFamily: '"Playfair Display", serif',
                fontWeight: 700,
                fontSize: { xs: "1.8rem", sm: "2.5rem" },
              }}
            >
              IT'S OUR WEDDING DAY!
            </Typography>

            <Typography
              sx={{
                color: "#E8D8BD",
                fontFamily: '"Moul", serif',
                mt: 2,
                lineHeight: 2,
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
            gap: { xs: 1, sm: 2 },
          }}
        >
          <CountdownUnit value={timeLeft.days} label="Days" />
          <CountdownUnit value={timeLeft.hours} label="Hours" />
          <CountdownUnit value={timeLeft.minutes} label="Minutes" />
          <CountdownUnit value={timeLeft.seconds} label="Seconds" />
        </Box>
      ) : null}

      <Divider
        sx={{
          borderColor: "rgba(197,168,128,.3)",
          my: 3,
        }}
      />

      {displayDate && (
        <Typography sx={{ color: "#C5A880", letterSpacing: 1 }}>
          {displayDate}
        </Typography>
      )}

      <Typography
        sx={{
          color: "rgba(255,255,255,.65)",
          fontSize: ".8rem",
          mt: 1,
        }}
      >
        Cambodia Standard Time (UTC+7)
      </Typography>

      <SmallFloralDivider />
    </LuxuryCard>
  );
}
