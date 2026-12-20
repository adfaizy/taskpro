import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { addDoc, collection, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import Layout from "../../components/Layout";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../lib/firebase";
import { formatDate, statusColor } from "../../lib/format";
import { useCollection } from "../../lib/useCollection";

const PaymentsContent = () => {
  const { userProfile } = useAuth();
  const payments = useCollection(() => collection(db, "payments"), []);
  const users = useCollection(() => collection(db, "users"), []);
  const [filterStatus, setFilterStatus] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");

  const userNames = useMemo(
    () => Object.fromEntries(users.data.map((u: any) => [u.id, u.displayName || u.email || u.id])),
    [users.data]
  );

  const visible = payments.data.filter((p) => filterStatus === "all" || p.status === filterStatus);

  const handleApprove = async (payment: any) => {
    setBusyId(payment.id);
    setActionError("");
    try {
      await updateDoc(doc(db, "payments", payment.id), {
        status: "approved",
        approvedAt: serverTimestamp(),
        verifiedBy: userProfile?.uid ?? null,
      });
      await addDoc(collection(db, "transactions"), {
        userId: payment.userId ?? null,
        paymentId: payment.id,
        amount: payment.amount ?? 0,
        currency: payment.currency ?? null,
        type: payment.type ?? "bank-transfer",
        status: "paid",
        createdAt: serverTimestamp(),
      });
    } catch (error: any) {
      setActionError(error?.message || "Could not approve the payment.");
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (payment: any) => {
    setBusyId(payment.id);
    setActionError("");
    try {
      await updateDoc(doc(db, "payments", payment.id), { status: "rejected", rejectedAt: serverTimestamp() });
    } catch (error: any) {
      setActionError(error?.message || "Could not reject the payment.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <Box sx={{ mb: 3, display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h4">Payment Management</Typography>
          <Typography color="text.secondary">Showing {visible.length} of {payments.data.length}</Typography>
        </Box>
        <TextField
          select
          size="small"
          label="Status"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="all">All payments</MenuItem>
          <MenuItem value="pending">Pending</MenuItem>
          <MenuItem value="approved">Approved</MenuItem>
          <MenuItem value="paid">Paid</MenuItem>
          <MenuItem value="rejected">Rejected</MenuItem>
          <MenuItem value="failed">Failed</MenuItem>
          <MenuItem value="refunded">Refunded</MenuItem>
        </TextField>
      </Box>

      {(payments.error || actionError) && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {payments.error || actionError}
        </Alert>
      )}

      <Card sx={{ p: 2 }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Type</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>User</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {visible.map((payment) => (
                <TableRow key={payment.id} hover>
                  <TableCell>{payment.type}</TableCell>
                  <TableCell>
                    {payment.amount} {payment.currency || ""}
                  </TableCell>
                  <TableCell>
                    <Chip label={payment.status} color={statusColor(payment.status)} size="small" />
                  </TableCell>
                  <TableCell>
                    {payment.userId ? userNames[payment.userId] || `User ${payment.userId.slice(0, 8)}` : "System"}
                  </TableCell>
                  <TableCell>{formatDate(payment.createdAt, "N/A")}</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    {payment.status === "pending" ? (
                      <>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          disabled={busyId === payment.id}
                          onClick={() => handleApprove(payment)}
                          sx={{ mr: 1 }}
                        >
                          Approve
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          disabled={busyId === payment.id}
                          onClick={() => handleReject(payment)}
                        >
                          Reject
                        </Button>
                      </>
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        No action needed
                      </Typography>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {visible.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ color: "text.secondary", py: 3 }}>
                    No payments found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </>
  );
};

const PaymentsManagement = () => (
  <Layout adminOnly>
    <PaymentsContent />
  </Layout>
);

export default PaymentsManagement;
