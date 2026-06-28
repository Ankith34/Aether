// app/page.jsx — main dashboard
'use client';
import { useState, useEffect } from 'react';

export default function Dashboard() {
  const [cluster, setCluster] = useState(null);

  // Poll every 3 seconds
  useEffect(() => {
    const fetchCluster = async () => {
      const res = await fetch('/api/cluster');
      const data = await res.json();
      setCluster(data);
    };
    fetchCluster();
    const interval = setInterval(fetchCluster, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="bg-gray-950 min-h-screen text-gray-100 p-6 font-mono">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 border-b border-gray-800 pb-4">
          <h1 className="text-xl font-bold text-white">Aether — Dashboard</h1>
          <span className="text-xs text-gray-500">
            {cluster ? `Updated ${new Date(cluster.timestamp).toLocaleTimeString()}` : 'Connecting...'}
          </span>
        </div>

        {/* Node Grid */}
        <div className="grid grid-cols-3 gap-4">
          {cluster?.nodes.map(node => (
            <NodeCard key={node.id} node={node} />
          ))}
        </div>
      </div>
    </main>
  );
}

function NodeCard({ node }) {
  const statusColor = node.online ? 'text-green-400' : 'text-red-400';
  const statusDot = node.online ? 'bg-green-400' : 'bg-red-500';

  return (
    <div className="bg-gray-900 border border-gray-800 rounded p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-bold text-white">{node.label}</span>
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 rounded-full ${statusDot}`}></div>
          <span className={`text-xs ${statusColor}`}>
            {node.online ? 'online' : 'offline'}
          </span>
        </div>
      </div>

      {node.online ? (
        <div className="space-y-2 text-xs">
          <MetricRow label="CPU" value={`${node.cpu_percent}%`} percent={node.cpu_percent} />
          <MetricRow label="RAM" value={`${node.ram_percent}%`} percent={node.ram_percent} />
          <MetricRow label="Disk" value={`${node.disk_used_gb}/${node.disk_total_gb} GB`}
            percent={(node.disk_used_gb / node.disk_total_gb) * 100} />
          <div className="text-gray-500 pt-1">Uptime: {formatUptime(node.uptime_seconds)}</div>
        </div>
      ) : (
        <div className="text-xs text-gray-600 mt-2">Node unreachable</div>
      )}
    </div>
  );
}

function MetricRow({ label, value, percent }) {
  const barColor = percent > 85 ? 'bg-red-500' : percent > 60 ? 'bg-yellow-500' : 'bg-green-500';
  return (
    <div>
      <div className="flex justify-between text-gray-400 mb-0.5">
        <span>{label}</span>
        <span className="text-gray-300">{value}</span>
      </div>
      <div className="bg-gray-800 rounded-full h-1">
        <div className={`h-1 rounded-full ${barColor}`} style={{ width: `${Math.min(percent, 100)}%` }}></div>
      </div>
    </div>
  );
}

function formatUptime(seconds) {
  if (!seconds) return '—';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
}