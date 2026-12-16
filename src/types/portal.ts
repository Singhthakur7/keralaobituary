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
  type: 'written' | 'audio' | 'green_memorial' | 'media';
  audioDataUrl?: string;
  audioDurationSec?: number;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  isApproved?: boolean;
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
  isPublished?: boolean;
  posterUrl?: string;
  qrPlaqueId?: string;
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
  status: 'verified' | 'pending' | 'correction_requested' | 'rejected' | 'takedown_requested';
  referenceId?: string;
  submittedByRole?: UserRole;
  submittedByAgencyId?: string;
  submittedByUserId?: string;
  createdAt?: string;
  verification?: VerificationPacket;
}

export type UserRole = 'super_admin' | 'agency' | 'family';

export interface DemoUser {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  phone: string;
  password?: string;
  location?: string;
  agencyId?: string;
  district?: DistrictId;
  createdAt?: string;
}

export type KycIdType = 'Masked Aadhaar' | 'Driving License' | 'Voter ID';

export type DeathProofType =
  | 'Hospital Death / Discharge Summary'
  | 'Ward Member / Panchayat Attestation'
  | 'Parish Priest / Temple / Mahallu Letter'
  | 'K-SMART / Civil Registration Receipt';

export interface VerificationPacket {
  referenceId: string;
  submittedAt: string;
  // Layer 1: Submitter KYC & Live Selfie
  submitterName: string;
  submitterRelation: string;
  kycIdType: KycIdType;
  kycDocFileName: string;
  kycDocPreviewUrl?: string;
  liveSelfieDataUrl?: string;
  kycCaptured: boolean;
  // Layer 2: Dual Mobile OTP & Digital Footprint
  submitterMobile: string;
  submitterOtpVerified: boolean;
  primaryFamilyMobile: string;
  primaryFamilyOtpVerified: boolean;
  digitalFootprint: {
    ipAddress: string;
    deviceId: string;
    gpsCoords: string;
    capturedAt: string;
  };
  // Layer 3: Admin-Only Official Death Proof
  deathProofType: DeathProofType;
  deathProofFileName: string;
  deathProofPreviewUrl?: string;
  deathProofUploaded: boolean;
  // Layer 4: Family Consent Link
  familyConsentToken: string;
  familyConsentContactName: string;
  familyConsentStatus: 'Pending' | 'Approved';
  familyConsentApprovedAt?: string;
  // Layer 5: Agency / District Scope
  agencyJurisdictionChecked: boolean;
  agencyNameIfApplicable?: string;
  // Layer 6: Super Admin Direct Call & Decision
  directCallDone: boolean;
  directCallNotes?: string;
  directCallVerifiedBy?: string;
  directCallAt?: string;
  adminDecisionNotes?: string;
  approvedAt?: string;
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
  // Prompt 2 Jurisdiction & KYC fields (optional so Prompt 1 seed data stays untouched)
  allowedDistricts?: DistrictId[];
  approvalStatus?: 'approved' | 'pending' | 'rejected';
  gstin?: string;
  kycLicenseRef?: string;
  ownerName?: string;
  activePlanId?: string;
  planExpiresAt?: string;
  // Prompt 3 Firebase + Cloudinary agency auth & document URLs
  email?: string;
  password?: string;
  companyType?: string;
  logoUrl?: string;
  proofDocUrl?: string;
  servicePackages?: string;
  membershipTier?: string;
  trialActive?: boolean;
  createdAt?: string;
}

export interface SiteMediaItem {
  key: string;
  label: string;
  sectionTag: 'hero' | 'obituary_memorial' | 'gallery' | 'banner' | 'service';
  url: string;
  defaultUrl: string;
  mediaType: 'image' | 'video';
  linkedObituaryId?: string;
  caption?: string;
  updatedAt: string;
}

export interface AdminConfig {
  username: string;
  password: string;
  helplinePhone: string;
  nriHelplinePhone: string;
  maintenanceBanner?: string;
  singleDistrictPriceInr: number;
  combo5DistrictPriceInr: number;
  allKeralaPriceInr: number;
  trialMonths: number;
  updatedAt: string;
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
  status: 'Confirmed' | 'Pending' | 'Accepted' | 'Rejected' | 'Completed';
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
  status: 'Logged for Review' | 'Unpublished & Resolved' | 'Dismissed (Verified Safe)';
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  durationLabel: string;
  maxDistricts: number;
  basePriceInr: number;
  discountPercent: number;
  isTrial?: boolean;
  features: string[];
}

export interface GstInvoice {
  id: string;
  invoiceNumber: string;
  agencyId: string;
  agencyName: string;
  agencyGstin: string;
  planName: string;
  paymentGateway: 'Razorpay' | 'Cashfree' | 'Early-Bird Trial';
  paymentRef: string;
  subtotalInr: number;
  cgstInr: number;
  sgstInr: number;
  totalInr: number;
  issuedAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole | 'public';
  action: string;
  target: string;
  details: string;
}

export interface CustomGeographyEntry {
  id: string;
  district: DistrictId;
  taluk: string;
  localBody: string;
  institutionName: string;
  addedAt: string;
}

export interface NewspaperCommissionConfig {
  newspaper: NewspaperAdRequest['newspaper'];
  commissionPercent: number;
  deskEmail: string;
}

