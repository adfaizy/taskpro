import { useAuth } from "../contexts/AuthContext";
import { Box, Card, Text, Button, Table, TableRow, TableCell, Select, MenuItem } from "@mui/material";
import { useState, useEffect } from "react";
import { collection, onSnapshot, query, where, doc, addDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../lib/firebase";

const TasksManagement = () => {
  const { userProfile } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    status: "pending",
    priority: "medium",
    assignedTo: "",
    dueDate: "",
    ownerId: userProfile?.uid,
  });
  const [editingTask, setEditingTask] = useState<string | null>(null);

  // Fetch tasks
  useEffect(() => {
    const tasksRef = collection(db, "tasks");
    const unsub = onSnapshot(tasksRef, (snapshot) => {
      const taskList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setTasks(taskList);
    });

    return () => unsub();
  }, []);

  const handleCreateTask = async () => {
    try {
      await addDoc(collection(db, "tasks"), newTask);
      setNewTask({
        title: "",
        description: "",
        status: "pending",
        priority: "medium",
        assignedTo: "",
        dueDate: "",
        ownerId: userProfile?.uid,
      });
    } catch (error) {
      console.error("Error creating task:", error);
    }
  };

  const handleUpdateTask = async (taskId: string, updates: any) => {
    try {
      await updateDoc(doc(db, "tasks", taskId), updates);
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteDoc(doc(db, "tasks", taskId));
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  return (
    <Box sx={{ px: 2, pb: 2 }}>
      <Box sx={{ mb: 3 }}>
        <Text variant="h5">Task Management</Text>
        {userProfile?.role === "admin" ? (
          <>
            <Box sx={{ pt: 1, mb: 2 }}>
              <Button variant="contained" onClick={() => console.log("Add task")}>
                Create Task
              </Button>
            </Box>
          </>
        ) : (
          <Text sx={{ color: "error" }}>Access denied</Text>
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
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          {tasks.map((task) => (
            <TableRow key={task.id}>
              <TableCell>{task.title}</TableCell>
              <TableCell>{task.assignedTo ? "User " + task.assignedTo.substring(0, 8) : "Unassigned"}</TableCell>
              <Text variant="body1">{task.status}</Text>
              <Chip label={task.priority} size="small" />
              <TableCell>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}</TableCell>
              <TableCell>
                <Button variant="outlined" size="small">Edit</Button>
                <Button variant="outlined" size="small" color="error" onClick={() => handleDeleteTask(task.id)}>
                  Delete
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {tasks.length === 0 && <TableRow><TableCell colSpan={6}>No tasks found</TableCell></TableRow>}
        </Table>
      </Card>
    </Box>
  );
};

export default TasksManagement;