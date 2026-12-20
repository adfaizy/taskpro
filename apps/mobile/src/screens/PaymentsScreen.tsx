import { useAuth } from "../contexts/AuthContext";
import { Box, Card, Text, Button, Table, TableRow, TableChip } from "@mui/material";
import { useState, useEffect } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../lib/firebase";

const PaymentsScreen = () => {
  const { userProfile } = useAuth();
  const [payments, setPayments] = useState<any[]>([]);
  const [filterStatus, setFilterStatus] = useState("all");

  // Fetch payments
  useEffect(() => {
    if (!userProfile) return;

    const paymentsRef = collection(db, "payments");
    const q = filterStatus === "all"
      ? paymentsRef
      : query(paymentsRef, where("userId", "==", userProfile.uid), where("status", "==", filterStatus));
    
    const unsub = onSnapshot(q, (snapshot) => {
      const paymentList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setPayments(paymentList);
    });

    return () => unsub();
  }, [userProfile, filterStatus]);

  return (
    <Box sx={{ px: 2, pb: 2, backgroundColor: "#f5f5f5" }}>
      <Box sx={{ mb: 3 }}>
        <Text variant="h5">Payments</Text>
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
              <TableCell>Date</TableCell>
            </TableRow>
          </TableHead>
          {payments.map((payment) => (
            <TableRow key={payment.id}>
              <TableCell>{payment.type}</TableCell>
              <TableCell>{payment.amount}</TableCell>
              <Chip label={payment.status} size="small" />
              <TableCell>{payment.createdAt ? new Date(payment.createdAt).toLocaleDateString() : "N/A"}</TableCell>
            </TableRow>
          ))}
          {payments.length === 0 && <TableRow><TableCell colSpan={4}>No payments found</TableCell></TableRow>}
        </Table>
      </Card>
    </Box>
  );
};

export default PaymentsScreen;