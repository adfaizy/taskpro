import React, { useState } from "react";
import { Box, Card, Text, InputBase, Button } from "@mui/material";
import { useAuth } from "../contexts/AuthContext";

const RegisterScreen = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const { signUp } = useAuth();

  const handleRegister = async () => {
    const success = await signUp(email, password, displayName);
    if (success) {
      // Navigation handled by navigator
    }
  };

  return (
    <Box sx={{ px: 2, pb: 2, pt: 50 }}>
      <Card sx={{ p: 3, width: "100%", maxWidth: 400 }}>
        <Text variant="h6" sx={{ textAlign: "center", mb: 3 }}>Create Account</Text>
        <InputBase
          placeholder="Display Name"
          value={displayName}
          onChange={(e: any) => setDisplayName(e.target.value)}
          sx={{ mb: 2, width: "100%" }}
        />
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

export default RegisterScreen;