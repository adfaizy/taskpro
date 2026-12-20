import { ReactNode, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { AppBar, Toolbar, Box, Button, Typography, CircularProgress } from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import { useAuth } from "../contexts/AuthContext";

interface LayoutProps {
  children: ReactNode;
  /** Only admins may see this page. */
  adminOnly?: boolean;
}

const adminLinks = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/tasks", label: "Tasks" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/chat", label: "Chat" },
];

/**
 * Page shell for signed-in pages: top bar, navigation, and access control.
 * Visitors who are not signed in go to the login page; non-admins are kept out of admin pages.
 */
const Layout = ({ children, adminOnly = false }: LayoutProps) => {
  const { userProfile, loading, isAdmin, signOut } = useAuth();
  const router = useRouter();

  const allowed = Boolean(userProfile) && (!adminOnly || isAdmin());

  useEffect(() => {
    if (loading) return;
    if (!userProfile) {
      router.replace("/auth/login");
    } else if (adminOnly && !isAdmin()) {
      router.replace("/user/dashboard");
    }
  }, [loading, userProfile, adminOnly, isAdmin, router]);

  const handleSignOut = async () => {
    await signOut();
    router.push("/auth/login");
  };

  if (loading || !allowed) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", pt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh" }}>
      <AppBar position="sticky">
        <Toolbar sx={{ gap: 1, flexWrap: "wrap" }}>
          <Typography variant="h6" component={Link} href="/" sx={{ color: "inherit", textDecoration: "none", mr: 2 }}>
            TaskPro
          </Typography>
          <Box sx={{ flexGrow: 1, display: "flex", gap: 0.5, flexWrap: "wrap" }}>
            {isAdmin() ? (
              adminLinks.map((link) => (
                <Button
                  key={link.href}
                  color="inherit"
                  component={Link}
                  href={link.href}
                  sx={{ fontWeight: router.pathname === link.href ? 700 : 400 }}
                >
                  {link.label}
                </Button>
              ))
            ) : (
              <Button color="inherit" component={Link} href="/user/dashboard">
                My Tasks
              </Button>
            )}
          </Box>
          <Typography variant="body2" sx={{ mr: 1, display: { xs: "none", sm: "block" } }}>
            {userProfile?.displayName || userProfile?.email}
          </Typography>
          <Button color="inherit" onClick={handleSignOut} startIcon={<LogoutIcon />}>
            Sign Out
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: "auto" }}>{children}</Box>
    </Box>
  );
};

export default Layout;
