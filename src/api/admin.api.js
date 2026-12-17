import axios from "axios";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://mhmdev-portfolio-backend.vercel.app/admin"
).replace(/\/$/, "");

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Include the httpOnly auth cookie
});

const getApiError = (error, fallback) => {
  const normalized = new Error(error?.response?.data?.message || error?.message || fallback);
  normalized.status = error?.response?.status;
  return normalized;
};

/* ------------------------------------------------------------------ */
/* FormData helpers                                                     */
/* ------------------------------------------------------------------ */

const isFile = (value) =>
  typeof File !== "undefined" &&
  (value instanceof File || (typeof Blob !== "undefined" && value instanceof Blob));

const appendValue = (formData, key, value) => {
  if (value === undefined || value === null || value === "") return;

  if (isFile(value)) {
    formData.append(key, value);
    return;
  }

  if (Array.isArray(value)) {
    if (value.some(isFile)) {
      value.forEach((item) => {
        if (isFile(item)) formData.append(key, item);
      });
      return;
    }
    formData.append(key, JSON.stringify(value));
    return;
  }

  if (typeof value === "object") {
    formData.append(key, JSON.stringify(value));
    return;
  }

  formData.append(key, value);
};

const hasFile = (data) => {
  if (!data || typeof data !== "object" || data instanceof FormData) return false;
  return Object.values(data).some(
    (value) => isFile(value) || (Array.isArray(value) && value.some(isFile))
  );
};

const toFormData = (data) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => appendValue(formData, key, value));
  return formData;
};

const normalizePayload = (data) => {
  if (!data || typeof data !== "object") return data;
  if (data instanceof FormData) return data;
  return hasFile(data) ? toFormData(data) : data;
};

const request = async (method, url, data, fallback) => {
  try {
    const response = await api.request({
      method,
      url,
      data: normalizePayload(data),
    });
    return response.data;
  } catch (error) {
    throw getApiError(error, fallback);
  }
};

/* ------------------------------------------------------------------ */
/* Auth                                                                 */
/* ------------------------------------------------------------------ */

export const login = (email, password) =>
  request("post", "/login", { email, password }, "Login failed");

export const logout = () => request("post", "/logout", null, "Logout failed");

export const getSession = () => request("get", "/session", null, "Session check failed");

export const getStats = () => request("get", "/stats", null, "Failed to fetch stats");

/* ------------------------------------------------------------------ */
/* Hero + portfolio sections                                            */
/* ------------------------------------------------------------------ */

export const getHero = () => request("get", "/hero", null, "Failed to fetch hero settings");

export const updateHero = (heroData) =>
  request("put", "/hero", heroData, "Failed to update hero settings");

export const getPortfolioSections = () =>
  request("get", "/portfolio-sections", null, "Failed to fetch portfolio sections");

export const updatePortfolioSections = (sections) =>
  request("put", "/portfolio-sections", sections, "Failed to update portfolio sections");

/* ------------------------------------------------------------------ */
/* Projects                                                             */
/* ------------------------------------------------------------------ */

export const addProject = (projectData) =>
  request("post", "/add-project", projectData, "Failed to add project");

export const updateProject = (id, projectData) =>
  request("put", `/projects/${id}`, projectData, "Failed to update project");

export const deleteProject = (id) =>
  request("delete", `/projects/${id}`, null, "Failed to delete project");

export const getProjects = () => request("get", "/projects", null, "Failed to fetch projects");

/* ------------------------------------------------------------------ */
/* In-working projects                                                  */
/* ------------------------------------------------------------------ */

export const addInWorkingProject = (projectData) =>
  request("post", "/add-w-project", projectData, "Failed to add in working project");

export const updateInWorkingProject = (id, projectData) =>
  request("put", `/in-working-projects/${id}`, projectData, "Failed to update in-working project");

export const deleteInWorkingProject = (id) =>
  request("delete", `/in-working-projects/${id}`, null, "Failed to delete in-working project");

export const getInWorkingProjects = () =>
  request("get", "/in-working-projects", null, "Failed to fetch in working projects");

/* ------------------------------------------------------------------ */
/* Certificates                                                         */
/* ------------------------------------------------------------------ */

export const addCertificate = (certificateData) =>
  request("post", "/add-certificate", certificateData, "Failed to add certificate");

export const updateCertificate = (id, certificateData) =>
  request("put", `/certificates/${id}`, certificateData, "Failed to update certificate");

export const deleteCertificate = (id) =>
  request("delete", `/certificates/${id}`, null, "Failed to delete certificate");

export const getCertificates = () =>
  request("get", "/certificates", null, "Failed to fetch certificates");

/* ------------------------------------------------------------------ */
/* Messages                                                             */
/* ------------------------------------------------------------------ */

export const sendMessage = (messageData) =>
  request("post", "/message", messageData, "Failed to send message");

export const getMessages = () =>
  request("get", "/all-messages", null, "Failed to fetch messages");

export const markMessageRead = (id, read) =>
  request("patch", `/all-messages/${id}/read`, { read }, "Failed to update message");

export const deleteMessage = (id) =>
  request("delete", `/all-messages/${id}`, null, "Failed to delete message");

/* ------------------------------------------------------------------ */
/* Warnings / announcements                                             */
/* ------------------------------------------------------------------ */

// Public: only active warnings (shown on the portfolio)
export const getPublicWarnings = () =>
  request("get", "/warnings", null, "Failed to fetch warnings");

// Admin: every warning, including hidden ones
export const getWarningMessages = () =>
  request("get", "/all-warnings", null, "Failed to fetch warning messages");

export const addWarningMessage = (messageData) =>
  request("post", "/add-warning", messageData, "Failed to add warning message");

export const updateWarningMessage = (id, messageData) =>
  request("put", `/update-warning/${id}`, messageData, "Failed to update warning message");

export const deleteWarningMessage = (id) =>
  request("delete", `/delete-warning/${id}`, null, "Failed to delete warning message");