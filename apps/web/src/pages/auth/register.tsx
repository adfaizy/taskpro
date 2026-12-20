import { Box, Card, Text, InputBase, Button } from "@mui/material";
import { useAuth } from "../contexts/AuthContext";

const RegisterPage = () => {
  const [email, setEmail] = "";
  const [password, setPassword] = "";
  const [displayName, setDisplayName] = "";
  const { signUp } = useAuth();

  const handleRegister = async () => {
    await signUp(email, password, displayName);
  };

  return (
    <Box sx={{ px: 2, pb: 2, pt: 50, minHeight: "100vh" }}>
      <Card sx={{ p: 3, width: "100%", maxWidth: 400, margin: "auto" }}>
        <Text variant="h6" sx={{ textAlign: "center", mb: 3 }}>Create Account</Text>
        <InputBase
          placeholder="Display Name"
          sx={{ mb: 2, width: "100%" }}
        />
        <InputBase
          placeholder="Email"
          sx={{ mb: 2, width: "100%" }}
        />
        <InputBase
          placeholder="Password"
          type="password"
          sx={{ mb: 3, width: "100%" }}
        />
        <Button variant="contained" onClick={handleRegister} sx={{ width: "100%", mb: 2 }}>
          Register
        </Button>
        <Button variant="outlined" sx={{ width: "100%" }}>
          <Text href="javascript:void(0)" onClick={() => {}}>
            Already have an account? Sign in
          </Text>
        </Button>
      </Card>
    </Box>
  );
};

export default RegisterPage;