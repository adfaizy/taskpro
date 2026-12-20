import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Alert, Box, Button, TextField } from "@mui/material";
import { useAuth } from "../../contexts/AuthContext";
import AuthCard from "../../components/AuthCard";

const RegisterPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { signUp, userProfile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (userProfile) router.replace("/user/dashboard");
  }, [userProfile, router]);

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setSubmitting(true);
    try {
      await signUp(email, password, displayName.trim());
    } catch (err: any) {
      setError(err?.message || "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard title="Create Account">
      <Box component="form" onSubmit={handleRegister} sx={{ display: "grid", gap: 2 }}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Display Name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="new-password"
          helperText="At least 6 characters"
        />
        <Button type="submit" variant="contained" disabled={submitting}>
          {submitting ? "Creating account..." : "Register"}
        </Button>
        <Button variant="outlined" component={Link} href="/auth/login">
          Already have an account? Sign in
        </Button>
      </Box>
    </AuthCard>
  );
};

export default RegisterPage;
