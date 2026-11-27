import { Component, type ReactNode } from "react";

export class ErrorBoundary extends Component<
  { children: ReactNode },
  { error?: Error }
> {
  state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert">
        <h1>Something went wrong</h1>
        <p>{this.state.error.message}</p>
        <a href={import.meta.env.BASE_URL}>Back to portfolio</a>
      </div>
    );
  }
}
