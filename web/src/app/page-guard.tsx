import { Component, type ReactNode } from "react";
import { useLocation } from "react-router";

import { routes } from "./routes.js";

/** Only a class can catch what a page throws. */
class Guard extends Component<{ readonly children: ReactNode; readonly path: string }, { readonly hasFailed: boolean }> {
  override state = { hasFailed: false };

  static getDerivedStateFromError(): { readonly hasFailed: boolean } {
    return { hasFailed: true };
  }

  override componentDidUpdate(before: { readonly path: string }): void {
    if (this.state.hasFailed && before.path !== this.props.path) {
      this.setState({ hasFailed: false });
    }
  }

  override render(): ReactNode {
    if (!this.state.hasFailed) {
      return this.props.children;
    }
    return (
      <main className="page-failed">
        <div role="alert">
          <h1>Halaman ini belum bisa dibuka</h1>
          <p>Periksa koneksi internet, lalu muat ulang. Catatan hafalan dan rekaman tetap aman di perangkat ini.</p>
        </div>
        <button className="main-button" onClick={() => window.location.reload()} type="button">Muat ulang</button>
        {/* A fresh start, not a route change: the page that broke is left behind for good. */}
        <a href={routes.home}>Kembali ke rumah</a>
      </main>
    );
  }
}

/** A page that breaks never leaves a child in front of an empty screen. */
export function PageGuard({ children }: { readonly children: ReactNode }) {
  const { pathname } = useLocation();
  return <Guard path={pathname}>{children}</Guard>;
}
