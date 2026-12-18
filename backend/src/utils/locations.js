/**
 * Normalized Indian Location Hierarchy & Society Deduplication Catalog
 */

export const LOCATION_CATALOG = [
  {
    country: 'India',
    state: 'Delhi',
    city: 'Delhi NCR',
    sectors: [
      { name: 'Hauz Khas', nearby: ['Malviya Nagar', 'Saket', 'Green Park', 'Vasant Kunj', 'Munirka'] },
      { name: 'Malviya Nagar', nearby: ['Hauz Khas', 'Saket', 'Green Park', 'Sheikh Sarai'] },
      { name: 'Saket', nearby: ['Malviya Nagar', 'Hauz Khas', 'Vasant Kunj', 'Sheikh Sarai'] },
      { name: 'Vasant Kunj', nearby: ['Hauz Khas', 'Saket', 'Munirka', 'DLF Phase 3'] },
      { name: 'Munirka', nearby: ['Vasant Kunj', 'Hauz Khas', 'Green Park'] },
      { name: 'Green Park', nearby: ['Hauz Khas', 'Malviya Nagar', 'Munirka'] },
      { name: 'Alaknanda & Kalkaji', nearby: ['Greater Kailash', 'Lajpat Nagar', 'East of Kailash'] },
      { name: 'East of Kailash', nearby: ['Lajpat Nagar', 'Alaknanda & Kalkaji', 'Greater Kailash'] },
      { name: 'Lajpat Nagar', nearby: ['East of Kailash', 'South Extension', 'Alaknanda & Kalkaji'] },
      { name: 'Sarita Vihar & Jasola', nearby: ['Alaknanda & Kalkaji', 'Okhla', 'Mayur Vihar Phase 1'] },
      { name: 'North Campus', nearby: ['Kamla Nagar', 'Mukherjee Nagar', 'Model Town', 'Vijay Nagar'] },
      { name: 'Kamla Nagar', nearby: ['North Campus', 'Vijay Nagar', 'Mukherjee Nagar'] },
      { name: 'Vijay Nagar & Hudson Lane', nearby: ['North Campus', 'Kamla Nagar', 'Model Town'] },
      { name: 'Mukherjee Nagar', nearby: ['North Campus', 'Model Town', 'Vijay Nagar & Hudson Lane'] },
      { name: 'Model Town', nearby: ['North Campus', 'Mukherjee Nagar', 'Pitampura'] },
      { name: 'Rajinder Nagar & Karol Bagh', nearby: ['Patel Nagar', 'Connaught Place'] },
      { name: 'Patel Nagar', nearby: ['Rajinder Nagar & Karol Bagh', 'Rajouri Garden'] },
      { name: 'Dwarka', nearby: ['Janakpuri', 'Vikas Puri', 'Palam Vihar'] },
      { name: 'Janakpuri & Vikas Puri', nearby: ['Dwarka', 'Rajouri Garden', 'Paschim Vihar'] },
      { name: 'Rajouri Garden', nearby: ['Janakpuri & Vikas Puri', 'Patel Nagar', 'Paschim Vihar'] },
      { name: 'Paschim Vihar', nearby: ['Rajouri Garden', 'Pitampura', 'Rohini'] },
      { name: 'Rohini', nearby: ['Pitampura', 'Model Town', 'Paschim Vihar'] },
      { name: 'Pitampura', nearby: ['Rohini', 'Model Town', 'Paschim Vihar'] },
      { name: 'Mayur Vihar Phase 1', nearby: ['IP Extension', 'Laxmi Nagar', 'Noida Sector 18'] },
      { name: 'IP Extension & Patparganj', nearby: ['Mayur Vihar Phase 1', 'Preet Vihar', 'Laxmi Nagar'] },
      { name: 'Laxmi Nagar & Preet Vihar', nearby: ['IP Extension & Patparganj', 'Mayur Vihar Phase 1'] },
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
    state: 'Haryana',
    city: 'Gurugram',
    sectors: [
      { name: 'DLF Phase 1', nearby: ['DLF Phase 2', 'DLF Phase 4', 'MG Road', 'Sushant Lok 1'] },
      { name: 'DLF Phase 2', nearby: ['DLF Phase 1', 'DLF Phase 3', 'MG Road', 'Cyber City'] },
      { name: 'DLF Phase 3', nearby: ['Cyber City', 'DLF Phase 2', 'MG Road', 'Udyog Vihar'] },
      { name: 'DLF Phase 4', nearby: ['Sushant Lok 1', 'DLF Phase 1', 'DLF Phase 5', 'Sector 43'] },
      { name: 'DLF Phase 5', nearby: ['Golf Course Road', 'DLF Phase 4', 'Sector 54', 'Sector 43'] },
      { name: 'MG Road & Chakkarpur', nearby: ['DLF Phase 1', 'DLF Phase 2', 'Sushant Lok 1'] },
      { name: 'Sushant Lok 1', nearby: ['DLF Phase 4', 'Sector 43', 'MG Road & Chakkarpur', 'South City 1'] },
      { name: 'Sector 43 & 45', nearby: ['Sushant Lok 1', 'DLF Phase 4', 'South City 1'] },
      { name: 'South City 1', nearby: ['Sushant Lok 1', 'Sector 45', 'Sector 47', 'Sector 15'] },
      { name: 'South City 2 & Sector 49', nearby: ['Sector 47', 'Sector 48', 'Nirvana Country Sector 50', 'Sohna Road'] },
      { name: 'Sector 47 & 48 (Sohna Road)', nearby: ['South City 2 & Sector 49', 'Sector 66', 'Sector 67'] },
      { name: 'Nirvana Country Sector 50', nearby: ['South City 2 & Sector 49', 'Sector 56', 'Sector 57'] },
      { name: 'Sector 52 & Ardee City', nearby: ['Sector 43 & 45', 'Sector 56', 'Sector 57'] },
      { name: 'Sector 54 & Golf Course Road', nearby: ['DLF Phase 5', 'Sector 56', 'Sector 43 & 45'] },
      { name: 'Sector 56 & 57', nearby: ['Nirvana Country Sector 50', 'Sector 54 & Golf Course Road', 'Sector 52 & Ardee City'] },
      { name: 'Sector 65 & 66 (Golf Course Ext)', nearby: ['Sohna Road Sector 67', 'Sector 47 & 48 (Sohna Road)', 'Nirvana Country Sector 50'] },
      { name: 'Sohna Road Sector 67', nearby: ['Sector 65 & 66 (Golf Course Ext)', 'Sector 47 & 48 (Sohna Road)'] },
      { name: 'Sector 14 & 15', nearby: ['Sector 17', 'South City 1', 'Palam Vihar'] },
      { name: 'Palam Vihar & Sector 21-23', nearby: ['Sector 14 & 15', 'Udyog Vihar', 'Dwarka'] },
      { name: 'New Gurugram (Sector 82-92)', nearby: ['Sector 65 & 66 (Golf Course Ext)'] },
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
  // === DELHI (South, North Campus, Central, West/Dwarka, East, Rohini) — Small, Mid-Size & Large ===
  { societyName: 'Panchsheel Enclave Apartments', city: 'Delhi NCR', state: 'Delhi', sector: 'Hauz Khas', blocks: ['Block A', 'Block B', 'Block C', 'Block D'], latitude: 28.5468, longitude: 77.2134 },
  { societyName: 'Hauz Khas Enclave DDA Flats', city: 'Delhi NCR', state: 'Delhi', sector: 'Hauz Khas', blocks: ['Block A', 'Block B', 'Block C'], latitude: 28.5504, longitude: 77.2066 },
  { societyName: 'Safdarjung Development Area (SDA) Flats', city: 'Delhi NCR', state: 'Delhi', sector: 'Hauz Khas', blocks: ['Block C1', 'Block C2', 'Block C3'], latitude: 28.5462, longitude: 77.1975 },
  { societyName: 'Green Park Extension Blocks', city: 'Delhi NCR', state: 'Delhi', sector: 'Green Park', blocks: ['Block A', 'Block B', 'Block C'], latitude: 28.5594, longitude: 77.2054 },
  { societyName: 'Yusuf Sarai Student Apartments', city: 'Delhi NCR', state: 'Delhi', sector: 'Green Park', blocks: ['Lane 1', 'Lane 2', 'Main Block'], latitude: 28.5612, longitude: 77.2091 },
  { societyName: 'Malviya Nagar Corner Blocks', city: 'Delhi NCR', state: 'Delhi', sector: 'Malviya Nagar', blocks: ['Block A', 'Block B', 'Block C', 'Block G'], latitude: 28.5349, longitude: 77.2121 },
  { societyName: 'Khirki Extension Pockets', city: 'Delhi NCR', state: 'Delhi', sector: 'Malviya Nagar', blocks: ['Pocket A', 'Pocket B', 'Pocket C'], latitude: 28.5318, longitude: 77.2179 },
  { societyName: 'Saket DDA Flats (J-Block)', city: 'Delhi NCR', state: 'Delhi', sector: 'Saket', blocks: ['J Block', 'G Block', 'H Block'], latitude: 28.5245, longitude: 77.2066 },
  { societyName: 'Freedom Fighters Enclave', city: 'Delhi NCR', state: 'Delhi', sector: 'Saket', blocks: ['Block A', 'Block B', 'Block C'], latitude: 28.5132, longitude: 77.2015 },
  { societyName: 'Paryavaran Complex (IGNOU Road)', city: 'Delhi NCR', state: 'Delhi', sector: 'Saket', blocks: ['Lane 1', 'Lane 2', 'Lane 3'], latitude: 28.5112, longitude: 77.2052 },
  { societyName: 'Sheikh Sarai Phase 1 & 2 DDA', city: 'Delhi NCR', state: 'Delhi', sector: 'Malviya Nagar', blocks: ['Phase 1', 'Phase 2'], latitude: 28.5376, longitude: 77.2241 },
  { societyName: 'Vasant Kunj Sector A Pockets', city: 'Delhi NCR', state: 'Delhi', sector: 'Vasant Kunj', blocks: ['Pocket A', 'Pocket B', 'Pocket C'], latitude: 28.5322, longitude: 77.1526 },
  { societyName: 'Vasant Kunj Sector B & C DDA', city: 'Delhi NCR', state: 'Delhi', sector: 'Vasant Kunj', blocks: ['B1', 'B7', 'C8', 'C9'], latitude: 28.5229, longitude: 77.1563 },
  { societyName: 'Vasant Kunj Sector D (Ganga/Yamuna)', city: 'Delhi NCR', state: 'Delhi', sector: 'Vasant Kunj', blocks: ['Ganga', 'Yamuna', 'Narmada'], latitude: 28.5162, longitude: 77.1494 },
  { societyName: 'Saraswati Apartments (Vasant Kunj)', city: 'Delhi NCR', state: 'Delhi', sector: 'Vasant Kunj', blocks: ['Pocket 1', 'Pocket 2', 'Pocket 3'], latitude: 28.5267, longitude: 77.1478 },
  { societyName: 'Munirka Enclave DDA', city: 'Delhi NCR', state: 'Delhi', sector: 'Munirka', blocks: ['Block A', 'Block B', 'Budh Vihar'], latitude: 28.5553, longitude: 77.1714 },
  { societyName: 'Alaknanda DDA Flats (Tara/Nilgiri)', city: 'Delhi NCR', state: 'Delhi', sector: 'Alaknanda & Kalkaji', blocks: ['Tara', 'Nilgiri', 'Gangotri', 'Narmada'], latitude: 28.5273, longitude: 77.2512 },
  { societyName: 'Mandakini Enclave', city: 'Delhi NCR', state: 'Delhi', sector: 'Alaknanda & Kalkaji', blocks: ['Pocket A', 'Pocket B', 'Pocket C'], latitude: 28.5299, longitude: 77.2468 },
  { societyName: 'Kalkaji DDA Flats (Pocket A-K)', city: 'Delhi NCR', state: 'Delhi', sector: 'Alaknanda & Kalkaji', blocks: ['A-11', 'G-Block', 'K-Block'], latitude: 28.5408, longitude: 77.2591 },
  { societyName: 'East of Kailash DDA Flats', city: 'Delhi NCR', state: 'Delhi', sector: 'East of Kailash', blocks: ['Block B', 'Block C', 'Block E'], latitude: 28.5579, longitude: 77.2471 },
  { societyName: 'Lajpat Nagar III & IV Blocks', city: 'Delhi NCR', state: 'Delhi', sector: 'Lajpat Nagar', blocks: ['Lajpat Nagar III', 'Amar Colony', 'Dayanand Colony'], latitude: 28.5677, longitude: 77.2433 },
  { societyName: 'Sarita Vihar Pockets A-M', city: 'Delhi NCR', state: 'Delhi', sector: 'Sarita Vihar & Jasola', blocks: ['Pocket A', 'Pocket C', 'Pocket H', 'Pocket M'], latitude: 28.5326, longitude: 77.2912 },
  { societyName: 'Jasola Vihar DDA Apartments', city: 'Delhi NCR', state: 'Delhi', sector: 'Sarita Vihar & Jasola', blocks: ['Pocket 1', 'Pocket 2', 'Pocket 9B'], latitude: 28.5416, longitude: 77.2901 },
  { societyName: 'Kamla Nagar Student Blocks', city: 'Delhi NCR', state: 'Delhi', sector: 'Kamla Nagar', blocks: ['Block A', 'Block D', 'Malka Ganj'], latitude: 28.6805, longitude: 77.2041 },
  { societyName: 'Vijay Nagar Single-Storey Flats', city: 'Delhi NCR', state: 'Delhi', sector: 'Vijay Nagar & Hudson Lane', blocks: ['Single Storey', 'Double Storey', 'Old Gupta Colony'], latitude: 28.6939, longitude: 77.2035 },
  { societyName: 'Hudson Lane Student Pockets', city: 'Delhi NCR', state: 'Delhi', sector: 'Vijay Nagar & Hudson Lane', blocks: ['GTB Nagar', 'Kingsway Camp'], latitude: 28.6952, longitude: 77.2049 },
  { societyName: 'Mukherjee Nagar Flats', city: 'Delhi NCR', state: 'Delhi', sector: 'Mukherjee Nagar', blocks: ['Batra Cinema', 'Indira Vihar', 'Nehru Vihar'], latitude: 28.7041, longitude: 77.2131 },
  { societyName: 'Model Town II & III Pockets', city: 'Delhi NCR', state: 'Delhi', sector: 'Model Town', blocks: ['Model Town II', 'Model Town III'], latitude: 28.7073, longitude: 77.1932 },
  { societyName: 'Old Rajinder Nagar Blocks', city: 'Delhi NCR', state: 'Delhi', sector: 'Rajinder Nagar & Karol Bagh', blocks: ['Bada Bazar', 'Shankar Road', 'Block 1-15'], latitude: 28.6416, longitude: 77.1852 },
  { societyName: 'Karol Bagh & East Patel Nagar Blocks', city: 'Delhi NCR', state: 'Delhi', sector: 'Patel Nagar', blocks: ['East Patel Nagar', 'West Patel Nagar', 'South Patel Nagar'], latitude: 28.6461, longitude: 77.1691 },
  { societyName: 'Dwarka Sector 6 CGHS Societies', city: 'Delhi NCR', state: 'Delhi', sector: 'Dwarka', blocks: ['Saraswati CGHS', 'Panchdeep', 'Pragati'], latitude: 28.5902, longitude: 77.0652 },
  { societyName: 'Dwarka Sector 10 Vidyasagar Apartments', city: 'Delhi NCR', state: 'Delhi', sector: 'Dwarka', blocks: ['Block A', 'Block B', 'Sadbhavna'], latitude: 28.5811, longitude: 77.0588 },
  { societyName: 'Dwarka Sector 12 Ashiana Apartments', city: 'Delhi NCR', state: 'Delhi', sector: 'Dwarka', blocks: ['Ashiana', 'Kamal Vihar', 'Sunny Valley'], latitude: 28.5941, longitude: 77.0432 },
  { societyName: 'Dwarka Sector 14 Golf Link DDA', city: 'Delhi NCR', state: 'Delhi', sector: 'Dwarka', blocks: ['Pocket A', 'Pocket B', 'Radhika'], latitude: 28.6022, longitude: 77.0265 },
  { societyName: 'Dwarka Sector 19 Sanskriti Apartments', city: 'Delhi NCR', state: 'Delhi', sector: 'Dwarka', blocks: ['Pocket 1', 'Pocket 2', 'Akshardham'], latitude: 28.5782, longitude: 77.0411 },
  { societyName: 'Dwarka Sector 22 Brahma Apartments', city: 'Delhi NCR', state: 'Delhi', sector: 'Dwarka', blocks: ['Brahma', 'Satyam', 'Navrattan'], latitude: 28.5624, longitude: 77.0582 },
  { societyName: 'Dwarka Sector 23 Golf View Apartments', city: 'Delhi NCR', state: 'Delhi', sector: 'Dwarka', blocks: ['Pocket 8', 'Shiksha Vihar'], latitude: 28.5561, longitude: 77.0489 },
  { societyName: 'Janakpuri C-Block & B1 DDA', city: 'Delhi NCR', state: 'Delhi', sector: 'Janakpuri & Vikas Puri', blocks: ['B1 Block', 'C2 Block', 'C4 Block'], latitude: 28.6219, longitude: 77.0878 },
  { societyName: 'Vikas Puri DDA SFS Flats', city: 'Delhi NCR', state: 'Delhi', sector: 'Janakpuri & Vikas Puri', blocks: ['Block A', 'Block G', 'Block H'], latitude: 28.6378, longitude: 77.0715 },
  { societyName: 'Rajouri Garden J & H Block Flats', city: 'Delhi NCR', state: 'Delhi', sector: 'Rajouri Garden', blocks: ['J Block', 'H Block', 'Tagore Garden'], latitude: 28.6476, longitude: 77.1221 },
  { societyName: 'Paschim Vihar Sunder Vihar', city: 'Delhi NCR', state: 'Delhi', sector: 'Paschim Vihar', blocks: ['A-Block', 'B-Block', 'Sunder Vihar'], latitude: 28.6691, longitude: 77.0951 },
  { societyName: 'Rohini Sector 13 CGHS Societies', city: 'Delhi NCR', state: 'Delhi', sector: 'Rohini', blocks: ['Sharda', 'Tarun Vihar', 'Priyadarshini'], latitude: 28.7204, longitude: 77.1269 },
  { societyName: 'Rohini Sector 14DDA Prashant Vihar', city: 'Delhi NCR', state: 'Delhi', sector: 'Rohini', blocks: ['Prashant Vihar', 'Madhuban'], latitude: 28.7124, longitude: 77.1361 },
  { societyName: 'Pitampura Kohat Enclave Flats', city: 'Delhi NCR', state: 'Delhi', sector: 'Pitampura', blocks: ['Kohat Enclave', 'Lok Vihar', 'Pushpanjali'], latitude: 28.6981, longitude: 77.1399 },
  { societyName: 'Mayur Vihar Phase 1 Pocket 1-4', city: 'Delhi NCR', state: 'Delhi', sector: 'Mayur Vihar Phase 1', blocks: ['Pocket 1', 'Pocket 2', 'Pocket 4'], latitude: 28.6067, longitude: 77.2941 },
  { societyName: 'Mayur Vihar Phase 1 Acharya Niketan', city: 'Delhi NCR', state: 'Delhi', sector: 'Mayur Vihar Phase 1', blocks: ['Acharya Niketan', 'Shashi Garden'], latitude: 28.6021, longitude: 77.2968 },
  { societyName: 'IP Extension CGHS Societies', city: 'Delhi NCR', state: 'Delhi', sector: 'IP Extension & Patparganj', blocks: ['Takshila', 'Ajanta', 'Mayurdhwaj', 'Kurmanchal'], latitude: 28.6321, longitude: 77.3039 },
  { societyName: 'Laxmi Nagar & Shakarpur Blocks', city: 'Delhi NCR', state: 'Delhi', sector: 'Laxmi Nagar & Preet Vihar', blocks: ['J-Block', 'Lalita Park', 'Shakarpur'], latitude: 28.6304, longitude: 77.2775 },

  // === GURUGRAM (Small Student/Worker Pockets, Builder Floors & Large Townships) ===
  { societyName: 'U Block DLF Phase 3', city: 'Gurugram', state: 'Haryana', sector: 'DLF Phase 3', blocks: ['U-1 to U-30', 'U-31 to U-65', 'U-66+'], latitude: 28.4945, longitude: 77.0912 },
  { societyName: 'S & V Block DLF Phase 3', city: 'Gurugram', state: 'Haryana', sector: 'DLF Phase 3', blocks: ['S Block', 'V Block', 'T Block'], latitude: 28.4911, longitude: 77.0962 },
  { societyName: 'DLF Cyber Terraces', city: 'Delhi NCR', state: 'Haryana', sector: 'DLF Phase 3', blocks: ['Block U', 'Block V', 'Block S'], latitude: 28.4946, longitude: 77.0941 },
  { societyName: 'Nathupur Pockets', city: 'Gurugram', state: 'Haryana', sector: 'DLF Phase 3', blocks: ['Main Nathupur', 'Moulsari Road'], latitude: 28.4879, longitude: 77.1011 },
  { societyName: 'DLF Phase 1 Blocks A-Q', city: 'Gurugram', state: 'Haryana', sector: 'DLF Phase 1', blocks: ['Block E', 'Block F', 'Block G', 'Block Q'], latitude: 28.4741, longitude: 77.0982 },
  { societyName: 'DLF Belvedere Park', city: 'Gurugram', state: 'Haryana', sector: 'DLF Phase 2', blocks: ['Tower A', 'Tower B', 'Tower C'], latitude: 28.4902, longitude: 77.0846 },
  { societyName: 'DLF Oakwood Estate', city: 'Gurugram', state: 'Haryana', sector: 'DLF Phase 2', blocks: ['Block J', 'Block K', 'Block L'], latitude: 28.4856, longitude: 77.0829 },
  { societyName: 'DLF Phase 2 Builder Floors (J/K/M)', city: 'Gurugram', state: 'Haryana', sector: 'DLF Phase 2', blocks: ['J Block', 'K Block', 'M Block', 'N Block'], latitude: 28.4884, longitude: 77.0879 },
  { societyName: 'Essel Towers', city: 'Gurugram', state: 'Haryana', sector: 'MG Road & Chakkarpur', blocks: ['Ivory Court', 'Pilot Court', 'Orchid'], latitude: 28.4792, longitude: 77.0751 },
  { societyName: 'Beverly Park 1 & 2', city: 'Gurugram', state: 'Haryana', sector: 'MG Road & Chakkarpur', blocks: ['Beverly 1', 'Beverly 2'], latitude: 28.4828, longitude: 77.0802 },
  { societyName: 'Heritage City', city: 'Gurugram', state: 'Haryana', sector: 'MG Road & Chakkarpur', blocks: ['Tower A', 'Tower B', 'Block C'], latitude: 28.4801, longitude: 77.0785 },
  { societyName: 'Chakkarpur Builder Floors', city: 'Gurugram', state: 'Haryana', sector: 'MG Road & Chakkarpur', blocks: ['Maruti Vihar', 'Saraswati Vihar', 'Chakkarpur'], latitude: 28.4749, longitude: 77.0771 },
  { societyName: 'DLF Regency Park 1 & 2', city: 'Gurugram', state: 'Haryana', sector: 'DLF Phase 4', blocks: ['Regency 1', 'Regency 2'], latitude: 28.4648, longitude: 77.0856 },
  { societyName: 'DLF Ridgewood Estate', city: 'Gurugram', state: 'Haryana', sector: 'DLF Phase 4', blocks: ['Cedar', 'Oak', 'Pine'], latitude: 28.4619, longitude: 77.0844 },
  { societyName: 'Hamilton Court', city: 'Gurugram', state: 'Haryana', sector: 'DLF Phase 4', blocks: ['Block A', 'Block B', 'Block C'], latitude: 28.4671, longitude: 77.0835 },
  { societyName: 'DLF Park Place', city: 'Gurugram', state: 'Haryana', sector: 'DLF Phase 5', blocks: ['Tower A', 'Tower B', 'Tower C'], latitude: 28.4481, longitude: 77.0987 },
  { societyName: 'DLF Carlton Estate', city: 'Gurugram', state: 'Haryana', sector: 'DLF Phase 5', blocks: ['Block 1', 'Block 2', 'Block 3'], latitude: 28.4569, longitude: 77.0928 },
  { societyName: 'DLF Princeton Estate', city: 'Gurugram', state: 'Haryana', sector: 'DLF Phase 5', blocks: ['Block A', 'Block B', 'Block C'], latitude: 28.4544, longitude: 77.0908 },
  { societyName: 'DLF The Pinnacle', city: 'Gurugram', state: 'Haryana', sector: 'DLF Phase 5', blocks: ['Tower A', 'Tower B', 'Tower C'], latitude: 28.4461, longitude: 77.0956 },
  { societyName: 'Sushant Lok 1 Blocks A-C', city: 'Gurugram', state: 'Haryana', sector: 'Sushant Lok 1', blocks: ['Block A', 'Block B', 'Block C'], latitude: 28.4658, longitude: 77.0759 },
  { societyName: 'Maple Crescent (Sushant Lok 1)', city: 'Gurugram', state: 'Haryana', sector: 'Sushant Lok 1', blocks: ['Tower 1', 'Tower 2'], latitude: 28.4631, longitude: 77.0734 },
  { societyName: 'Sector 43 Sushant Lok Floors', city: 'Gurugram', state: 'Haryana', sector: 'Sector 43 & 45', blocks: ['Block A', 'Block B', 'Block C'], latitude: 28.4576, longitude: 77.0801 },
  { societyName: 'Sector 45 HUDA Flats & Floors', city: 'Gurugram', state: 'Haryana', sector: 'Sector 43 & 45', blocks: ['Part 1', 'Part 2', 'Greenwoods'], latitude: 28.4449, longitude: 77.0652 },
  { societyName: 'The Palms (South City 1)', city: 'Gurugram', state: 'Haryana', sector: 'South City 1', blocks: ['Block A', 'Block B', 'Block P'], latitude: 28.4596, longitude: 77.0631 },
  { societyName: 'South City 1 Blocks A-Q', city: 'Gurugram', state: 'Haryana', sector: 'South City 1', blocks: ['Block A', 'Block D', 'Block K', 'Block Q'], latitude: 28.4601, longitude: 77.0589 },
  { societyName: 'Ardee City', city: 'Gurugram', state: 'Haryana', sector: 'Sector 52 & Ardee City', blocks: ['Block A', 'Block B', 'Palm Grove'], latitude: 28.4408, longitude: 77.0789 },
  { societyName: 'Sushant Estate Sector 52', city: 'Gurugram', state: 'Haryana', sector: 'Sector 52 & Ardee City', blocks: ['Tower A', 'Tower B', 'Tower C'], latitude: 28.4368, longitude: 77.0751 },
  { societyName: 'Kendriya Vihar Sector 56', city: 'Gurugram', state: 'Haryana', sector: 'Sector 56 & 57', blocks: ['Block A', 'Block B', 'Block C'], latitude: 28.4234, longitude: 77.1014 },
  { societyName: 'Sector 56 HUDA / CGHS Societies', city: 'Gurugram', state: 'Haryana', sector: 'Sector 56 & 57', blocks: ['Rail Vihar', 'Jal Vayu Towers', 'Hewo'], latitude: 28.4256, longitude: 77.0972 },
  { societyName: 'Sector 57 Rail Vihar & Sushant Lok 2/3', city: 'Gurugram', state: 'Haryana', sector: 'Sector 56 & 57', blocks: ['Block E', 'Block F', 'Block G'], latitude: 28.4191, longitude: 77.0811 },
  { societyName: 'Unitech Nirvana Country (Sec 50)', city: 'Gurugram', state: 'Haryana', sector: 'Nirvana Country Sector 50', blocks: ['Close North', 'Close South', 'Fresco'], latitude: 28.4139, longitude: 77.0642 },
  { societyName: 'Uniworld Gardens 1 & 2', city: 'Gurugram', state: 'Haryana', sector: 'Sector 47 & 48 (Sohna Road)', blocks: ['Uniworld 1', 'Uniworld 2'], latitude: 28.4184, longitude: 77.0468 },
  { societyName: 'Malibu Towne', city: 'Gurugram', state: 'Haryana', sector: 'Sector 47 & 48 (Sohna Road)', blocks: ['Block A', 'Block B', 'Block C'], latitude: 28.4151, longitude: 77.0531 },
  { societyName: 'Vipul Greens', city: 'Gurugram', state: 'Haryana', sector: 'Sector 47 & 48 (Sohna Road)', blocks: ['Block A', 'Block B', 'Block C'], latitude: 28.4109, longitude: 77.0378 },
  { societyName: 'Central Park Resorts', city: 'Gurugram', state: 'Haryana', sector: 'Sector 47 & 48 (Sohna Road)', blocks: ['Bellevue', 'Sky Villas'], latitude: 28.4199, longitude: 77.0351 },
  { societyName: 'Vatika City (Sector 49)', city: 'Gurugram', state: 'Haryana', sector: 'South City 2 & Sector 49', blocks: ['Sovereign', 'Aura', 'Satinwood'], latitude: 28.4102, longitude: 77.0518 },
  { societyName: 'Orchid Petals (Sector 49)', city: 'Gurugram', state: 'Haryana', sector: 'South City 2 & Sector 49', blocks: ['Tower 1', 'Tower 2', 'Tower 3'], latitude: 28.4071, longitude: 77.0502 },
  { societyName: 'South City 2 Blocks A-N', city: 'Gurugram', state: 'Haryana', sector: 'South City 2 & Sector 49', blocks: ['Block A', 'Block D', 'Block J', 'Block N'], latitude: 28.4146, longitude: 77.0598 },
  { societyName: 'Ireo Skyon (Sector 60)', city: 'Gurugram', state: 'Haryana', sector: 'Sector 65 & 66 (Golf Course Ext)', blocks: ['Tower A', 'Tower B', 'Tower C'], latitude: 28.4018, longitude: 77.0998 },
  { societyName: 'Emaar Emerald Hills (Sector 65)', city: 'Gurugram', state: 'Haryana', sector: 'Sector 65 & 66 (Golf Course Ext)', blocks: ['Terrace', 'Floors', 'Premier'], latitude: 28.3971, longitude: 77.0751 },
  { societyName: 'Emaar Palm Drive (Sector 66)', city: 'Gurugram', state: 'Haryana', sector: 'Sector 65 & 66 (Golf Course Ext)', blocks: ['Tower A', 'Tower B', 'Sky Terraces'], latitude: 28.4021, longitude: 77.0641 },
  { societyName: 'BPTP Park Prime (Sector 66)', city: 'Gurugram', state: 'Haryana', sector: 'Sector 65 & 66 (Golf Course Ext)', blocks: ['Tower A', 'Tower B', 'Tower C'], latitude: 28.4041, longitude: 77.0591 },
  { societyName: 'M3M Merlin (Sector 67)', city: 'Gurugram', state: 'Haryana', sector: 'Sohna Road Sector 67', blocks: ['Tower 1', 'Tower 2', 'Tower 3'], latitude: 28.3941, longitude: 77.0621 },
  { societyName: 'Ireo Victory Valley', city: 'Delhi NCR', state: 'Haryana', sector: 'Sohna Road Sector 67', blocks: ['Tower A', 'Tower B', 'Block C'], latitude: 28.3976, longitude: 77.0685 },
  { societyName: 'M3M Marina', city: 'Delhi NCR', state: 'Haryana', sector: 'Sohna Road Sector 67', blocks: ['Block A', 'Block B', 'Block C'], latitude: 28.3894, longitude: 77.0581 },
  { societyName: 'Sector 14 & 15 Builder Floors', city: 'Gurugram', state: 'Haryana', sector: 'Sector 14 & 15', blocks: ['Sector 14', 'Sector 15 Part 1', 'Sector 15 Part 2'], latitude: 28.4694, longitude: 77.0439 },
  { societyName: 'Palam Vihar Pockets A-J', city: 'Gurugram', state: 'Haryana', sector: 'Palam Vihar & Sector 21-23', blocks: ['Pocket A', 'Pocket C', 'Pocket F', 'Pocket J'], latitude: 28.5082, longitude: 77.0321 },
  { societyName: 'Jal Vayu Vihar Sector 21', city: 'Gurugram', state: 'Haryana', sector: 'Palam Vihar & Sector 21-23', blocks: ['Sector 21', 'Sector 22B', 'Sector 23A'], latitude: 28.5112, longitude: 77.0612 },
  { societyName: 'Vatika India Next (New Gurugram)', city: 'Gurugram', state: 'Haryana', sector: 'New Gurugram (Sector 82-92)', blocks: ['Sector 82', 'Sector 83', 'Sector 84'], latitude: 28.3881, longitude: 76.9682 },

  // === NOIDA & OTHER MAJOR METROS ===
  { societyName: 'Greenview Residency', city: 'Delhi NCR', state: 'Uttar Pradesh', sector: 'Noida Sector 62', blocks: ['Block A', 'Block B', 'Block C'], latitude: 28.6279, longitude: 77.3649 },
  { societyName: 'Mahagun Moderne', city: 'Delhi NCR', state: 'Uttar Pradesh', sector: 'Noida Sector 62', blocks: ['Tower A', 'Tower B', 'Tower C'], latitude: 28.5742, longitude: 77.3865 },
  { societyName: 'Supertech Eco Village', city: 'Delhi NCR', state: 'Uttar Pradesh', sector: 'Noida Sector 62', blocks: ['Block A', 'Block B', 'Block C'], latitude: 28.5912, longitude: 77.4368 },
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

export function buildCityMatchCondition(city) {
  if (!city || city === 'All') return null;
  const k = normalizeKey(city);
  if (k === 'gurugram' || k === 'gurgaon') {
    return {
      $or: [
        { city: /^(Gurugram|Gurgaon)$/i },
        { city: /^Delhi NCR$/i, state: /^Haryana$/i },
      ],
    };
  }
  if (k === 'delhi' || k === 'new delhi' || k === 'delhi ncr') {
    return {
      city: /^(Delhi|New Delhi|Delhi NCR)$/i,
    };
  }
  return { city: new RegExp(`^${cleanText(city)}$`, 'i') };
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
  const rawCity = cleanText(city);
  const cleanCityInput = normalizeKey(rawCity) === 'gurgaon' ? 'Gurugram' : rawCity;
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
