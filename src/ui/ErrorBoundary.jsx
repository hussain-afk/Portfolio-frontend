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
          color: "#F1F6F3",
          background: "#060908",
        }}
      >
        <div style={{ maxWidth: 520 }}>
          <p style={{ margin: 0, fontSize: 13, letterSpacing: 2, textTransform: "uppercase", color: "#2BFF88" }}>
            Something went wrong
          </p>
          <h1 style={{ margin: "12px 0", fontSize: 32, lineHeight: 1.2 }}>
            This page hit an unexpected error
          </h1>
          <p style={{ margin: 0, color: "#D5E0D9", lineHeight: 1.7 }}>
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
              background: "#0B9A4B",
            }}
          >
            Reload the page
          </button>
        </div>
      </div>
    );
  }
}
