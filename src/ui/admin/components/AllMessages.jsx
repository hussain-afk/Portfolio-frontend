import { useContext, useState } from "react";
import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
} from "@mui/material";
import {
  ReplyRounded,
  MailOutlineRounded,
  DeleteOutlineRounded,
  MarkEmailReadOutlined,
  MarkEmailUnreadOutlined,
  CloseRounded,
} from "@mui/icons-material";
import { Context } from "../../../context/Context.jsx";
import { getColors } from "../../getColors";
import { deleteMessage, markMessageRead } from "../../../api/admin.api.js";

// Returns a readable date, or "" if the message has no valid createdAt
const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

function AllMessages({ isDark = true }) {
  const colors = getColors(isDark);
  const { messages, messagesLoading, errors, refreshMessages } = useContext(Context) || {};
  const [busyId, setBusyId] = useState(null);
  const [target, setTarget] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [actionError, setActionError] = useState("");

  // Newest first (if the messages have a createdAt date)
  const list = Array.isArray(messages)
    ? [...messages].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    : [];

  const toggleRead = async (item) => {
    setBusyId(item._id);
    setActionError("");
    try {
      await markMessageRead(item._id, !item.read);
      await refreshMessages?.();
    } catch (error) {
      setActionError(error.message || "Unable to update the message.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!target) return;
    setRemoving(true);
    setActionError("");
    try {
      await deleteMessage(target._id);
      await refreshMessages?.();
      setTarget(null);
    } catch (error) {
      setActionError(error.message || "Unable to delete the message.");
    } finally {
      setRemoving(false);
    }
  };

  const unreadCount = list.filter((item) => !item.read).length;

  return (
    <Box component="section" aria-labelledby="all-messages-title">
      <Box sx={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: 1.5, mb: 3 }}>
        <Typography
          id="all-messages-title"
          component="h2"
          sx={{ color: colors.text, fontSize: 26, fontWeight: 800, letterSpacing: "-0.6px" }}
        >
          All Messages
        </Typography>
        <Typography sx={{ color: colors.muted, fontSize: 15 }}>
          ({list.length}){unreadCount > 0 ? ` · ${unreadCount} new` : ""}
        </Typography>
      </Box>

      {actionError && (
        <Typography role="alert" sx={{ mb: 2, color: "#ef4444", fontSize: 14 }}>
          {actionError}
        </Typography>
      )}

      {messagesLoading && list.length === 0 ? (
        <Box role="status" sx={{ display: "grid", justifyItems: "center", gap: 1.5, py: 8 }}>
          <CircularProgress size={30} sx={{ color: colors.accent }} />
          <Typography sx={{ color: colors.muted }}>Loading messages...</Typography>
        </Box>
      ) : errors?.messages && list.length === 0 ? (
        <Box role="alert" sx={{ display: "grid", justifyItems: "center", gap: 1.5, py: 8, textAlign: "center" }}>
          <Typography sx={{ color: colors.muted }}>{errors.messages}</Typography>
          <Button onClick={refreshMessages} variant="outlined" sx={{ color: colors.text, borderColor: colors.border, textTransform: "none" }}>
            Try again
          </Button>
        </Box>
      ) : list.length === 0 ? (
        <Box
          sx={{
            display: "grid",
            justifyItems: "center",
            gap: 1,
            py: 8,
            px: 2,
            textAlign: "center",
            borderRadius: "18px",
            color: colors.muted,
            background: colors.card,
            border: `1px dashed ${colors.border}`,
          }}
        >
          <MailOutlineRounded sx={{ fontSize: 34, color: colors.accent }} />
          <Typography sx={{ color: colors.text, fontWeight: 600 }}>No messages yet</Typography>
          <Typography sx={{ fontSize: 14 }}>
            Messages sent from your contact form will show up here.
          </Typography>
        </Box>
      ) : (
        <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none", display: "grid", gap: 2 }}>
          {list.map((item) => {
            const date = formatDate(item.createdAt);
            const initial = (item.name || "?").trim().charAt(0).toUpperCase();
            const replySubject = item.subject ? `Re: ${item.subject}` : "Re: your message";
            const busy = busyId === item._id;

            return (
              <Box
                component="li"
                key={item._id}
                sx={{
                  p: { xs: 2, sm: 3 },
                  borderRadius: "18px",
                  background: colors.card,
                  border: `1px solid ${item.read ? colors.border : colors.accent}`,
                }}
              >
                {/* Sender */}
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Box
                    aria-hidden
                    sx={{
                      display: "grid",
                      placeItems: "center",
                      width: 42,
                      height: 42,
                      flexShrink: 0,
                      borderRadius: "50%",
                      color: colors.accent,
                      background: colors.hover,
                      fontSize: 17,
                      fontWeight: 700,
                    }}
                  >
                    {initial}
                  </Box>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                      <Typography sx={{ color: colors.text, fontSize: 16, fontWeight: 700, lineHeight: 1.3 }}>
                        {item.name}
                      </Typography>
                      {!item.read && (
                        <Box
                          component="span"
                          sx={{
                            px: 1,
                            py: 0.1,
                            borderRadius: "999px",
                            fontSize: 11,
                            fontWeight: 700,
                            color: colors.highlight,
                            background: colors.accentSolid,
                          }}
                        >
                          NEW
                        </Box>
                      )}
                    </Box>
                    <Box
                      component="a"
                      href={`mailto:${item.email}`}
                      sx={{
                        color: colors.muted,
                        fontSize: 14,
                        textDecoration: "none",
                        wordBreak: "break-all",
                        "&:hover": { color: colors.accent },
                      }}
                    >
                      {item.email}
                    </Box>
                  </Box>
                  {date && (
                    <Typography sx={{ color: colors.muted, fontSize: 13, flexShrink: 0, textAlign: "right" }}>
                      {date}
                    </Typography>
                  )}
                </Box>

                {/* Subject + message */}
                {item.subject && (
                  <Typography sx={{ mt: 2, color: colors.text, fontSize: 16, fontWeight: 600 }}>
                    {item.subject}
                  </Typography>
                )}
                <Typography
                  sx={{
                    mt: item.subject ? 0.75 : 2,
                    color: colors.muted,
                    fontSize: 15,
                    lineHeight: 1.7,
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                  }}
                >
                  {item.message}
                </Typography>

                {/* Actions */}
                <Box sx={{ mt: 2, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1 }}>
                  <Button
                    component="a"
                    href={`mailto:${item.email}?subject=${encodeURIComponent(replySubject)}`}
                    startIcon={<ReplyRounded sx={{ fontSize: 18 }} />}
                    sx={{
                      px: 1.75,
                      py: 0.7,
                      borderRadius: "10px",
                      fontSize: 14,
                      fontWeight: 600,
                      textTransform: "none",
                      color: colors.text,
                      border: `1px solid ${colors.border}`,
                      "&:hover": { background: colors.hover },
                      "&:focus-visible": { outline: `2px solid ${colors.accent}`, outlineOffset: 2 },
                    }}
                  >
                    Reply
                  </Button>

                  <Button
                    onClick={() => toggleRead(item)}
                    disabled={busy}
                    startIcon={
                      item.read ? (
                        <MarkEmailUnreadOutlined sx={{ fontSize: 18 }} />
                      ) : (
                        <MarkEmailReadOutlined sx={{ fontSize: 18 }} />
                      )
                    }
                    sx={{
                      px: 1.75,
                      py: 0.7,
                      borderRadius: "10px",
                      fontSize: 14,
                      fontWeight: 600,
                      textTransform: "none",
                      color: colors.muted,
                      border: `1px solid ${colors.border}`,
                      "&:hover": { color: colors.text, background: colors.hover },
                    }}
                  >
                    {busy ? "Updating..." : item.read ? "Mark unread" : "Mark read"}
                  </Button>

                  <IconButton
                    aria-label={`Delete message from ${item.name}`}
                    onClick={() => setTarget(item)}
                    sx={{
                      ml: "auto",
                      color: colors.muted,
                      "&:hover": { color: "#ef4444", background: "rgba(239,68,68,0.10)" },
                    }}
                  >
                    <DeleteOutlineRounded fontSize="small" />
                  </IconButton>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}

      {/* Delete confirmation */}
      <Dialog
        open={Boolean(target)}
        onClose={() => (removing ? null : setTarget(null))}
        maxWidth="xs"
        fullWidth
        sx={{
          "& .MuiDialog-paper": {
            borderRadius: "18px",
            color: colors.text,
            background: colors.card,
            backgroundImage: "none",
            border: `1px solid ${colors.border}`,
          },
        }}
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 18, fontWeight: 700 }}>
          Delete this message?
          <IconButton onClick={() => setTarget(null)} aria-label="Close" sx={{ color: colors.muted }}>
            <CloseRounded />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ color: colors.muted, fontSize: 15, lineHeight: 1.7 }}>
            The message from &quot;{target?.name}&quot; will be permanently removed.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setTarget(null)} disabled={removing} sx={{ color: colors.text, textTransform: "none", fontWeight: 600 }}>
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            disabled={removing}
            sx={{
              px: 2.5,
              py: 1,
              borderRadius: "12px",
              color: "#fff",
              fontWeight: 600,
              textTransform: "none",
              background: "#dc2626",
              "&:hover": { background: "#b91c1c" },
            }}
          >
            {removing ? <CircularProgress size={20} color="inherit" /> : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default AllMessages;
