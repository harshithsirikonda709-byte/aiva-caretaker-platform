export function getHealthStatus() {
  return {
    status: 'ok',
    service: 'carecircle-api',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
  };
}
