import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    // You can log error info here if needed
  }
  render() {
    if (this.state.hasError) {
      return <div className="alert alert-danger">Something went wrong rendering this chart.</div>;
    }
    return this.props.children;
  }
}
