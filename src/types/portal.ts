export type Language = 'en' | 'ml' | 'hi';

export type FaithTradition = 'christian' | 'hindu' | 'muslim' | 'secular';

export type InstitutionType = 'Parish' | 'Temple' | 'Mahallu' | 'Civic';

export type DistrictId =
  | 'thiruvananthapuram'
  | 'kollam'
  | 'pathanamthitta'
  | 'alappuzha'
  | 'kottayam'
  | 'idukki'
  | 'ernakulam'
  | 'thrissur'
  | 'palakkad'
  | 'malappuram'
  | 'kozhikode'
  | 'wayanad'
  | 'kannur'
  | 'kasaragod';

export type ServiceCategory =
  | 'ambulance_hearse'
  | 'freezer_box'
  | 'pandal_seating'
  | 'florists'
  | 'event_companies'
  | 'catering'
  | 'livestream_crews'
  | 'cemetery_coordination';

export interface FamilyMember {
  relation: string;
  name: string;
  note?: string;
}

export interface TributeEntry {
  id: string;
  authorName: string;
  authorLocation: string;
  relationship: string;
  message: string;
  createdAt: string;
  type: 'written' | 'audio' | 'green_memorial';
  audioDataUrl?: string;
  audioDurationSec?: number;
  greenMemorialType?: 'tree' | 'annadanam';
  certificateId?: string;
}

export interface AttendanceEntry {
  id: string;
  name: string;
  location: string;
  relation: string;
  timestamp: string;
}

export interface LiveStreamInfo {
  enabled: boolean;
  isPrivate: boolean;
  accessCode?: string;
  youtubeEmbedUrl?: string;
  rtmpStreamTitle: string;
  scheduledTime: string;
  cameraAngles: string[];
}

export interface ObituaryRecord {
  id: string;
  slug: string;
  fullName: string;
  houseName: string;
  age: number;
  birthDate: string;
  passingDate: string;
  district: DistrictId;
  taluk: string;
  localBody: string;
  institutionName: string;
  institutionType: InstitutionType;
  faith: FaithTradition;
  verified: boolean;
  verifiedBy: string;
  organDonorHonor?: boolean;
  eyeDonorHonor?: boolean;
  photoUrl?: string;
  portraitInitials: string;
  biography: string;
  publicViewing: {
    dateLabel: string;
    timeLabel: string;
    location: string;
  };
  finalRites: {
    dateLabel: string;
    timeLabel: string;
    ceremonyName: string;
    venueName: string;
    venueAddress: string;
    mapsQuery: string;
  };
  familyTree: FamilyMember[];
  liveStream: LiveStreamInfo;
  tributes: TributeEntry[];
  attendanceRegister: AttendanceEntry[];
  remembranceDate: string;
  status: 'verified' | 'pending' | 'takedown_requested';
}

export interface FuneralAgency {
  id: string;
  name: string;
  district: DistrictId;
  taluk: string;
  categories: ServiceCategory[];
  verified: boolean;
  availability: 'Available' | 'Busy';
  lastUpdated: string;
  rateSummary: string;
  phone: string;
  whatsapp: string;
  description: string;
  responseTime: string;
}

export interface ServiceBooking {
  id: string;
  agencyId: string;
  agencyName: string;
  category: ServiceCategory;
  requesterName: string;
  phone: string;
  district: DistrictId;
  address: string;
  preferredTime: string;
  notes: string;
  createdAt: string;
  status: 'Confirmed' | 'Pending';
}

export interface NriCoordinationRequest {
  id: string;
  callerName: string;
  country: string;
  phoneWhatsapp: string;
  district: DistrictId;
  deceasedName: string;
  assistanceNeeded: string;
  urgency: 'Immediate' | 'Within 24 Hours' | 'Planning';
  createdAt: string;
}

export interface NewspaperAdRequest {
  id: string;
  obituarySlug?: string;
  deceasedName: string;
  newspaper: 'Malayala Manorama' | 'Mathrubhumi' | 'Deepika' | 'Madhyamam';
  edition: string;
  adSize: 'Brief Notice (4x4 cm)' | 'Standard Portrait (6x8 cm)' | 'Family Feature (8x12 cm)';
  estimatedTariffInr: number;
  contactName: string;
  contactPhone: string;
  publishDate: string;
  createdAt: string;
}

export interface RemembranceReminder {
  id: string;
  obituaryId: string;
  obituaryName: string;
  subscriberName: string;
  phone: string;
  channel: 'WhatsApp' | 'SMS';
  cycle: 'Annual (Sradham / Chatham)' | '41st Day / Month Mind' | 'Both';
  createdAt: string;
}

export interface ModerationReport {
  id: string;
  obituaryId: string;
  obituaryName: string;
  reportType: 'report_fake' | 'family_takedown';
  reporterName: string;
  reporterPhone: string;
  relationshipOrRole: string;
  reason: string;
  createdAt: string;
  status: 'Logged for Review';
}
