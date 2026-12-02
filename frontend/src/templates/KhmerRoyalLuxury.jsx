
// import React, { useEffect, useRef, useState } from "react";

// import {
//   Box,
//   Typography,
//   Container,
//   ThemeProvider,
//   createTheme,
//   CssBaseline,
//   Divider,
//   Button,
//   Slider,
// } from "@mui/material";

// import {
//   LocationOn,
//   CheckCircle,
//   FavoriteBorder,
//   KeyboardArrowDown,
//   VolumeUp,
//   Pause,
//   PlayArrow,
// } from "@mui/icons-material";

// import { motion, AnimatePresence } from "framer-motion";
// import Tilt from "react-parallax-tilt";

// // ======================================================
// // DEFAULT DESIGN SETTINGS
// // ======================================================

// const DEFAULT_DESIGN = {
//   background_color: "#21121F",
//   text_color: "#F5F0E6",
//   accent_color: "#D4AF37",
//   border_color: "#C5A880",
//   card_background_color: "#392635",
//   overlay_color: "#190D18",
//   overlay_opacity: 0.55,
//   background_position: "center center",
//   background_size: "cover",
// };

// const hexToRgba = (hex, opacity = 1) => {
//   const normalized = String(hex || "#190D18").replace("#", "");

//   if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
//     return `rgba(25,13,24,${opacity})`;
//   }

//   const value = parseInt(normalized, 16);

//   const red = (value >> 16) & 255;
//   const green = (value >> 8) & 255;
//   const blue = value & 255;

//   return `rgba(${red},${green},${blue},${opacity})`;
// };

// const getDesignColor = (value, fallback) => {
//   const color = String(value || "").trim();

//   return /^#[0-9a-fA-F]{6}$/.test(color)
//     ? color
//     : fallback;
// };

// const getSafeOpacity = (value) => {
//   const opacity = Number(value);

//   if (!Number.isFinite(opacity)) {
//     return DEFAULT_DESIGN.overlay_opacity;
//   }

//   return Math.min(1, Math.max(0, opacity));
// };

// // ======================================================
// // KHMER ROYAL LUXURY THEME
// // ======================================================

// const createWeddingTheme = (design) =>
//   createTheme({
//     palette: {
//       primary: {
//         main: design.accentColor,
//       },
//       secondary: {
//         main: design.borderColor,
//       },
//       background: {
//         default: design.backgroundColor,
//         paper: design.cardBackgroundColor,
//       },
//       text: {
//         primary: design.textColor,
//         secondary: design.borderColor,
//       },
//     },

//     typography: {
//       fontFamily: '"Battambang", sans-serif',

//       h1: {
//         fontFamily: '"Moul", serif',
//       },

//       h2: {
//         fontFamily: '"Moul", serif',
//       },

//       h3: {
//         fontFamily: '"Playfair Display", serif',
//         fontStyle: "italic",
//       },

//       body1: {
//         fontWeight: 300,
//         lineHeight: 1.8,
//       },
//     },
//   });

// // ======================================================
// // KHMER DATE HELPERS
// // ======================================================

// const khmerMonths = [
//   "មករា",
//   "កុម្ភៈ",
//   "មីនា",
//   "មេសា",
//   "ឧសភា",
//   "មិថុនា",
//   "កក្កដា",
//   "សីហា",
//   "កញ្ញា",
//   "តុលា",
//   "វិច្ឆិកា",
//   "ធ្នូ",
// ];

// const toKhmerDigits = (value) =>
//   String(value).replace(
//     /\d/g,
//     (digit) => "០១២៣៤៥៦៧៨៩"[Number(digit)]
//   );

// const formatKhmerDate = (dateValue) => {
//   if (!dateValue) return "";

//   const date = new Date(
//     `${String(dateValue).slice(0, 10)}T00:00:00+07:00`
//   );

//   if (Number.isNaN(date.getTime())) {
//     return String(dateValue);
//   }

//   return `${toKhmerDigits(date.getDate())} ${
//     khmerMonths[date.getMonth()]
//   } ${toKhmerDigits(date.getFullYear())}`;
// };

// const formatTime = (timeValue) => {
//   if (!timeValue) return "";

//   const value = String(timeValue);

//   if (/am|pm|ព្រឹក|រសៀល/i.test(value)) {
//     return value;
//   }

//   const [hoursText, minutesText = "00"] = value.split(":");
//   const hours = Number(hoursText);

//   if (!Number.isFinite(hours)) return value;

//   return `${toKhmerDigits(hours % 12 || 12)}:${toKhmerDigits(
//     minutesText
//   )} ${hours >= 12 ? "រសៀល" : "ព្រឹក"}`;
// };

// const getWeddingDateTime = (date, time) => {
//   if (!date) return null;

//   const dateText = String(date);

//   if (dateText.includes("T")) {
//     const parsed = new Date(dateText);

//     return Number.isNaN(parsed.getTime()) ? null : parsed;
//   }

//   const normalizedTime = String(time || "17:00").slice(0, 5);

//   const parsed = new Date(
//     `${dateText.slice(0, 10)}T${normalizedTime}:00+07:00`
//   );

//   return Number.isNaN(parsed.getTime()) ? null : parsed;
// };

// // ======================================================
// // ANIMATION
// // ======================================================

// const fadeUp = {
//   hidden: {
//     opacity: 0,
//     y: 40,
//   },

//   visible: {
//     opacity: 1,
//     y: 0,

//     transition: {
//       duration: 0.8,
//       ease: "easeOut",
//     },
//   },
// };

// // ======================================================
// // KHMER DECORATIVE ART
// // ======================================================

// const KhmerKbach = ({
//   size = 100,
//   opacity = 0.7,
//   animate = true,
// }) => (
//   <motion.svg
//     initial={animate ? { opacity: 0, scale: 0.7 } : false}
//     animate={animate ? { opacity, scale: 1 } : { opacity }}
//     transition={{ duration: 1.5 }}
//     width={size}
//     height={size}
//     viewBox="0 0 100 100"
//     fill="none"
//     aria-hidden="true"
//   >
//     <g
//       stroke="var(--wedding-accent-color, #D4AF37)"
//       strokeWidth="1.5"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//     >
//       <path d="M50 95 C50 65 15 65 15 35 C15 15 35 5 50 25" />
//       <path d="M50 95 C50 65 85 65 85 35 C85 15 65 5 50 25" />
//       <path d="M50 95 C35 65 35 45 50 25 C65 45 65 65 50 95Z" />
//       <path d="M15 35 Q35 35 40 55 M85 35 Q65 35 60 55" />
//       <path d="M50 25 Q35 5 25 20 Q40 25 50 25 M50 25 Q65 5 75 20 Q60 25 50 25" />
//       <path d="M50 45 Q35 35 30 45 Q40 55 50 45Z M50 45 Q65 35 70 45 Q60 55 50 45Z" />
//       <circle cx="50" cy="25" r="3" fill="var(--wedding-accent-color, #D4AF37)" />
//       <circle cx="50" cy="95" r="3" fill="var(--wedding-accent-color, #D4AF37)" />
//     </g>
//   </motion.svg>
// );

// const KhmerLotus = ({ size = 70, glow = false }) => (
//   <motion.svg
//     initial={{ opacity: 0, scale: 0.5 }}
//     animate={{ opacity: 1, scale: 1 }}
//     transition={{ duration: 1.2 }}
//     width={size}
//     height={size}
//     viewBox="0 0 100 100"
//     fill="none"
//     style={
//       glow
//         ? {
//             filter: "drop-shadow(0 0 12px var(--wedding-accent-soft, rgba(197,168,128,.6)))",
//           }
//         : {}
//     }
//     aria-hidden="true"
//   >
//     <g
//       stroke="var(--wedding-border-color, #C5A880)"
//       strokeWidth="1.5"
//     >
//       <path
//         d="M50 85 Q15 65 10 40 Q40 45 50 85Z"
//         fill="var(--wedding-lotus-secondary, #8B6A83)"
//       />

//       <path
//         d="M50 85 Q85 65 90 40 Q60 45 50 85Z"
//         fill="var(--wedding-lotus-secondary, #8B6A83)"
//       />

//       <path
//         d="M50 80 Q15 55 30 25 Q45 40 50 80Z"
//         fill="var(--wedding-accent-color, #D4AF37)"
//       />

//       <path
//         d="M50 80 Q85 55 70 25 Q55 40 50 80Z"
//         fill="var(--wedding-accent-color, #D4AF37)"
//       />

//       <path
//         d="M50 80 Q30 35 50 10 Q70 35 50 80Z"
//         fill="var(--wedding-lotus-light, #E5C99A)"
//       />

//       <path d="M50 80 Q40 50 50 10 M50 80 Q60 50 50 10" />
//     </g>
//   </motion.svg>
// );

// const AngkorWatArt = ({
//   width = "100%",
//   height = 150,
//   opacity = 0.82,
// }) => (
//   <svg
//     width={width}
//     height={height}
//     viewBox="0 0 420 150"
//     fill="none"
//     xmlns="http://www.w3.org/2000/svg"
//     style={{
//       display: "block",
//       overflow: "visible",
//     }}
//   >
//     <g
//       stroke="var(--wedding-accent-color, #D4AF37)"
//       strokeWidth="1.6"
//       strokeLinejoin="round"
//       opacity={opacity}
//     >
//       <path d="M12 128 H408 M35 133 Q210 144 385 133" />
//       <path d="M38 126 V91 H382 V126 M28 126 H392 M50 91 V82 H370 V91 M66 82 V74 H354 V82" />

//       {Array.from({ length: 13 }, (_, i) => (
//         <path key={i} d={`M${72 + i * 23} 94 V124`} />
//       ))}

//       <path d="M145 125 V82 H275 V125 M132 82 H288 V76 H132 Z M158 76 V68 H262 V76 M170 68 V61 H250 V68" />
//       <path d="M193 61 C190 49 193 39 210 14 C227 39 230 49 227 61 Z" />
//       <path d="M199 48 Q210 39 221 48 M202 39 Q210 32 218 39 M206 28 Q210 24 214 28" />
//       <path d="M145 76 C143 65 146 57 160 37 C174 57 177 65 175 76 Z M151 63 Q160 55 169 63" />
//       <path d="M245 76 C243 65 246 57 260 37 C274 57 277 65 275 76 Z M251 63 Q260 55 269 63" />
//       <path d="M93 91 C91 81 94 74 106 57 C118 74 121 81 119 91 Z M301 91 C299 81 302 74 314 57 C326 74 329 81 327 91 Z" />
//       <path d="M195 125 V94 Q210 76 225 94 V125 M201 125 V97 Q210 86 219 97 V125" />
//       <path d="M180 88 H240 M185 83 H235 M80 139 Q92 132 104 139 Q116 146 128 139 M292 139 Q304 132 316 139 Q328 146 340 139" />
//     </g>

//     <g
//       fill="var(--wedding-accent-color, #D4AF37)"
//       opacity={opacity * 0.72}
//     >
//       <circle cx="210" cy="14" r="2.3" />
//       <circle cx="160" cy="37" r="1.8" />
//       <circle cx="260" cy="37" r="1.8" />
//       <circle cx="106" cy="57" r="1.5" />
//       <circle cx="314" cy="57" r="1.5" />
//     </g>
//   </svg>
// );

// // ======================================================
// // KHMER SILK BORDER
// // ======================================================

// const KhmerSilkBorder = () => (
//   <Box
//     sx={{
//       width: "100%",
//       height: 12,

//       background:
//         "repeating-linear-gradient(90deg,var(--wedding-accent-color, #D4AF37) 0 3px,transparent 3px 9px)",

//       opacity: 0.7,

//       borderTop:
//         "1px solid var(--wedding-border-color, #C5A880)",

//       borderBottom:
//         "1px solid var(--wedding-border-color, #C5A880)",
//     }}
//   />
// );

// // ======================================================
// // KHMER BACKGROUND PATTERN
// // ======================================================

// const KhmerPatternBackground = () => (
//   <Box
//     aria-hidden="true"
//     sx={{
//       position: "absolute",
//       inset: 0,
//       zIndex: 1,
//       pointerEvents: "none",
//       opacity: 0.42,

//       backgroundImage: `
//         radial-gradient(ellipse at 50% 10%, var(--wedding-pattern-light, rgba(225,184,112,.18)), transparent 34%),
//         radial-gradient(ellipse at 50% 90%, var(--wedding-pattern-soft, rgba(225,184,112,.10)), transparent 38%),
//         repeating-linear-gradient(45deg, transparent 0 30px, var(--wedding-pattern-line, rgba(220,180,111,.055)) 31px 32px, transparent 33px 62px),
//         repeating-linear-gradient(-45deg, transparent 0 30px, var(--wedding-pattern-line-soft, rgba(220,180,111,.045)) 31px 32px, transparent 33px 62px),
//         repeating-radial-gradient(ellipse at 50% 50%, transparent 0 34px, var(--wedding-pattern-ring, rgba(220,180,111,.035)) 35px 36px, transparent 37px 70px)
//       `,

//       backgroundSize:
//         "100% 100%, 100% 100%, 112px 112px, 112px 112px, 180px 180px",

//       "&::after": {
//         content: '""',
//         position: "absolute",
//         inset: 0,

//         background:
//           "linear-gradient(90deg,var(--wedding-edge-shadow, rgba(8,5,10,.30)),transparent 18%,transparent 82%,var(--wedding-edge-shadow, rgba(8,5,10,.30))",
//       },
//     }}
//   />
// );

// // ======================================================
// // KHMER ART FRAME
// // ======================================================

// const KhmerArtFrame = () => {
//   const KbachCorner = ({ flip = false }) => (
//     <svg
//       viewBox="0 0 180 180"
//       width="100%"
//       height="100%"
//       fill="none"
//       aria-hidden="true"
//       style={{
//         transform: flip ? "scaleX(-1)" : "none",
//         overflow: "visible",
//       }}
//     >
//       <defs>
//         <linearGradient
//           id="kbachGold"
//           x1="0"
//           y1="0"
//           x2="1"
//           y2="1"
//         >
//           <stop
//             offset="0"
//             stopColor="var(--wedding-accent-color, #D4AF37)"
//           />
//           <stop
//             offset=".48"
//             stopColor="var(--wedding-gold-light, #D5AD68)"
//           />
//           <stop
//             offset="1"
//             stopColor="var(--wedding-gold-dark, #9C7040)"
//           />
//         </linearGradient>
//       </defs>

//       <g
//         stroke="url(#kbachGold)"
//         strokeWidth="2.2"
//         strokeLinecap="round"
//         strokeLinejoin="round"
//       >
//         <path d="M7 174V69C7 29 29 7 69 7H174" />
//         <path d="M17 164V72C17 37 37 17 72 17H164" opacity=".72" />
//         <path d="M13 111C36 110 40 88 53 75C67 61 89 63 94 78C99 94 83 105 72 96C65 90 70 80 79 81" />
//         <path d="M23 139C48 137 53 114 69 102C84 90 106 94 109 109C112 123 98 132 88 124C82 119 86 110 94 111" />
//         <path d="M47 18C47 39 65 44 78 34C90 25 83 11 72 13C64 14 64 24 71 26" />
//         <path d="M17 73C38 73 43 54 34 42C25 30 10 37 13 49C15 57 25 57 27 50" />
//         <path d="M18 157C41 151 51 133 66 130C83 127 91 143 81 155C73 164 61 158 65 149" />
//         <path d="M91 17C112 17 116 38 103 51C91 63 74 54 80 42C84 34 94 37 94 44" />
//         <path d="M17 91C2 80 3 62 15 55M34 165C27 151 30 140 42 132" opacity=".8" />
//         <path d="M113 18C128 5 151 12 151 29C151 43 135 49 128 39C123 32 130 25 136 29" />
//         <path d="M18 116Q35 121 38 139Q21 138 18 116Z" />
//         <path d="M55 17Q65 30 82 28Q75 12 55 17Z" />
//       </g>

//       <g fill="var(--wedding-accent-color, #D4AF37)">
//         <circle cx="17" cy="17" r="3" />
//         <circle cx="163" cy="17" r="2" />
//         <path d="M43 88Q51 72 63 72Q59 86 43 88Z" />
//         <path d="M72 145Q82 129 95 132Q89 147 72 145Z" />
//       </g>
//     </svg>
//   );

//   const CenterOrnament = () => (
//     <svg
//       viewBox="0 0 240 72"
//       width="100%"
//       height="100%"
//       fill="none"
//       aria-hidden="true"
//     >
//       <g
//         stroke="var(--wedding-accent-color, #D4AF37)"
//         strokeWidth="1.5"
//         strokeLinecap="round"
//         strokeLinejoin="round"
//       >
//         <path d="M5 36H75M165 36H235" />
//         <path d="M75 36C91 36 94 13 120 8C146 13 149 36 165 36" />
//         <path d="M83 36Q96 19 108 36Q96 53 83 36ZM157 36Q144 19 132 36Q144 53 157 36Z" />
//         <path d="M120 8C105 20 108 45 120 63C132 45 135 20 120 8Z" />
//         <path d="M120 18Q96 3 94 20Q105 30 120 27Q135 30 146 20Q144 3 120 18Z" />
//         <path d="M120 63Q102 49 91 57Q102 70 120 63Q138 70 149 57Q138 49 120 63Z" />
//         <path d="M5 30Q20 18 35 30Q20 42 5 30ZM235 30Q220 18 205 30Q220 42 235 30Z" />
//       </g>

//       <g fill="var(--wedding-accent-color, #D4AF37)">
//         <circle cx="120" cy="36" r="3" />
//         <circle cx="5" cy="36" r="2" />
//         <circle cx="235" cy="36" r="2" />
//       </g>
//     </svg>
//   );

//   return (
//     <Box
//       aria-hidden="true"
//       sx={{
//         position: "fixed",
//         inset: { xs: 5, sm: 9, md: 13 },
//         zIndex: 30,
//         pointerEvents: "none",

//         border:
//           "1px solid var(--wedding-border-color, #C5A880)",

//         boxShadow:
//           "inset 0 0 0 3px var(--wedding-frame-inner, rgba(222,184,116,.10)), inset 0 0 28px var(--wedding-frame-glow, rgba(222,184,116,.06)), 0 0 16px rgba(0,0,0,.18)",

//         "&::before": {
//           content: '""',
//           position: "absolute",
//           inset: 5,
//           border:
//             "1px solid var(--wedding-border-color, #C5A880)",
//           opacity: 0.38,
//         },

//         "&::after": {
//           content: '""',
//           position: "absolute",
//           inset: 11,
//           border:
//             "1px solid var(--wedding-frame-inner, rgba(222,184,116,.16))",
//         },
//       }}
//     >
//       <Box
//         sx={{
//           position: "absolute",
//           top: -3,
//           left: -3,
//           width: { xs: 82, sm: 116, md: 154 },
//           height: { xs: 82, sm: 116, md: 154 },
//         }}
//       >
//         <KbachCorner />
//       </Box>

//       <Box
//         sx={{
//           position: "absolute",
//           top: -3,
//           right: -3,
//           width: { xs: 82, sm: 116, md: 154 },
//           height: { xs: 82, sm: 116, md: 154 },
//         }}
//       >
//         <KbachCorner flip />
//       </Box>

//       <Box
//         sx={{
//           position: "absolute",
//           bottom: -3,
//           left: -3,
//           width: { xs: 82, sm: 116, md: 154 },
//           height: { xs: 82, sm: 116, md: 154 },
//           transform: "rotate(-90deg)",
//         }}
//       >
//         <KbachCorner />
//       </Box>

//       <Box
//         sx={{
//           position: "absolute",
//           bottom: -3,
//           right: -3,
//           width: { xs: 82, sm: 116, md: 154 },
//           height: { xs: 82, sm: 116, md: 154 },
//           transform: "rotate(90deg)",
//         }}
//       >
//         <KbachCorner flip />
//       </Box>

//       <Box
//         sx={{
//           position: "absolute",
//           top: { xs: 4, md: 7 },
//           left: "50%",
//           transform: "translateX(-50%)",
//           width: { xs: 138, sm: 190, md: 230 },
//           height: 62,
//         }}
//       >
//         <CenterOrnament />
//       </Box>

//       <Box
//         sx={{
//           position: "absolute",
//           bottom: { xs: 4, md: 7 },
//           left: "50%",
//           transform: "translateX(-50%) rotate(180deg)",
//           width: { xs: 138, sm: 190, md: 230 },
//           height: 62,
//         }}
//       >
//         <CenterOrnament />
//       </Box>

//       <Box
//         sx={{
//           position: "absolute",
//           top: "50%",
//           left: -23,
//           transform: "translateY(-50%) rotate(90deg)",
//           width: 90,
//           height: 34,
//           opacity: 0.85,
//         }}
//       >
//         <CenterOrnament />
//       </Box>

//       <Box
//         sx={{
//           position: "absolute",
//           top: "50%",
//           right: -23,
//           transform: "translateY(-50%) rotate(-90deg)",
//           width: 90,
//           height: 34,
//           opacity: 0.85,
//         }}
//       >
//         <CenterOrnament />
//       </Box>
//     </Box>
//   );
// };

// // ======================================================
// // VIDEO BACKGROUND
// // ======================================================

// const WeddingVideoBackground = ({
//   videoUrl,
//   overlayColor,
//   overlayOpacity,
//   videoOpacity = 0.2,
// }) => (
//   <Box
//     sx={{
//       position: "absolute",
//       inset: 0,
//       zIndex: 0,
//       overflow: "hidden",
//       pointerEvents: "none",
//     }}
//   >
//     {videoUrl && (
//       <Box
//         component="video"
//         autoPlay
//         muted
//         loop
//         playsInline
//         preload="metadata"
//         sx={{
//           position: "absolute",
//           inset: 0,
//           width: "100%",
//           height: "100%",
//           objectFit: "cover",
//           opacity: getSafeOpacity(videoOpacity),
//         }}
//       >
//         <source src={videoUrl} type="video/mp4" />
//       </Box>
//     )}

//     <Box
//       sx={{
//         position: "absolute",
//         inset: 0,
//         background: hexToRgba(
//           overlayColor,
//           overlayOpacity
//         ),
//       }}
//     />
//   </Box>
// );

// // ======================================================
// // BACKGROUND MUSIC PLAYER
// // ======================================================

// const WeddingMusicPlayer = ({ musicUrl }) => {
//   const audioRef = useRef(null);

//   const [playing, setPlaying] = useState(false);
//   const [volume, setVolume] = useState(0.45);

//   useEffect(() => {
//     if (audioRef.current) {
//       audioRef.current.volume = volume;
//     }
//   }, [volume]);

//   useEffect(() => {
//     const audio = audioRef.current;

//     if (!audio) return undefined;

//     const handleStartMusic = async () => {
//       try {
//         await audio.play();
//         setPlaying(true);
//       } catch (error) {
//         console.error("Unable to play wedding music:", error);
//         setPlaying(false);
//       }
//     };

//     window.addEventListener(
//       "start-wedding-music",
//       handleStartMusic
//     );

//     return () => {
//       window.removeEventListener(
//         "start-wedding-music",
//         handleStartMusic
//       );
//     };
//   }, []);

//   const toggleMusic = async () => {
//     const audio = audioRef.current;

//     if (!audio) return;

//     if (!audio.paused) {
//       audio.pause();
//       setPlaying(false);
//     } else {
//       try {
//         await audio.play();
//         setPlaying(true);
//       } catch (error) {
//         console.error("Unable to play wedding music:", error);
//         setPlaying(false);
//       }
//     }
//   };

//   return (
//     <Box
//       sx={{
//         position: "fixed",
//         top: { xs: 70, md: 25 },
//         right: { xs: 14, md: 28 },
//         zIndex: 60,

//         display: "flex",
//         alignItems: "center",
//         gap: 1,
//         p: 1,
//         pr: 1.8,

//         border:
//           "1px solid var(--wedding-border-color, #C5A880)",

//         borderRadius: 50,
//         background: "var(--wedding-player-background, rgba(33,23,37,.94))",
//         backdropFilter: "blur(15px)",
//         boxShadow: "0 5px 25px rgba(0,0,0,.4)",
//       }}
//     >
//       <audio
//         ref={audioRef}
//         src={musicUrl || undefined}
//         loop
//         preload="auto"
//         onPlay={() => setPlaying(true)}
//         onPause={() => setPlaying(false)}
//       />

//       <Button
//         onClick={toggleMusic}
//         aria-label={
//           playing ? "Pause wedding music" : "Play wedding music"
//         }
//         sx={{
//           minWidth: 42,
//           width: 42,
//           height: 42,
//           p: 0,
//           borderRadius: "50%",
//           color: "var(--wedding-text-color, #F2D99D)",
//           border:
//             "1px solid var(--wedding-border-color, #C5A880)",
//         }}
//       >
//         {playing ? <Pause /> : <PlayArrow />}
//       </Button>

//       <Box sx={{ width: { xs: 78, sm: 105 } }}>
//         <Typography
//           sx={{
//             color: "var(--wedding-text-color, #F2D99D)",
//             fontSize: ".62rem",
//             letterSpacing: 1,
//             mb: 0.2,
//           }}
//         >
//           {playing ? "NOW PLAYING" : "WEDDING MUSIC"}
//         </Typography>

//         <Box
//           sx={{
//             display: "flex",
//             alignItems: "center",
//             gap: 0.6,
//           }}
//         >
//           <VolumeUp
//             sx={{
//               color: "var(--wedding-border-color, #C5A880)",
//               fontSize: 16,
//             }}
//           />

//           <Slider
//             size="small"
//             min={0}
//             max={1}
//             step={0.05}
//             value={volume}
//             onChange={(_, value) => setVolume(value)}
//             aria-label="Music volume"
//             sx={{
//               color: "var(--wedding-accent-color, #D9B875)",
//               py: 0,

//               "& .MuiSlider-thumb": {
//                 width: 10,
//                 height: 10,
//               },
//             }}
//           />
//         </Box>
//       </Box>
//     </Box>
//   );
// };

// // ======================================================
// // CEREMONIAL KHMER CURTAIN
// // ======================================================

// const Curtain = () => {
//   const [isOpen, setIsOpen] = useState(false);

//   const panelTransition = {
//     duration: 2.1,
//     ease: [0.76, 0, 0.24, 1],
//   };

//   const leftPanelVariants = {
//     closed: {
//       x: "0%",
//       rotateY: 0,
//       scaleX: 1,
//     },

//     open: {
//       x: "-108%",
//       rotateY: 16,
//       scaleX: 0.92,
//       transition: panelTransition,
//     },
//   };

//   const rightPanelVariants = {
//     closed: {
//       x: "0%",
//       rotateY: 0,
//       scaleX: 1,
//     },

//     open: {
//       x: "108%",
//       rotateY: -16,
//       scaleX: 0.92,
//       transition: panelTransition,
//     },
//   };

//   const handleCurtainClick = () => {
//     if (!isOpen) {
//       setIsOpen(true);

//       window.dispatchEvent(
//         new Event("start-wedding-music")
//       );
//     } else {
//       setIsOpen(false);
//     }
//   };

//   const panelTexture = (reverse = false) => `
//     repeating-linear-gradient(
//       ${reverse ? "45deg" : "135deg"},
//       transparent 0 22px,
//       var(--wedding-curtain-pattern, rgba(242,217,157,.12)) 23px 25px,
//       transparent 26px 46px
//     ),
//     repeating-linear-gradient(
//       90deg,
//       var(--wedding-curtain-highlight, rgba(255,226,177,.13)) 0,
//       rgba(255,226,177,.02) 10px,
//       rgba(31,15,27,.28) 22px,
//       var(--wedding-curtain-soft, rgba(255,226,177,.08)) 34px
//     ),
//     linear-gradient(
//       ${reverse ? "255deg" : "105deg"},
//       var(--wedding-curtain-dark, #281A25) 0%,
//       var(--wedding-curtain-main, #65445D) 24%,
//       var(--wedding-curtain-mid, #493044) 58%,
//       var(--wedding-curtain-deep, #211725) 100%
//     )
//   `;

//   const panelDecor = (right = false) => (
//     <>
//       <Box
//         sx={{
//           position: "absolute",
//           inset: "0 14px",
//           borderLeft: "1px solid var(--wedding-curtain-gold, rgba(242,217,157,.38))",
//           borderRight: "1px solid var(--wedding-curtain-gold, rgba(242,217,157,.38))",

//           background:
//             "repeating-linear-gradient(90deg,transparent 0 28px,var(--wedding-curtain-soft, rgba(242,217,157,.10)) 29px,transparent 34px)",
//         }}
//       />

//       <Box
//         sx={{
//           position: "absolute",
//           top: 22,
//           [right ? "right" : "left"]: 18,
//           transform: right ? "scaleX(-1)" : "none",
//         }}
//       >
//         <KhmerKbach size={112} animate={false} />
//       </Box>

//       <Box
//         sx={{
//           position: "absolute",
//           bottom: 22,
//           [right ? "right" : "left"]: 20,
//           transform: right ? "scaleX(-1)" : "rotate(180deg)",
//           opacity: 0.8,
//         }}
//       >
//         <KhmerKbach size={90} animate={false} />
//       </Box>

//       <Box
//         sx={{
//           position: "absolute",
//           bottom: 28,
//           left: 0,
//           width: "100%",
//           height: 18,

//           background:
//             "repeating-linear-gradient(90deg,transparent 0 12px,var(--wedding-accent-color, #D4AF37) 13px 15px,transparent 16px 27px)",
//         }}
//       />
//     </>
//   );

//   return (
//     <Box
//       sx={{
//         position: "absolute",
//         top: 0,
//         left: 0,
//         right: 0,
//         height: { xs: 420, md: 560 },
//         zIndex: 8,
//         pointerEvents: "none",
//         perspective: "1600px",
//         overflow: "visible",
//       }}
//     >
//       <motion.div
//         animate={{
//           opacity: isOpen ? 0 : 0.96,
//         }}
//         transition={{ duration: 1.2 }}
//         style={{
//           position: "absolute",
//           inset: 0,

//           background:
//             "radial-gradient(ellipse at 50% 38%,var(--wedding-curtain-glow, rgba(197,168,128,.20)),transparent 48%),linear-gradient(180deg,var(--wedding-curtain-deep, #211725),var(--wedding-curtain-dark, #100D13))",

//           pointerEvents: "none",
//         }}
//       />

//       {[...Array(18)].map((_, i) => (
//         <motion.div
//           key={i}
//           animate={{
//             y: [0, -90, -160],
//             opacity: [0, 0.7, 0],
//           }}
//           transition={{
//             duration: 5 + (i % 4),
//             repeat: Infinity,
//             delay: i * 0.35,
//             ease: "easeOut",
//           }}
//           style={{
//             position: "absolute",
//             left: `${5 + (i * 17) % 90}%`,
//             top: `${35 + (i * 11) % 55}%`,
//             width: 3,
//             height: 3,
//             borderRadius: "50%",
//             background: "var(--wedding-accent-color, #F2D99D)",
//             boxShadow: "0 0 9px var(--wedding-accent-soft, rgba(242,217,157,.9))",
//           }}
//         />
//       ))}

//       <motion.div
//         variants={leftPanelVariants}
//         initial="closed"
//         animate={isOpen ? "open" : "closed"}
//         style={{
//           position: "absolute",
//           inset: "0 auto 0 0",
//           width: "54%",
//           transformOrigin: "left center",
//           transformStyle: "preserve-3d",
//           clipPath: "polygon(0 0,100% 0,94% 100%,0 94%)",
//           background: panelTexture(false),
//           borderRight: "3px solid var(--wedding-curtain-gold, #D4AF37)",
//           boxShadow:
//             "inset -24px 0 32px rgba(12,7,13,.55),16px 0 40px rgba(0,0,0,.42)",
//           pointerEvents: "none",
//         }}
//       >
//         {panelDecor(false)}
//       </motion.div>

//       <motion.div
//         variants={rightPanelVariants}
//         initial="closed"
//         animate={isOpen ? "open" : "closed"}
//         style={{
//           position: "absolute",
//           inset: "0 0 0 auto",
//           width: "54%",
//           transformOrigin: "right center",
//           transformStyle: "preserve-3d",
//           clipPath: "polygon(0 0,100% 0,100% 94%,6% 100%)",
//           background: panelTexture(true),
//           borderLeft: "3px solid var(--wedding-curtain-gold, #D4AF37)",
//           boxShadow:
//             "inset 24px 0 32px rgba(12,7,13,.55),-16px 0 40px rgba(0,0,0,.42)",
//           pointerEvents: "none",
//         }}
//       >
//         {panelDecor(true)}
//       </motion.div>

//       <motion.div
//         animate={{
//           y: isOpen ? -90 : 0,
//           opacity: isOpen ? 0 : 1,
//         }}
//         transition={{
//           duration: 1.2,
//           delay: isOpen ? 0.25 : 0,
//         }}
//         style={{
//           position: "absolute",
//           top: 0,
//           left: "3%",
//           width: "94%",
//           height: 54,
//           zIndex: 2,
//           borderBottom: "2px solid var(--wedding-accent-color, #F2D99D)",

//           background:
//             "linear-gradient(180deg,var(--wedding-curtain-gold-light, #F4DCA7) 0%,var(--wedding-curtain-gold-dark, #A87943) 42%,var(--wedding-curtain-main, #4A3046) 75%,var(--wedding-accent-color, #D8B777) 100%)",

//           boxShadow: "0 9px 22px rgba(0,0,0,.4)",

//           clipPath:
//             "polygon(0 0,100% 0,100% 68%,94% 100%,88% 68%,82% 100%,76% 68%,70% 100%,64% 68%,58% 100%,52% 68%,46% 100%,40% 68%,34% 100%,28% 68%,22% 100%,16% 68%,10% 100%,4% 68%,0 100%)",

//           pointerEvents: "none",
//         }}
//       />

//       <motion.div
//         animate={{
//           opacity: isOpen ? 0 : 1,
//           scale: isOpen ? 0.7 : 1,
//           y: isOpen ? -12 : 0,
//         }}
//         transition={{ duration: 0.55 }}
//         style={{
//           position: "absolute",
//           top: "34%",
//           left: "50%",
//           x: "-50%",
//           zIndex: 4,
//           display: "flex",
//           flexDirection: "column",
//           alignItems: "center",
//           gap: 8,
//           pointerEvents: "none",
//           filter: "drop-shadow(0 4px 14px rgba(0,0,0,.55))",
//         }}
//       >
//         <KhmerLotus size={76} glow />

//         <div
//           style={{
//             color: "var(--wedding-text-color, #F2D99D)",
//             fontFamily: "serif",
//             fontSize: "clamp(12px,2vw,16px)",
//             letterSpacing: ".22em",
//             whiteSpace: "nowrap",
//           }}
//         >
//           A CELEBRATION OF LOVE
//         </div>

//         <KhmerKbach size={58} animate={false} />
//       </motion.div>

//       <motion.div
//         animate={{
//           top: isOpen ? 14 : "auto",
//           bottom: isOpen ? "auto" : 22,
//           left: isOpen ? "auto" : "50%",
//           right: isOpen ? 16 : "auto",
//           x: isOpen ? 0 : "-50%",
//         }}
//         transition={{
//           duration: 0.55,
//           ease: "easeInOut",
//         }}
//         style={{
//           position: "absolute",
//           zIndex: 20,
//           pointerEvents: "auto",
//         }}
//       >
//         <Button
//           onClick={handleCurtainClick}
//           variant="contained"
//           aria-label={
//             isOpen ? "Close wedding curtains" : "Open wedding curtains"
//           }
//           sx={{
//             px: { xs: 3, md: 4 },
//             py: 1.25,
//             borderRadius: "999px",
//             color: "var(--wedding-curtain-button-text, #241725)",
//             fontWeight: 700,
//             letterSpacing: ".12em",
//             fontSize: { xs: ".68rem", md: ".78rem" },

//             background:
//               "linear-gradient(135deg,var(--wedding-curtain-gold-light, #F8E8BC),var(--wedding-curtain-gold-dark, #C5A16A) 55%,var(--wedding-accent-color, #F2D99D))",

//             border: "1px solid var(--wedding-curtain-button-border, rgba(255,239,197,.9))",

//             boxShadow:
//               "0 5px 24px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.8)",

//             whiteSpace: "nowrap",

//             "&:hover": {
//               background:
//                 "linear-gradient(135deg,var(--wedding-curtain-gold-light, #FFF1CC),var(--wedding-curtain-gold-dark, #D6B77F) 55%,var(--wedding-accent-color, #F8E5B2))",
//             },
//           }}
//         >
//           {isOpen ? "CLOSE CURTAIN" : "OPEN INVITATION"}
//         </Button>
//       </motion.div>
//     </Box>
//   );
// };

// // ======================================================
// // FLORAL DETAILS
// // ======================================================

// const SmallFloralDivider = () => (
//   <Box
//     sx={{
//       display: "flex",
//       justifyContent: "center",
//       alignItems: "center",
//       gap: 1,
//       my: 2,
//     }}
//   >
//     <svg width="40" height="20" viewBox="0 0 40 20">
//       <path
//         d="M0 10Q10 0 20 10Q30 20 40 10"
//         stroke="var(--wedding-accent-color, #D4AF37)"
//         fill="none"
//       />
//     </svg>

//     <KhmerLotus size={30} />

//     <svg width="40" height="20" viewBox="0 0 40 20">
//       <path
//         d="M0 10Q10 20 20 10Q30 0 40 10"
//         stroke="var(--wedding-accent-color, #D4AF37)"
//         fill="none"
//       />
//     </svg>
//   </Box>
// );

// // ======================================================
// // REUSABLE LUXURY CARD
// // ======================================================

// const LuxuryCard = ({ children }) => (
//   <motion.div
//     initial="hidden"
//     whileInView="visible"
//     viewport={{
//       once: true,
//       amount: 0.2,
//     }}
//     variants={fadeUp}
//   >
//     <Tilt
//       tiltMaxAngleX={5}
//       tiltMaxAngleY={5}
//       scale={1.02}
//       transitionSpeed={2000}
//       glareEnable
//       glareMaxOpacity={0.15}
//       glareColor="#fff"
//       glarePosition="all"
//       style={{
//         marginBottom: 40,
//       }}
//     >
//       <Box
//         sx={{
//           backdropFilter: "blur(16px)",

//           bgcolor:
//             "var(--wedding-card-background-color, #392635)",

//           border:
//             "1px solid var(--wedding-border-color, #C5A880)",

//           borderRadius: 6,

//           p: {
//             xs: 3,
//             sm: 4,
//             md: 5,
//           },

//           textAlign: "center",

//           boxShadow: "0 8px 32px rgba(0,0,0,.5)",

//           position: "relative",
//           overflow: "hidden",
//         }}
//       >
//         {children}
//       </Box>
//     </Tilt>
//   </motion.div>
// );

// // ======================================================
// // WEDDING PHOTO GALLERY
// // ======================================================

// const WeddingGallery = ({ gallery = [] }) => {
//   const photos = gallery.length
//     ? gallery
//         .map((item, index) => ({
//           src:
//             typeof item === "string"
//               ? item
//               : item.image_url || item.url || "",

//           title:
//             typeof item === "string"
//               ? `Wedding memory ${index + 1}`
//               : item.caption || `Wedding memory ${index + 1}`,
//         }))
//         .filter((photo) => photo.src)
//     : [
//         {
//           src: "/images/couple-1.jpg",
//           title: "Our Love Story",
//         },
//         {
//           src: "/images/couple-2.jpg",
//           title: "Forever Together",
//         },
//         {
//           src: "/images/couple-3.jpg",
//           title: "Beautiful Memories",
//         },
//         {
//           src: "/images/couple-4.jpg",
//           title: "Our Happiness",
//         },
//       ];

//   return (
//     <Box
//       sx={{
//         my: 8,
//         textAlign: "center",
//         position: "relative",
//       }}
//     >
//       <KhmerLotus size={70} glow />

//       <Typography
//         sx={{
//           color: "var(--wedding-accent-color, #D4AF37)",
//           fontFamily: '"Moul",serif',
//           fontSize: {
//             xs: "1rem",
//             md: "1.3rem",
//           },
//           mt: 2,
//           mb: 1,
//         }}
//       >
//         អនុស្សាវរីយ៍នៃសេចក្តីស្រឡាញ់
//       </Typography>

//       <Typography
//         sx={{
//           color: "var(--wedding-text-color, #F5F0E6)",
//           fontFamily: '"Playfair Display",serif',
//           fontSize: {
//             xs: "1.5rem",
//             md: "2rem",
//           },
//           mb: 2,
//         }}
//       >
//         OUR LOVE STORY
//       </Typography>

//       <Typography
//         sx={{
//           color: "var(--wedding-text-muted, #E8D8BD)",
//           mb: 5,
//         }}
//       >
//         Every picture tells a beautiful story of love.
//       </Typography>

//       <Box
//         sx={{
//           display: "grid",

//           gridTemplateColumns: {
//             xs: "repeat(2,minmax(0,1fr))",
//             md: "repeat(4,minmax(0,1fr))",
//           },

//           gap: {
//             xs: 2,
//             md: 3,
//           },
//         }}
//       >
//         {photos.map((photo, index) => (
//           <motion.div
//             key={`${photo.src}-${index}`}
//             initial={{
//               opacity: 0,
//               y: 35,
//               scale: 0.94,
//             }}
//             whileInView={{
//               opacity: 1,
//               y: 0,
//               scale: 1,
//             }}
//             viewport={{
//               once: true,
//             }}
//             transition={{
//               duration: 0.7,
//               delay: index * 0.12,
//             }}
//             whileHover={{
//               y: -9,
//               scale: 1.035,
//             }}
//           >
//             <Box
//               sx={{
//                 p: 1,

//                 border:
//                   "2px solid var(--wedding-border-color, #C5A880)",

//                 borderRadius: "12px",

//                 background:
//                   "linear-gradient(145deg,var(--wedding-accent-color, #D9B875),var(--wedding-card-background-color, #493044))",

//                 boxShadow: "0 12px 30px rgba(0,0,0,.5)",
//               }}
//             >
//               <Box
//                 component="img"
//                 src={photo.src}
//                 alt={photo.title}
//                 loading="lazy"
//                 onError={(event) => {
//                   event.currentTarget.style.visibility = "hidden";
//                 }}
//                 sx={{
//                   display: "block",
//                   width: "100%",
//                   aspectRatio: "3 / 4",
//                   objectFit: "cover",
//                   borderRadius: "7px",
//                   background: "var(--wedding-card-background-color, #493044)",
//                 }}
//               />

//               <Typography
//                 sx={{
//                   color: "var(--wedding-text-color, #F5F0E6)",
//                   fontFamily: '"Playfair Display",serif',
//                   fontSize: {
//                     xs: ".75rem",
//                     md: ".95rem",
//                   },
//                   py: 1.5,
//                 }}
//               >
//                 {photo.title}
//               </Typography>
//             </Box>
//           </motion.div>
//         ))}
//       </Box>

//       <SmallFloralDivider />
//     </Box>
//   );
// };

// // ======================================================
// // WEDDING COUNTDOWN
// // ======================================================

// const getCountdown = (weddingDate, weddingTime) => {
//   const target = getWeddingDateTime(
//     weddingDate,
//     weddingTime
//   );

//   if (!target) return null;

//   const difference = Math.max(
//     0,
//     target.getTime() - Date.now()
//   );

//   return {
//     days: Math.floor(difference / 86400000),

//     hours: Math.floor(
//       (difference / 3600000) % 24
//     ),

//     minutes: Math.floor(
//       (difference / 60000) % 60
//     ),

//     seconds: Math.floor(
//       (difference / 1000) % 60
//     ),

//     completed: difference === 0,
//   };
// };

// const CountdownUnit = ({ value, label }) => (
//   <Box
//     sx={{
//       flex: "1 1 105px",
//       minWidth: {
//         xs: 65,
//         sm: 95,
//       },
//       maxWidth: 130,
//       p: {
//         xs: 1.5,
//         sm: 2,
//       },

//       border:
//         "1px solid var(--wedding-border-color, #C5A880)",

//       borderRadius: 2,

//       background:
//         "var(--wedding-card-background-color, #392635)",

//       boxShadow:
//         "inset 0 0 18px var(--wedding-card-glow, rgba(197,168,128,.08)),0 8px 24px rgba(0,0,0,.25)",
//     }}
//   >
//     <AnimatePresence mode="wait">
//       <motion.div
//         key={value}
//         initial={{
//           opacity: 0,
//           rotateX: -80,
//           y: -8,
//         }}
//         animate={{
//           opacity: 1,
//           rotateX: 0,
//           y: 0,
//         }}
//         exit={{
//           opacity: 0,
//           rotateX: 80,
//           y: 8,
//         }}
//         transition={{
//           duration: 0.22,
//         }}
//       >
//         <Typography
//           sx={{
//             color: "var(--wedding-text-color, #F5F0E6)",
//             fontFamily: '"Playfair Display",serif',
//             fontSize: {
//               xs: "2rem",
//               sm: "2.8rem",
//             },
//             fontWeight: 700,
//             lineHeight: 1.15,
//             fontVariantNumeric: "tabular-nums",
//           }}
//         >
//           {String(value).padStart(2, "0")}
//         </Typography>
//       </motion.div>
//     </AnimatePresence>

//     <Typography
//       sx={{
//         color: "var(--wedding-accent-color, #D4AF37)",
//         fontSize: {
//           xs: ".62rem",
//           sm: ".75rem",
//         },
//         letterSpacing: {
//           xs: 1,
//           sm: 2,
//         },
//         textTransform: "uppercase",
//         mt: 1,
//       }}
//     >
//       {label}
//     </Typography>
//   </Box>
// );

// const WeddingCountdown = ({
//   weddingDate,
//   weddingTime,
// }) => {
//   const [timeLeft, setTimeLeft] = useState(() =>
//     getCountdown(weddingDate, weddingTime)
//   );

//   useEffect(() => {
//     setTimeLeft(
//       getCountdown(weddingDate, weddingTime)
//     );

//     const intervalId = window.setInterval(() => {
//       setTimeLeft(
//         getCountdown(weddingDate, weddingTime)
//       );
//     }, 1000);

//     return () => window.clearInterval(intervalId);
//   }, [weddingDate, weddingTime]);

//   return (
//     <LuxuryCard>
//       <KhmerLotus size={65} glow />

//       <Typography
//         sx={{
//           color: "var(--wedding-accent-color, #D4AF37)",
//           fontFamily: '"Moul",serif',
//           fontSize: {
//             xs: "1rem",
//             sm: "1.2rem",
//           },
//           mt: 2,
//           mb: 1,
//         }}
//       >
//         រាប់ថយក្រោយទៅកាន់ថ្ងៃមង្គលការ
//       </Typography>

//       <Typography
//         sx={{
//           color: "var(--wedding-text-color, #F5F0E6)",
//           fontFamily: '"Playfair Display",serif',
//           fontSize: {
//             xs: "1.5rem",
//             sm: "2rem",
//           },
//           letterSpacing: {
//             xs: 2,
//             sm: 4,
//           },
//           mb: 1,
//         }}
//       >
//         ROYAL KHMER COUNTDOWN
//       </Typography>

//       <Typography
//         sx={{
//           color: "var(--wedding-text-muted, #E8D8BD)",
//           mb: 4,
//         }}
//       >
//         The countdown to our forever begins
//       </Typography>

//       {!timeLeft ? (
//         <Typography
//           sx={{
//             color: "var(--wedding-text-muted, #E8D8BD)",
//           }}
//         >
//           សូមកំណត់កាលបរិច្ឆេទអាពាហ៍ពិពាហ៍
//         </Typography>
//       ) : timeLeft.completed ? (
//         <Box sx={{ py: 2 }}>
//           <motion.div
//             initial={{
//               opacity: 0,
//               scale: 0.85,
//             }}
//             animate={{
//               opacity: 1,
//               scale: 1,
//             }}
//           >
//             <Typography
//               sx={{
//                 color: "var(--wedding-accent-color, #D4AF37)",
//                 fontFamily: '"Playfair Display",serif',
//                 fontWeight: 700,
//                 fontSize: {
//                   xs: "1.8rem",
//                   sm: "2.5rem",
//                 },
//               }}
//             >
//               IT'S OUR WEDDING DAY!
//             </Typography>

//             <Typography
//               sx={{
//                 color: "var(--wedding-text-color, #F5F0E6)",
//                 fontFamily: '"Moul",serif',
//                 mt: 2,
//                 lineHeight: 2,
//               }}
//             >
//               សូមអបអរសាទរថ្ងៃមង្គលការរបស់យើង
//             </Typography>
//           </motion.div>
//         </Box>
//       ) : (
//         <Box
//           sx={{
//             display: "flex",
//             justifyContent: "center",
//             alignItems: "center",
//             flexWrap: "wrap",
//             gap: {
//               xs: 1,
//               sm: 2,
//             },
//           }}
//         >
//           <CountdownUnit
//             value={timeLeft.days}
//             label="Days"
//           />

//           <CountdownUnit
//             value={timeLeft.hours}
//             label="Hours"
//           />

//           <CountdownUnit
//             value={timeLeft.minutes}
//             label="Minutes"
//           />

//           <CountdownUnit
//             value={timeLeft.seconds}
//             label="Seconds"
//           />
//         </Box>
//       )}

//       <Divider
//         sx={{
//           borderColor:
//             "var(--wedding-border-color, #C5A880)",
//           my: 3,
//         }}
//       />

//       <Typography
//         sx={{
//           color: "var(--wedding-accent-color, #D4AF37)",
//           letterSpacing: 1,
//         }}
//       >
//         {formatKhmerDate(weddingDate)} • {formatTime(weddingTime)}
//       </Typography>

//       <Typography
//         sx={{
//           color: "var(--wedding-text-muted, rgba(255,255,255,.65))",
//           fontSize: ".8rem",
//           mt: 1,
//         }}
//       >
//         Cambodia Standard Time (UTC+7)
//       </Typography>

//       <SmallFloralDivider />
//     </LuxuryCard>
//   );
// };

// // ======================================================
// // MAIN WEDDING INVITATION
// // ======================================================

// export default function KhmerRoyalLuxury({
//   project = {},
// }) {
//   // ----------------------------------------------------
//   // WEDDING INFORMATION
//   // ----------------------------------------------------

//   const groomName =
//     project.groom_name || "ឈ្មោះកូនកំលោះ";

//   const brideName =
//     project.bride_name || "ឈ្មោះកូនក្រមុំ";

//   const weddingDate =
//     project.wedding_date || "";

//   const weddingTime =
//     project.wedding_time || "17:00";

//   const venue =
//     project.venue || "";

//   const address =
//     project.address || "";

//   const mapUrl =
//     project.map_url || "";

//   const phone =
//     project.phone || "";

//   const message =
//     project.message ||
//     "សូមគោរពអញ្ជើញ លោកអ្នកចូលរួមជាភ្ញៀវកិត្តិយសក្នុងពិធីមង្គលការរបស់យើងខ្ញុំ។";

//   // ----------------------------------------------------
//   // DESIGN SETTINGS FROM ADMIN
//   // ----------------------------------------------------

//   const backgroundColor = getDesignColor(
//     project.background_color,
//     DEFAULT_DESIGN.background_color
//   );

//   const textColor = getDesignColor(
//     project.text_color,
//     DEFAULT_DESIGN.text_color
//   );

//   const accentColor = getDesignColor(
//     project.accent_color,
//     DEFAULT_DESIGN.accent_color
//   );

//   const borderColor = getDesignColor(
//     project.border_color,
//     DEFAULT_DESIGN.border_color
//   );

//   const cardBackgroundColor = getDesignColor(
//     project.card_background_color,
//     DEFAULT_DESIGN.card_background_color
//   );

//   const overlayColor = getDesignColor(
//     project.overlay_color,
//     DEFAULT_DESIGN.overlay_color
//   );

//   const overlayOpacity = getSafeOpacity(
//     project.overlay_opacity ?? DEFAULT_DESIGN.overlay_opacity
//   );

//   const backgroundPosition =
//     project.background_position ||
//     DEFAULT_DESIGN.background_position;

//   const backgroundSize =
//     project.background_size ||
//     DEFAULT_DESIGN.background_size;

//   // ----------------------------------------------------
//   // DYNAMIC MUI THEME
//   // ----------------------------------------------------

//   const weddingTheme = createWeddingTheme({
//     backgroundColor,
//     textColor,
//     accentColor,
//     borderColor,
//     cardBackgroundColor,
//   });

//   // ----------------------------------------------------
//   // MEDIA SETTINGS
//   // ----------------------------------------------------

//   const coverImage =
//     project.cover_image ||
//     "/images/couple-1.jpg";

//   const backgroundImage =
//     project.background_image || "";

//   const musicUrl =
//     project.music_url ||
//     "/media/khmer-wedding-music.mp3";

//   const videoUrl =
//     project.video_url || "";

//   const videoOpacity = getSafeOpacity(
//     project.video_opacity ?? 0.2
//   );

//   const gallery =
//     Array.isArray(project.gallery)
//       ? project.gallery
//       : [];

//   // ----------------------------------------------------
//   // DATE DATA
//   // ----------------------------------------------------

//   const weddingDateObject = getWeddingDateTime(
//     weddingDate,
//     weddingTime
//   );

//   const weddingDay = weddingDateObject
//     ? weddingDateObject.getDate()
//     : "";

//   const weddingMonth = weddingDateObject
//     ? khmerMonths[weddingDateObject.getMonth()]
//     : "";

//   const weddingYear = weddingDateObject
//     ? toKhmerDigits(weddingDateObject.getFullYear())
//     : "";

//   // ----------------------------------------------------
//   // BACKGROUND IMAGE
//   // ----------------------------------------------------

//   const invitationBackground = backgroundImage
//     ? `url("${backgroundImage}")`
//     : `
//       radial-gradient(
//         ellipse at 50% 8%,
//         ${hexToRgba(accentColor, 0.22)},
//         transparent 34%
//       ),
//       radial-gradient(
//         ellipse at 50% 48%,
//         ${hexToRgba(borderColor, 0.18)},
//         transparent 62%
//       ),
//       linear-gradient(
//         145deg,
//         ${backgroundColor} 0%,
//         ${hexToRgba(accentColor, 0.16)} 44%,
//         ${backgroundColor} 100%
//       )
//     `;

//   // ----------------------------------------------------
//   // RENDER
//   // ----------------------------------------------------

//   return (
//     <ThemeProvider theme={weddingTheme}>
//       <CssBaseline />

//       <Box
//         sx={{
//           minHeight: "100vh",
//           minHeight: "100svh",

//           width: "100%",
//           maxWidth: "100%",

//           position: "relative",

//           backgroundColor,
//           backgroundImage: invitationBackground,
//           backgroundRepeat: "no-repeat",
//           backgroundSize,
//           backgroundPosition,

//           backgroundAttachment:
//             backgroundImage ? "fixed" : "scroll",

//           overflowX: "hidden",

//           display: "flex",
//           flexDirection: "column",
//           alignItems: "center",

//           // ============================================
//           // DYNAMIC DESIGN VARIABLES
//           // ============================================

//           "--wedding-background-color": backgroundColor,
//           "--wedding-text-color": textColor,
//           "--wedding-accent-color": accentColor,
//           "--wedding-border-color": borderColor,
//           "--wedding-card-background-color": cardBackgroundColor,
//           "--wedding-overlay-color": overlayColor,

//           "--wedding-accent-soft": hexToRgba(accentColor, 0.6),
//           "--wedding-accent-light": hexToRgba(accentColor, 0.75),
//           "--wedding-accent-muted": hexToRgba(accentColor, 0.3),

//           "--wedding-text-muted": hexToRgba(textColor, 0.72),
//           "--wedding-text-soft": hexToRgba(textColor, 0.55),

//           "--wedding-gold-light": hexToRgba(accentColor, 0.85),
//           "--wedding-gold-dark": hexToRgba(accentColor, 0.55),

//           "--wedding-card-glow": hexToRgba(borderColor, 0.12),

//           "--wedding-pattern-light": hexToRgba(accentColor, 0.16),
//           "--wedding-pattern-soft": hexToRgba(accentColor, 0.09),
//           "--wedding-pattern-line": hexToRgba(accentColor, 0.055),
//           "--wedding-pattern-line-soft": hexToRgba(accentColor, 0.04),
//           "--wedding-pattern-ring": hexToRgba(accentColor, 0.035),

//           "--wedding-edge-shadow": hexToRgba(backgroundColor, 0.45),

//           "--wedding-frame-inner": hexToRgba(borderColor, 0.12),
//           "--wedding-frame-glow": hexToRgba(borderColor, 0.08),

//           "--wedding-lotus-secondary": hexToRgba(accentColor, 0.55),
//           "--wedding-lotus-light": hexToRgba(accentColor, 0.75),

//           "--wedding-player-background": hexToRgba(backgroundColor, 0.96),

//           "--wedding-curtain-pattern": hexToRgba(accentColor, 0.12),
//           "--wedding-curtain-highlight": hexToRgba(textColor, 0.16),
//           "--wedding-curtain-soft": hexToRgba(accentColor, 0.1),
//           "--wedding-curtain-gold": hexToRgba(borderColor, 0.8),
//           "--wedding-curtain-glow": hexToRgba(accentColor, 0.18),

//           "--wedding-curtain-dark": backgroundColor,
//           "--wedding-curtain-main": cardBackgroundColor,
//           "--wedding-curtain-mid": hexToRgba(accentColor, 0.28),
//           "--wedding-curtain-deep": backgroundColor,

//           "--wedding-curtain-gold-light": hexToRgba(accentColor, 0.95),
//           "--wedding-curtain-gold-dark": hexToRgba(borderColor, 0.9),

//           "--wedding-curtain-button-text": backgroundColor,
//           "--wedding-curtain-button-border": hexToRgba(textColor, 0.8),

//           "&::before": {
//             content: '""',
//             position: "absolute",
//             inset: 0,

//             background: hexToRgba(
//               overlayColor,
//               overlayOpacity * 0.35
//             ),

//             zIndex: 0,
//             pointerEvents: "none",
//           },
//         }}
//       >
//         {/* VIDEO BACKGROUND */}

//         <WeddingVideoBackground
//           videoUrl={videoUrl}
//           overlayColor={overlayColor}
//           overlayOpacity={overlayOpacity}
//           videoOpacity={videoOpacity}
//         />

//         {/* KHMER DECORATION */}

//         <KhmerPatternBackground />

//         <KhmerArtFrame />

//         {/* MUSIC PLAYER */}

//         <WeddingMusicPlayer musicUrl={musicUrl} />

//         {/* CEREMONIAL CURTAIN */}

//         <Curtain />

//         {/* MAIN CONTENT */}

//         <Container
//           maxWidth={false}
//           disableGutters
//           sx={{
//             position: "relative",
//             zIndex: 5,

//             width: "100%",
//             maxWidth: "100%",

//             px: {
//               xs: 2,
//               sm: 3,
//               md: 5,
//               lg: 8,
//             },

//             py: {
//               xs: 8,
//               md: 12,
//             },

//             pt: {
//               xs: 26,
//               md: 32,
//             },

//             boxSizing: "border-box",
//           }}
//         >
//           {/* =========================================
//               SECTION 1: HERO
//           ========================================= */}

//           <Box
//             sx={{
//               textAlign: "center",
//               mb: 8,
//               perspective: "1000px",
//             }}
//           >
//             <motion.div
//               initial="hidden"
//               animate="visible"
//               variants={fadeUp}
//             >
//               <Typography
//                 variant="body2"
//                 sx={{
//                   color: accentColor,
//                   letterSpacing: 5,
//                   textTransform: "uppercase",
//                   mb: 2,
//                   textShadow: "1px 1px 3px black",
//                 }}
//               >
//                 Royal Khmer Wedding Invitation
//               </Typography>

//               <Typography
//                 variant="h4"
//                 sx={{
//                   mb: 1,
//                   fontFamily: '"Moul",serif',
//                   fontSize: {
//                     xs: "1.5rem",
//                     md: "2rem",
//                   },
//                   color: textColor,
//                   textShadow: "2px 2px 8px rgba(0,0,0,.8)",
//                 }}
//               >
//                 សិរីមង្គលអាពាហ៍ពិពាហ៍
//               </Typography>

//               <Typography
//                 sx={{
//                   color: accentColor,
//                   fontFamily: '"Moul",serif',
//                   fontSize: {
//                     xs: ".9rem",
//                     md: "1.1rem",
//                   },
//                   mt: 2,
//                 }}
//               >
//                 តាមប្រពៃណីជាតិខ្មែរ
//               </Typography>

//               <SmallFloralDivider />

//               <Typography
//                 sx={{
//                   fontFamily: '"Moul", serif',
//                   color: accentColor,
//                   fontSize: {
//                     xs: "1.05rem",
//                     sm: "1.45rem",
//                     md: "2rem",
//                   },
//                   lineHeight: 1.8,
//                   mb: 3,
//                   display: "block",
//                   textAlign: "center",
//                   whiteSpace: "normal",
//                   textShadow: "2px 2px 10px rgba(0,0,0,.8)",
//                 }}
//               >
//                 {groomName} &amp; {brideName}
//               </Typography>

//               <Typography
//                 sx={{
//                   color: textColor,
//                   fontSize: {
//                     xs: ".9rem",
//                     md: "1rem",
//                   },
//                   lineHeight: 2.2,
//                   mb: 4,
//                 }}
//               >
//                 សូមគោរពអញ្ជើញ
//                 <br />
//                 ឯកឧត្តម លោកជំទាវ លោក លោកស្រី
//                 <br />
//                 អញ្ជើញចូលរួមជាភ្ញៀវកិត្តិយស
//                 <br />
//                 ក្នុងពិធីសិរីមង្គលអាពាហ៍ពិពាហ៍
//                 <br />
//                 {message}
//               </Typography>

//               <KhmerSilkBorder />

//               <Box
//                 sx={{
//                   maxWidth: 390,
//                   mx: "auto",
//                   mt: 3,
//                   mb: 1,
//                   opacity: 0.82,
//                 }}
//               >
//                 <AngkorWatArt
//                   height={112}
//                   opacity={0.95}
//                 />
//               </Box>

//               <Box
//                 sx={{
//                   position: "relative",
//                   display: "inline-block",
//                   mt: 4,
//                 }}
//               >
//                 <motion.div
//                   animate={{
//                     y: [0, -15, 0],
//                     rotateX: [0, 5, 0],
//                     rotateY: [0, -5, 0],
//                   }}
//                   transition={{
//                     duration: 6,
//                     repeat: Infinity,
//                     ease: "easeInOut",
//                   }}
//                   style={{
//                     transformStyle: "preserve-3d",
//                   }}
//                 >
//                   <Box
//                     sx={{
//                       position: "relative",

//                       width: {
//                         xs: 280,
//                         md: 320,
//                       },

//                       height: {
//                         xs: 380,
//                         md: 420,
//                       },

//                       mx: "auto",
//                       mb: 4,

//                       border: `4px solid ${borderColor}`,

//                       borderRadius:
//                         "160px 160px 16px 16px",

//                       overflow: "hidden",

//                       boxShadow:
//                         "0 20px 50px rgba(0,0,0,.9)",

//                       bgcolor: hexToRgba(textColor, 0.05),

//                       display: "flex",
//                       alignItems: "center",
//                       justifyContent: "center",
//                     }}
//                   >
//                     <Box
//                       component="img"
//                       src={coverImage}
//                       alt={`${groomName} & ${brideName}`}
//                       onError={(event) => {
//                         event.currentTarget.style.display = "none";
//                       }}
//                       sx={{
//                         width: "100%",
//                         height: "100%",
//                         objectFit: "cover",
//                         position: "absolute",
//                         inset: 0,
//                       }}
//                     />

//                     <Typography
//                       sx={{
//                         color: textColor,
//                         position: "relative",
//                         zIndex: 1,
//                         textShadow: "0 2px 5px #000",
//                         pointerEvents: "none",
//                       }}
//                     >
//                       រូបថតគូស្វាមីភរិយា
//                     </Typography>
//                   </Box>
//                 </motion.div>

//                 <Box
//                   sx={{
//                     position: "absolute",
//                     top: -30,
//                     right: -25,
//                   }}
//                 >
//                   <KhmerLotus
//                     size={60}
//                     glow
//                   />
//                 </Box>
//               </Box>
//             </motion.div>
//           </Box>

//           {/* =========================================
//               SECTION 2: GALLERY
//           ========================================= */}

//           <WeddingGallery gallery={gallery} />

//           <Box
//             sx={{
//               textAlign: "center",
//               color: accentColor,
//               mb: 8,
//               opacity: 0.7,
//             }}
//           >
//             <KeyboardArrowDown sx={{ fontSize: 40 }} />
//           </Box>

//           {/* =========================================
//               SECTION 3: DATE AND TIME
//           ========================================= */}

//           <LuxuryCard>
//             <Box
//               sx={{
//                 position: "absolute",
//                 top: -10,
//                 right: -10,
//                 opacity: 0.4,
//               }}
//             >
//               <KhmerKbach
//                 size={100}
//                 animate={false}
//               />
//             </Box>

//             <KhmerLotus size={65} />

//             <Typography
//               variant="h6"
//               sx={{
//                 color: accentColor,
//                 mb: 3,
//                 fontFamily: '"Moul",serif',
//               }}
//             >
//               កាលបរិច្ឆេទ និង ពេលវេលា
//             </Typography>

//             <Box
//               sx={{
//                 display: "flex",
//                 justifyContent: "center",
//                 alignItems: "center",
//                 gap: 3,
//                 mb: 3,
//               }}
//             >
//               <Typography
//                 sx={{
//                   color: textColor,
//                   fontFamily: '"Playfair Display",serif',
//                   fontSize: {
//                     xs: "4rem",
//                     md: "5rem",
//                   },
//                 }}
//               >
//                 {weddingDay || "--"}
//               </Typography>

//               <Box
//                 sx={{
//                   textAlign: "left",
//                   borderLeft: `2px solid ${borderColor}`,
//                   pl: 3,
//                 }}
//               >
//                 <Typography
//                   variant="h4"
//                   sx={{
//                     color: textColor,
//                     fontFamily: '"Moul",serif',
//                   }}
//                 >
//                   {weddingMonth || "ខែ"}
//                 </Typography>

//                 <Typography
//                   variant="h6"
//                   sx={{
//                     color: accentColor,
//                   }}
//                 >
//                   ឆ្នាំ {weddingYear || "----"}
//                 </Typography>
//               </Box>
//             </Box>

//             <Divider
//               sx={{
//                 borderColor,
//                 opacity: 0.5,
//                 my: 3,
//               }}
//             />

//             <Typography
//               sx={{
//                 color: textColor,
//                 mb: 1,
//               }}
//             >
//               {formatKhmerDate(weddingDate)}
//             </Typography>

//             <Typography
//               variant="h6"
//               sx={{
//                 color: accentColor,
//                 fontWeight: "bold",
//               }}
//             >
//               វេលាម៉ោង {formatTime(weddingTime)}
//             </Typography>
//           </LuxuryCard>

//           {/* =========================================
//               SECTION 4: COUNTDOWN
//           ========================================= */}

//           <WeddingCountdown
//             weddingDate={weddingDate}
//             weddingTime={weddingTime}
//           />

//           {/* =========================================
//               SECTION 5: LOCATION
//           ========================================= */}

//           <LuxuryCard>
//             <Box
//               sx={{
//                 position: "absolute",
//                 bottom: -10,
//                 left: -10,
//                 opacity: 0.4,
//               }}
//             >
//               <KhmerKbach
//                 size={100}
//                 animate={false}
//               />
//             </Box>

//             <LocationOn
//               sx={{
//                 color: accentColor,
//                 fontSize: 50,
//                 mb: 2,
//               }}
//             />

//             <Typography
//               variant="h5"
//               sx={{
//                 color: textColor,
//                 mb: 2,
//                 fontFamily: '"Moul",serif',
//               }}
//             >
//               ទីតាំងរៀបចំពិធី
//             </Typography>

//             <Typography
//               variant="h6"
//               sx={{
//                 color: accentColor,
//                 mb: 1,
//                 fontWeight: "bold",
//               }}
//             >
//               {venue || "ទីតាំងរៀបចំពិធីមង្គលការ"}
//             </Typography>

//             <Typography
//               sx={{
//                 color: textColor,
//                 opacity: 0.85,
//                 mb: 3,
//               }}
//             >
//               {address}
//             </Typography>

//             {mapUrl && (
//               <Button
//                 component="a"
//                 href={mapUrl}
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 variant="outlined"
//                 size="large"
//                 sx={{
//                   borderColor,
//                   color: accentColor,
//                   borderRadius: 50,
//                   px: 5,
//                   py: 1.5,

//                   "&:hover": {
//                     bgcolor: hexToRgba(accentColor, 0.1),
//                     borderColor: accentColor,
//                   },
//                 }}
//               >
//                 មើលផែនទី
//               </Button>
//             )}

//             {phone && (
//               <Typography
//                 sx={{
//                   color: accentColor,
//                   mt: 2,
//                 }}
//               >
//                 ទំនាក់ទំនង៖ {phone}
//               </Typography>
//             )}
//           </LuxuryCard>

//           {/* =========================================
//               SECTION 6: BLESSING
//           ========================================= */}

//           <LuxuryCard>
//             <KhmerLotus
//               size={75}
//               glow
//             />

//             <Typography
//               variant="h5"
//               sx={{
//                 color: accentColor,
//                 mb: 3,
//                 fontFamily: '"Moul",serif',
//               }}
//             >
//               ពាក្យជូនពរ
//             </Typography>

//             <Typography
//               sx={{
//                 color: textColor,
//                 lineHeight: 2.3,
//                 fontSize: {
//                   xs: ".9rem",
//                   md: "1rem",
//                 },
//               }}
//             >
//               សូមឱ្យគូស្វាមីភរិយាថ្មី
//               <br />
//               មានសុភមង្គល សេចក្តីស្រឡាញ់
//               <br />
//               និងភាពចម្រុងចម្រើនជារៀងរហូត។
//               <br />
//               សូមឱ្យសុភមង្គល និងសំណាងល្អ
//               <br />
//               នៅជាមួយអ្នកទាំងពីរជានិច្ច។
//             </Typography>

//             <SmallFloralDivider />

//             <Typography
//               sx={{
//                 fontFamily: '"Great Vibes",cursive',
//                 color: accentColor,
//                 fontSize: "2.5rem",
//               }}
//             >
//               Best Wishes
//             </Typography>
//           </LuxuryCard>

//           {/* =========================================
//               SECTION 7: THANK YOU
//           ========================================= */}

//           <LuxuryCard>
//             <CheckCircle
//               sx={{
//                 fontSize: 60,
//                 color: accentColor,
//                 mb: 2,
//               }}
//             />

//             <Typography
//               variant="h5"
//               sx={{
//                 mb: 2,
//                 fontFamily: '"Moul",serif',
//                 color: textColor,
//               }}
//             >
//               សូមអរគុណ!
//             </Typography>

//             <Typography
//               sx={{
//                 color: textColor,
//                 opacity: 0.85,
//                 mb: 3,
//                 lineHeight: 2,
//               }}
//             >
//               ការចូលរួមរបស់លោកអ្នក គឺជាកិត្តិយសដ៏ធំធេងសម្រាប់យើងខ្ញុំ។
//               យើងខ្ញុំរង់ចាំទទួលស្វាគមន៍ លោកអ្នកដោយសេចក្តីរីករាយ។
//             </Typography>

//             <FavoriteBorder
//               sx={{
//                 color: accentColor,
//                 fontSize: 30,
//               }}
//             />
//           </LuxuryCard>

//           {/* =========================================
//               SECTION 8: FOOTER
//           ========================================= */}

//           <Box
//             sx={{
//               textAlign: "center",
//               pb: 8,
//             }}
//           >
//             <KhmerKbach size={100} />

//             <SmallFloralDivider />

//             <Typography
//               sx={{
//                 color: accentColor,
//                 fontFamily: '"Moul",serif',
//                 fontSize: ".85rem",
//                 mb: 2,
//               }}
//             >
//               សិរីសួស្តី និងសុភមង្គល
//             </Typography>

//             <KhmerSilkBorder />

//             <Typography
//               variant="body2"
//               sx={{
//                 color: textColor,
//                 opacity: 0.5,
//                 letterSpacing: 4,
//                 mt: 3,
//               }}
//             >
//               THANK YOU
//             </Typography>
//           </Box>
//         </Container>
//       </Box>
//     </ThemeProvider>
//   );
// }
