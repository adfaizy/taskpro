import { useState } from "react";
import { Box, Card, Text, Input, Button } from "@mui-material";
import { useAuth } from "../contexts/AuthContext";
import { addDoc, collection } from "firebase/firestore";
import { db } from "../lib/firebase";

interface TaskFormProps {
  onTaskCreated: (task: any) => void;
}

const TaskForm = ({ onTaskCreated }: TaskFormProps) => {
  const { userProfile } = useAuth();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "pending",
    priority: "medium",
    assignedTo: "",
    dueDate: "",
  });

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!userProfile) return;

    try {
      await addDoc(collection(db, "tasks"), {
        ...formData,
        ownerId: userProfile.uid,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      setFormData({
        title: "",
        description: "",
        status: "pending",
        priority: "medium",
        assignedTo: "",
        dueDate: "",
      });
      onTaskCreated();
    } catch (error) {
      console.error("Error creating task:", error);
    }
  };

  return (
    <Card sx={{ p: 2, mb: 2, width: "100%", maxWidth: 600 }}>
      <Text variant="h5">Create New Task</Text>
      <form onSubmit={handleSubmit}>
        <Box sx={{ pt: 1, mb: 2 }}>
          <Input
            label="Title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            sx={{ mb: 1, width: "100%" }}
          />
          <Input
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            sx={{ mb: 1, width: "100%" }}
            multiline
            rows={3}
          />
        </Box>
        <Box sx={{ pt: 1, mb: 2, display: "flex", flexDirection: "column" }}>
          <Input
            label="Priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            sx={{ mb: 1, width: "100%" }}
          />
          <Input
            label="Assigned To (UID)"
            name="assignedTo"
            value={formData.assignedTo}
            onChange={handleChange}
            sx={{ mb: 1, width: "100%" }}
          />
          <Input
            label="Due Date"
            name="dueDate"
            type="date"
            value={formData.dueDate}
            onChange={handleChange}
            sx={{ width: "100%" }}
          />
          <Button type="submit" variant="contained" sx={{ mt: 2, width: "100%" }}>
            Create Task
          </Button>
        </Box>
      </form>
    </Card>
  );
};

export default TaskForm;