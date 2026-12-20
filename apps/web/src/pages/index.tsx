import Link from "next/link";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { useAuth } from "../contexts/AuthContext";
import AuthCard from "../components/AuthCard";

const HomePage = () => {
  const { userProfile, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", pt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <AuthCard title={userProfile ? `Welcome back, ${userProfile.displayName || "User"}` : "Task Management Platform"}>
      {userProfile ? (
        <Button
          variant="contained"
          fullWidth
          component={Link}
          href={isAdmin() ? "/admin/dashboard" : "/user/dashboard"}
        >
          Go to Dashboard
        </Button>
      ) : (
        <Box sx={{ display: "grid", gap: 2 }}>
          <Typography color="text.secondary" sx={{ textAlign: "center" }}>
            Create, assign and track tasks with your team.
          </Typography>
          <Button variant="contained" fullWidth component={Link} href="/auth/login">
            Sign In
          </Button>
          <Button variant="outlined" fullWidth component={Link} href="/auth/register">
            Create Account
          </Button>
        </Box>
      )}
    </AuthCard>
  );
};

export default HomePage;
