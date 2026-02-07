export type BookingStatus = 'new' | 'confirmed' | 'completed' | 'cancelled';

export type Booking = {
  id: string;
  created_at: string;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  square_feet: number | null;
  service_type: string;
  bedrooms: number | null;
  bathrooms: number | null;
  date: string;
  time_window: string;
  notes: string | null;
  status: BookingStatus;
  agreement_accepted: boolean;
  signature: string | null;
  signature_image: string | null;
  manage_token?: string | null;
  manage_token_expires_at?: string | null;
  is_recurring?: boolean | null;
  recurrence_pattern?: string | null;
  recurrence_series_id?: string | null;
  recurrence_end_date?: string | null;
};
