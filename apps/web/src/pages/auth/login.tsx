import { Box, Card, Text, InputBase, Button } from "@mui/material";
import { useAuth } from "../contexts/AuthContext";

const LoginPage = () => {
  const [email, setEmail] = "";
  const [password, setPassword] = "";
  const { signIn } = useAuth();

  const handleLogin = async () => {
    await signIn(email, password);
  };

  return (
    <Box sx={{ px: 2, pb: 2, pt: 50, minHeight: "100vh" }}>
      <Card sx={{ p: 3, width: "100%", maxWidth: 400, margin: "auto" }}>
        <Text variant="h6" sx={{ textAlign: "center", mb: 3 }}>Sign In</Text>
        <InputBase
          placeholder="Email"
          sx={{ mb: 2, width: "100%" }}
        />
        <InputBase
          placeholder="Password"
          type="password"
          sx={{ mb: 3, width: "100%" }}
        />
        <Button variant="contained" onClick={handleLogin} sx={{ width: "100%", mb: 2 }}>
          Sign In
        </Button>
        <Button variant="outlined" sx={{ width: "100%" }}>
          <Text href="javascript:void(0)" onClick={() => {}}>
            Forgot Password?
          </Text>
        </Button>
        <Button variant="outlined" sx={{ width: "100%", mt: 2, color: "primary" }}>
          <Text href="javascript:void(0)" onClick={() => {}}>
            Create Account
          </Text>
        </Button>
      </Card>
    </Box>
  );
};

export default LoginPage;