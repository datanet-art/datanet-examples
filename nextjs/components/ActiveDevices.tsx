"use client";

import { useDataNet } from "../lib/useDataNet";

export function ActiveDevices() {
  const { members, serverOccupancy } = useDataNet();
  return (
    <section className="panel devices-panel">
      <div className="panel-heading">
        <div><span className="panel-kicker">04 · room presence</span><h2>Active devices</h2></div>
        <div className="occupancy"><strong>{members.length}</strong><span>derived</span><b>/</b><strong>{serverOccupancy ?? "—"}</strong><span>server</span></div>
      </div>
      <div className="device-list">
        {members.map((member) => (
          <div className="device-row" key={member.deviceId}>
            <span className="device-color" style={{ background: member.color, boxShadow: `0 0 18px ${member.color}66` }} />
            <div><strong>{member.name}</strong><span>{member.deviceId.slice(0, 16)}</span></div>
            {member.isSelf && <em>you</em>}
          </div>
        ))}
        {members.length === 0 && <div className="empty-state">Presence appears after connection.</div>}
      </div>
    </section>
  );
}
