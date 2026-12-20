import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { collection, doc, updateDoc } from "firebase/firestore";
import Layout from "../../components/Layout";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../lib/firebase";
import { useCollection } from "../../lib/useCollection";
import { usePresence } from "../../lib/usePresence";

const UsersContent = () => {
  const { userProfile } = useAuth();
  const users = useCollection(() => collection(db, "users"), []);
  const presence = usePresence();
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [actionError, setActionError] = useState("");

  const term = search.trim().toLowerCase();
  const filteredUsers = users.data.filter((user) => {
    const matchesSearch =
      !term ||
      user.displayName?.toLowerCase().includes(term) ||
      user.email?.toLowerCase().includes(term);
    const matchesRole = filterRole === "all" || (user.role || "user") === filterRole;
    const status = user.suspended ? "suspended" : "active";
    const matchesStatus = filterStatus === "all" || status === filterStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const update = async (userId: string, changes: Record<string, unknown>) => {
    setActionError("");
    try {
      await updateDoc(doc(db, "users", userId), changes);
    } catch (error: any) {
      setActionError(error?.message || "Update failed.");
    }
  };

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4">User Management</Typography>
        <Typography color="text.secondary">Total users: {users.data.length}</Typography>
      </Box>

      {(users.error || actionError) && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {users.error || actionError}
        </Alert>
      )}

      <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap" }}>
        <TextField
          size="small"
          label="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ minWidth: 260 }}
        />
        <TextField select size="small" label="Role" value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
          <MenuItem value="all">All roles</MenuItem>
          <MenuItem value="user">User</MenuItem>
          <MenuItem value="admin">Admin</MenuItem>
        </TextField>
        <TextField
          select
          size="small"
          label="Status"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <MenuItem value="all">All statuses</MenuItem>
          <MenuItem value="active">Active</MenuItem>
          <MenuItem value="suspended">Suspended</MenuItem>
        </TextField>
      </Box>

      <Card sx={{ p: 2 }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Online</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredUsers.map((user) => {
                const isSelf = user.id === userProfile?.uid;
                const role = user.role || "user";
                return (
                  <TableRow key={user.id} hover>
                    <TableCell>{user.displayName || "—"}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Chip label={role} color={role === "admin" ? "primary" : "default"} size="small" />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={presence[user.id]?.online ? "Online" : "Offline"}
                        color={presence[user.id]?.online ? "success" : "default"}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={user.suspended ? "Suspended" : "Active"}
                        color={user.suspended ? "error" : "success"}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                      <Button
                        size="small"
                        variant="outlined"
                        disabled={isSelf}
                        onClick={() => update(user.id, { role: role === "admin" ? "user" : "admin" })}
                        sx={{ mr: 1 }}
                      >
                        {role === "admin" ? "Make user" : "Make admin"}
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color={user.suspended ? "success" : "error"}
                        disabled={isSelf}
                        onClick={() => update(user.id, { suspended: !user.suspended })}
                      >
                        {user.suspended ? "Unsuspend" : "Suspend"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filteredUsers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ color: "text.secondary", py: 3 }}>
                    No users found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </>
  );
};

const UsersManagement = () => (
  <Layout adminOnly>
    <UsersContent />
  </Layout>
);

export default UsersManagement;
