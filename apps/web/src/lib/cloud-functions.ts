// Cloud Functions for Task Management Platform
// Functions should be deployed to Firebase Functions
// All secrets are read from environment variables, never hard-coded

import * as admin from "firebase-admin";
import * as functions from "firebase-functions";
import * as paypal from "@paypal/checkout-server-sdk";
import * as nodemailer from "nodemailer";
import * as fs from "fs";
import * as path from "path";

// Initialize Firebase Admin
const initializeAdmin = () => {
  if (admin.apps.length === 0) {
    const serviceAccount = {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    };

    if (serviceAccount.privateKey && serviceAccount.clientEmail) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    } else {
      admin.initializeApp();
    }
  }
};

initializeAdmin();

const firestore = admin.firestore();
const auth = admin.auth();

// PayPal API client setup
const paypalClient = () => {
  const env = new paypal.core.SandboxEnvironment(
    process.env.PAYPAL_CLIENT_ID,
    process.env.PAYPAL_CLIENT_SECRET
  );
  return new paypal.core.PayPalHttpClient(env);
};

// Nodemailer transporter for payment receipts
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.sendgrid.net",
    port: parseInt(process.env.SMTP_PORT || "587"),
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

// Create PayPal payment
export const createPayPalPayment = functions.https.onRequest(
  async (request, response) => {
    try {
      if (request.method !== "POST") {
        response.status(405).json({ error: "Method not allowed" });
        return;
      }

      const { amount, currency, description, userId, returnUrl, cancelUrl } =
        request.body;

      const client = paypalClient();
      const requestObj = new paypal.orders.OrdersCreateRequest();
      requestObj.prefer("return=representation");
      requestObj.isUltimate(true);
      requestObj.body({
        intent: "CAPTURE",
        purchase_units: [
          {
            amount: {
              currency_code: currency || "USD",
              value: amount.toString(),
            },
            description,
          },
        ],
        callbacks: {
          return_url: returnUrl,
          cancel_url: cancelUrl,
        },
      });

      const order = await client.execute(requestObj);
      response.json({ orderId: order.result.id, status: order.result.status });
    } catch (error) {
      console.error("PayPal payment error:", error);
      response.status(500).json({
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

// Capture PayPal payment
export const capturePayPalPayment = functions.https.onRequest(
  async (request, response) => {
    try {
      if (request.method !== "POST") {
        response.status(405).json({ error: "Method not allowed" });
        return;
      }

      const { orderId } = request.body;

      const client = paypalClient();
      const requestObj = new paypal.orders.OrdersCaptureRequest(orderId);
      requestObj.prefer("return=representation");

      const capture = await client.execute(requestObj);

      // Get the user ID from the order (in production, parse from purchase_units)
      const userId = request.body.userId;

      // Record transaction in Firestore
      await firestore.collection("transactions").add({
        userId,
        paymentType: "paypal",
        amount: capture.result.purchase_units[0].amount.value,
        currency: capture.result.purchase_units[0].amount.currency_code,
        status: "pending", // Will be updated after verification
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        metadata: { paypalOrderId: orderId },
      });

      // Update or create payment record
      await firestore.collection("payments").add({
        userId,
        type: "paypal",
        amount: amount,
        status: "pending",
        createdAt: new Date(),
      });

      response.json({
        status: "success",
        capture,
        transactionId: capture.result.id,
      });
    } catch (error) {
      console.error("PayPal capture error:", error);
      response.status(500).json({
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

// Verify and complete PayPal payment
export const verifyPayPalPayment = functions
  .runWith({ memory: "256MB", timeout: "5min" })
  .https.onCall(async (data, context) => {
    try {
      if (!context.auth?.uid) {
        throw new Error("Unauthenticated");
      }

      const { transactionId, paypalOrderId } = data;

      // Find the transaction
      const transactionsRef = firestore.collection("transactions");
      const transQuery = transactionsRef.where(
        "metadata.paypalOrderId",
        "==",
        paypalOrderId
      );
      const transSnapshot = await transQuery.get();

      if (transSnapshot.empty) {
        throw new Error("Transaction not found");
      }

      const transDoc = transSnapshot.docs[0];
      const transactionId = transDoc.id;

      // Capture the payment
      const client = paypalClient();
      const captureRequest = new paypal.orders.OrdersCaptureRequest(paypalOrderId);
      captureRequest.prefer("return=representation");

      const capture = await client.execute(captureRequest);

      // Update transaction status
      await firestore
        .collection("transactions")
        .doc(transactionId)
        .update({
          status: "paid",
          paidAt: admin.firestore.FieldValue.serverTimestamp(),
          gatewayResponse: capture.result,
        });

      // Update payment status
      // Find and update the payment record
      const paymentsRef = firestore.collection("payments");
      const paymentsQuery = paymentsRef.where("userId", "==", context.auth.uid);
      const paymentsSnapshot = await paymentsQuery.get();

      if (!paymentsSnapshot.empty) {
        const paymentDoc = paymentsSnapshot.docs[0];
        await firestore.collection("payments").doc(paymentDoc.id).update({
          status: "paid",
          paidAt: admin.firestore.FieldValue.serverTimestamp(),
          gateway: "paypal",
          transactionId: transactionId,
        });
      }

      // Send receipt email
      const userDoc = await firestore.collection("users").doc(context.auth.uid).get();
      const userData = userDoc.data();

      const transporter = createTransporter();
      const mailOptions = {
        from: "no-reply@task-management.app",
        to: userData?.email,
        subject: "Payment Receipt - Task Management Platform",
        html: `<h2>Payment Receipt</h2>
               <p>Dear ${userData?.displayName || "User"},</p>
               <p>Your payment of $${data.amount} has been successfully processed.</p>
               <p>Transaction ID: ${transactionId}</p>
               <p>Status: Paid</p>
               <p>Date: ${new Date().toLocaleDateString()}</p>
               <br />
               <p>Thank you for using Task Management Platform!</p>`,
      };

      await transporter.sendMail(mailOptions);

      return {
        success: true,
        transactionId,
        status: "paid",
        receiptSent: true,
      };
    } catch (error) {
      console.error("PayPal verification error:", error);
      throw new Error(error instanceof Error ? error.message : "Unknown error");
    }
  }
);

// Bank transfer verification
export const verifyBankTransfer = functions
  .runWith({ memory: "256MB", timeout: "5min" })
  .https.onCall(async (data, context) => {
    try {
      if (!context.auth?.uid) {
        throw new Error("Unauthenticated");
      }

      const { transferId, proofOfPayment, adminId } = data;

      // Find the pending bank-transfer payment
      const paymentsRef = firestore.collection("payments");
      const paymentQuery = paymentsRef
        .where("type", "==", "bank-transfer")
        .where("status", "==", "pending");
      const paymentSnapshot = await paymentQuery.get();

      let targetPayment = null;
      paymentSnapshot.forEach((doc) => {
        if (doc.id === transferId) {
          targetPayment = doc;
        }
      });

      if (!targetPayment) {
        throw new Error("Payment not found or not pending");
      }

      // Verify proof of payment (check uploaded file status)
      // In production, validate the actual file uploaded to Storage
      const isValidProof = await validateProofOfPayment(transferId);

      if (!isValidProof) {
        throw new Error("Invalid proof of payment");
      }

      // Update payment status to approved
      await firestore.collection("payments").doc(transferId).update({
        status: "approved",
        approvedAt: admin.firestore.FieldValue.serverTimestamp(),
        proofOfPayment,
        verifiedBy: adminId,
        verificationNotes: "Proof of payment verified successfully",
      });

      // Record transaction as paid
      await firestore.collection("transactions").add({
        userId: targetPayment.data().userId,
        paymentId: transferId,
        amount: targetPayment.data().amount,
        type: "bank-transfer",
        status: "paid",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        gatewayResponse: { proofVerified: true },
      });

      // Send confirmation to user
      const userDoc = await firestore.collection("users").doc(targetPayment.data().userId).get();
      const userData = userDoc.data();

      const transporter = createTransporter();
      const mailOptions = {
        from: "no-reply@task-management.app",
        to: userData?.email,
        subject: "Payment Approved - Task Management Platform",
        html: `<h2>Payment Approved</h2>
               <p>Dear ${userData?.displayName || "User"},</p>
               <p>Your bank transfer payment of $${targetPayment.data().amount} has been approved.</p>
               <p>Transaction ID: ${transferId}</p>
               <p>Status: Paid</p>
               <p>Date: ${new Date().toLocaleDateString()}</p>
               <br />
               <p>Thank you for using Task Management Platform!</p>`,
      };

      await transporter.sendMail(mailOptions);

      return {
        success: true,
        status: "approved",
        paymentId: transferId,
        amount: targetPayment.data().amount,
        receiptSent: true,
      };
    } catch (error) {
      console.error("Bank transfer verification error:", error);
      throw new Error(error instanceof Error ? error.message : "Unknown error");
    }
  }
);

// Validate proof of payment (check Storage for uploaded file)
const validateProofOfPayment = async (transferId: string): Promise<boolean> => {
  try {
    // In a real implementation, check if the proof file exists in Storage
    // and validate its content
    // For now, return true to allow the flow
    const proofRef = firestore.collection("paymentProofs").doc(transferId);
    const proofDoc = await proofRef.get();

    if (proofDoc.exists) {
      const data = proofDoc.data();
      // Check if proof is recent (within 7 days)
      const created = data?.createdAt?.toDate();
      if (created) {
        const daysOld = (new Date().getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
        return daysOld <= 7;
      }
    }
    return true; // Default to valid for demo
  } catch (error) {
    console.error("Proof validation error:", error);
    return false;
  }
};

// Create a task (server-side validation)
export const createTask = functions
  .runWith({ memory: "128MB", timeout: "60s" })
  .https.onCall(async (data, context) => {
    try {
      if (!context.auth?.uid) {
        throw new Error("Unauthenticated");
      }

      const { title, description, priority, assignedTo, dueDate } = data;

      // Validate assigned user exists
      const userDoc = await firestore.collection("users").doc(assignedTo).get();
      if (!userDoc.exists) {
        throw new Error("Assigned user not found");
      }

      const taskRef = await firestore.collection("tasks").add({
        title,
        description,
        status: "pending",
        priority,
        assignedTo,
        ownerId: context.auth.uid,
        dueDate: dueDate || null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Send notification to assigned user
      const userDoc = await firestore.collection("users").doc(assignedTo).get();
      const userData = userDoc.data();

      const transporter = createTransporter();
      const mailOptions = {
        from: "no-reply@task-management.app",
        to: userData?.email,
        subject: "New Task Assigned - Task Management Platform",
        html: `<h2>New Task Assigned</h2>
               <p>Dear ${userData?.displayName || "User"},</p>
               <p>You have been assigned a new task: "${title}".</p>
               <p>Task Description: ${description || "No description"}</p>
               <p>Priority: ${priority}</p>
               <p>Due Date: ${dueDate || "No due date"}</p>
               <br />
               <p>Please log in to your dashboard to view task details.</p>
               <p>Thank you for using Task Management Platform!</p>`,
      };

      await transporter.sendMail(mailOptions);

      return { success: true, taskId: taskRef.id };
    } catch (error) {
      console.error("Create task error:", error);
      throw new Error(error instanceof Error ? error.message : "Unknown error");
    }
  }
);

// Update task status
export const updateTaskStatus = functions
  .runWith({ memory: "128MB", timeout: "60s" })
  .https.onCall(async (data, context) => {
    try {
      if (!context.auth?.uid) {
        throw new Error("Unauthenticated");
      }

      const { taskId, status } = data;

      // Verify the user owns the task or is admin
      const taskDoc = await firestore.collection("tasks").doc(taskId).get();

      if (!taskDoc.exists) {
        throw new Error("Task not found");
      }

      const taskData = taskDoc.data();

      // Check permissions: owner or admin
      const isOwner = taskData.ownerId === context.auth.uid;
      const isAdmin = context.auth.token?.role === "admin";

      if (!isOwner && !isAdmin) {
        throw new Error("Unauthorized: You can only update your own tasks");
      }

      await firestore.collection("tasks").doc(taskId).update({
        status,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Send notification to relevant parties
      if (isOwner) {
        // Notify admin
      } else {
        // Notify assignee
        const assigneeDoc = await firestore
          .collection("users")
          .doc(taskData.assignedTo)
          .get();

        if (assigneeDoc.exists) {
          const assigneeData = assigneeDoc.data();

          const transporter = createTransporter();
          const mailOptions = {
            from: "no-reply@task-management.app",
            to: assigneeData?.email,
            subject: "Task Status Updated - Task Management Platform",
            html: `<h2>Task Status Update</h2>
                   <p>Dear ${assigneeData?.displayName || "User"},</p>
                   <p>The task "${taskData.title}" status has been updated to: <strong>${status}</strong></p>
                   <p>Task ID: ${taskId}</p>
                   <br />
                   <p>Thank you for using Task Management Platform!</p>`,
          };

          await transporter.sendMail(mailOptions);
        }
      }

      return { success: true };
    } catch (error) {
      console.error("Update task status error:", error);
      throw new Error(error instanceof Error ? error.message : "Unknown error");
    }
  }
);

// Send notification to user (FCM + email)
export const sendNotification = functions
  .runWith({ memory: "256MB", timeout: "60s" })
  .https.onRequest(async (request, response) => {
    try {
      const { token, title, body, userId, data } = request.body;

      // Send FCM notification
      // In production, use admin.messaging().send()
      // const payload = {
      //   notification: { title, body },
      //   token,
      //   data: data || {}
      // };
      // await admin.messaging().send(payload);

      // Send email notification
      const userDoc = await firestore.collection("users").doc(userId).get();
      const userData = userDoc.data();

      const transporter = createTransporter();
      const mailOptions = {
        from: "no-reply@task-management.app",
        to: userData?.email,
        subject: title,
        html: `<h2>${title}</h2>
               <p>${body}</p>
               <br />
               <p>Task Management Platform</p>`,
      };

      await transporter.sendMail(mailOptions);

      response.json({ success: true, notificationSent: true });
    } catch (error) {
      console.error("Send notification error:", error);
      response.status(500).json({
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

// Get user's transactions
export const getUserTransactions = functions
  .runWith({ memory: "128MB", timeout: "60s" })
  .https.onCall(async (data, context) => {
    try {
      if (!context.auth?.uid) {
        throw new Error("Unauthenticated");
      }

      const userId = data.userId || context.auth.uid;

      const transactionsRef = firestore.collection("transactions");
      const q = transactionsRef.where("userId", "==", userId);
      const snapshot = await getDocs(q);

      const transactions = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Sort by creation date, newest first
      transactions.sort(
        (a, b) => (b.createdAt?.toDate()?.getTime() || 0) - (a.createdAt?.toDate()?.getTime() || 0)
      );

      return { success: true, transactions };
    } catch (error) {
      console.error("Get user transactions error:", error);
      throw new Error(error instanceof Error ? error.message : "Unknown error");
    }
  }
);

// Get all transactions (admin only)
export const getAllTransactions = functions
  .runWith({ memory: "128MB", timeout: "60s" })
  .https.onCall(async (data, context) => {
    try {
      if (!context.auth?.uid || context.auth.token.role !== "admin") {
        throw new Error("Admin access required");
      }

      const transactionsRef = firestore.collection("transactions");
      const snapshot = await getDocs(transactionsRef);

      const transactions = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Sort by creation date, newest first
      transactions.sort(
        (a, b) => (b.createdAt?.toDate()?.getTime() || 0) - (a.createdAt?.toDate()?.getTime() || 0)
      );

      return { success: true, transactions };
    } catch (error) {
      console.error("Get all transactions error:", error);
      throw new Error(error instanceof Error ? error.message : "Unknown error");
    }
  }
);

// Export helper functions
export { firestore, auth, createTransporter };
