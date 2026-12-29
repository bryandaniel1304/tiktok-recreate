"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode; fallback: ReactNode };

export class SceneBoundary extends Component<Props, { failed: boolean }> {
  constructor(props: Props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn("Arus WebGL scene fell back to CSS:", error.message, info.componentStack?.split("\n")[1]);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
