import "../styles/globals.css";
import type { AppProps } from "next/app";
import Head from "next/head";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { AuthProvider } from "../contexts/AuthContext";
import SetupBanner from "../components/SetupBanner";

const theme = createTheme({
  palette: {
    primary: { main: "#1a73e8" },
    secondary: { main: "#34a853" },
    error: { main: "#ea4335" },
    warning: { main: "#fbbc05" },
    background: { default: "#f5f5f5" },
  },
});

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Head>
        <title>TaskPro – Task Management Platform</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <AuthProvider>
        <SetupBanner />
        <Component {...pageProps} />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default MyApp;
