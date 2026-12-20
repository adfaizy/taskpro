import { useState, FormEvent } from "react";
import { Box, Card, Typography, TextField, Button, MenuItem, Alert } from "@mui/material";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import { db } from "../lib/firebase";

export interface AssignableUser {
  id: string;
  displayName?: string | null;
  email?: string | null;
}

interface TaskFormProps {
  onTaskCreated?: () => void;
  /** Users the task can be assigned to. When omitted, the task is assigned to its creator. */
  users?: AssignableUser[];
}

const emptyTask = {
  title: "",
  description: "",
  status: "pending",
  priority: "medium",
  assignedTo: "",
  dueDate: "",
};

const TaskForm = ({ onTaskCreated, users }: TaskFormProps) => {
  const { userProfile } = useAuth();
  const [formData, setFormData] = useState(emptyTask);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!userProfile || !formData.title.trim()) return;

    setSaving(true);
    setError("");
    try {
      await addDoc(collection(db, "tasks"), {
        ...formData,
        title: formData.title.trim(),
        assignedTo: formData.assignedTo || userProfile.uid,
        ownerId: userProfile.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setFormData(emptyTask);
      onTaskCreated?.();
    } catch (err: any) {
      console.error("Error creating task:", err);
      setError(err?.message || "Could not create the task.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Create New Task
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <Box component="form" onSubmit={handleSubmit} sx={{ display: "grid", gap: 2 }}>
        <TextField label="Title" name="title" value={formData.title} onChange={handleChange} required fullWidth />
        <TextField
          label="Description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          multiline
          rows={3}
          fullWidth
        />
        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" } }}>
          <TextField select label="Priority" name="priority" value={formData.priority} onChange={handleChange}>
            <MenuItem value="low">Low</MenuItem>
            <MenuItem value="medium">Medium</MenuItem>
            <MenuItem value="high">High</MenuItem>
          </TextField>
          {users ? (
            <TextField select label="Assign To" name="assignedTo" value={formData.assignedTo} onChange={handleChange}>
              <MenuItem value="">Myself</MenuItem>
              {users.map((u) => (
                <MenuItem key={u.id} value={u.id}>
                  {u.displayName || u.email || u.id}
                </MenuItem>
              ))}
            </TextField>
          ) : (
            <TextField select label="Status" name="status" value={formData.status} onChange={handleChange}>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="in-progress">In progress</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
            </TextField>
          )}
          <TextField
            label="Due Date"
            name="dueDate"
            type="date"
            value={formData.dueDate}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
          />
        </Box>
        <Button type="submit" variant="contained" disabled={saving}>
          {saving ? "Creating..." : "Create Task"}
        </Button>
      </Box>
    </Card>
  );
};

export default TaskForm;
