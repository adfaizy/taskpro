import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Alert, Box, Button, TextField } from "@mui/material";
import { useAuth } from "../../contexts/AuthContext";
import AuthCard from "../../components/AuthCard";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { signIn, resetPassword, userProfile, isAdmin } = useAuth();
  const router = useRouter();

  // Once signed in, go to the right dashboard.
  useEffect(() => {
    if (userProfile) router.replace(isAdmin() ? "/admin/dashboard" : "/user/dashboard");
  }, [userProfile, isAdmin, router]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setSubmitting(true);
    try {
      await signIn(email, password);
    } catch (err: any) {
      setError(err?.message || "Sign in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async () => {
    setError("");
    setInfo("");
    if (!email) {
      setError("Enter your email address first, then click “Forgot password?”.");
      return;
    }
    try {
      await resetPassword(email);
      setInfo("Password reset email sent. Check your inbox.");
    } catch (err: any) {
      setError(err?.message || "Could not send the reset email.");
    }
  };

  return (
    <AuthCard title="Sign In">
      <Box component="form" onSubmit={handleLogin} sx={{ display: "grid", gap: 2 }}>
        {error && <Alert severity="error">{error}</Alert>}
        {info && <Alert severity="success">{info}</Alert>}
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
          autoComplete="current-password"
        />
        <Button type="submit" variant="contained" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign In"}
        </Button>
        <Button variant="text" onClick={handleReset}>
          Forgot password?
        </Button>
        <Button variant="outlined" component={Link} href="/auth/register">
          Create Account
        </Button>
      </Box>
    </AuthCard>
  );
};

export default LoginPage;
