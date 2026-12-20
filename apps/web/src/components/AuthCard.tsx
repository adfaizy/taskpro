import { ReactNode } from "react";
import { Box, Card, Typography } from "@mui/material";

/** Centered card used by the home, login and register pages. */
const AuthCard = ({ title, children }: { title: string; children: ReactNode }) => (
  <Box sx={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", p: 2 }}>
    <Card sx={{ p: 4, width: "100%", maxWidth: 420 }}>
      <Typography variant="h5" sx={{ textAlign: "center", mb: 3 }}>
        {title}
      </Typography>
      {children}
    </Card>
  </Box>
);

export default AuthCard;
