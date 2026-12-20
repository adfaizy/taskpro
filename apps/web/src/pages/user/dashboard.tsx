import { useAuth } from "../contexts/AuthContext";
import { Box, Card, Text, Button, Table, TableRow, TableChip } from "@mui/material";
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../lib/firebase";

const UserDashboard = () => {
  const { userProfile, isAdmin } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [myTasks, setMyTasks] = useState<any[]>([]);

  // Fetch all tasks visible to user
  useEffect(() => {
    if (!userProfile) return;

    // Fetch tasks assigned to this user or owned by them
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
    <Box sx={{ px: 2, pb: 2 }}>
      <Box sx={{ mb: 3 }}>
        <Text variant="h5">My Tasks</Text>
        {userProfile ? (
          <Box>
            <Text>My assigned tasks: {tasks.length}</Text>
            <Text>My created tasks: {myTasks.length}</Text>
          </Box>
        ) : (
          <Text sx={{ color: "error" }}>Please log in</Text>
        )}
      </Box>

      <Card sx={{ p: 2 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Assigned To</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Priority</TableCell>
              <TableCell>Due Date</TableCell>
            </TableRow>
          </TableHead>
          {tasks.map((task) => (
            <TableRow key={task.id}>
              <TableCell>{task.title}</TableCell>
              <TableCell>{task.assignedTo ? "User" : "Unassigned"}</TableCell>
              <Text variant="body1">{task.status}</Text>
              <Chip label={task.priority} size="small" />
              <TableCell>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}</TableCell>
            </TableRow>
          ))}
          {tasks.length === 0 && <TableRow><TableCell colSpan={6}>No tasks found</TableCell></TableRow>}
        </Table>
      </Card>

      <Card sx={{ p: 2, mt: 3 }}>
        <Text variant="h6">My Created Tasks</Text>
        {myTasks.length > 0 ? (
          {myTasks.map((task) => (
            <TableRow key={task.id}>
              <TableCell>{task.title}</TableCell>
              <TableCell>{task.assignedTo ? "Assigned to user" : "Unassigned"}</TableCell>
              <Text variant="body1">{task.status}</Text>
              <Chip label={task.priority} size="small" />
              <TableCell>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}</TableCell>
            </TableRow>
          ))} : (
            <Text>No tasks created yet</Text>
          )}
        </Box>
      </Card>
    </Box>
  );
};

export default UserDashboard;