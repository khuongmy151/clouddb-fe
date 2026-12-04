export function getDbLogo(name: string): string | null {
  const normalized = name.toLowerCase().replace(/\s+/g, '');
  if (normalized.includes('mysql')) return '/logos/mysql.png';
  if (normalized.includes('postgres')) return '/logos/postgresql.png';
  if (normalized.includes('sqlserver') || normalized.includes('mssql')) return '/logos/sqlserver.png';
  if (normalized.includes('mongo')) return '/logos/mongodb.png';
  return null;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}