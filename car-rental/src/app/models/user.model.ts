export interface User {
  id: number;
  username: string;
  password?: string;
  full_name: string;         // maps to full_name in DB
  email: string;
  mobile?: string;
  gender?: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  preferred_language?: string;
  date_of_birth?: string;     // YYYY-MM-DD
  payment_method?: string;
  pickup_location?: string;
  role: 'customer' | 'admin';
  status: 'active' | 'inactive' | 'suspended';
  created_at?: string;
  updated_at?: string;
  profile_picture?: string;
  aadhaarNumber?: string;
  aadhaarDownloadUrl?: string;
  drivingLicenseNo?: string;
  dlProofUrl?: string;
  verification_status?: 'pending' | 'verified' | 'failed' | 'partial';
  verification_date?: string;
  aadhaar_verified?: boolean;
  dl_verified?: boolean;
}