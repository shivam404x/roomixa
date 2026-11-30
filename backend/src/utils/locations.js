/**
 * Normalized Indian Location Hierarchy & Society Deduplication Catalog
 */

export const LOCATION_CATALOG = [
  {
    country: 'India',
    state: 'Delhi',
    city: 'Delhi NCR',
    sectors: [
      { name: 'Hauz Khas', nearby: ['Malviya Nagar', 'Saket', 'Green Park', 'Vasant Kunj'] },
      { name: 'Malviya Nagar', nearby: ['Hauz Khas', 'Saket', 'Green Park'] },
      { name: 'Saket', nearby: ['Malviya Nagar', 'Hauz Khas', 'Vasant Kunj'] },
      { name: 'Vasant Kunj', nearby: ['Hauz Khas', 'Saket', 'DLF Phase 3'] },
      { name: 'North Campus', nearby: ['Kamla Nagar', 'Mukherjee Nagar', 'Model Town'] },
      { name: 'Kamla Nagar', nearby: ['North Campus', 'Model Town'] },
      { name: 'Noida Sector 62', nearby: ['Noida Sector 63', 'Indirapuram', 'Noida Sector 18'] },
      { name: 'Noida Sector 125', nearby: ['Noida Sector 126', 'Noida Sector 18'] },
      { name: 'Indirapuram', nearby: ['Noida Sector 62', 'Vaishali'] },
      { name: 'DLF Phase 3', nearby: ['Cyber City', 'Sushant Lok', 'Sohna Road Sector 67'] },
      { name: 'Sushant Lok', nearby: ['DLF Phase 3', 'Cyber City', 'Sohna Road Sector 67'] },
      { name: 'Sohna Road Sector 67', nearby: ['Sohna Road Sector 66', 'Sushant Lok'] },
    ],
  },
  {
    country: 'India',
    state: 'Karnataka',
    city: 'Bengaluru',
    sectors: [
      { name: 'Koramangala', nearby: ['HSR Layout', 'BTM Layout', 'Indiranagar', 'Domlur'] },
      { name: 'HSR Layout', nearby: ['Koramangala', 'BTM Layout', 'Bellandur'] },
      { name: 'Indiranagar', nearby: ['Domlur', 'Koramangala', 'Marathahalli'] },
      { name: 'BTM Layout', nearby: ['Koramangala', 'HSR Layout', 'JP Nagar', 'Jayanagar'] },
      { name: 'Bellandur', nearby: ['HSR Layout', 'Marathahalli', 'Whitefield'] },
      { name: 'Whitefield', nearby: ['Marathahalli', 'Bellandur'] },
      { name: 'Marathahalli', nearby: ['Bellandur', 'Whitefield', 'Indiranagar'] },
      { name: 'JP Nagar', nearby: ['BTM Layout', 'Jayanagar'] },
    ],
  },
  {
    country: 'India',
    state: 'Maharashtra',
    city: 'Mumbai',
    sectors: [
      { name: 'Bandra West', nearby: ['Khar West', 'Lower Parel', 'Dadar'] },
      { name: 'Andheri West', nearby: ['Powai', 'Goregaon', 'Malad West'] },
      { name: 'Powai', nearby: ['Andheri West', 'Chembur'] },
      { name: 'Lower Parel', nearby: ['Dadar', 'Bandra West'] },
      { name: 'Navi Mumbai', nearby: ['Chembur', 'Thane West'] },
    ],
  },
  {
    country: 'India',
    state: 'Maharashtra',
    city: 'Pune',
    sectors: [
      { name: 'Viman Nagar', nearby: ['Kalyani Nagar', 'Koregaon Park', 'Kharadi'] },
      { name: 'Koregaon Park', nearby: ['Kalyani Nagar', 'Viman Nagar'] },
      { name: 'Kalyani Nagar', nearby: ['Viman Nagar', 'Koregaon Park', 'Kharadi'] },
      { name: 'Hinjewadi', nearby: ['Wakad', 'Baner'] },
      { name: 'Baner', nearby: ['Wakad', 'Aundh', 'Hinjewadi'] },
      { name: 'Wakad', nearby: ['Hinjewadi', 'Baner'] },
    ],
  },
  {
    country: 'India',
    state: 'Telangana',
    city: 'Hyderabad',
    sectors: [
      { name: 'Kondapur', nearby: ['Gachibowli', 'Madhapur', 'HITEC City'] },
      { name: 'Gachibowli', nearby: ['Kondapur', 'HITEC City', 'Manikonda'] },
      { name: 'Madhapur', nearby: ['HITEC City', 'Kondapur', 'Jubilee Hills'] },
      { name: 'HITEC City', nearby: ['Madhapur', 'Kondapur', 'Gachibowli'] },
      { name: 'Jubilee Hills', nearby: ['Banjara Hills', 'Madhapur'] },
    ],
  },
  {
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Chennai',
    sectors: [
      { name: 'Adyar', nearby: ['Velachery', 'Guindy', 'OMR'] },
      { name: 'Velachery', nearby: ['Adyar', 'Guindy', 'OMR'] },
      { name: 'OMR', nearby: ['Velachery', 'Adyar', 'Thoraipakkam'] },
      { name: 'Anna Nagar', nearby: ['Nungambakkam', 'T. Nagar'] },
    ],
  },
];

export const CANONICAL_SOCIETIES = [
  { societyName: 'Panchsheel Enclave Apartments', city: 'Delhi NCR', state: 'Delhi', sector: 'Hauz Khas', blocks: ['Block A', 'Block B', 'Block C', 'Block D'], latitude: 28.5468, longitude: 77.2134 },
  { societyName: 'Greenview Residency', city: 'Delhi NCR', state: 'Uttar Pradesh', sector: 'Noida Sector 62', blocks: ['Block A', 'Block B', 'Block C'], latitude: 28.6279, longitude: 77.3649 },
  { societyName: 'Mahagun Moderne', city: 'Delhi NCR', state: 'Uttar Pradesh', sector: 'Noida Sector 62', blocks: ['Tower A', 'Tower B', 'Tower C'], latitude: 28.5742, longitude: 77.3865 },
  { societyName: 'Supertech Eco Village', city: 'Delhi NCR', state: 'Uttar Pradesh', sector: 'Noida Sector 62', blocks: ['Block A', 'Block B', 'Block C'], latitude: 28.5912, longitude: 77.4368 },
  { societyName: 'Ireo Victory Valley', city: 'Delhi NCR', state: 'Haryana', sector: 'Sohna Road Sector 67', blocks: ['Tower A', 'Tower B', 'Block C'], latitude: 28.3976, longitude: 77.0685 },
  { societyName: 'M3M Marina', city: 'Delhi NCR', state: 'Haryana', sector: 'Sohna Road Sector 67', blocks: ['Block A', 'Block B', 'Block C'], latitude: 28.3894, longitude: 77.0581 },
  { societyName: 'DLF Cyber Terraces', city: 'Delhi NCR', state: 'Haryana', sector: 'DLF Phase 3', blocks: ['Block U', 'Block V', 'Block S'], latitude: 28.4946, longitude: 77.0941 },
  { societyName: 'Purva Vantage', city: 'Bengaluru', state: 'Karnataka', sector: 'HSR Layout', blocks: ['Block A', 'Block B', 'Block C'], latitude: 12.9121, longitude: 77.6446 },
  { societyName: 'Sovereign Unnati', city: 'Bengaluru', state: 'Karnataka', sector: 'HSR Layout', blocks: ['Tower A', 'Tower B'], latitude: 12.9148, longitude: 77.6382 },
  { societyName: 'Sobha Classic', city: 'Bengaluru', state: 'Karnataka', sector: 'Koramangala', blocks: ['Block 1', 'Block 2', 'Block 3'], latitude: 12.9279, longitude: 77.6271 },
  { societyName: 'Emerald Crest', city: 'Bengaluru', state: 'Karnataka', sector: 'Indiranagar', blocks: ['Block A', 'Block B'], latitude: 12.9784, longitude: 77.6408 },
  { societyName: 'Prestige Shantiniketan', city: 'Bengaluru', state: 'Karnataka', sector: 'Whitefield', blocks: ['Tower 1', 'Tower 2', 'Tower 3'], latitude: 12.9899, longitude: 77.7282 },
  { societyName: 'Clover Park Residency', city: 'Pune', state: 'Maharashtra', sector: 'Viman Nagar', blocks: ['Block A', 'Block B', 'Block C', 'Block D'], latitude: 18.5679, longitude: 73.9143 },
  { societyName: 'Blue Ridge Township', city: 'Pune', state: 'Maharashtra', sector: 'Hinjewadi', blocks: ['Tower 1', 'Tower 2', 'Tower 3'], latitude: 18.5793, longitude: 73.7389 },
  { societyName: 'My Home Mangala', city: 'Hyderabad', state: 'Telangana', sector: 'Kondapur', blocks: ['Block A', 'Block B', 'Block E'], latitude: 17.4622, longitude: 78.3568 },
  { societyName: 'Aparna CyberLife', city: 'Hyderabad', state: 'Telangana', sector: 'Gachibowli', blocks: ['Block A', 'Block B', 'Block C'], latitude: 17.4562, longitude: 78.3188 },
  { societyName: 'Pali Crest CHS', city: 'Mumbai', state: 'Maharashtra', sector: 'Bandra West', blocks: ['Wing A', 'Wing B'], latitude: 19.0607, longitude: 72.8295 },
  { societyName: 'Hiranandani Gardens', city: 'Mumbai', state: 'Maharashtra', sector: 'Powai', blocks: ['Tower A', 'Tower B', 'Tower C'], latitude: 19.1197, longitude: 72.9051 },
];

export function cleanText(str = '') {
  return String(str || '').trim().replace(/\s+/g, ' ');
}

export function normalizeKey(str = '') {
  return cleanText(str)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeCompactKey(str = '') {
  return normalizeKey(str).replace(/\s+/g, '');
}

export function toTitleCase(str = '') {
  return cleanText(str)
    .split(' ')
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : ''))
    .join(' ');
}

export function resolveCanonicalLocation({
  country = 'India',
  state = '',
  city = '',
  sector = '',
  locality = '',
  societyName = '',
  block = '',
  floor = '',
}) {
  const cleanCountry = cleanText(country) || 'India';
  const cleanCityInput = cleanText(city);
  const cityEntry = LOCATION_CATALOG.find(
    (c) => normalizeKey(c.city) === normalizeKey(cleanCityInput)
  );

  const canonicalCity = cityEntry ? cityEntry.city : toTitleCase(cleanCityInput);
  const canonicalState = cleanText(state) || cityEntry?.state || '';

  const rawSector = cleanText(sector || locality);
  const sectorEntry = cityEntry?.sectors.find(
    (s) => normalizeKey(s.name) === normalizeKey(rawSector)
  );
  const canonicalSector = sectorEntry ? sectorEntry.name : toTitleCase(rawSector);
  const canonicalLocality = cleanText(locality) ? toTitleCase(locality) : canonicalSector;

  const rawSociety = cleanText(societyName);
  const compactSociety = normalizeCompactKey(rawSociety);
  const knownSociety = CANONICAL_SOCIETIES.find(
    (s) =>
      normalizeCompactKey(s.societyName) === compactSociety ||
      (compactSociety &&
        normalizeCompactKey(s.societyName).includes(compactSociety) &&
        compactSociety.length >= 6 &&
        (!canonicalCity || normalizeKey(s.city) === normalizeKey(canonicalCity)))
  );

  const canonicalSociety = knownSociety
    ? knownSociety.societyName
    : toTitleCase(rawSociety);

  const rawBlock = cleanText(block);
  const canonicalBlock = rawBlock
    ? toTitleCase(rawBlock.replace(/^block\s*[-:]?\s*/i, 'Block ').replace(/^tower\s*[-:]?\s*/i, 'Tower '))
    : '';

  return {
    country: cleanCountry,
    state: canonicalState,
    city: canonicalCity,
    sector: canonicalSector,
    locality: canonicalLocality,
    societyName: canonicalSociety,
    societyKey: normalizeCompactKey(canonicalSociety),
    sectorKey: normalizeKey(canonicalSector),
    block: canonicalBlock,
    blockKey: normalizeCompactKey(canonicalBlock),
    floor: cleanText(floor),
  };
}

export function getNearbySectors(city, sector) {
  const cityEntry = LOCATION_CATALOG.find(
    (c) => normalizeKey(c.city) === normalizeKey(city)
  );
  if (!cityEntry) return [];
  const secEntry = cityEntry.sectors.find(
    (s) => normalizeKey(s.name) === normalizeKey(sector)
  );
  return secEntry ? secEntry.nearby : [];
}
