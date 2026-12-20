import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Chip,
  TextField,
  MenuItem,
  IconButton,
  Tooltip,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { formatDate, priorityColor } from "../lib/format";

interface TaskTableProps {
  tasks: any[];
  /** Map of user id to display name, for the "Assigned To" column. */
  userNames?: Record<string, string>;
  onStatusChange?: (taskId: string, status: string) => void;
  onDelete?: (taskId: string) => void;
  emptyText?: string;
}

const TaskTable = ({ tasks, userNames = {}, onStatusChange, onDelete, emptyText = "No tasks found" }: TaskTableProps) => (
  <TableContainer>
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell>Title</TableCell>
          <TableCell>Assigned To</TableCell>
          <TableCell>Status</TableCell>
          <TableCell>Priority</TableCell>
          <TableCell>Due Date</TableCell>
          {onDelete && <TableCell align="right">Actions</TableCell>}
        </TableRow>
      </TableHead>
      <TableBody>
        {tasks.map((task) => (
          <TableRow key={task.id} hover>
            <TableCell>
              <strong>{task.title}</strong>
              {task.description && (
                <div style={{ fontSize: 12, color: "#666", maxWidth: 360 }}>{task.description}</div>
              )}
            </TableCell>
            <TableCell>
              {task.assignedTo ? userNames[task.assignedTo] || `User ${String(task.assignedTo).slice(0, 8)}` : "Unassigned"}
            </TableCell>
            <TableCell>
              {onStatusChange ? (
                <TextField
                  select
                  size="small"
                  value={task.status || "pending"}
                  onChange={(e) => onStatusChange(task.id, e.target.value)}
                  sx={{ minWidth: 140 }}
                >
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="in-progress">In progress</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                </TextField>
              ) : (
                task.status
              )}
            </TableCell>
            <TableCell>
              <Chip label={task.priority || "—"} color={priorityColor(task.priority)} size="small" />
            </TableCell>
            <TableCell>{formatDate(task.dueDate, "No due date")}</TableCell>
            {onDelete && (
              <TableCell align="right">
                <Tooltip title="Delete task">
                  <IconButton color="error" size="small" onClick={() => onDelete(task.id)}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            )}
          </TableRow>
        ))}
        {tasks.length === 0 && (
          <TableRow>
            <TableCell colSpan={onDelete ? 6 : 5} align="center" sx={{ color: "text.secondary", py: 3 }}>
              {emptyText}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  </TableContainer>
);

export default TaskTable;
