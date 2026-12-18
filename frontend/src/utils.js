export function occupancyColor(c) {
    if (c.status !== 'ACTIVE') return '#94a3b8'
    const o = c.occupancyPercent || 0
    if (o >= 80) return '#ef4444'
    if (o >= 50) return '#f59e0b'
    return '#10b981'
}