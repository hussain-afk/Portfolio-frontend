import { useContext, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import {
  DeleteOutlineRounded,
  EditOutlined,
  ImageOutlined,
  Inventory2Outlined,
  WorkspacePremiumOutlined,
  ConstructionOutlined,
  CloseRounded,
} from "@mui/icons-material";
import { Context } from "../../../context/Context.jsx";
import { getColors } from "../../getColors";
import {
  updateProject,
  deleteProject,
  updateInWorkingProject,
  deleteInWorkingProject,
  updateCertificate,
  deleteCertificate,
} from "../../../api/admin.api.js";
import { getFieldSx, FileUpload, splitList } from "./FormUI";

const TYPES = [
  { id: "projects", label: "Projects", icon: Inventory2Outlined },
  { id: "inworking", label: "In progress", icon: ConstructionOutlined },
  { id: "certificates", label: "Certificates", icon: WorkspacePremiumOutlined },
];

const emptyForm = {
  title: "",
  category: "",
  description: "",
  tech: "",
  liveUrl: "",
  githubUrl: "",
  issuer: "",
  date: "",
  expires: "",
  credentialId: "",
  credentialUrl: "",
  skills: "",
};

const toFormData = (fields, files = {}) => {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) formData.append(key, value);
  });
  Object.entries(files).forEach(([key, file]) => {
    if (file) formData.append(key, file);
  });
  return formData;
};

export default function ManageContent({ isDark = true }) {
  const colors = getColors(isDark);
  const {
    projects = [],
    inWorkingProjects = [],
    certificates = [],
    refreshData,
  } = useContext(Context) || {};

  const [type, setType] = useState("projects");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState(null);
  const [logo, setLogo] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [toast, setToast] = useState(null);

  const lists = useMemo(
    () => ({
      projects: Array.isArray(projects) ? projects : [],
      inworking: Array.isArray(inWorkingProjects) ? inWorkingProjects : [],
      certificates: Array.isArray(certificates) ? certificates : [],
    }),
    [projects, inWorkingProjects, certificates]
  );

  const items = lists[type] || [];

  const openEdit = (item) => {
    setType(type);
    setEditing({ id: item._id, type });
    setImage(null);
    setLogo(null);
    setForm({
      ...emptyForm,
      title: item.title || "",
      category: item.category || "",
      description: item.description || "",
      tech: Array.isArray(item.tech) ? item.tech.join(", ") : item.tech || "",
      liveUrl: item.liveUrl || "",
      githubUrl: item.githubUrl || "",
      issuer: item.issuer || "",
      date: item.date || "",
      expires: item.expires || "",
      credentialId: item.credentialId || "",
      credentialUrl: item.credentialUrl || "",
      skills: Array.isArray(item.skills) ? item.skills.join(", ") : item.skills || "",
    });
  };

  const closeEdit = () => {
    if (saving) return;
    setEditing(null);
  };

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSave = async (event) => {
    event.preventDefault();
    if (!editing) return;
    setSaving(true);

    try {
      if (editing.type === "projects") {
        await updateProject(editing.id, {
          title: form.title,
          category: form.category,
          description: form.description,
          tech: splitList(form.tech),
          liveUrl: form.liveUrl,
          githubUrl: form.githubUrl,
          ...(image ? { image } : {}),
        });
      } else if (editing.type === "inworking") {
        await updateInWorkingProject(editing.id, {
          title: form.title,
          description: form.description,
          tech: splitList(form.tech),
          liveUrl: form.liveUrl,
          githubUrl: form.githubUrl,
          ...(image ? { image } : {}),
        });
      } else {
        const payload = toFormData(
          {
            title: form.title,
            issuer: form.issuer,
            date: form.date,
            expires: form.expires,
            credentialId: form.credentialId,
            credentialUrl: form.credentialUrl,
            skills: JSON.stringify(splitList(form.skills)),
          },
          { images: image, logo }
        );
        await updateCertificate(editing.id, payload);
      }

      await refreshData?.();
      setToast({ type: "success", text: "Changes saved successfully." });
      setEditing(null);
    } catch (error) {
      setToast({ type: "error", text: error.message || "Unable to save changes." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setRemoving(true);

    try {
      if (deleting.type === "projects") await deleteProject(deleting.id);
      else if (deleting.type === "inworking") await deleteInWorkingProject(deleting.id);
      else await deleteCertificate(deleting.id);

      await refreshData?.();
      setToast({ type: "success", text: "Item deleted successfully." });
      setDeleting(null);
    } catch (error) {
      setToast({ type: "error", text: error.message || "Unable to delete item." });
    } finally {
      setRemoving(false);
    }
  };

  const fieldSx = getFieldSx(colors);

  const itemTitle = (item) => item.title || "Untitled";
  const itemSubtitle = (item) => {
    if (type === "certificates") return [item.issuer, item.date].filter(Boolean).join(" · ");
    if (type === "projects") return item.category || "Project";
    return "In progress";
  };

  return (
    <Box component="section" aria-labelledby="manage-content-title">
      <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 2, mb: 3 }}>
        <Box>
          <Typography
            id="manage-content-title"
            component="h2"
            sx={{ color: colors.text, fontSize: 26, fontWeight: 800, letterSpacing: "-0.6px" }}
          >
            Manage content
          </Typography>
          <Typography sx={{ mt: 0.5, color: colors.muted, fontSize: 14 }}>
            Edit or delete anything you already published.
          </Typography>
        </Box>
        <Button
          onClick={() => refreshData?.()}
          sx={{
            px: 2,
            py: 0.9,
            borderRadius: "12px",
            color: colors.text,
            fontWeight: 600,
            textTransform: "none",
            border: `1px solid ${colors.border}`,
            "&:hover": { background: colors.hover },
          }}
        >
          Refresh list
        </Button>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 3 }}>
        {TYPES.map((tab) => {
          const Icon = tab.icon;
          const active = type === tab.id;
          return (
            <Button
              key={tab.id}
              onClick={() => setType(tab.id)}
              aria-pressed={active}
              startIcon={<Icon sx={{ fontSize: 18 }} />}
              sx={{
                px: 2,
                py: 0.9,
                borderRadius: "999px",
                color: active ? colors.highlight : colors.muted,
                fontWeight: 600,
                fontSize: 13.5,
                textTransform: "none",
                background: active ? colors.accentSolid : "transparent",
                border: `1px solid ${active ? colors.accentSolid : colors.border}`,
                "&:hover": {
                  color: active ? colors.highlight : colors.text,
                  background: active ? colors.accentSolidHover : colors.hover,
                },
              }}
            >
              {tab.label}
              <Box
                component="span"
                sx={{
                  ml: 1,
                  minWidth: 20,
                  px: 0.75,
                  borderRadius: "999px",
                  fontSize: 11.5,
                  fontWeight: 700,
                  lineHeight: "20px",
                  textAlign: "center",
                  color: active ? colors.highlight : colors.muted,
                  background: active ? "rgba(255,255,255,0.22)" : colors.hover,
                }}
              >
                {(lists[tab.id] || []).length}
              </Box>
            </Button>
          );
        })}
      </Box>

      {items.length === 0 ? (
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
          <Inventory2Outlined sx={{ fontSize: 34, color: colors.accent }} />
          <Typography sx={{ color: colors.text, fontWeight: 600 }}>Nothing here yet</Typography>
          <Typography sx={{ fontSize: 14 }}>Add some content and it will show up here.</Typography>
        </Box>
      ) : (
        <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none", display: "grid", gap: 1.5 }}>
          {items.map((item) => (
            <Box
              component="li"
              key={item._id}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                p: { xs: 1.5, sm: 2 },
                borderRadius: "16px",
                background: colors.card,
                border: `1px solid ${colors.border}`,
                transition: "border-color 150ms ease",
                "&:hover": { borderColor: colors.accent },
              }}
            >
              <Box
                sx={{
                  width: 74,
                  height: 58,
                  flexShrink: 0,
                  overflow: "hidden",
                  display: "grid",
                  placeItems: "center",
                  borderRadius: "10px",
                  color: colors.muted,
                  background: colors.hover,
                }}
              >
                {item.image ? (
                  <Box
                    component="img"
                    src={item.image}
                    alt=""
                    loading="lazy"
                    sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <ImageOutlined />
                )}
              </Box>

              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography noWrap sx={{ color: colors.text, fontSize: 15.5, fontWeight: 700 }}>
                  {itemTitle(item)}
                </Typography>
                <Typography noWrap sx={{ mt: 0.25, color: colors.muted, fontSize: 13 }}>
                  {itemSubtitle(item)}
                </Typography>
                {Array.isArray(item.tech) && item.tech.length > 0 && (
                  <Box sx={{ mt: 0.75, display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                    {item.tech.slice(0, 4).map((tech) => (
                      <Chip
                        key={tech}
                        label={tech}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: 11,
                          color: colors.muted,
                          background: colors.hover,
                          borderRadius: "6px",
                        }}
                      />
                    ))}
                  </Box>
                )}
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, flexShrink: 0 }}>
                <IconButton
                  aria-label={`Edit ${itemTitle(item)}`}
                  onClick={() => openEdit(item)}
                  sx={{ color: colors.muted, "&:hover": { color: colors.accent, background: colors.hover } }}
                >
                  <EditOutlined fontSize="small" />
                </IconButton>
                <IconButton
                  aria-label={`Delete ${itemTitle(item)}`}
                  onClick={() => setDeleting({ id: item._id, type, title: itemTitle(item) })}
                  sx={{ color: colors.muted, "&:hover": { color: "#ef4444", background: "rgba(239,68,68,0.10)" } }}
                >
                  <DeleteOutlineRounded fontSize="small" />
                </IconButton>
              </Box>
            </Box>
          ))}
        </Box>
      )}

      {/* ---------- Edit dialog ---------- */}
      <Dialog
        open={Boolean(editing)}
        onClose={closeEdit}
        fullWidth
        maxWidth="sm"
        aria-labelledby="edit-content-title"
        sx={{
          "& .MuiDialog-paper": {
            m: { xs: 1.5, sm: 3 },
            borderRadius: "18px",
            color: colors.text,
            background: colors.card,
            backgroundImage: "none",
            border: `1px solid ${colors.border}`,
          },
        }}
      >
        <DialogTitle
          id="edit-content-title"
          sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, fontSize: 19, fontWeight: 700 }}
        >
          Edit {editing?.type === "projects" ? "project" : editing?.type === "inworking" ? "in-progress project" : "certificate"}
          <IconButton onClick={closeEdit} aria-label="Close" sx={{ color: colors.muted }}>
            <CloseRounded />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          <Box component="form" onSubmit={handleSave} sx={{ mt: 0.5, display: "grid", gap: 2.25 }}>
            <TextField label="Title" value={form.title} onChange={update("title")} required fullWidth sx={fieldSx} />

            {editing?.type === "certificates" ? (
              <>
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2.25 }}>
                  <TextField label="Issuer" value={form.issuer} onChange={update("issuer")} required sx={fieldSx} />
                  <TextField label="Date" value={form.date} onChange={update("date")} required sx={fieldSx} />
                  <TextField label="Expires" value={form.expires} onChange={update("expires")} sx={fieldSx} />
                  <TextField label="Credential ID" value={form.credentialId} onChange={update("credentialId")} sx={fieldSx} />
                </Box>
                <TextField label="Credential URL" value={form.credentialUrl} onChange={update("credentialUrl")} sx={fieldSx} />
                <TextField label="Skills (comma separated)" value={form.skills} onChange={update("skills")} sx={fieldSx} />
                <FileUpload colors={colors} label="Replace certificate image" hint="PNG, JPG or WebP" file={image} onChange={setImage} />
                <FileUpload colors={colors} label="Replace issuer logo" hint="Optional" file={logo} onChange={setLogo} />
              </>
            ) : (
              <>
                {editing?.type === "projects" && (
                  <TextField label="Category" value={form.category} onChange={update("category")} required sx={fieldSx} />
                )}
                <TextField label="Description" value={form.description} onChange={update("description")} multiline minRows={3} required sx={fieldSx} />
                <TextField label="Tech (comma separated)" value={form.tech} onChange={update("tech")} sx={fieldSx} />
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2.25 }}>
                  <TextField label="Live URL" value={form.liveUrl} onChange={update("liveUrl")} sx={fieldSx} />
                  <TextField label="GitHub URL" value={form.githubUrl} onChange={update("githubUrl")} sx={fieldSx} />
                </Box>
                <FileUpload colors={colors} label="Replace cover image" hint="PNG, JPG or WebP" file={image} onChange={setImage} />
              </>
            )}

            <DialogActions sx={{ px: 0, pt: 1 }}>
              <Button onClick={closeEdit} disabled={saving} sx={{ color: colors.text, textTransform: "none", fontWeight: 600 }}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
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
                {saving ? <CircularProgress size={20} color="inherit" /> : "Save changes"}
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
        <DialogTitle sx={{ fontSize: 18, fontWeight: 700 }}>Delete this item?</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: colors.muted, fontSize: 15, lineHeight: 1.7 }}>
            &quot;{deleting?.title}&quot; will be removed from your portfolio. This cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDeleting(null)} disabled={removing} sx={{ color: colors.text, textTransform: "none", fontWeight: 600 }}>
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
