import { Alert, Avatar, Box, Card, Chip, List, ListItem, ListItemAvatar, ListItemText, Typography } from "@mui/material";
import { collection } from "firebase/firestore";
import Layout from "../../components/Layout";
import StatCard from "../../components/StatCard";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../lib/firebase";
import { formatDate, statusColor } from "../../lib/format";
import { useCollection } from "../../lib/useCollection";
import { usePresence } from "../../lib/usePresence";

const DashboardContent = () => {
  const { userProfile } = useAuth();
  const users = useCollection(() => collection(db, "users"), []);
  const tasks = useCollection(() => collection(db, "tasks"), []);
  const payments = useCollection(() => collection(db, "payments"), []);
  const presence = usePresence();

  const onlineUsers = users.data.filter((u) => presence[u.id]?.online);
  const countStatus = (s: string) => tasks.data.filter((t) => (t.status || "pending") === s).length;
  const pendingPayments = payments.data.filter((p) => p.status === "pending").length;
  const error = users.error || tasks.error || payments.error;

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4">Admin Dashboard</Typography>
        <Typography color="text.secondary">Welcome, {userProfile?.displayName || userProfile?.email || "Admin"}</Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" }, mb: 3 }}>
        <StatCard label="Users" value={users.data.length} />
        <StatCard label="Online now" value={onlineUsers.length} />
        <StatCard label="Tasks" value={tasks.data.length} />
        <StatCard label="Pending payments" value={pendingPayments} />
      </Box>

      <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" } }}>
        <Card sx={{ p: 2 }}>
          <Typography variant="h6">Tasks Overview</Typography>
          <Box sx={{ display: "flex", gap: 1, my: 1, flexWrap: "wrap" }}>
            <Chip label={`Pending: ${countStatus("pending")}`} color="warning" size="small" />
            <Chip label={`In progress: ${countStatus("in-progress")}`} color="info" size="small" />
            <Chip label={`Completed: ${countStatus("completed")}`} color="success" size="small" />
          </Box>
          <List dense>
            {tasks.data.slice(0, 8).map((task) => (
              <ListItem key={task.id} divider>
                <ListItemText primary={task.title} secondary={`${task.status || "pending"} · ${task.priority || "—"}`} />
              </ListItem>
            ))}
            {tasks.data.length === 0 && <Typography color="text.secondary">No tasks yet</Typography>}
          </List>
        </Card>

        <Card sx={{ p: 2 }}>
          <Typography variant="h6">Users &amp; Online Status</Typography>
          <List dense>
            {users.data.map((user) => {
              const p = presence[user.id];
              return (
                <ListItem key={user.id} divider>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: p?.online ? "success.main" : "grey.400" }}>
                      {(user.displayName || user.email || "?").charAt(0).toUpperCase()}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={`${user.displayName || user.email}${user.role === "admin" ? " (admin)" : ""}`}
                    secondary={p?.online ? "Online" : p?.lastSeen ? `Last seen ${formatDate(p.lastSeen)}` : "Offline"}
                  />
                  {user.suspended && <Chip label="Suspended" color="error" size="small" />}
                </ListItem>
              );
            })}
          </List>
        </Card>

        <Card sx={{ p: 2, gridColumn: { md: "1 / -1" } }}>
          <Typography variant="h6">Recent Payments</Typography>
          <List dense>
            {payments.data.slice(0, 8).map((payment) => (
              <ListItem key={payment.id} divider>
                <ListItemText primary={`${payment.type}: ${payment.amount}`} secondary={formatDate(payment.createdAt)} />
                <Chip label={payment.status} color={statusColor(payment.status)} size="small" />
              </ListItem>
            ))}
            {payments.data.length === 0 && <Typography color="text.secondary">No payments yet</Typography>}
          </List>
        </Card>
      </Box>
    </>
  );
};

const Dashboard = () => (
  <Layout adminOnly>
    <DashboardContent />
  </Layout>
);

export default Dashboard;
