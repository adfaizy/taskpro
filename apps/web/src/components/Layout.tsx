import { useAuth } from "../contexts/AuthContext";
import { MenuItem, AppBar, Toolbar, Box, CssBaseline, Button } from "@mui/material";
import { IconButton } from "@mui/material";
import { LogoutIcon, MenuIcon } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  // Check if user is not admin and try to access admin panel
  useEffect(() => {
    if (!isAdmin() && window.location.pathname.startsWith("/admin")) {
      navigate("/");
    }
  }, [isAdmin, navigate]);

  return (
    <div style={{ minHeight: "100vh" }}>
      <AppBar position="fixed" style={{ zIndex: 1000, backgroundColor: "#1a73e8" }}>
        <Toolbar>
          <Box sx={{ flexGrow: 1 }}>
            <h1 style={{ color: "white", margin: 0 }}>Task Management Platform</h1>
          </Box>
          <Box>
            {isAdmin() ? (
              <>
                <Button color="inherit" href="/admin/dashboard">
                  Admin Panel
                </Button>
                <IconButton onClick={signOut} color="inherit">
                  <LogoutIcon /> Sign Out
                </IconButton>
              </>
            ) : (
              <Button color="inherit" onClick={signOut}>
                Sign Out
              </Button>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Box pt={6} pb={4} pl={4} pr={4}>
        {children}
      </Box>
    </div>
  );
};

export default Layout;