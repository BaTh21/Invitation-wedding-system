
import React from "react";
import { Box, Typography, Button } from "@mui/material";
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: "#f8f5f0",
        textAlign: "center",
        p: 3,
      }}
    >
      <Typography variant="h3" color="#6d343b" fontWeight="bold">
        Khmer Wedding
      </Typography>

      <Typography mt={2} color="text.secondary">
        Traditional Cambodian Wedding Invitation
      </Typography>

      <Button
        component={Link}
        to="/admin/login"
        variant="contained"
        sx={{ mt: 4, bgcolor: "#8b5e3c" }}
      >
        Admin Login
      </Button>
    </Box>
  );
}
