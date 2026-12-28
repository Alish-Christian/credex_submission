export function normalizeDatabaseUrl(connectionString?: string) {
  if (!connectionString) return undefined;
  const schemeEnd = connectionString.indexOf('://');
  const hostStart = connectionString.lastIndexOf('@');
  if (schemeEnd < 0 || hostStart < 0) return connectionString;
  const credentials = connectionString.slice(schemeEnd + 3, hostStart);
  const separator = credentials.indexOf(':');
  if (separator < 0) return connectionString;
  const decode = (value:string) => { try { return decodeURIComponent(value); } catch { return value; } };
  const username = encodeURIComponent(decode(credentials.slice(0, separator)));
  const password = encodeURIComponent(decode(credentials.slice(separator + 1)));
  return `${connectionString.slice(0, schemeEnd + 3)}${username}:${password}${connectionString.slice(hostStart)}`;
}
