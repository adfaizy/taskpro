import { Box, Card, Text, Button } from "@mui/material";
import { useAuth } from "../contexts/AuthContext";

const HomePage = () => {
  const { userProfile } = useAuth();

  return (
    <Box sx={{ px: 2, pb: 2, pt: 50, minHeight: "100vh", backgroundColor: "#f5f5f5" }}>
      <Card sx={{ p: 3, width: "100%", maxWidth: 500, margin: "auto" }}>
        <Text variant="h4" sx={{ textAlign: "center", mb: 3 }}>
          {userProfile ? `Welcome back, ${userProfile.displayName || "User"}` : "Task Management Platform"}
        </Text>
        {userProfile ? (
          <Button variant="contained" sx={{ width: "100%", mb: 2 }} onClick={() => {
            // Navigate to user dashboard
          }}>
            Go to Dashboard
          </Button>
        ) : (
          <Box sx={{ pt: 3 }}>
            <Button variant="contained" sx={{ width: "100%", mb: 2 }}>
              <Text href="javascript:void(0)" onClick={() => {}}>
                Sign In
              </Text>
            </Button>
            <Button variant="outlined" sx={{ width: "100%" }}>
              <Text href="javascript:void(0)" onClick={() => {}}>
                Create Account
              </Text>
            </Button>
          </Box>
        )}
      </Card>
    </Box>
  );
};

export default HomePage;