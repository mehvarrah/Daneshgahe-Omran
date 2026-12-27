import React, { type ReactNode } from 'react';

interface GlassErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface GlassErrorBoundaryState {
  failed: boolean;
}

/**
 * Silent local boundary around optional WebGL2 Liquid Glass widgets.
 * If a GPU/WebGL2 driver, dom-snapshot, or lazy chunk hiccups on scroll or route transition,
 * the component degrades gracefully to its pixel-matched CSS Liquid Glass fallback instead
 * of tripping the page-level ErrorBoundary.
 */
export class GlassErrorBoundary extends React.Component<
  GlassErrorBoundaryProps,
  GlassErrorBoundaryState
> {
  constructor(props: GlassErrorBoundaryProps) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError(): GlassErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: unknown): void {
    console.warn('Liquid Glass WebGL fallback activated:', error);
  }

  render(): ReactNode {
    if (this.state.failed) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
