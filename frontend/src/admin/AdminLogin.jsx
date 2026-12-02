
import React, { useState } from "react";

import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
  Divider,
} from "@mui/material";

import {
  LockOutlined,
  Visibility,
  VisibilityOff,
  EmailOutlined,
  WorkspacePremium,
  Login,
  Security,
  Favorite,
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api";

// ============================================================
// KHMER ROYAL FLORAL 3D THEME
// ============================================================

const COLORS = {
  background: "#2B101B",
  backgroundDark: "#1A0911",
  primary: "#8B1735",
  secondary: "#D4AF37",
  accent: "#E8C77A",
  text: "#F8EED8",
  card: "#401827",
  border: "rgba(212,175,55,0.45)",
  muted: "#C8B89D",
};

const fontStyles = `
@import url('https://fonts.googleapis.com/css2?family=Battambang:wght@300;400;700&family=Moul&family=Playfair+Display:wght@400;500;600;700&family=Great+Vibes&display=swap');

* {
  box-sizing: border-box;
}
`;

// ============================================================
// KHMER FLORAL ORNAMENT
// ============================================================

function FloralOrnament({ size = 100, opacity = 0.85 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      style={{
        opacity,
        maxWidth: "100%",
      }}
    >
      <g
        stroke={COLORS.secondary}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M100 100 C65 65 65 25 100 8 C135 25 135 65 100 100Z" />
        <path d="M100 100 C135 65 175 65 192 100 C175 135 135 135 100 100Z" />
        <path d="M100 100 C135 135 135 175 100 192 C65 175 65 135 100 100Z" />
        <path d="M100 100 C65 135 25 135 8 100 C25 65 65 65 100 100Z" />

        <path d="M100 100 Q75 55 100 25 Q125 55 100 100Z" />
        <path d="M100 100 Q145 75 175 100 Q145 125 100 100Z" />
        <path d="M100 100 Q125 145 100 175 Q75 145 100 100Z" />
        <path d="M100 100 Q55 125 25 100 Q55 75 100 100Z" />

        <circle cx="100" cy="100" r="17" />
        <circle cx="100" cy="100" r="7" />
      </g>
    </svg>
  );
}

// ============================================================
// ROYAL DECORATIVE FRAME
// ============================================================

function RoyalFrame() {
  const corners = [
    { top: -18, left: -18 },
    { top: -18, right: -18 },
    { bottom: -18, left: -18 },
    { bottom: -18, right: -18 },
  ];

  return (
    <Box
      sx={{
        position: "absolute",
        inset: 12,
        border: `1px solid ${COLORS.border}`,
        pointerEvents: "none",
        zIndex: 1,

        "&::before": {
          content: '""',
          position: "absolute",
          inset: 6,
          border: "1px solid rgba(212,175,55,.2)",
        },
      }}
    >
      {corners.map((position, index) => (
        <Box
          key={index}
          sx={{
            position: "absolute",
            ...position,
          }}
        >
          <FloralOrnament size={55} />
        </Box>
      ))}
    </Box>
  );
}

// ============================================================
// MAIN ADMIN LOGIN
// ============================================================

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // ==========================================================
  // LOGIN FUNCTION
  // ==========================================================

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      const token =
        response.data.access_token ||
        response.data.token;

      if (!token) {
        throw new Error(
          "Login response did not contain an access token."
        );
      }

      localStorage.setItem("admin_token", token);

      navigate("/admin/dashboard", {
        replace: true,
      });
    } catch (err) {
      console.error("Admin Login Error:", err);

      setError(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message ||
          "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================================
  // TEXT FIELD STYLE
  // ==========================================================

  const textFieldStyle = {
    mb: 2,

    "& .MuiInputLabel-root": {
      color: COLORS.muted,
      fontFamily: "'Battambang', sans-serif",
    },

    "& .MuiInputLabel-root.Mui-focused": {
      color: COLORS.secondary,
    },

    "& .MuiOutlinedInput-root": {
      color: COLORS.text,
      background: "rgba(255,255,255,.035)",
      borderRadius: 1.5,

      "& fieldset": {
        borderColor: COLORS.border,
      },

      "&:hover fieldset": {
        borderColor: COLORS.secondary,
      },

      "&.Mui-focused fieldset": {
        borderColor: COLORS.secondary,
        borderWidth: 1.5,
      },
    },

    "& .MuiInputBase-input": {
      fontFamily: "'Battambang', sans-serif",
      py: 1.8,
    },
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        height: "100vh",
        overflow: "hidden",
        position: "relative",

        display: "flex",
        alignItems: "stretch",
        justifyContent: "center",

        background: `
          radial-gradient(
            ellipse at top,
            #51202D 0%,
            #2B101B 48%,
            #1A0911 100%
          )
        `,

        fontFamily: "'Battambang', sans-serif",
      }}
    >
      <style>{fontStyles}</style>

      {/* =====================================================
          BACKGROUND ORNAMENTS
      ===================================================== */}

      <Box
        sx={{
          position: "absolute",
          top: -150,
          left: -120,
          opacity: 0.07,
          pointerEvents: "none",
        }}
      >
        <FloralOrnament size={500} />
      </Box>

      <Box
        sx={{
          position: "absolute",
          bottom: -150,
          right: -120,
          opacity: 0.07,
          pointerEvents: "none",
        }}
      >
        <FloralOrnament size={500} />
      </Box>

      {/* =====================================================
          FULL SCREEN MAIN CONTAINER
      ===================================================== */}

      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          zIndex: 2,
        }}
      >
        {/* ===================================================
            LEFT SIDE - ROYAL BRANDING
        =================================================== */}

        <Box
          sx={{
            width: { xs: "0%", md: "50%" },
            height: "100%",
            display: { xs: "none", md: "flex" },

            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",

            position: "relative",
            overflow: "hidden",

            background: `
              linear-gradient(
                145deg,
                rgba(91,25,49,.85),
                rgba(26,9,17,.9)
              )
            `,

            borderRight: `1px solid ${COLORS.border}`,
          }}
        >
          {/* Background glow */}

          <Box
            sx={{
              position: "absolute",
              width: 500,
              height: 500,
              borderRadius: "50%",
              background: "rgba(212,175,55,.07)",
              filter: "blur(100px)",
            }}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            style={{
              position: "relative",
              zIndex: 2,
              textAlign: "center",
              padding: 30,
            }}
          >
            <FloralOrnament size={120} />

            <Box
              sx={{
                width: 150,
                height: 150,
                mx: "auto",
                my: 3,
                borderRadius: "50%",

                display: "flex",
                alignItems: "center",
                justifyContent: "center",

                background:
                  "linear-gradient(145deg, #572333, #260D17)",

                border: `2px solid ${COLORS.secondary}`,

                boxShadow: `
                  0 0 40px rgba(212,175,55,.2),
                  inset 0 0 25px rgba(212,175,55,.1)
                `,
              }}
            >
              <WorkspacePremium
                sx={{
                  fontSize: 90,
                  color: COLORS.secondary,
                }}
              />
            </Box>

            <Typography
              sx={{
                fontFamily: "'Playfair Display', serif",
                fontWeight: 700,
                fontSize: {
                  md: 38,
                  lg: 48,
                },
                color: COLORS.secondary,
                letterSpacing: 2,
              }}
            >
              Khmer Wedding
            </Typography>

            <Typography
              sx={{
                mt: 2,
                fontFamily: "'Moul', serif",
                fontSize: {
                  md: 20,
                  lg: 25,
                },
                color: COLORS.accent,
              }}
            >
              ប្រព័ន្ធគ្រប់គ្រងអាពាហ៍ពិពាហ៍
            </Typography>

            <Divider
              sx={{
                width: 180,
                mx: "auto",
                my: 4,
                borderColor: COLORS.border,
              }}
            />

            <Typography
              sx={{
                fontFamily: "'Great Vibes', cursive",
                fontSize: 40,
                color: COLORS.secondary,
              }}
            >
              Royal Khmer Elegance
            </Typography>

            <Typography
              sx={{
                mt: 2,
                color: COLORS.muted,
                fontSize: 13,
                letterSpacing: 1,
              }}
            >
              Khmer Royal Floral 3D Wedding Management System
            </Typography>

            <FloralOrnament size={80} opacity={0.6} />
          </motion.div>

          {/* Left frame */}

          <RoyalFrame />
        </Box>

        {/* ===================================================
            RIGHT SIDE - LOGIN FORM
        =================================================== */}

        <Box
          sx={{
            width: {
              xs: "100%",
              md: "50%",
            },

            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",

            position: "relative",
            overflowY: "auto",

            px: {
              xs: 2,
              sm: 4,
              md: 5,
              lg: 8,
            },

            py: {
              xs: 3,
              md: 4,
            },
          }}
        >
          <motion.div
            initial={{
              opacity: 0,
              y: 35,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.8,
              ease: "easeOut",
            }}
            style={{
              width: "100%",
              maxWidth: 650,
              margin: "auto",
            }}
          >
            <Card
              elevation={0}
              sx={{
                width: "100%",
                position: "relative",
                overflow: "visible",

                borderRadius: 2,

                p: {
                  xs: 3,
                  sm: 4,
                  md: 5,
                  lg: 6,
                },

                color: COLORS.text,

                background: `
                  linear-gradient(
                    145deg,
                    rgba(64,24,39,.97),
                    rgba(26,9,17,.98)
                  )
                `,

                border: `1px solid ${COLORS.secondary}`,

                boxShadow: `
                  0 25px 70px rgba(0,0,0,.5),
                  0 0 35px rgba(212,175,55,.08)
                `,
              }}
            >
              <RoyalFrame />

              <Box
                sx={{
                  position: "relative",
                  zIndex: 2,
                  textAlign: "center",
                }}
              >
                {/* Mobile Logo */}

                <Box
                  sx={{
                    display: {
                      xs: "flex",
                      md: "none",
                    },

                    width: 85,
                    height: 85,
                    mx: "auto",
                    mb: 2,

                    borderRadius: "50%",

                    alignItems: "center",
                    justifyContent: "center",

                    background:
                      "linear-gradient(145deg, #572333, #260D17)",

                    border: `2px solid ${COLORS.secondary}`,

                    boxShadow:
                      "0 0 25px rgba(212,175,55,.2)",
                  }}
                >
                  <WorkspacePremium
                    sx={{
                      fontSize: 48,
                      color: COLORS.secondary,
                    }}
                  />
                </Box>

                <FloralOrnament size={55} />

                {/* TITLE */}

                <Typography
                  sx={{
                    mt: 1,
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 700,

                    fontSize: {
                      xs: 27,
                      sm: 32,
                      md: 35,
                    },

                    color: COLORS.secondary,
                    letterSpacing: 1,
                  }}
                >
                  Administrator
                </Typography>

                <Typography
                  sx={{
                    mt: 1,
                    fontFamily: "'Moul', serif",
                    color: COLORS.accent,

                    fontSize: {
                      xs: 14,
                      sm: 17,
                    },
                  }}
                >
                  ចូលប្រើប្រាស់ប្រព័ន្ធ
                </Typography>

                <Typography
                  sx={{
                    mt: 1,
                    color: COLORS.muted,
                    fontSize: 13,
                  }}
                >
                  Administrator Login
                </Typography>

                <Divider
                  sx={{
                    my: 3,
                    borderColor: COLORS.border,
                  }}
                />

                {/* ERROR */}

                {error && (
                  <Alert
                    severity="error"
                    sx={{
                      mb: 2,
                      textAlign: "left",
                      borderRadius: 1,
                    }}
                  >
                    {error}
                  </Alert>
                )}

                {/* LOGIN FORM */}

                <Box
                  component="form"
                  onSubmit={handleLogin}
                  noValidate
                  sx={{
                    width: "100%",
                    textAlign: "left",
                  }}
                >
                  <TextField
                    fullWidth
                    label="Email Address"
                    type="email"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    required
                    autoComplete="username"
                    margin="normal"
                    sx={textFieldStyle}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailOutlined
                            sx={{
                              color: COLORS.secondary,
                            }}
                          />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    fullWidth
                    label="Password"
                    type={
                      showPassword ? "text" : "password"
                    }
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    required
                    autoComplete="current-password"
                    margin="normal"
                    sx={textFieldStyle}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlined
                            sx={{
                              color: COLORS.secondary,
                            }}
                          />
                        </InputAdornment>
                      ),

                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() =>
                              setShowPassword((prev) => !prev)
                            }
                            edge="end"
                            aria-label={
                              showPassword
                                ? "Hide password"
                                : "Show password"
                            }
                            sx={{
                              color: COLORS.secondary,
                            }}
                          >
                            {showPassword ? (
                              <VisibilityOff />
                            ) : (
                              <Visibility />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  {/* SECURITY INFO */}

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mt: 1,
                      mb: 1,
                    }}
                  >
                    <Security
                      sx={{
                        fontSize: 17,
                        color: COLORS.secondary,
                      }}
                    />

                    <Typography
                      sx={{
                        color: COLORS.muted,
                        fontSize: 12,
                      }}
                    >
                      Secure Administrator Access
                    </Typography>
                  </Box>

                  {/* LOGIN BUTTON */}

                  <Button
                    fullWidth
                    type="submit"
                    disabled={
                      loading ||
                      !email.trim() ||
                      !password
                    }
                    startIcon={
                      loading ? null : <Login />
                    }
                    sx={{
                      mt: 3,
                      py: 1.8,
                      borderRadius: 1,

                      fontFamily: "'Battambang', sans-serif",
                      fontWeight: 700,
                      fontSize: 15,
                      letterSpacing: 1,

                      color: COLORS.backgroundDark,

                      background:
                        "linear-gradient(135deg, #E8C77A, #D4AF37)",

                      boxShadow:
                        "0 5px 20px rgba(212,175,55,.2)",

                      "&:hover": {
                        background:
                          "linear-gradient(135deg, #F6D982, #E8C77A)",

                        boxShadow:
                          "0 8px 25px rgba(212,175,55,.3)",
                      },

                      "&.Mui-disabled": {
                        color: "rgba(26,9,17,.5)",
                        background: "#9A8150",
                      },
                    }}
                  >
                    {loading ? (
                      <CircularProgress
                        size={24}
                        sx={{
                          color: COLORS.backgroundDark,
                        }}
                      />
                    ) : (
                      "LOGIN"
                    )}
                  </Button>
                </Box>

                {/* FOOTER */}

                <Box sx={{ mt: 4 }}>
                  <FloralOrnament
                    size={40}
                    opacity={0.65}
                  />

                  <Typography
                    sx={{
                      mt: 1,
                      fontFamily: "'Great Vibes', cursive",
                      fontSize: 27,
                      color: COLORS.secondary,
                    }}
                  >
                    Royal Khmer Elegance
                  </Typography>

                  <Typography
                    sx={{
                      mt: 1,
                      fontSize: 11,
                      color: COLORS.muted,
                    }}
                  >
                    Khmer Royal Floral 3D Wedding Management System
                  </Typography>
                </Box>
              </Box>
            </Card>
          </motion.div>
        </Box>
      </Box>
    </Box>
  );
}
