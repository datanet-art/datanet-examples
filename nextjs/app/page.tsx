"use client";

import dynamic from "next/dynamic";

const LiveRoomApp = dynamic(() => import("../components/LiveRoomApp"), {
  ssr: false,
  loading: () => <main className="connect-shell"><div className="loading-mark">DataNet</div></main>,
});

export default function Page() {
  return <LiveRoomApp />;
}
