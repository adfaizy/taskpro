import { useAuth } from "../contexts/AuthContext";
import { Box, Card, Text, Button, Table, TableRow, TableCell, Chip } from "@mui/material";
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../lib/firebase";

const DashboardScreen = () => {
  const { userProfile, isAdmin } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [myTasks, setMyTasks] = useState<any[]>([]);

  // Fetch tasks
  useEffect(() => {
    if (!userProfile) return;

    const tasksQuery = query(collection(db, "tasks"), where("assignedTo", "==", userProfile.uid));
    const ownedQuery = query(collection(db, "tasks"), where("ownerId", "==", userProfile.uid));

    const unsub1 = onSnapshot(tasksQuery, (snapshot) => {
      const taskList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setTasks(taskList);
    });

    const unsub2 = onSnapshot(ownedQuery, (snapshot) => {
      const ownedList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMyTasks(ownedList);
    });

    return () => {
      unsub1();
      unsub2();
    };
  }, [userProfile]);

  return (
    <Box sx={{ px: 2, pb: 2, backgroundColor: "#f5f5f5" }}>
      <Box sx={{ mb: 3 }}>
        <Text variant="h5">Task Management</Text>
        {userProfile ? (
          <Box>
            <Text>My assigned tasks: {tasks.length}</Text>
            <Text>My created tasks: {myTasks.length}</Text>
          </Box>
        ) : (
          <Text sx={{ color: "error" }}>Please log in</Text>
        )}
      </Box>

      <Card sx={{ p: 2, mb: 3 }}>
        <Text variant="h6">Assigned Tasks</Text>
        {tasks.map((task) => (
          <Card key={task.id} sx={{ p: 1, mb: 1 }}>
            <Text variant="body1">{task.title}</Text>
            <Text sx={{ fontSize: 12, color: "gray" }}>
              Status: {task.status} | Priority: {task.priority}
            </Text>
            <Text>{task.dueDate ? `Due: ${new Date(task.dueDate).toLocaleDateString()}` : "No due date"}</Text>
          </Card>
        ))}
        {tasks.length === 0 && <Text>No assigned tasks</Text>}
      </Card>

      <Card sx={{ p: 2, mb: 3 }}>
        <Text variant="h6">My Created Tasks</Text>
        {myTasks.length > 0 ? (
          {myTasks.map((task) => (
            <Card key={task.id} sx={{ p: 1, mb: 1 }}>
              <Text variant="body1">{task.title}</Text>
              <Text sx={{ fontSize: 12, color: "gray" }}>
                Status: {task.status} | Priority: {task.priority}
              </Text>
              <Text>{task.dueDate ? `Due: ${new Date(task.dueDate).toLocaleDateString()}` : "No due date"}</Text>
            </Card>
          ))} : (
            <Text>No tasks created yet</Text>
          )}
        </Card>
      </Card>
    </Box>
  );
};

export default DashboardScreen;