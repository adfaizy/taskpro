import { useMemo } from "react";
import { Alert, Box, Card, Typography } from "@mui/material";
import { collection, deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import Layout from "../../components/Layout";
import TaskForm from "../../components/TaskForm";
import TaskTable from "../../components/TaskTable";
import { db } from "../../lib/firebase";
import { useCollection } from "../../lib/useCollection";

const TasksContent = () => {
  const tasks = useCollection(() => collection(db, "tasks"), []);
  const users = useCollection(() => collection(db, "users"), []);

  const userNames = useMemo(
    () => Object.fromEntries(users.data.map((u: any) => [u.id, u.displayName || u.email || u.id])),
    [users.data]
  );

  const handleStatusChange = async (taskId: string, status: string) => {
    try {
      await updateDoc(doc(db, "tasks", taskId), { status, updatedAt: serverTimestamp() });
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const handleDelete = async (taskId: string) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await deleteDoc(doc(db, "tasks", taskId));
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4">Task Management</Typography>
        <Typography color="text.secondary">Total tasks: {tasks.data.length}</Typography>
      </Box>

      {tasks.error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {tasks.error}
        </Alert>
      )}

      <TaskForm users={users.data} />

      <Card sx={{ p: 2 }}>
        <TaskTable
          tasks={tasks.data}
          userNames={userNames}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
        />
      </Card>
    </>
  );
};

const TasksManagement = () => (
  <Layout adminOnly>
    <TasksContent />
  </Layout>
);

export default TasksManagement;
