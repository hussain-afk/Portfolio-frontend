import { useCallback, useContext, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Snackbar,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import {
  CampaignRounded,
  CloseRounded,
  DeleteOutlineRounded,
  EditOutlined,
  PublishRounded,
  VisibilityOffOutlined,
} from "@mui/icons-material";
import { Context } from "../../../context/Context.jsx";
import { getColors } from "../../getColors";
import {
  addWarningMessage,
  deleteWarningMessage,
  getWarningMessages,
  updateWarningMessage,
} from "../../../api/admin.api.js";
import { FormCard, StatusMessage, getFieldSx } from "./FormUI";

const MAX_LENGTH = 300;

const extractList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.warnings)) return response.warnings;
  return [];
};

const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString();
};

export default function WarningMessages({ isDark = true }) {
  const colors = getColors(isDark);
  const { refreshData } = useContext(Context) || {};

  const [warnings, setWarnings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [message, setMessage] = useState("");
  const [active, setActive] = useState(true);
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);

  const [togglingId, setTogglingId] = useState(null);
  const [editing, setEditing] = useState(null); // { id, message, isWarning }
  const [editStatus, setEditStatus] = useState(null);
  const [editSaving, setEditSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [toast, setToast] = useState(null);

  const loadWarnings = useCallback(async () => {
    try {
      const response = await getWarningMessages();
      setWarnings(extractList(response));
      setLoadError("");
    } catch (error) {
      setLoadError(error?.message || "Unable to load warnings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWarnings();
  }, [loadWarnings]);

  const syncPublicBanner = useCallback(async () => {
    await Promise.all([loadWarnings(), refreshData?.()]);
  }, [loadWarnings, refreshData]);

  const handleAdd = async (event) => {
    event.preventDefault();
    const text = message.trim();
    if (!text) {
      setStatus({ type: "error", text: "Please write a warning message first." });
      return;
    }
    setSaving(true);
    setStatus(null);

    try {
      await addWarningMessage({ message: text, isWarning: active });
      setMessage("");
      setActive(true);
      setStatus({ type: "success", text: "Warning published. It now shows on your portfolio." });
      await syncPublicBanner();
    } catch (error) {
      setStatus({ type: "error", text: error?.message || "Unable to add warning." });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item) => {
    setTogglingId(item._id);
    try {
      await updateWarningMessage(item._id, { isWarning: !item.isWarning });
      await syncPublicBanner();
      setToast({
        type: "success",
        text: !item.isWarning ? "Warning is now visible on the portfolio." : "Warning hidden from the portfolio.",
      });
    } catch (error) {
      setToast({ type: "error", text: error?.message || "Unable to update warning." });
    } finally {
      setTogglingId(null);
    }
  };

  const openEdit = (item) => {
    setEditStatus(null);
    setEditing({ id: item._id, message: item.message || "", isWarning: item.isWarning !== false });
  };

  const handleEditSave = async (event) => {
    event.preventDefault();
    if (!editing) return;
    const text = editing.message.trim();
    if (!text) {
      setEditStatus({ type: "error", text: "Warning message cannot be empty." });
      return;
    }
    setEditSaving(true);
    setEditStatus(null);

    try {
      await updateWarningMessage(editing.id, { message: text, isWarning: editing.isWarning });
      await syncPublicBanner();
      setEditing(null);
      setToast({ type: "success", text: "Warning updated successfully." });
    } catch (error) {
      setEditStatus({ type: "error", text: error?.message || "Unable to update warning." });
    } finally {
      setEditSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setRemoving(true);
    try {
      await deleteWarningMessage(deleting._id);
      await syncPublicBanner();
      setDeleting(null);
      setToast({ type: "success", text: "Warning deleted successfully." });
    } catch (error) {
      setToast({ type: "error", text: error?.message || "Unable to delete warning." });
    } finally {
      setRemoving(false);
    }
  };

  const fieldSx = getFieldSx(colors);
  const switchSx = {
    "& .MuiSwitch-switchBase.Mui-checked": { color: colors.accent },
    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
      backgroundColor: colors.accent,
      opacity: 0.55,
    },
    "& .MuiSwitch-track": { backgroundColor: colors.muted, opacity: 0.35 },
  };

  const dialogPaperSx = {
    "& .MuiDialog-paper": {
      m: { xs: 1.5, sm: 3 },
      borderRadius: "18px",
      color: colors.text,
      background: colors.card,
      backgroundImage: "none",
      border: `1px solid ${colors.border}`,
    },
  };

  return (
    <Box component="section" aria-labelledby="warnings-title">
      <FormCard
        colors={colors}
        title="Publish a warning"
        subtitle="It appears as a banner at the top of your portfolio so every visitor sees it."
        icon={<CampaignRounded />}
      >
        <Box component="form" onSubmit={handleAdd} sx={{ display: "grid", gap: 2 }}>
          <TextField
            label="Warning message"
            placeholder="e.g. This portfolio is under maintenance. Some projects may not load."
            value={message}
            onChange={(event) => setMessage(event.target.value.slice(0, MAX_LENGTH))}
            multiline
            minRows={3}
            fullWidth
            sx={fieldSx}
            helperText={`${message.length}/${MAX_LENGTH} characters`}
          />

          <FormControlLabel
            control={
              <Switch
                checked={active}
                onChange={(event) => setActive(event.target.checked)}
                sx={switchSx}
              />
            }
            label={
              <Box>
                <Typography sx={{ color: colors.text, fontSize: 14, fontWeight: 600 }}>
                  Show on portfolio
                </Typography>
                <Typography sx={{ color: colors.muted, fontSize: 12.5 }}>
                  Turn off to save it as a hidden draft.
                </Typography>
              </Box>
            }
          />

          <StatusMessage message={status} onClose={() => setStatus(null)} />

          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Button
              type="submit"
              disabled={saving || !message.trim()}
              startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <PublishRounded />}
              sx={{
                px: 2.5,
                py: 1.1,
                borderRadius: "12px",
                color: colors.highlight,
                fontSize: 14.5,
                fontWeight: 600,
                textTransform: "none",
                background: colors.accentSolid,
                "&:hover": { background: colors.accentSolidHover },
                "&.Mui-disabled": { color: colors.highlight, background: colors.accentSolid, opacity: 0.5 },
              }}
            >
              {saving ? "Publishing..." : "Publish warning"}
            </Button>
          </Box>
        </Box>
      </FormCard>

      {/* ---------- Existing warnings ---------- */}
      <Box
        sx={{
          mt: 3,
          p: { xs: 2.5, sm: 3 },
          borderRadius: "18px",
          background: colors.card,
          border: `1px solid ${colors.border}`,
        }}
      >
        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 1.5, mb: 2 }}>
          <Box>
            <Typography id="warnings-title" component="h2" sx={{ color: colors.text, fontSize: 18, fontWeight: 700 }}>
              All warnings
            </Typography>
            <Typography sx={{ color: colors.muted, fontSize: 13 }}>
              {warnings.length} total · {warnings.filter((item) => item.isWarning).length} live on the portfolio
            </Typography>
          </Box>
          <Button
            onClick={loadWarnings}
            sx={{
              px: 1.75,
              py: 0.75,
              borderRadius: "10px",
              color: colors.text,
              fontSize: 13,
              fontWeight: 600,
              textTransform: "none",
              border: `1px solid ${colors.border}`,
              "&:hover": { background: colors.hover },
            }}
          >
            Refresh
          </Button>
        </Box>

        {loading ? (
          <Box sx={{ display: "grid", placeItems: "center", py: 5 }}>
            <CircularProgress size={26} sx={{ color: colors.accent }} />
          </Box>
        ) : loadError ? (
          <Alert
            severity="error"
            variant="outlined"
            action={
              <Button onClick={loadWarnings} size="small" sx={{ textTransform: "none", color: "inherit" }}>
                Retry
              </Button>
            }
          >
            {loadError}
          </Alert>
        ) : warnings.length === 0 ? (
          <Box
            sx={{
              display: "grid",
              justifyItems: "center",
              gap: 0.75,
              py: 5,
              px: 2,
              textAlign: "center",
              borderRadius: "14px",
              border: `1px dashed ${colors.border}`,
              color: colors.muted,
            }}
          >
            <CampaignRounded sx={{ fontSize: 32, color: colors.accent }} />
            <Typography sx={{ color: colors.text, fontWeight: 600 }}>No warnings yet</Typography>
            <Typography sx={{ fontSize: 13.5 }}>
              Write a message above and publish it to show a notice on your portfolio.
            </Typography>
          </Box>
        ) : (
          <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none", display: "grid", gap: 1.5 }}>
            {warnings.map((item) => {
              const live = item.isWarning !== false;
              const busy = togglingId === item._id;
              return (
                <Box
                  component="li"
                  key={item._id}
                  sx={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: { xs: 1.25, sm: 1.75 },
                    p: { xs: 1.5, sm: 2 },
                    borderRadius: "14px",
                    background: live
                      ? isDark
                        ? "rgba(245,158,11,0.08)"
                        : "#FFFBEB"
                      : colors.bg,
                    border: `1px solid ${live ? (isDark ? "rgba(251,191,36,0.32)" : "rgba(180,83,9,0.22)") : colors.border}`,
                    transition: "background 160ms ease, border-color 160ms ease",
                  }}
                >
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 0.75, mb: 0.6 }}>
                      <Box
                        component="span"
                        sx={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.5,
                          px: 0.9,
                          py: 0.15,
                          borderRadius: "999px",
                          fontSize: 11,
                          fontWeight: 700,
                          letterSpacing: "0.02em",
                          color: live ? (isDark ? "#FDE68A" : "#92400E") : colors.muted,
                          background: live ? "rgba(245,158,11,0.16)" : colors.hover,
                          border: `1px solid ${live ? "rgba(245,158,11,0.35)" : colors.border}`,
                        }}
                      >
                        {live ? <CampaignRounded sx={{ fontSize: 12 }} /> : <VisibilityOffOutlined sx={{ fontSize: 12 }} />}
                        {live ? "Live on portfolio" : "Hidden"}
                      </Box>
                      {item.createdAt && (
                        <Typography component="span" sx={{ color: colors.muted, fontSize: 12 }}>
                          {formatDate(item.createdAt)}
                        </Typography>
                      )}
                    </Box>

                    <Typography
                      sx={{
                        color: colors.text,
                        fontSize: { xs: 14, sm: 14.5 },
                        fontWeight: 500,
                        lineHeight: 1.55,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {item.message}
                    </Typography>
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.25, flexShrink: 0 }}>
                    <Switch
                      checked={live}
                      onChange={() => handleToggle(item)}
                      disabled={busy}
                      size="small"
                      inputProps={{ "aria-label": live ? "Hide warning from portfolio" : "Show warning on portfolio" }}
                      sx={switchSx}
                    />
                    <IconButton
                      aria-label="Edit warning"
                      onClick={() => openEdit(item)}
                      sx={{ color: colors.muted, "&:hover": { color: colors.accent, background: colors.hover } }}
                    >
                      <EditOutlined fontSize="small" />
                    </IconButton>
                    <IconButton
                      aria-label="Delete warning"
                      onClick={() => setDeleting(item)}
                      sx={{ color: colors.muted, "&:hover": { color: "#ef4444", background: "rgba(239,68,68,0.10)" } }}
                    >
                      <DeleteOutlineRounded fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>

      {/* ---------- Edit dialog ---------- */}
      <Dialog
        open={Boolean(editing)}
        onClose={() => (editSaving ? null : setEditing(null))}
        fullWidth
        maxWidth="sm"
        aria-labelledby="edit-warning-title"
        sx={dialogPaperSx}
      >
        <DialogTitle
          id="edit-warning-title"
          sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, fontSize: 19, fontWeight: 700 }}
        >
          Edit warning
          <IconButton onClick={() => setEditing(null)} aria-label="Close" sx={{ color: colors.muted }}>
            <CloseRounded />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleEditSave} sx={{ mt: 0.5, display: "grid", gap: 2 }}>
            <TextField
              label="Warning message"
              value={editing?.message || ""}
              onChange={(event) =>
                setEditing((current) => ({
                  ...current,
                  message: event.target.value.slice(0, MAX_LENGTH),
                }))
              }
              multiline
              minRows={3}
              fullWidth
              required
              sx={fieldSx}
              helperText={`${editing?.message?.length || 0}/${MAX_LENGTH} characters`}
            />

            <FormControlLabel
              control={
                <Switch
                  checked={Boolean(editing?.isWarning)}
                  onChange={(event) =>
                    setEditing((current) => ({ ...current, isWarning: event.target.checked }))
                  }
                  sx={switchSx}
                />
              }
              label={
                <Typography sx={{ color: colors.text, fontSize: 14, fontWeight: 600 }}>
                  Show on portfolio
                </Typography>
              }
            />

            <StatusMessage message={editStatus} onClose={() => setEditStatus(null)} />

            <DialogActions sx={{ px: 0, pt: 1 }}>
              <Button
                onClick={() => setEditing(null)}
                disabled={editSaving}
                sx={{ color: colors.text, textTransform: "none", fontWeight: 600 }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={editSaving}
                sx={{
                  px: 2.5,
                  py: 1,
                  borderRadius: "12px",
                  color: colors.highlight,
                  fontWeight: 600,
                  textTransform: "none",
                  background: colors.accentSolid,
                  "&:hover": { background: colors.accentSolidHover },
                }}
              >
                {editSaving ? <CircularProgress size={20} color="inherit" /> : "Save changes"}
              </Button>
            </DialogActions>
          </Box>
        </DialogContent>
      </Dialog>

      {/* ---------- Delete confirm ---------- */}
      <Dialog
        open={Boolean(deleting)}
        onClose={() => (removing ? null : setDeleting(null))}
        maxWidth="xs"
        fullWidth
        sx={dialogPaperSx}
      >
        <DialogTitle sx={{ fontSize: 18, fontWeight: 700 }}>Delete this warning?</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: colors.muted, fontSize: 15, lineHeight: 1.7 }}>
            &quot;{deleting?.message}&quot; will be removed permanently and will no longer show on your portfolio.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setDeleting(null)}
            disabled={removing}
            sx={{ color: colors.text, textTransform: "none", fontWeight: 600 }}
          >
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

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={4000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={toast?.type === "error" ? "error" : "success"}
          onClose={() => setToast(null)}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {toast?.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}
