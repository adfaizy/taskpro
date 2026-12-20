import { useAuth } from "../contexts/AuthContext";
import { Box, Card, Text, Button, Table, TableRow, TableCell, Chip } from "@mui/material";
import { useState, useEffect } from "react";
import { collection, onSnapshot, query, where, doc, getDoc, updateDoc } from "firebase/firestore";
import { onValue, ref } from "firebase/database";

const UsersManagement = () => {
  const { userProfile, isAdmin } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [editingData, setEditingData] = useState<any>({});

  // Fetch users
  useEffect(() => {
    if (!isAdmin()) return;

    const usersRef = collection(db, "users");
    const q = query(usersRef, where("role", "!=", "admin"));
    const unsub = onSnapshot(q, (snapshot) => {
      const userList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUsers(userList);
    });

    return () => unsub();
  }, [isAdmin]);

  // Filter users
  const filteredUsers = users.filter((user) => {
    const matchesSearch = user.displayName?.toLowerCase().includes(search.toLowerCase()) ||
      user.email?.toLowerCase().includes(search.toLowerCase());
    const matchesRole = filterRole === "all" || user.role === filterRole;
    const matchesStatus = filterStatus === "all" || (user.suspended ? "suspended" : "active");
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleSuspend = async (userId: string) => {
    await updateDoc(doc(db, "users", userId), { suspended: true });
  };

  const handleUnsuspend = async (userId: string) => {
    await updateDoc(doc(db, "users", userId), { suspended: false });
  };

  const handleEdit = (userId: string, userData: any) => {
    setEditingUser(userId);
    setEditingData(userData);
  };

  const saveEdit = async () => {
    if (editingUser && editingData.uid) {
      await updateDoc(doc(db, "users", editingUser), editingData);
      setEditingUser(null);
      setEditingData({});
    }
  };

  return (
    <Box sx={{ px: 2, pb: 2 }}>
      <Box sx={{ mb: 3 }}>
        <Text variant="h5">User Management</Text>
        {isAdmin() ? (
          <Box sx={{ pt: 1, mb: 2 }}>
            <Text>Search: <InputBase inputProps={{ placeholder: "Search users..." }} /></Text>
            <Chip
              label={`Filter: ${filterRole}`}
              onClick={() => setFilterRole(filterRole === "all" ? "all" : "all")}
            />
            <Chip
              label={`Status: ${filterStatus}`}
              onClick={() => setFilterStatus(filterStatus === "all" ? "all" : "all")}
            />
          </Box>
        ) : (
          <Text sx={{ color: "error" }}>Access denied</Text>
        )}
      </Box>

      <Card sx={{ p: 2 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          {filteredUsers.map((user) => (
            <TableRow key={user.id}>
              <TableCell component="th">{user.displayName || user.email}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableChip label={user.role} color="primary" size="small" />
              <TableCell>
                {user.suspended ? (
                  <Button variant="outlined" color="secondary" onClick={() => handleUnsuspend(user.id)}>
                    Unsuspend
                  </Button>
                ) : (
                  <Button variant="outlined" color="secondary" onClick={() => handleSuspend(user.id)}>
                    Suspend
                  </Button>
                )}
              </TableCell>
              <TableCell>
                <Button variant="outlined" onClick={() => handleEdit(user.id, user)}>
                  Edit
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {filteredUsers.length === 0 && <TableRow><TableCell colSpan={5}>No users found</TableCell></TableRow>}
        </Table>
      </Card>

      {/* Edit User Modal */}
      {editingUser && (
        <Card sx={{ p: 2, mt: 2 }}>
          <Text variant="h6">Edit User: {editingUser}</Text>
          <Box sx={{ pt: 1 }}>
            <Text>New Role: 
              <Button variant="outlined" onClick={() => setEditingData({ ...editingData, role: "user" })}>
                User
              </Button>
              <Button variant="outlined" onClick={() => setEditingData({ ...editingData, role: "admin" })}>
                Admin
              </Button>
            </Text>
            <Button variant="contained" onClick={saveEdit} sx={{ mt: 2 }}>
              Save Changes
            </Button>
          </Box>
        </Card>
      )}
    </Box>
  );
};

export default UsersManagement;