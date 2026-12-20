import { Alert, Box, Card, Typography } from "@mui/material";
import { collection, doc, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import Layout from "../../components/Layout";
import TaskForm from "../../components/TaskForm";
import TaskTable from "../../components/TaskTable";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../lib/firebase";
import { useCollection } from "../../lib/useCollection";

const UserDashboardContent = () => {
  const { userProfile } = useAuth();
  const uid = userProfile?.uid;

  const assigned = useCollection(
    () => (uid ? query(collection(db, "tasks"), where("assignedTo", "==", uid)) : null),
    [uid]
  );
  const created = useCollection(
    () => (uid ? query(collection(db, "tasks"), where("ownerId", "==", uid)) : null),
    [uid]
  );

  const handleStatusChange = async (taskId: string, status: string) => {
    try {
      await updateDoc(doc(db, "tasks", taskId), { status, updatedAt: serverTimestamp() });
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const names = uid ? { [uid]: "Me" } : {};
  const error = assigned.error || created.error;

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4">My Tasks</Typography>
        <Typography color="text.secondary">
          Assigned to me: {assigned.data.length} · Created by me: {created.data.length}
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <TaskForm />

      <Card sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          Assigned to Me
        </Typography>
        <TaskTable tasks={assigned.data} userNames={names} onStatusChange={handleStatusChange} />
      </Card>

      <Card sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          Created by Me
        </Typography>
        <TaskTable
          tasks={created.data}
          userNames={names}
          onStatusChange={handleStatusChange}
          emptyText="No tasks created yet"
        />
      </Card>
    </>
  );
};

const UserDashboard = () => (
  <Layout>
    <UserDashboardContent />
  </Layout>
);

export default UserDashboard;
