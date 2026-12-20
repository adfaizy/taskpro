import { Alert } from "@mui/material";
import { useAuth } from "../contexts/AuthContext";

/** Shown when the FIREBASE_* settings are missing from .env. */
const SetupBanner = () => {
  const { configured } = useAuth();
  if (configured) return null;

  return (
    <Alert severity="warning" sx={{ borderRadius: 0 }}>
      Firebase is not configured, so sign-in and data are disabled. Copy <code>.env.example</code> to{" "}
      <code>.env</code> at the project root, fill in your Firebase settings, and restart <code>npm run dev</code>.
    </Alert>
  );
};

export default SetupBanner;
