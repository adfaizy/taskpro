import { useAuth } from "../contexts/AuthContext";
import { Box, Card, Text, Progress, Avatar, CircularProgress } from "@mui/material";
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where, getDocs, doc, setDoc, updateDoc } from "firebase/firestore";
import { onValue, ref } from "firebase/database";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const { userProfile, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);

  // Fetch all users (admin only)
  useEffect(() => {
    if (!isAdmin()) return;

    const usersQuery = query(collection(db, "users"));
    const unsub = onSnapshot(usersQuery, (snapshot) => {
      const userList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUsers(userList);

      // Extract online user IDs from Realtime Database
      const onlineIds: string[] = [];
      userList.forEach((user) => {
        const statusRef = ref(dbRealtime, `status/${user.id}`);
        onValue(statusRef, (snap) => {
          if (snap.exists() && snap.val().online) {
            onlineIds.push(user.id);
          }
        });
      });
      setOnlineUsers(onlineIds);
    });

    return () => unsub();
  }, [isAdmin]);

  // Fetch all tasks
  useEffect(() => {
    const tasksQuery = query(collection(db, "tasks"));
    const unsub = onSnapshot(tasksQuery, (snapshot) => {
      const taskList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setTasks(taskList);
    });

    return () => unsub();
  }, []);

  // Fetch all payments
  useEffect(() => {
    const paymentsQuery = query(collection(db, "payments"));
    const unsub = onSnapshot(paymentsQuery, (snapshot) => {
      const paymentList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setPayments(paymentList);
    });

    return () => unsub();
  }, []);

  // Real-time online status from Realtime Database
  useEffect(() => {
    const statusRef = ref(dbRealtime, "userStatus");
    onValue(statusRef, (snap) => {
      if (snap.exists()) {
        const statusData = snap.val();
        setOnlineUsers(Object.keys(statusData).filter(
          (uid: string) => statusData[uid].online === true
        ));
      }
    });
  }, []);

  const handleUserSuspend = async (userId: string) => {
    await updateDoc(doc(db, "users", userId), { suspended: true });
  };

  const handleUserUnsuspend = async (userId: string) => {
    await updateDoc(doc(db, "users", userId), { suspended: false });
  };

  return (
    <Box sx={{ padding: 2, mx: "auto" }}>
      <Box sx={{ mb: 3 }}>
        <Text variant="h4" sx={{ mb: 2 }}>
          Admin Dashboard
        </Text>
        <Text sx={{ color: "gray" }}>Welcome, {userProfile?.email || "Admin"}</Text>
      </Box>

      {/* Users Section */}
      <Card sx={{ mb: 3, p: 2 }}>
        <Text variant="h6">Users Management</Text>
        <Box sx={{ pt: 1 }}>
          <Box display="flex" justifyContent="space-between" mb={1}>
            <Text>Total Users: {users.length}</Text>
            <Text>Online: {onlineUsers.length}</Text>
          </Box>
          {users.map((user) => (
            <Box key={user.id} sx={{ pt: 1, display: "flex", justifyContent: "space-between" }}>
              <Box sx={{ flexGrow: 1 }}>
                <Text>{user.displayName || user.email}</Text>
                <Text sx={{ fontSize: 12, color: "gray" }}>{user.role}</Text>
              </Box>
              {user.role === "user" ? (
                <>
                  <Button
                    variant="outlined"
                    sx={{ mr: 1 }}
                    onClick={() => handleUserSuspend(user.id)}
                  >
                    Suspend
                  </Button>
                  <Button
                    variant="outlined"
                    sx={{ mr: 1 }}
                    onClick={() => handleUserUnsuspend(user.id)}
                  >
                    Unsuspend
                  </Button>
                </>
              ) : (
                <Text sx={{ color: "gray", fontSize: 12 }}>—</Text>
              )}
            </Box>
          ))}
        </Box>
      </Card>

      {/* Tasks Section */}
      <Card sx={{ mb: 3, p: 2 }}>
        <Text variant="h6">Tasks Overview</Text>
        <Box sx={{ pt: 1 }}>
          <Box display="flex" justifyContent="space-between" mb={1}>
            <Text>Total Tasks: {tasks.length}</Text>
          </Box>
          {tasks.map((task) => (
            <Box
              key={task.id}
              sx={{ pt: 1, borderBottom: "1px solid #eee", pb: 1 }}
            >
              <Text>{task.title}</Text>
              <Text sx={{ fontSize: 12, color: "gray" }}>
                {task.status} | {task.priority}
              </Text>
            </Box>
          ))}
        </Box>
      </Card>

      {/* Payments Section */}
      <Card sx={{ mb: 3, p: 2 }}>
        <Text variant="h6">Payments Overview</Text>
        <Box sx={{ pt: 1 }}>
          <Box display="flex" justifyContent="space-between" mb={1}>
            <Text>Total Payments: {payments.length}</Text>
          </Box>
          {payments.map((payment) => (
            <Box
              key={payment.id}
              sx={{ pt: 1, borderBottom: "1px solid #eee", pb: 1 }}
            >
              <Text>{payment.type}: {payment.amount}</Text>
              <Text sx={{ fontSize: 12, color: "gray" }}>{payment.status}</Text>
            </Box>
          ))}
        </Box>
      </Card>

      {/* Online Users Section */}
      <Card sx={{ mb: 3, p: 2 }}>
        <Text variant="h6">Online Users & Admins</Text>
        <Box sx={{ pt: 1 }}>
          {onlineUsers.map((uid) => (
            <Box
              key={uid}
              sx={{ pt: 1, display: "flex", alignItems: "center", mb: 1 }}
            >
              <CircularProgress size={8} />
              <Text sx={{ ml: 1 }}>{uid.substring(0, 8)}...</Text>
            </Box>
          ))}
        </Box>
      </Card>
    </Box>
  );
};

export default Dashboard;