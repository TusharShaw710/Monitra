import { isIP } from 'node:net';

function createValidationError(message) {
  return Object.assign(new Error(message), { statusCode: 400 });
}

function ipv4ToBigInt(address) {
  return address.split('.').reduce((value, octet) => (value << 8n) | BigInt(octet), 0n);
}

function isInIpv4Range(address, network, prefixLength) {
  const shift = 32n - BigInt(prefixLength);
  return (ipv4ToBigInt(address) >> shift) === (ipv4ToBigInt(network) >> shift);
}

const blockedIpv4Ranges = [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.88.99.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 4],
  ['240.0.0.0', 4],
];

function expandIpv6(address) {
  let value = address.toLowerCase();

  if (value.includes('.')) {
    const lastColon = value.lastIndexOf(':');
    const ipv4Part = value.slice(lastColon + 1);
    const ipv4Value = ipv4ToBigInt(ipv4Part);
    const highGroup = Number((ipv4Value >> 16n) & 0xffffn).toString(16);
    const lowGroup = Number(ipv4Value & 0xffffn).toString(16);
    value = `${value.slice(0, lastColon)}:${highGroup}:${lowGroup}`;
  }

  const halves = value.split('::');
  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves.length > 1 && halves[1] ? halves[1].split(':') : [];
  const missingGroups = 8 - left.length - right.length;
  const groups = halves.length === 1
    ? left
    : [...left, ...Array(missingGroups).fill('0'), ...right];

  if (groups.length !== 8 || groups.some((group) => !/^[0-9a-f]{1,4}$/.test(group))) {
    throw createValidationError('URL must contain a valid IP address.');
  }

  return BigInt(`0x${groups.map((group) => group.padStart(4, '0')).join('')}`);
}

function isInIpv6Range(address, network, prefixLength) {
  const shift = 128n - BigInt(prefixLength);
  return (address >> shift) === (expandIpv6(network) >> shift);
}

function isBlockedIpAddress(hostname) {
  const address = hostname.startsWith('[') && hostname.endsWith(']')
    ? hostname.slice(1, -1)
    : hostname;
  const addressType = isIP(address);

  if (addressType === 4) {
    return blockedIpv4Ranges.some(([network, prefixLength]) =>
      isInIpv4Range(address, network, prefixLength));
  }

  if (addressType === 6) {
    const numericAddress = expandIpv6(address);
    const isGlobalUnicast = isInIpv6Range(numericAddress, '2000::', 3);
    const isSpecialPurpose = [
      ['2001::', 23],
      ['2001:2::', 48],
      ['2001:10::', 28],
      ['2001:20::', 28],
      ['2001:db8::', 32],
      ['2002::', 16],
      ['3fff::', 20],
    ].some(([network, prefixLength]) => isInIpv6Range(numericAddress, network, prefixLength));

    return !isGlobalUnicast || isSpecialPurpose;
  }

  return false;
}

function isLocalHostname(hostname) {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  const localNames = new Set(['localhost', 'localhost.localdomain', 'metadata']);
  const localSuffixes = [
    '.localhost',
    '.local',
    '.localdomain',
    '.lan',
    '.internal',
    '.home',
    '.home.arpa',
    '.test',
    '.invalid',
    '.example',
    '.onion',
    '.arpa',
  ];

  return localNames.has(host) || !host.includes('.') || localSuffixes.some((suffix) => host.endsWith(suffix));
}

function isWellFormedHostname(hostname) {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  if (!host || host.length > 253) return false;

  return host.split('.').every((label) =>
    label.length <= 63 && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label));
}

/**
 * Parses and normalizes a website URL, while rejecting unsafe literal destinations.
 * DNS is deliberately not resolved here; a monitoring worker must validate all resolved
 * addresses immediately before each connection and validate every redirect destination.
 */
export function normalizeWebsiteUrl(value) {
  if (typeof value !== 'string' || !value.trim()) {
    throw createValidationError('A website URL is required.');
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(value.trim());
  } catch {
    throw createValidationError('Enter a valid website URL.');
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw createValidationError('Website URLs must use HTTP or HTTPS.');
  }

  if (parsedUrl.username || parsedUrl.password) {
    throw createValidationError('Website URLs must not contain credentials.');
  }

  const hostname = parsedUrl.hostname;
  const ipLiteral = hostname.startsWith('[') && hostname.endsWith(']')
    ? hostname.slice(1, -1)
    : hostname;
  const isIpLiteral = isIP(ipLiteral) !== 0;

  if (
    !hostname ||
    (!isIpLiteral && (isLocalHostname(hostname) || !isWellFormedHostname(hostname))) ||
    isBlockedIpAddress(hostname)
  ) {
    throw createValidationError('Website URL must use a public hostname or IP address.');
  }

  parsedUrl.hash = '';
  return parsedUrl.toString();
}
