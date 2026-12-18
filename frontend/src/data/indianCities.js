export const INDIAN_STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const INDIAN_CITIES = [
  // Major Metro & Campus Hubs
  {
    name: 'Bengaluru',
    state: 'Karnataka',
    coords: { lat: 12.9716, lng: 77.5946 },
    localities: ['Koramangala', 'Indiranagar', 'HSR Layout', 'Whitefield', 'Bellandur', 'BTM Layout', 'Marathahalli', 'JP Nagar', 'Jayanagar', 'Hebbal', 'Electronic City', 'Yelahanka'],
  },
  {
    name: 'Mumbai',
    state: 'Maharashtra',
    coords: { lat: 19.076, lng: 72.8777 },
    localities: ['Bandra West', 'Andheri West', 'Powai', 'Lower Parel', 'Malad West', 'Goregaon', 'Thane West', 'Navi Mumbai', 'Dadar', 'Chembur', 'Kandivali', 'Borivali'],
  },
  {
    name: 'Delhi NCR',
    state: 'Delhi',
    coords: { lat: 28.6139, lng: 77.209 },
    localities: [
      'Hauz Khas',
      'Malviya Nagar',
      'Saket',
      'Vasant Kunj',
      'Munirka',
      'Green Park',
      'Alaknanda & Kalkaji',
      'East of Kailash',
      'Lajpat Nagar',
      'Sarita Vihar & Jasola',
      'North Campus',
      'Kamla Nagar',
      'Vijay Nagar & Hudson Lane',
      'Mukherjee Nagar',
      'Model Town',
      'Rajinder Nagar & Karol Bagh',
      'Patel Nagar',
      'Dwarka',
      'Janakpuri & Vikas Puri',
      'Rajouri Garden',
      'Paschim Vihar',
      'Rohini',
      'Pitampura',
      'Mayur Vihar Phase 1',
      'IP Extension & Patparganj',
      'Laxmi Nagar & Preet Vihar',
      'Noida Sector 62',
      'Noida Sector 125',
      'Indirapuram',
      'DLF Phase 3',
      'Sushant Lok',
      'Sohna Road Sector 67',
    ],
  },
  {
    name: 'New Delhi',
    state: 'Delhi',
    coords: { lat: 28.6139, lng: 77.209 },
    localities: [
      'Hauz Khas',
      'Malviya Nagar',
      'Saket',
      'Vasant Kunj',
      'Munirka',
      'Green Park',
      'Alaknanda & Kalkaji',
      'East of Kailash',
      'Lajpat Nagar',
      'North Campus',
      'Kamla Nagar',
      'Vijay Nagar & Hudson Lane',
      'Mukherjee Nagar',
      'Model Town',
      'Rajinder Nagar & Karol Bagh',
      'Patel Nagar',
      'Dwarka',
      'Janakpuri & Vikas Puri',
      'Rajouri Garden',
      'Rohini',
      'Pitampura',
      'Mayur Vihar Phase 1',
      'IP Extension & Patparganj',
      'Laxmi Nagar & Preet Vihar',
    ],
  },
  {
    name: 'Noida',
    state: 'Uttar Pradesh',
    coords: { lat: 28.5355, lng: 77.391 },
    localities: ['Sector 62', 'Sector 18', 'Sector 15', 'Sector 125', 'Sector 137', 'Sector 76', 'Sector 50'],
  },
  {
    name: 'Greater Noida',
    state: 'Uttar Pradesh',
    coords: { lat: 28.4744, lng: 77.504 },
    localities: ['Knowledge Park II', 'Knowledge Park III', 'Alpha 1', 'Beta 1', 'Gamma 1', 'Pari Chowk', 'Gaur City'],
  },
  {
    name: 'Gurugram',
    state: 'Haryana',
    coords: { lat: 28.4595, lng: 77.0266 },
    localities: [
      'DLF Phase 1',
      'DLF Phase 2',
      'DLF Phase 3',
      'DLF Phase 4',
      'DLF Phase 5',
      'MG Road & Chakkarpur',
      'Sushant Lok 1',
      'Sector 43 & 45',
      'South City 1',
      'South City 2 & Sector 49',
      'Sector 47 & 48 (Sohna Road)',
      'Nirvana Country Sector 50',
      'Sector 52 & Ardee City',
      'Sector 54 & Golf Course Road',
      'Sector 56 & 57',
      'Sector 65 & 66 (Golf Course Ext)',
      'Sohna Road Sector 67',
      'Sector 14 & 15',
      'Palam Vihar & Sector 21-23',
      'New Gurugram (Sector 82-92)',
    ],
  },
  {
    name: 'Ghaziabad',
    state: 'Uttar Pradesh',
    coords: { lat: 28.6692, lng: 77.4538 },
    localities: ['Indirapuram', 'Vaishali', 'Vasundhara', 'Kaushambi', 'Raj Nagar Extension', 'Crossings Republik'],
  },
  {
    name: 'Faridabad',
    state: 'Haryana',
    coords: { lat: 28.4089, lng: 77.3178 },
    localities: ['Sector 15', 'Sector 21C', 'NIT Faridabad', 'Greenfields Colony', 'Greater Faridabad'],
  },
  {
    name: 'Pune',
    state: 'Maharashtra',
    coords: { lat: 18.5204, lng: 73.8567 },
    localities: ['Koregaon Park', 'Viman Nagar', 'Kalyani Nagar', 'Hinjewadi', 'Baner', 'Wakad', 'Kothrud', 'Aundh', 'Kharadi', 'Shivajinagar'],
  },
  {
    name: 'Hyderabad',
    state: 'Telangana',
    coords: { lat: 17.385, lng: 78.4867 },
    localities: ['Gachibowli', 'Kondapur', 'Madhapur', 'HITEC City', 'Jubilee Hills', 'Banjara Hills', 'Kukatpally', 'Manikonda', 'Ameerpet'],
  },
  {
    name: 'Chennai',
    state: 'Tamil Nadu',
    coords: { lat: 13.0827, lng: 80.2707 },
    localities: ['Adyar', 'Velachery', 'OMR', 'T. Nagar', 'Anna Nagar', 'Nungambakkam', 'Guindy', 'Tambaram'],
  },
  {
    name: 'Kolkata',
    state: 'West Bengal',
    coords: { lat: 22.5726, lng: 88.3639 },
    localities: ['Salt Lake Sector V', 'New Town', 'Ballygunge', 'Park Street', 'Jadavpur', 'Tollygunge', 'Dum Dum'],
  },
  {
    name: 'Ahmedabad',
    state: 'Gujarat',
    coords: { lat: 23.0225, lng: 72.5714 },
    localities: ['Satellite', 'Vastrapur', 'SG Highway', 'Navrangpura', 'Prahlad Nagar', 'Bopal', 'Thaltej'],
  },
  {
    name: 'Jaipur',
    state: 'Rajasthan',
    coords: { lat: 26.9124, lng: 75.7873 },
    localities: ['Malviya Nagar', 'Vaishali Nagar', 'Mansarovar', 'C-Scheme', 'Jagatpura', 'Tonk Road', 'Raja Park'],
  },
  {
    name: 'Chandigarh',
    state: 'Chandigarh',
    coords: { lat: 30.7333, lng: 76.7794 },
    localities: ['Sector 15', 'Sector 17', 'Sector 22', 'Sector 34', 'Sector 35'],
  },

  // Andhra Pradesh
  { name: 'Visakhapatnam', state: 'Andhra Pradesh', coords: { lat: 17.6868, lng: 83.2185 }, localities: ['MVP Colony', 'Madhurawada', 'Gajuwaka', 'Dwaraka Nagar', 'Rushikonda'] },
  { name: 'Vijayawada', state: 'Andhra Pradesh', coords: { lat: 16.5062, lng: 80.648 }, localities: ['Benz Circle', 'Patamata', 'Moghalrajpuram', 'Gollapudi'] },
  { name: 'Guntur', state: 'Andhra Pradesh', coords: { lat: 16.3067, lng: 80.4365 }, localities: ['Brodipet', 'Arundelpet', 'Lakshmipuram', 'Gorantla'] },
  { name: 'Tirupati', state: 'Andhra Pradesh', coords: { lat: 13.6288, lng: 79.4192 }, localities: ['Balaji Colony', 'KT Road', 'Tiruchanur', 'SV University Area'] },
  { name: 'Kakinada', state: 'Andhra Pradesh', coords: { lat: 16.9891, lng: 82.2475 }, localities: ['Sarpavaram', 'Bhanugudi Junction', 'Gandhi Nagar'] },
  { name: 'Nellore', state: 'Andhra Pradesh', coords: { lat: 14.4426, lng: 79.9865 }, localities: ['Magunta Layout', 'Dargamitta', 'Vedayapalem'] },
  { name: 'Kurnool', state: 'Andhra Pradesh', coords: { lat: 15.8281, lng: 78.0373 }, localities: ['Budhawarapet', 'Camp Area', 'Nandyal Checkpost'] },
  { name: 'Rajahmundry', state: 'Andhra Pradesh', coords: { lat: 17.0005, lng: 81.804 }, localities: ['Danavaipeta', 'Tilak Road', 'Morampudi'] },
  { name: 'Anantapur', state: 'Andhra Pradesh', coords: { lat: 14.6819, lng: 77.6006 }, localities: ['Kamalanagar', 'Srinivasa Nagar', 'Subhash Road'] },

  // Arunachal Pradesh
  { name: 'Itanagar', state: 'Arunachal Pradesh', coords: { lat: 27.0844, lng: 93.6053 }, localities: ['Ganga Market', 'Naharlagun', 'Bank Tinali'] },

  // Assam
  { name: 'Guwahati', state: 'Assam', coords: { lat: 26.1445, lng: 91.7362 }, localities: ['GS Road', 'Zoo Road', 'Six Mile', 'Beltola', 'Jalukbari', 'Ganeshguri'] },
  { name: 'Silchar', state: 'Assam', coords: { lat: 24.8333, lng: 92.7789 }, localities: ['Tarapur', 'Meherpur', 'NIT Silchar Road'] },
  { name: 'Dibrugarh', state: 'Assam', coords: { lat: 27.4728, lng: 94.912 }, localities: ['Graham Bazar', 'Chowkidinghee', 'Boiragimoth'] },
  { name: 'Jorhat', state: 'Assam', coords: { lat: 26.7509, lng: 94.2037 }, localities: ['Gar-Ali', 'Tarajan', 'JEC Campus Area'] },
  { name: 'Tezpur', state: 'Assam', coords: { lat: 26.6528, lng: 92.7926 }, localities: ['Mission Chariali', 'Napaam', 'Main Road'] },

  // Bihar
  { name: 'Patna', state: 'Bihar', coords: { lat: 25.5941, lng: 85.1376 }, localities: ['Boring Road', 'Kankarbagh', 'Bailey Road', 'Rajendra Nagar', 'Patliputra Colony', 'Ashok Rajpath', 'Fraser Road'] },
  { name: 'Gaya', state: 'Bihar', coords: { lat: 24.7914, lng: 85.0002 }, localities: ['AP Colony', 'Civil Lines', 'Bodh Gaya Road'] },
  { name: 'Muzaffarpur', state: 'Bihar', coords: { lat: 26.1209, lng: 85.3647 }, localities: ['Mithanpura', 'Kalyani', 'Aghoria Bazar', 'Bhagwanpur'] },
  { name: 'Bhagalpur', state: 'Bihar', coords: { lat: 25.2425, lng: 86.9842 }, localities: ['Tilkamanjhi', 'Adampur', 'Barari'] },
  { name: 'Darbhanga', state: 'Bihar', coords: { lat: 26.1542, lng: 85.8918 }, localities: ['Laheriasarai', 'Tower Chowk', 'Donar'] },
  { name: 'Purnia', state: 'Bihar', coords: { lat: 25.7771, lng: 87.4753 }, localities: ['Line Bazar', 'Bhatta Bazar', 'Madhubani'] },
  { name: 'Begusarai', state: 'Bihar', coords: { lat: 25.4182, lng: 86.1272 }, localities: ['Traffic Chowk', 'Kapasiya', 'Lohianagar'] },

  // Chhattisgarh
  { name: 'Raipur', state: 'Chhattisgarh', coords: { lat: 21.2514, lng: 81.6296 }, localities: ['Shankar Nagar', 'Civil Lines', 'Samta Colony', 'Telibandha', 'Naya Raipur'] },
  { name: 'Bhilai', state: 'Chhattisgarh', coords: { lat: 21.1938, lng: 81.3509 }, localities: ['Civic Centre', 'Nehru Nagar', 'Smriti Nagar', 'Supela'] },
  { name: 'Bilaspur', state: 'Chhattisgarh', coords: { lat: 22.0797, lng: 82.1409 }, localities: ['Nehru Nagar', 'Vyapar Vihar', 'Rajkishore Nagar'] },

  // Goa
  { name: 'Panaji', state: 'Goa', coords: { lat: 15.4909, lng: 73.8278 }, localities: ['Miramar', 'Dona Paula', 'Altinho', 'Porvorim'] },
  { name: 'Margao', state: 'Goa', coords: { lat: 15.2832, lng: 73.9862 }, localities: ['Fatorda', 'Borda', 'Navelim'] },
  { name: 'Vasco da Gama', state: 'Goa', coords: { lat: 15.3982, lng: 73.8113 }, localities: ['Chicalim', 'Zuarinagar', 'Baina'] },

  // Gujarat
  { name: 'Surat', state: 'Gujarat', coords: { lat: 21.1702, lng: 72.8311 }, localities: ['Adajan', 'Vesu', 'Piplod', 'Athwa', 'Pal', 'City Light'] },
  { name: 'Vadodara', state: 'Gujarat', coords: { lat: 22.3072, lng: 73.1812 }, localities: ['Alkapuri', 'Fatehgunj', 'Gotri', 'Akota', 'Waghodia Road'] },
  { name: 'Rajkot', state: 'Gujarat', coords: { lat: 22.3039, lng: 70.8022 }, localities: ['Kalawad Road', 'University Road', 'Yagnik Road', 'Race Course'] },
  { name: 'Gandhinagar', state: 'Gujarat', coords: { lat: 23.2156, lng: 72.6369 }, localities: ['Sargasan', 'Kudasan', 'Infocity', 'Sector 21', 'GIFT City'] },
  { name: 'Bhavnagar', state: 'Gujarat', coords: { lat: 21.7645, lng: 72.1519 }, localities: ['Kaliabid', 'Waghawadi Road', 'Vidyanagar'] },
  { name: 'Anand', state: 'Gujarat', coords: { lat: 22.5645, lng: 72.9289 }, localities: ['Vallabh Vidyanagar', 'Karamsad', 'Ganesh Chokdi'] },

  // Haryana
  { name: 'Hisar', state: 'Haryana', coords: { lat: 29.1492, lng: 75.7217 }, localities: ['Model Town', 'Sector 14', 'Urban Estate'] },
  { name: 'Karnal', state: 'Haryana', coords: { lat: 29.6857, lng: 76.9905 }, localities: ['Sector 12', 'Sector 13', 'Model Town'] },
  { name: 'Panipat', state: 'Haryana', coords: { lat: 29.3909, lng: 76.9635 }, localities: ['Model Town', 'Sector 11', 'Sector 25'] },
  { name: 'Rohtak', state: 'Haryana', coords: { lat: 28.8955, lng: 76.6066 }, localities: ['Model Town', 'Sector 14', 'IIM Rohtak Area'] },
  { name: 'Sonipat', state: 'Haryana', coords: { lat: 28.9931, lng: 77.0151 }, localities: ['Sector 14', 'Sector 15', 'Rajiv Gandhi Education City'] },
  { name: 'Ambala', state: 'Haryana', coords: { lat: 30.3782, lng: 76.7767 }, localities: ['Ambala Cantt', 'Model Town', 'Sector 9'] },
  { name: 'Kurukshetra', state: 'Haryana', coords: { lat: 29.9695, lng: 76.8783 }, localities: ['Sector 13', 'NIT Kurukshetra Area', 'Sector 7'] },
  { name: 'Panchkula', state: 'Haryana', coords: { lat: 30.6942, lng: 76.8606 }, localities: ['Sector 5', 'Sector 11', 'Sector 20'] },

  // Himachal Pradesh
  { name: 'Shimla', state: 'Himachal Pradesh', coords: { lat: 31.1048, lng: 77.1734 }, localities: ['Mall Road', 'Sanjauli', 'Chotta Shimla', 'Summer Hill'] },
  { name: 'Solan', state: 'Himachal Pradesh', coords: { lat: 30.9045, lng: 77.0967 }, localities: ['Waknaghat', 'Mall Road', 'Oachghat'] },
  { name: 'Dharamshala', state: 'Himachal Pradesh', coords: { lat: 32.219, lng: 76.3234 }, localities: ['McLeod Ganj', 'Kotwali Bazar', 'Sidhbari'] },
  { name: 'Mandi', state: 'Himachal Pradesh', coords: { lat: 31.5892, lng: 76.9182 }, localities: ['Kamand IIT Area', 'Indira Market', 'Bhiuli'] },

  // Jammu and Kashmir & Ladakh
  { name: 'Jammu', state: 'Jammu and Kashmir', coords: { lat: 32.7266, lng: 74.857 }, localities: ['Gandhi Nagar', 'Channi Himmat', 'Trikuta Nagar', 'Talab Tillo'] },
  { name: 'Srinagar', state: 'Jammu and Kashmir', coords: { lat: 34.0837, lng: 74.7973 }, localities: ['Rajbagh', 'Lal Chowk', 'Hazratbal', 'Jawahar Nagar'] },
  { name: 'Leh', state: 'Ladakh', coords: { lat: 34.1526, lng: 77.5771 }, localities: ['Main Bazar', 'Changspa', 'Skara'] },

  // Jharkhand
  { name: 'Ranchi', state: 'Jharkhand', coords: { lat: 23.3441, lng: 85.3096 }, localities: ['Lalpur', 'Kanke Road', 'Doranda', 'Morabadi', 'Hinoo', 'Bariatu'] },
  { name: 'Jamshedpur', state: 'Jharkhand', coords: { lat: 22.8046, lng: 86.2029 }, localities: ['Bistupur', 'Sakchi', 'Sonari', 'Kadma', 'Telco Colony'] },
  { name: 'Dhanbad', state: 'Jharkhand', coords: { lat: 23.7957, lng: 86.4304 }, localities: ['Hirapur', 'Saraidhela', 'IIT ISM Area', 'Bank More'] },
  { name: 'Bokaro', state: 'Jharkhand', coords: { lat: 23.6693, lng: 86.1511 }, localities: ['Sector 4', 'Chas', 'City Centre'] },

  // Karnataka
  { name: 'Mysuru', state: 'Karnataka', coords: { lat: 12.2958, lng: 76.6394 }, localities: ['Gokulam', 'Vijayanagar', 'Saraswathipuram', 'Kuvempunagar', 'Hebbal'] },
  { name: 'Mangaluru', state: 'Karnataka', coords: { lat: 12.9141, lng: 74.856 }, localities: ['Bejai', 'Kadri', 'Surathkal', 'Kankanady', 'Hampankatta'] },
  { name: 'Manipal', state: 'Karnataka', coords: { lat: 13.3525, lng: 74.7928 }, localities: ['Tiger Circle', 'End Point Road', 'Eshwar Nagar', 'Vidyarathna Nagar'] },
  { name: 'Udupi', state: 'Karnataka', coords: { lat: 13.3409, lng: 74.7421 }, localities: ['Brahmagiri', 'Kunjibettu', 'Malpe Road'] },
  { name: 'Hubballi-Dharwad', state: 'Karnataka', coords: { lat: 15.3647, lng: 75.124 }, localities: ['Vidyanagar', 'Keshwapur', 'Saptapur', 'Navanagar'] },
  { name: 'Belagavi', state: 'Karnataka', coords: { lat: 15.8497, lng: 74.4977 }, localities: ['Tilakwadi', 'Shahapur', 'Sadashiv Nagar'] },
  { name: 'Davangere', state: 'Karnataka', coords: { lat: 14.4644, lng: 75.9218 }, localities: ['Vidyanagar', 'PJ Extension', 'SS Layout'] },
  { name: 'Kalaburagi', state: 'Karnataka', coords: { lat: 17.3297, lng: 76.8343 }, localities: ['Sedam Road', 'Jevargi Colony', 'Super Market'] },

  // Kerala
  { name: 'Kochi', state: 'Kerala', coords: { lat: 9.9312, lng: 76.2673 }, localities: ['Kakkanad', 'Edappally', 'Kalamassery', 'MG Road', 'Vyttila', 'Fort Kochi'] },
  { name: 'Thiruvananthapuram', state: 'Kerala', coords: { lat: 8.5241, lng: 76.9366 }, localities: ['Technopark', 'Kazhakkoottam', 'Kowdiar', 'Pattom', 'Vazhuthacaud'] },
  { name: 'Kozhikode', state: 'Kerala', coords: { lat: 11.2588, lng: 75.7804 }, localities: ['Thondayad', 'Medical College', 'Mavoor Road', 'NIT Calicut Area'] },
  { name: 'Thrissur', state: 'Kerala', coords: { lat: 10.5276, lng: 76.2144 }, localities: ['Swaraj Round', 'Punkunnam', 'Ollur'] },
  { name: 'Kollam', state: 'Kerala', coords: { lat: 8.8932, lng: 76.6141 }, localities: ['Chinnakada', 'Kavanad', 'Karicode'] },
  { name: 'Kannur', state: 'Kerala', coords: { lat: 11.8745, lng: 75.3704 }, localities: ['Thavakkara', 'Pallikunnu', 'Payyambalam'] },

  // Madhya Pradesh
  { name: 'Indore', state: 'Madhya Pradesh', coords: { lat: 22.7196, lng: 75.8577 }, localities: ['Vijay Nagar', 'Bhawarkua', 'Palasia', 'Geeta Bhawan', 'Rau', 'Super Corridor'] },
  { name: 'Bhopal', state: 'Madhya Pradesh', coords: { lat: 23.2599, lng: 77.4126 }, localities: ['MP Nagar', 'Arera Colony', 'Kolar Road', 'Indrapuri', 'Awadhpuri', 'Habibganj'] },
  { name: 'Gwalior', state: 'Madhya Pradesh', coords: { lat: 26.2183, lng: 78.1828 }, localities: ['City Centre', 'Lashkar', 'Thatipur', 'Maharajpura'] },
  { name: 'Jabalpur', state: 'Madhya Pradesh', coords: { lat: 23.1815, lng: 79.9864 }, localities: ['Wright Town', 'Vijay Nagar', 'Napier Town', 'Civil Lines'] },
  { name: 'Ujjain', state: 'Madhya Pradesh', coords: { lat: 23.1765, lng: 75.7885 }, localities: ['Freeganj', 'Rishi Nagar', 'Nanakheda'] },
  { name: 'Rewa', state: 'Madhya Pradesh', coords: { lat: 24.5362, lng: 81.3037 }, localities: ['Civil Lines', 'Narendra Nagar', 'Sirmour Chowk'] },
  { name: 'Sagar', state: 'Madhya Pradesh', coords: { lat: 23.8388, lng: 78.7378 }, localities: ['Makronia', 'Civil Lines', 'Tili'] },

  // Maharashtra
  { name: 'Navi Mumbai', state: 'Maharashtra', coords: { lat: 19.033, lng: 73.0297 }, localities: ['Vashi', 'Kharghar', 'Nerul', 'Seawoods', 'Airoli', 'Belapur', 'Panvel'] },
  { name: 'Thane', state: 'Maharashtra', coords: { lat: 19.2183, lng: 72.9781 }, localities: ['Ghodbunder Road', 'Majiwada', 'Vartak Nagar', 'Hiranandani Estate', 'Dombivli', 'Kalyan'] },
  { name: 'Nagpur', state: 'Maharashtra', coords: { lat: 21.1458, lng: 79.0882 }, localities: ['Dharampeth', 'Sitabuldi', 'MIHAN', 'Hingna', 'Sadar', 'Pratap Nagar'] },
  { name: 'Nashik', state: 'Maharashtra', coords: { lat: 19.9975, lng: 73.7898 }, localities: ['College Road', 'Gangapur Road', 'Indira Nagar', 'Panchavati'] },
  { name: 'Chhatrapati Sambhajinagar (Aurangabad)', state: 'Maharashtra', coords: { lat: 19.8762, lng: 75.3433 }, localities: ['CIDCO', 'Usmanpura', 'Garkheda', 'Waluj'] },
  { name: 'Kolhapur', state: 'Maharashtra', coords: { lat: 16.705, lng: 74.2433 }, localities: ['Rajarampuri', 'Tarabai Park', 'Shivaji University Area'] },
  { name: 'Solapur', state: 'Maharashtra', coords: { lat: 17.6599, lng: 75.9064 }, localities: ['Saat Rasta', 'Jule Solapur', 'Hotgi Road'] },
  { name: 'Amravati', state: 'Maharashtra', coords: { lat: 20.9374, lng: 77.7796 }, localities: ['Camp Area', 'Rajapeth', 'Kathora Naka'] },

  // Manipur, Meghalaya, Mizoram, Nagaland, Sikkim, Tripura
  { name: 'Imphal', state: 'Manipur', coords: { lat: 24.817, lng: 93.9368 }, localities: ['Thangal Bazar', 'Lamphelpat', 'Singjamei'] },
  { name: 'Shillong', state: 'Meghalaya', coords: { lat: 25.5788, lng: 91.8933 }, localities: ['Laitumkhrah', 'Police Bazar', 'Nongthymmai'] },
  { name: 'Aizawl', state: 'Mizoram', coords: { lat: 23.7271, lng: 92.7176 }, localities: ['Dawrpui', 'Bawngkawn', 'Chanmari'] },
  { name: 'Kohima', state: 'Nagaland', coords: { lat: 25.6751, lng: 94.1086 }, localities: ['PR Hill', 'New Secretariat', 'High School Junction'] },
  { name: 'Dimapur', state: 'Nagaland', coords: { lat: 25.9091, lng: 93.7266 }, localities: ['Circular Road', 'Nagarjan', 'Chumukedima'] },
  { name: 'Gangtok', state: 'Sikkim', coords: { lat: 27.3389, lng: 88.6065 }, localities: ['MG Marg', 'Tadong', 'Deorali'] },
  { name: 'Agartala', state: 'Tripura', coords: { lat: 23.8315, lng: 91.2868 }, localities: ['Kunjaban', 'Battala', 'Krishnanagar'] },

  // Odisha
  { name: 'Bhubaneswar', state: 'Odisha', coords: { lat: 20.2961, lng: 85.8245 }, localities: ['Patia', 'Khandagiri', 'Saheed Nagar', 'Jayadev Vihar', 'Nayapalli', 'Infocity'] },
  { name: 'Cuttack', state: 'Odisha', coords: { lat: 20.4625, lng: 85.883 }, localities: ['Badambadi', 'CDA Sector 6', 'Link Road'] },
  { name: 'Rourkela', state: 'Odisha', coords: { lat: 22.2604, lng: 84.8536 }, localities: ['Chhend Colony', 'NIT Rourkela Area', 'Civil Township'] },
  { name: 'Sambalpur', state: 'Odisha', coords: { lat: 21.4669, lng: 83.9812 }, localities: ['Burla', 'Ainthapali', 'Dhanupali'] },
  { name: 'Puri', state: 'Odisha', coords: { lat: 19.8135, lng: 85.8312 }, localities: ['Grand Road', 'Chakratirtha Road', 'Baliapanda'] },

  // Punjab
  { name: 'Mohali', state: 'Punjab', coords: { lat: 30.7046, lng: 76.7179 }, localities: ['Phase 7', 'Phase 11', 'Sector 68', 'Aerocity', 'Kharar'] },
  { name: 'Zirakpur', state: 'Punjab', coords: { lat: 30.6425, lng: 76.8173 }, localities: ['VIP Road', 'Dhakoli', 'Baltana'] },
  { name: 'Ludhiana', state: 'Punjab', coords: { lat: 30.901, lng: 75.8573 }, localities: ['Sarabha Nagar', 'Model Town', 'BRS Nagar', 'Civil Lines'] },
  { name: 'Amritsar', state: 'Punjab', coords: { lat: 31.634, lng: 74.8723 }, localities: ['Ranjit Avenue', 'Lawrence Road', 'GNDU Area'] },
  { name: 'Jalandhar', state: 'Punjab', coords: { lat: 31.326, lng: 75.5762 }, localities: ['Model Town', 'Urban Estate', 'LPU Phagwara Road'] },
  { name: 'Patiala', state: 'Punjab', coords: { lat: 30.3398, lng: 76.3869 }, localities: ['Model Town', 'Thapar University Area', 'Urban Estate'] },
  { name: 'Bathinda', state: 'Punjab', coords: { lat: 30.211, lng: 74.9455 }, localities: ['Model Town', 'Civil Lines', 'Ajit Road'] },

  // Rajasthan
  { name: 'Kota', state: 'Rajasthan', coords: { lat: 25.2138, lng: 75.8648 }, localities: ['Talwandi', 'Vigyan Nagar', 'Mahaveer Nagar', 'Indra Vihar', 'Kunadi', 'Jawahar Nagar', 'Coral Park'] },
  { name: 'Jodhpur', state: 'Rajasthan', coords: { lat: 26.2389, lng: 73.0243 }, localities: ['Sardarpura', 'Shastri Nagar', 'Ratanada', 'Paota'] },
  { name: 'Udaipur', state: 'Rajasthan', coords: { lat: 24.5854, lng: 73.7125 }, localities: ['Fatehpura', 'Hiran Magri', 'Shobhagpura', 'Sector 14'] },
  { name: 'Ajmer', state: 'Rajasthan', coords: { lat: 26.4499, lng: 74.6399 }, localities: ['Vaishali Nagar', 'Civil Lines', 'Shastri Nagar'] },
  { name: 'Bikaner', state: 'Rajasthan', coords: { lat: 28.0229, lng: 73.3119 }, localities: ['JNV Colony', 'Sadul Ganj', 'Rani Bazar'] },
  { name: 'Sikar', state: 'Rajasthan', coords: { lat: 27.6094, lng: 75.1398 }, localities: ['Piprali Road', 'Nawalgarh Road', 'Station Road'] },
  { name: 'Alwar', state: 'Rajasthan', coords: { lat: 27.553, lng: 76.6346 }, localities: ['Malviya Nagar', 'Lajpat Nagar', 'MIA'] },

  // Tamil Nadu & Puducherry
  { name: 'Coimbatore', state: 'Tamil Nadu', coords: { lat: 11.0168, lng: 76.9558 }, localities: ['RS Puram', 'Peelamedu', 'Gandhipuram', 'Saravanampatti', 'Race Course'] },
  { name: 'Madurai', state: 'Tamil Nadu', coords: { lat: 9.9252, lng: 78.1198 }, localities: ['KK Nagar', 'Anna Nagar', 'Bypass Road', 'Simmakkal'] },
  { name: 'Tiruchirappalli', state: 'Tamil Nadu', coords: { lat: 10.7905, lng: 78.7047 }, localities: ['Thillai Nagar', 'KK Nagar', 'NIT Trichy Area', 'Srirangam'] },
  { name: 'Vellore', state: 'Tamil Nadu', coords: { lat: 12.9165, lng: 79.1325 }, localities: ['Katpadi', 'VIT Campus Area', 'Gandhi Nagar', 'Sathuvachari'] },
  { name: 'Salem', state: 'Tamil Nadu', coords: { lat: 11.6643, lng: 78.146 }, localities: ['Fairlands', 'Hasthampatti', 'Alagapuram'] },
  { name: 'Tirunelveli', state: 'Tamil Nadu', coords: { lat: 8.7139, lng: 77.7567 }, localities: ['Palayamkottai', 'Vannarpettai', 'Junction'] },
  { name: 'Erode', state: 'Tamil Nadu', coords: { lat: 11.341, lng: 77.7172 }, localities: ['Perundurai Road', 'Brough Road', 'Veerappanchatram'] },
  { name: 'Puducherry', state: 'Puducherry', coords: { lat: 11.9416, lng: 79.8083 }, localities: ['White Town', 'Lawspet', 'Kalapet', 'Muthialpet'] },

  // Telangana
  { name: 'Warangal', state: 'Telangana', coords: { lat: 17.9689, lng: 79.5941 }, localities: ['Hanamkonda', 'Kazipet', 'NIT Warangal Area', 'Subedari'] },
  { name: 'Karimnagar', state: 'Telangana', coords: { lat: 18.4386, lng: 79.1288 }, localities: ['Mankamma Thota', 'Jyothinagar', 'Mukarampura'] },
  { name: 'Nizamabad', state: 'Telangana', coords: { lat: 18.6725, lng: 78.0941 }, localities: ['Khaleelwadi', 'Subhash Nagar', 'Vinayak Nagar'] },
  { name: 'Khammam', state: 'Telangana', coords: { lat: 17.2473, lng: 80.1514 }, localities: ['Mamillagudem', 'Wyra Road', 'Srinivasa Nagar'] },

  // Uttar Pradesh
  { name: 'Lucknow', state: 'Uttar Pradesh', coords: { lat: 26.8467, lng: 80.9462 }, localities: ['Gomti Nagar', 'Hazratganj', 'Indira Nagar', 'Aliganj', 'Mahanagar', 'Jankipuram', 'Alambagh'] },
  { name: 'Kanpur', state: 'Uttar Pradesh', coords: { lat: 26.4499, lng: 80.3319 }, localities: ['Kakadeo', 'Swaroop Nagar', 'Kalyanpur', 'Civil Lines', 'Kidwai Nagar', 'IIT Kanpur Area'] },
  { name: 'Varanasi', state: 'Uttar Pradesh', coords: { lat: 25.3176, lng: 82.9739 }, localities: ['Lanka', 'Sigra', 'Bhelupur', 'Durgakund', 'Sarnath', 'Shivpur'] },
  { name: 'Prayagraj', state: 'Uttar Pradesh', coords: { lat: 25.4358, lng: 81.8463 }, localities: ['Civil Lines', 'Katra', 'Allahpur', 'George Town', 'Naini'] },
  { name: 'Agra', state: 'Uttar Pradesh', coords: { lat: 27.1767, lng: 78.0081 }, localities: ['Sanjay Place', 'Kamla Nagar', 'Dayalbagh', 'Taj Nagri', 'Sikandra'] },
  { name: 'Meerut', state: 'Uttar Pradesh', coords: { lat: 28.9845, lng: 77.7064 }, localities: ['Shastri Nagar', 'Saket', 'Ganga Nagar', 'Pallavpuram'] },
  { name: 'Aligarh', state: 'Uttar Pradesh', coords: { lat: 27.8974, lng: 78.088 }, localities: ['AMU Campus Area', 'Civil Lines', 'Ramghat Road'] },
  { name: 'Bareilly', state: 'Uttar Pradesh', coords: { lat: 28.367, lng: 79.4304 }, localities: ['Civil Lines', 'Rajendra Nagar', 'DD Puram'] },
  { name: 'Gorakhpur', state: 'Uttar Pradesh', coords: { lat: 26.7606, lng: 83.3732 }, localities: ['Golghar', 'Civil Lines', 'Taramandal', 'Betiahata'] },
  { name: 'Jhansi', state: 'Uttar Pradesh', coords: { lat: 25.4484, lng: 78.5685 }, localities: ['Sipri Bazar', 'Civil Lines', 'Sadar Bazar'] },
  { name: 'Mathura', state: 'Uttar Pradesh', coords: { lat: 27.4924, lng: 77.6737 }, localities: ['Krishna Nagar', 'GLA University Road', 'Dampier Nagar'] },
  { name: 'Moradabad', state: 'Uttar Pradesh', coords: { lat: 28.8386, lng: 78.7733 }, localities: ['Civil Lines', 'Ram Ganga Vihar', 'Buddhi Vihar'] },

  // Uttarakhand
  { name: 'Dehradun', state: 'Uttarakhand', coords: { lat: 30.3165, lng: 78.0322 }, localities: ['Rajpur Road', 'Prem Nagar', 'Clement Town', 'Ballupur', 'Sahastradhara Road', 'Jakhan'] },
  { name: 'Roorkee', state: 'Uttarakhand', coords: { lat: 29.8543, lng: 77.888 }, localities: ['Civil Lines', 'IIT Roorkee Area', 'Solani Puram'] },
  { name: 'Haridwar', state: 'Uttarakhand', coords: { lat: 29.9457, lng: 78.1642 }, localities: ['Ranipur More', 'Shivalik Nagar', 'SIDCUL'] },
  { name: 'Haldwani', state: 'Uttarakhand', coords: { lat: 29.2183, lng: 79.513 }, localities: ['Kathgodam', 'Kusumkhera', 'Nainital Road'] },
  { name: 'Rishikesh', state: 'Uttarakhand', coords: { lat: 30.0869, lng: 78.2676 }, localities: ['Tapovan', 'AIIMS Rishikesh Area', 'Laxman Jhula'] },

  // West Bengal
  { name: 'Siliguri', state: 'West Bengal', coords: { lat: 26.7271, lng: 88.3953 }, localities: ['Sevoke Road', 'Pradhan Nagar', 'Matigara', 'Hakim Para'] },
  { name: 'Durgapur', state: 'West Bengal', coords: { lat: 23.5204, lng: 87.3119 }, localities: ['City Centre', 'Bidhannagar', 'NIT Durgapur Area', 'Benachity'] },
  { name: 'Asansol', state: 'West Bengal', coords: { lat: 23.6739, lng: 86.9524 }, localities: ['Burnpur', 'Kalyanpur', 'Court More'] },
  { name: 'Kharagpur', state: 'West Bengal', coords: { lat: 22.346, lng: 87.232 }, localities: ['IIT Kharagpur Area', 'Prembazar', 'Malancha'] },
  { name: 'Howrah', state: 'West Bengal', coords: { lat: 22.5958, lng: 88.2636 }, localities: ['Shibpur', 'IIEST Area', 'Salkia', 'Liluah'] },

  // Other UTs
  { name: 'Port Blair', state: 'Andaman and Nicobar Islands', coords: { lat: 11.6234, lng: 92.7265 }, localities: ['Aberdeen Bazar', 'Phoenix Bay', 'Junglighat'] },
  { name: 'Daman', state: 'Dadra and Nagar Haveli and Daman and Diu', coords: { lat: 20.3974, lng: 72.8328 }, localities: ['Nani Daman', 'Moti Daman', 'Dunetha'] },
  { name: 'Silvassa', state: 'Dadra and Nagar Haveli and Daman and Diu', coords: { lat: 20.2763, lng: 73.0083 }, localities: ['Tokarkhada', 'Amli', 'Kilvani Naka'] },
];

export const PROPERTY_TYPES = ['1BHK', '2BHK', '3BHK', '4BHK+', 'Studio', 'Shared Flat'];
export const SHARING_TYPES = ['Single Occupancy', 'Double Sharing', 'Triple Sharing', 'Entire Flat'];
export const POPULAR_COLLEGES = [
  'IIT Delhi',
  'Delhi University (North Campus)',
  'Amity University Noida',
  'Christ University Bengaluru',
  'NIFT Bengaluru',
  'Symbiosis Pune',
  'IIIT Hyderabad',
  'NMIMS Mumbai',
  'VIT Vellore',
  'Manipal University',
  'IIT Bombay',
  'IIT Madras',
  'IIT Kanpur',
  'IIT Roorkee',
  'IIT Kharagpur',
  'NIT Trichy',
  'BHU Varanasi',
  'Patna University',
  'LPU Jalandhar',
];
export const FURNISHING_OPTIONS = ['Fully Furnished', 'Semi-Furnished', 'Unfurnished'];
export const OCCUPANCY_TYPES = ['Private Room', 'Shared Room', 'Entire Flat'];
export const AMENITIES_LIST = [
  'WiFi',
  'AC',
  'Washing Machine',
  'Fridge',
  'Kitchen',
  'Power Backup',
  'Geyser',
  'Balcony',
  'Lift',
  '24x7 Security',
  'Maid/Cook',
  'Water Purifier',
  'Parking',
  'Two-Wheeler Parking',
];

export const NEARBY_FACILITIES_LIST = [
  'Metro Station',
  'Bus Stop',
  'Tech Park',
  'University',
  'Hospital',
  'Supermarket',
  'Gym',
  'Cafes & Co-working',
];

export const HOBBIES_LIST = [
  'Coffee',
  'Badminton',
  'Cooking',
  'Reading',
  'Cycling',
  'Fitness',
  'Gaming',
  'Music',
  'Cinema',
  'Travel',
  'Yoga',
  'Photography',
  'Tech',
  'Art',
  'Trekking',
  'Cricket',
  'Football',
  'Plants',
];

export function formatINR(amount) {
  if (amount === undefined || amount === null || Number.isNaN(Number(amount))) return '₹0';
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export function getCityCoords(cityName) {
  const found = INDIAN_CITIES.find(
    (c) => c.name.toLowerCase() === (cityName || '').toLowerCase()
  );
  return found?.coords || { lat: 20.5937, lng: 78.9629 };
}

export function getLocalitiesForCity(cityName) {
  const found = INDIAN_CITIES.find(
    (c) => c.name.toLowerCase() === (cityName || '').toLowerCase()
  );
  return found?.localities || [];
}

export function getCitiesForState(stateName) {
  if (!stateName) return INDIAN_CITIES;
  const norm = stateName.trim().toLowerCase();
  const matched = INDIAN_CITIES.filter((c) => c.state.toLowerCase() === norm);
  return matched.length ? matched : INDIAN_CITIES;
}
