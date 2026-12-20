import { useEffect, useRef, useState, FormEvent } from "react";
import {
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  List,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  TextField,
  Typography,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { addDoc, collection, doc, orderBy, query, serverTimestamp, setDoc } from "firebase/firestore";
import Layout from "../../components/Layout";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../lib/firebase";
import { formatTime } from "../../lib/format";
import { useCollection } from "../../lib/useCollection";
import { usePresence } from "../../lib/usePresence";

/** One-to-one chats are stored at chats/{uidA_uidB} (uids sorted), with messages in a subcollection. */
const chatIdFor = (a: string, b: string) => [a, b].sort().join("_");

const ChatContent = () => {
  const { userProfile } = useAuth();
  const me = userProfile!.uid;
  const users = useCollection(() => collection(db, "users"), []);
  const presence = usePresence();
  const [recipientId, setRecipientId] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [sendError, setSendError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const chatId = recipientId ? chatIdFor(me, recipientId) : null;
  const messages = useCollection(
    () => (chatId ? query(collection(db, "chats", chatId, "messages"), orderBy("timestamp", "asc")) : null),
    [chatId]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.data.length]);

  const others = users.data.filter((u) => u.id !== me);
  const recipient = others.find((u) => u.id === recipientId);

  const sendNewMessage = async (e: FormEvent) => {
    e.preventDefault();
    const text = newMessage.trim();
    if (!text || !chatId || !recipientId) return;

    setSendError("");
    try {
      await setDoc(
        doc(db, "chats", chatId),
        { participants: [me, recipientId], lastMessage: text, updatedAt: serverTimestamp() },
        { merge: true }
      );
      await addDoc(collection(db, "chats", chatId, "messages"), {
        text,
        senderId: me,
        recipientId,
        timestamp: serverTimestamp(),
        type: "text",
      });
      setNewMessage("");
    } catch (error: any) {
      setSendError(error?.message || "Could not send the message.");
    }
  };

  return (
    <>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Chat
      </Typography>

      {(users.error || messages.error || sendError) && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {users.error || messages.error || sendError}
        </Alert>
      )}

      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "280px 1fr" } }}>
        <Card>
          <List dense>
            {others.map((user) => (
              <ListItemButton key={user.id} selected={user.id === recipientId} onClick={() => setRecipientId(user.id)}>
                <ListItemAvatar>
                  <Badge
                    variant="dot"
                    color="success"
                    invisible={!presence[user.id]?.online}
                    overlap="circular"
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                  >
                    <Avatar>{(user.displayName || user.email || "?").charAt(0).toUpperCase()}</Avatar>
                  </Badge>
                </ListItemAvatar>
                <ListItemText
                  primary={user.displayName || user.email}
                  secondary={presence[user.id]?.online ? "Online" : "Offline"}
                />
              </ListItemButton>
            ))}
            {others.length === 0 && (
              <Typography sx={{ p: 2 }} color="text.secondary">
                No other users yet
              </Typography>
            )}
          </List>
        </Card>

        <Card sx={{ display: "flex", flexDirection: "column", height: 520 }}>
          {recipient ? (
            <>
              <Box sx={{ p: 2, borderBottom: "1px solid #eee" }}>
                <Typography variant="subtitle1">{recipient.displayName || recipient.email}</Typography>
              </Box>
              <Box sx={{ flexGrow: 1, overflowY: "auto", p: 2 }}>
                {messages.data.map((msg) => {
                  const mine = msg.senderId === me;
                  return (
                    <Box key={msg.id} sx={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start", mb: 1 }}>
                      <Box
                        sx={{
                          maxWidth: "70%",
                          px: 1.5,
                          py: 1,
                          borderRadius: 2,
                          bgcolor: mine ? "primary.main" : "grey.200",
                          color: mine ? "primary.contrastText" : "text.primary",
                        }}
                      >
                        <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                          {msg.text}
                        </Typography>
                        <Typography variant="caption" sx={{ opacity: 0.7 }}>
                          {formatTime(msg.timestamp)}
                        </Typography>
                      </Box>
                    </Box>
                  );
                })}
                {messages.data.length === 0 && !messages.loading && (
                  <Typography color="text.secondary">No messages yet. Say hello!</Typography>
                )}
                <div ref={bottomRef} />
              </Box>
              <Box component="form" onSubmit={sendNewMessage} sx={{ display: "flex", gap: 1, p: 2, borderTop: "1px solid #eee" }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <Button type="submit" variant="contained" endIcon={<SendIcon />} disabled={!newMessage.trim()}>
                  Send
                </Button>
              </Box>
            </>
          ) : (
            <Box sx={{ m: "auto", color: "text.secondary" }}>Select a user to start chatting</Box>
          )}
        </Card>
      </Box>
    </>
  );
};

const AdminChat = () => (
  <Layout adminOnly>
    <ChatContent />
  </Layout>
);

export default AdminChat;
