import React, { useState } from "react";
import { Box, Card, Text, InputBase, Button } from "@mui/material";
import { useAuth } from "../contexts/AuthContext";

const LoginScreen = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { signIn } = useAuth();

  const handleLogin = async () => {
    const success = await signIn(email, password);
    if (success) {
      // Navigation will be handled by the navigator
    }
  };

  return (
    <Box sx={{ px: 2, pb: 2, pt: 50 }}>
      <Card sx={{ p: 3, width: "100%", maxWidth: 400 }}>
        <Text variant="h6" sx={{ textAlign: "center", mb: 3 }}>Sign In</Text>
        <InputBase
          placeholder="Email"
          value={email}
          onChange={(e: any) => setEmail(e.target.value)}
          sx={{ mb: 2, width: "100%" }}
        />
        <InputBase
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e: any) => setPassword(e.target.value)}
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

export default LoginScreen;