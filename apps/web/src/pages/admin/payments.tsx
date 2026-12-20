import { useAuth } from "../contexts/AuthContext";
import { Box, Card, Text, Button, Table, TableRow, TableChip } from "@mui/material";
import { useState, useEffect } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../lib/firebase";

const PaymentsManagement = () => {
  const { userProfile } = useAuth();
  const [payments, setPayments] = useState<any[]>([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(false);

  // Fetch payments
  useEffect(() => {
    if (!userProfile || userProfile.role !== "admin") return;

    setLoading(true);
    const paymentsRef = collection(db, "payments");
    const q = filterStatus === "all"
      ? paymentsRef
      : query(paymentsRef, where("status", "==", filterStatus));
    
    const unsub = onSnapshot(q, (snapshot) => {
      const paymentList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setPayments(paymentList);
      setLoading(false);
    });

    return () => unsub();
  }, [userProfile, filterStatus]);

  const handleApprove = async (paymentId: string) => {
    setLoading(true);
    try {
      await updateDoc(doc(db, "payments", paymentId), { status: "approved" });
      
      // Record transaction
      await addDoc(collection(db, "transactions"), {
        userId: "", // Will be filled by Cloud Function or here
        paymentId,
        amount: 0, // Will be filled
        type: "bank-transfer",
        status: "paid",
        createdAt: new Date(),
      });
      
      setLoading(false);
    } catch (error) {
      console.error("Error approving payment:", error);
      setLoading(false);
    }
  };

  const handleReject = async (paymentId: string) => {
    setLoading(true);
    try {
      await updateDoc(doc(db, "payments", paymentId), { status: "rejected" });
      setLoading(false);
    } catch (error) {
      console.error("Error rejecting payment:", error);
      setLoading(false);
    }
  };

  return (
    <Box sx={{ px: 2, pb: 2 }}>
      <Box sx={{ mb: 3 }}>
        <Text variant="h5">Payment Management</Text>
        <Box sx={{ pt: 1, mb: 2 }}>
          <Select
            value={filterStatus}
            onChange={(e: any) => setFilterStatus(e.target.value)}
          >
            <MenuItem value="all">All Payments</MenuItem>
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="paid">Paid</MenuItem>
            <MenuItem value="failed">Failed</MenuItem>
            <MenuItem value="refunded">Refunded</MenuItem>
          </Select>
        </Box>
      </Box>

      <Card sx={{ p: 2 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Type</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>User</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          {payments.map((payment) => (
            <TableRow key={payment.id}>
              <TableCell>{payment.type}</TableCell>
              <TableCell>{payment.amount}</TableCell>
              <Chip label={payment.status} size="small" />
              <TableCell>{payment.userId ? "User " + payment.userId.substring(0, 8) : "System"}</TableCell>
              <TableCell>{payment.createdAt ? new Date(payment.createdAt).toLocaleDateString() : "N/A"}</TableCell>
              <TableCell>
                {payment.status === "pending" ? (
                  <>
                    <Button variant="outlined" onClick={() => handleApprove(payment.id)}>
                      Approve
                    </Button>
                    <Button variant="outlined" onClick={() => handleReject(payment.id)}>
                      Reject
                    </Button>
                  </>
                ) : (
                  <Text sx={{ color: "gray", fontSize: 12 }}>{payment.status}</Text>
                )}
              </TableCell>
            </TableRow>
          ))}
          {payments.length === 0 && (
            <TableRow>
              <TableCell colSpan={6}>No payments found</TableCell>
            </TableRow>
          )}
        </Table>
      </Card>
    </Box>
  );
};

export default PaymentsManagement;