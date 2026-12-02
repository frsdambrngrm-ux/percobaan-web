export type Language = 'en' | 'id';

export type RoutePath =
  | '/'
  | '/about'
  | '/event'
  | '/register'
  | '/donate'
  | '/media'
  | '/admin';

export interface SummaryStats {
  targetAmount: number;
  quota5k: number;
  quota2k: number;
  count5k: number;
  count2k: number;
  totalRegistrations: number;
  verifiedRegistrations: number;
  verifiedRegDonations: number;
  verifiedVoluntaryDonations: number;
  verifiedDonationsCount: number;
  verifiedTotal: number;
}

export interface Speaker {
  id: number;
  name: string;
  role_en: string;
  role_id: string;
  organization: string;
  bio_en: string;
  bio_id: string;
  photo_url: string;
  sort_order: number;
}

export interface AgendaItem {
  id: number;
  time_range: string;
  title_en: string;
  title_id: string;
  description_en: string;
  description_id: string;
  stage: string;
  speaker_id: number | null;
  speaker_name?: string | null;
  speaker_role_en?: string | null;
  speaker_role_id?: string | null;
  speaker_org?: string | null;
  speaker_photo?: string | null;
  sort_order: number;
  is_published: number;
}

export interface Article {
  id: number;
  slug: string;
  title_en: string;
  title_id: string;
  summary_en: string;
  summary_id: string;
  category: 'karhutla' | 'conservation' | 'official';
  publisher: string;
  published_date: string;
  image_url: string;
  image_credit: string;
  source_url: string;
  is_featured: number;
  is_published: number;
}

export interface GalleryItem {
  id: number;
  title_en: string;
  title_id: string;
  category: 'preparation' | 'community' | 'environment' | 'tree_of_hope' | 'donation_wall' | 'eco_market' | 'race_day';
  media_type: 'image' | 'video';
  media_url: string;
  credit: string;
  caption_en: string;
  caption_id: string;
  is_published: number;
}

export interface PublicDonation {
  id: string;
  display_name: string;
  amount: number;
  is_anonymous: number;
  message: string;
  created_at: string;
}

export interface TransparencyReport {
  id: number;
  period_label: string;
  funds_received: number;
  expenses_amount: number;
  distributed_amount: number;
  partner_name: string;
  notes_en: string;
  notes_id: string;
  doc_reference: string;
  created_at: string;
}

export interface AdminRegistration {
  id: string;
  category: '5K' | '2K';
  full_name: string;
  email: string;
  whatsapp: string;
  dob: string;
  gender: string;
  address: string;
  jersey_size: string;
  emergency_contact: string;
  payment_proof_file: string;
  payment_proof_name: string;
  registration_fee: number;
  donation_contribution: number;
  payment_status: 'pending' | 'verified' | 'rejected';
  created_at: string;
}

export interface AdminDonation {
  id: string;
  donor_name: string;
  email: string;
  amount: number;
  is_anonymous: number;
  message: string;
  payment_proof_file: string;
  payment_proof_name: string;
  status: 'pending' | 'verified' | 'rejected';
  created_at: string;
}

export function formatIDR(amount: number): string {
  return 'Rp' + Math.round(amount).toLocaleString('id-ID');
}
