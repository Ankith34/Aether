import { NODES } from '../../../lib/nodes';

export async function GET() {
  const results = await Promise.allSettled(
    NODES.map(async (node) => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2000); // 2s timeout
      try {
        const [healthRes, metricsRes] = await Promise.all([
          fetch(`http://${node.ip}:${node.port}/health`, { signal: controller.signal }),
          fetch(`http://${node.ip}:${node.port}/metrics`, { signal: controller.signal }),
        ]);
        clearTimeout(timeout);
        const health = await healthRes.json();
        const metrics = await metricsRes.json();
        return { ...node, ...health, ...metrics, online: true };
      } catch {
        clearTimeout(timeout);
        return { ...node, online: false, status: 'unreachable' };
      }
    })
  );

  const nodes = results.map(r =>
    r.status === 'fulfilled' ? r.value : { online: false }
  );

  return Response.json({ nodes, timestamp: Date.now() });
}