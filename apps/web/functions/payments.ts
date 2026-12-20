import { initializeApp, applicationDefault, cert } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
} from "firebase/firestore";
import * as admin from "firebase-admin";

// Initialize admin SDK for Cloud Functions
if (admin.apps.length === 0) {
  initializeApp({
    credential: applicationDefault(),
  });
}

const firestore = getFirestore();

// Helper functions for payment processing

// Create a payment record
export const createPayment = async (paymentData: {
  userId: string;
  type: "paypal" | "visa" | "mastercard" | "jazzcash" | "easypaisa" | "bank-transfer";
  amount: number;
  currency?: string;
}) => {
  try {
    const paymentRef = collection(firestore, "payments");
    const paymentDoc = {
      ...paymentData,
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const docRef = await addDoc(paymentRef, paymentDoc);
    return { success: true, paymentId: docRef.id };
  } catch (error) {
    console.error("Error creating payment:", error);
    return { success: false, error };
  }
};

// Approve a payment (admin only)
export const approvePayment = async (paymentId: string) => {
  try {
    await updateDoc(doc(firestore, "payments", paymentId), {
      status: "approved",
      approvedAt: new Date(),
    });
    return { success: true };
  } catch (error) {
    console.error("Error approving payment:", error);
    return { success: false, error };
  }
};

// Reject a payment (admin only)
export const rejectPayment = async (paymentId: string) => {
  try {
    await updateDoc(doc(firestore, "payments", paymentId), {
      status: "rejected",
      rejectedAt: new Date(),
    });
    return { success: true };
  } catch (error) {
    console.error("Error rejecting payment:", error);
    return { success: false, error };
  }
};

// Record a transaction
export const recordTransaction = async (transactionData: {
  userId: string;
  paymentId: string;
  amount: number;
  type: string;
  status: "pending" | "paid" | "failed" | "refunded";
}) => {
  try {
    const transactionRef = collection(firestore, "transactions");
    const transactionDoc = {
      ...transactionData,
      createdAt: new Date(),
    };
    await addDoc(transactionRef, transactionDoc);
    return { success: true };
  } catch (error) {
    console.error("Error recording transaction:", error);
    return { success: false, error };
  }
};

// Get user's transactions
export const getUserTransactions = async (userId: string) => {
  try {
    const transactionsRef = collection(firestore, "transactions");
    const q = query(transactionsRef, where("userId", "==", userId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return [];
  }
};

// Get all transactions (admin only)
export const getAllTransactions = async () => {
  try {
    const transactionsRef = collection(firestore, "transactions");
    const snapshot = await getDocs(transactionsRef);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error("Error fetching all transactions:", error);
    return [];
  }
};

// Send notification (Cloud Function helper)
export const sendNotification = async (token: string, title: string, body: string) => {
  // This would normally call a Cloud Function or Firebase Admin SDK
  // For now, we just log it
  console.log(`Notification sent to ${token}: ${title} - ${body}`);
};

export { firestore };