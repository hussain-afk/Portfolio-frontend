import { Component } from "react";

/**
 * Catches render errors so a broken section never leaves a blank page.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "Unexpected error" };
  }

  componentDidCatch(error, info) {
    console.error("Portfolio crashed:", error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        role="alert"
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
          textAlign: "center",
          fontFamily: "Inter, system-ui, sans-serif",
          color: "#f1f5f9",
          background: "#0b1018",
        }}
      >
        <div style={{ maxWidth: 520 }}>
          <p style={{ margin: 0, fontSize: 13, letterSpacing: 2, textTransform: "uppercase", color: "#60a5fa" }}>
            Something went wrong
          </p>
          <h1 style={{ margin: "12px 0", fontSize: 32, lineHeight: 1.2 }}>
            This page hit an unexpected error
          </h1>
          <p style={{ margin: 0, color: "#94a3b8", lineHeight: 1.7 }}>
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              marginTop: 24,
              padding: "12px 22px",
              borderRadius: 12,
              border: "none",
              cursor: "pointer",
              color: "#fff",
              fontWeight: 600,
              fontSize: 15,
              background: "#2563eb",
            }}
          >
            Reload the page
          </button>
        </div>
      </div>
    );
  }
}
