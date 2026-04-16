export const mockRideRequest = {
  id: 'RIDE_98765',
  pickup: 'HSR Layout Sector 2, Bangalore',
  drop: 'Kempegowda International Airport, Devanahalli',
  distance: '45 km',
  estimatedEarnings: '₹850',
  eta: '10 mins',
};

export const mockEarningsData = {
  daily: '₹2,450',
  weekly: '₹14,200',
  tripsToday: 8,
  hoursOnline: '6h 30m',
  recentTrips: [
    { id: 'T1', date: 'Today, 2:30 PM', price: '₹450', location: 'Koramangala to Indiranagar' },
    { id: 'T2', date: 'Today, 11:15 AM', price: '₹850', location: 'Airport to HSR Layout' },
    { id: 'T3', date: 'Yesterday, 6:00 PM', price: '₹250', location: 'BTM Layout to Jayanagar' },
    { id: 'T4', date: 'Yesterday, 9:00 AM', price: '₹550', location: 'Whitefield to Marathahalli' },
  ]
};

export const mockDriverProfile = {
  name: 'Ramesh Kumar',
  phone: '+91 98765 43210',
  vehicle: 'Maruti Suzuki Swift Dzire',
  vehicleNumber: 'KA 01 AB 1234',
  rating: '4.8',
  totalTrips: '1,245',
  joinedDate: 'Jan 2022'
};
