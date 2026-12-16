import { get, ref, remove, set, update } from 'firebase/database';
import { rtdb } from '../firebase';
import {
  AdminConfig,
  AuditLogEntry,
  CustomGeographyEntry,
  DemoUser,
  DistrictId,
  FuneralAgency,
  GstInvoice,
  MembershipPlan,
  ModerationReport,
  NewspaperAdRequest,
  NriCoordinationRequest,
  ObituaryRecord,
  RemembranceReminder,
  ServiceBooking,
  SiteMediaItem,
  TributeEntry,
} from '../types/portal';

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((v) => stripUndefined(v)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

export function safeKey(raw: string): string {
  return raw.replace(/[.#$/[\]]/g, '_');
}

// ---------- Mappers: App Domain <-> Exact Firebase RTDB Root Schema ----------

export function toFirebaseObituary(ob: ObituaryRecord): Record<string, unknown> {
  return stripUndefined({
    id: ob.id,
    slug: ob.slug,
    deceased_name: ob.fullName,
    house_name: ob.houseName,
    age: ob.age,
    birth_date: ob.birthDate,
    death_date: ob.passingDate,
    district: ob.district,
    taluk: ob.taluk,
    local_body: ob.localBody,
    institution: ob.institutionName,
    institution_type: ob.institutionType,
    faith: ob.faith,
    viewing_time: `${ob.publicViewing.dateLabel} · ${ob.publicViewing.timeLabel}`,
    funeral_time: `${ob.finalRites.dateLabel} · ${ob.finalRites.timeLabel}`,
    venue: ob.finalRites.venueName,
    map_link: ob.finalRites.mapsQuery,
    photo_url: ob.photoUrl || '',
    poster_url: ob.posterUrl || ob.photoUrl || '',
    qr_plaque_id: ob.qrPlaqueId || `QR-${ob.id.toUpperCase()}`,
    organ_donor: Boolean(ob.organDonorHonor),
    eye_donor: Boolean(ob.eyeDonorHonor),
    verification_status: ob.status,
    verified_by: ob.verifiedBy,
    is_published: ob.status === 'verified' && ob.isPublished !== false && ob.verified,
    submitter_name: ob.verification?.submitterName || '',
    submitter_phone: ob.verification?.submitterMobile || '',
    submitter_relation: ob.verification?.submitterRelation || '',
    family_consent_phone: ob.verification?.primaryFamilyMobile || '',
    kyc_doc_url: ob.verification?.kycDocPreviewUrl || '',
    live_selfie_url: ob.verification?.liveSelfieDataUrl || '',
    death_proof_url: ob.verification?.deathProofPreviewUrl || '',
    digital_footprint: ob.verification?.digitalFootprint || null,
    admin_call_notes: ob.verification?.directCallNotes || ob.verification?.adminDecisionNotes || '',
    created_at: ob.createdAt || ob.verification?.submittedAt || ob.passingDate || new Date().toISOString(),
    // Preserve full UI structure cleanly so Prompt 1 & 2 components keep working seamlessly
    portrait_initials: ob.portraitInitials,
    biography: ob.biography,
    public_viewing: ob.publicViewing,
    final_rites: ob.finalRites,
    family_tree: ob.familyTree,
    live_stream: ob.liveStream,
    attendance_register: ob.attendanceRegister,
    remembrance_date: ob.remembranceDate,
    reference_id: ob.referenceId || '',
    submitted_by_role: ob.submittedByRole || 'family',
    submitted_by_agency_id: ob.submittedByAgencyId || '',
    submitted_by_user_id: ob.submittedByUserId || '',
    verification_packet: ob.verification || null,
  });
}

export function fromFirebaseObituary(
  key: string,
  raw: Record<string, unknown>,
  tributesMap?: Record<string, TributeEntry[]>
): ObituaryRecord {
  const status = (raw.verification_status as ObituaryRecord['status']) || 'pending';
  const isPublished =
    raw.is_published !== undefined ? Boolean(raw.is_published) : status === 'verified';
  const vPacket = (raw.verification_packet as ObituaryRecord['verification']) || undefined;
  const obId = String(raw.id || key);

  const hydratedVerification = vPacket
    ? {
        ...vPacket,
        kycDocPreviewUrl: (raw.kyc_doc_url as string) || vPacket.kycDocPreviewUrl,
        liveSelfieDataUrl: (raw.live_selfie_url as string) || vPacket.liveSelfieDataUrl,
        deathProofPreviewUrl: (raw.death_proof_url as string) || vPacket.deathProofPreviewUrl,
        directCallNotes: (raw.admin_call_notes as string) || vPacket.directCallNotes,
      }
    : undefined;

  return {
    id: obId,
    slug: String(raw.slug || obId),
    fullName: String(raw.deceased_name || raw.fullName || 'Beloved Member'),
    houseName: String(raw.house_name || raw.houseName || 'Kerala Family'),
    age: Number(raw.age) || 70,
    birthDate: String(raw.birth_date || ''),
    passingDate: String(raw.death_date || '2026-12-15'),
    district: (raw.district as DistrictId) || 'kottayam',
    taluk: String(raw.taluk || 'Kottayam'),
    localBody: String(raw.local_body || ''),
    institutionName: String(raw.institution || ''),
    institutionType: (raw.institution_type as ObituaryRecord['institutionType']) || 'Parish',
    faith: (raw.faith as ObituaryRecord['faith']) || 'christian',
    verified: status === 'verified' && isPublished,
    isPublished,
    verifiedBy: String(raw.verified_by || 'Verified Desk'),
    organDonorHonor: Boolean(raw.organ_donor),
    eyeDonorHonor: Boolean(raw.eye_donor),
    photoUrl: raw.photo_url ? String(raw.photo_url) : undefined,
    posterUrl: raw.poster_url ? String(raw.poster_url) : undefined,
    qrPlaqueId: raw.qr_plaque_id ? String(raw.qr_plaque_id) : undefined,
    portraitInitials: String(raw.portrait_initials || 'KM'),
    biography: String(raw.biography || ''),
    publicViewing: (raw.public_viewing as ObituaryRecord['publicViewing']) || {
      dateLabel: String(raw.viewing_time || 'To be announced'),
      timeLabel: '',
      location: String(raw.house_name || ''),
    },
    finalRites: (raw.final_rites as ObituaryRecord['finalRites']) || {
      dateLabel: String(raw.funeral_time || 'To be announced'),
      timeLabel: '',
      ceremonyName: 'Final Rites',
      venueName: String(raw.venue || ''),
      venueAddress: String(raw.local_body || ''),
      mapsQuery: String(raw.map_link || ''),
    },
    familyTree: Array.isArray(raw.family_tree)
      ? (raw.family_tree as ObituaryRecord['familyTree'])
      : [],
    liveStream: (raw.live_stream as ObituaryRecord['liveStream']) || {
      enabled: false,
      isPrivate: false,
      rtmpStreamTitle: 'Memorial Stream',
      scheduledTime: '',
      cameraAngles: ['Main'],
    },
    tributes: tributesMap?.[obId] || [],
    attendanceRegister: Array.isArray(raw.attendance_register)
      ? (raw.attendance_register as ObituaryRecord['attendanceRegister'])
      : [],
    remembranceDate: String(raw.remembrance_date || raw.death_date || ''),
    status,
    referenceId: raw.reference_id ? String(raw.reference_id) : undefined,
    submittedByRole: raw.submitted_by_role as ObituaryRecord['submittedByRole'],
    submittedByAgencyId: raw.submitted_by_agency_id ? String(raw.submitted_by_agency_id) : undefined,
    submittedByUserId: raw.submitted_by_user_id ? String(raw.submitted_by_user_id) : undefined,
    createdAt: raw.created_at ? String(raw.created_at) : undefined,
    verification: hydratedVerification,
  };
}

export function toFirebaseAgency(ag: FuneralAgency): Record<string, unknown> {
  return stripUndefined({
    id: ag.id,
    company_name: ag.name,
    company_type: ag.companyType || 'Funeral & Bereavement Service Agency',
    owner_name: ag.ownerName || 'Coordinator',
    email: ag.email || '',
    password: ag.password || '',
    phone: ag.phone,
    whatsapp: ag.whatsapp,
    district: ag.district,
    taluk: ag.taluk,
    logo_url: ag.logoUrl || '',
    proof_doc_url: ag.proofDocUrl || '',
    service_types: ag.categories,
    service_packages: ag.servicePackages || ag.rateSummary,
    allowed_districts: ag.allowedDistricts || [ag.district],
    is_verified: Boolean(ag.verified),
    approval_status: ag.approvalStatus || (ag.verified ? 'approved' : 'pending'),
    availability_status: ag.availability,
    membership_tier: ag.membershipTier || ag.activePlanId || 'plan-trial-3m',
    trial_active: ag.trialActive ?? (ag.activePlanId === 'plan-trial-3m'),
    plan_expires_at: ag.planExpiresAt || '2027-03-15',
    last_updated: ag.lastUpdated || 'Just now',
    rate_summary: ag.rateSummary,
    description: ag.description,
    response_time: ag.responseTime,
    gstin: ag.gstin || '',
    kyc_license_ref: ag.kycLicenseRef || '',
    created_at: ag.createdAt || new Date().toISOString(),
  });
}

export function fromFirebaseAgency(key: string, raw: Record<string, unknown>): FuneralAgency {
  const dist = (raw.district as DistrictId) || 'kottayam';
  return {
    id: String(raw.id || key),
    name: String(raw.company_name || raw.name || 'Kerala Funeral Agency'),
    companyType: raw.company_type ? String(raw.company_type) : undefined,
    ownerName: raw.owner_name ? String(raw.owner_name) : 'Coordinator',
    email: raw.email ? String(raw.email) : undefined,
    password: raw.password ? String(raw.password) : undefined,
    phone: String(raw.phone || ''),
    whatsapp: String(raw.whatsapp || ''),
    district: dist,
    taluk: String(raw.taluk || 'Kottayam'),
    logoUrl: raw.logo_url ? String(raw.logo_url) : undefined,
    proofDocUrl: raw.proof_doc_url ? String(raw.proof_doc_url) : undefined,
    categories: Array.isArray(raw.service_types)
      ? (raw.service_types as FuneralAgency['categories'])
      : ['ambulance_hearse'],
    servicePackages: raw.service_packages ? String(raw.service_packages) : undefined,
    allowedDistricts: Array.isArray(raw.allowed_districts)
      ? (raw.allowed_districts as DistrictId[])
      : [dist],
    verified: Boolean(raw.is_verified),
    approvalStatus: (raw.approval_status as FuneralAgency['approvalStatus']) || 'approved',
    availability: (raw.availability_status as FuneralAgency['availability']) || 'Available',
    activePlanId: raw.membership_tier ? String(raw.membership_tier) : 'plan-trial-3m',
    membershipTier: raw.membership_tier ? String(raw.membership_tier) : 'plan-trial-3m',
    trialActive: raw.trial_active !== undefined ? Boolean(raw.trial_active) : true,
    planExpiresAt: raw.plan_expires_at ? String(raw.plan_expires_at) : '2027-03-15',
    lastUpdated: String(raw.last_updated || 'Just now'),
    rateSummary: String(raw.rate_summary || 'Transparent itemized rates'),
    description: String(raw.description || ''),
    responseTime: String(raw.response_time || '30 mins'),
    gstin: raw.gstin ? String(raw.gstin) : undefined,
    kycLicenseRef: raw.kyc_license_ref ? String(raw.kyc_license_ref) : undefined,
    createdAt: raw.created_at ? String(raw.created_at) : undefined,
  };
}

export function toFirebaseTribute(obituaryId: string, tr: TributeEntry): Record<string, unknown> {
  return stripUndefined({
    id: tr.id,
    obituary_id: obituaryId,
    author_name: tr.authorName,
    location: tr.authorLocation,
    relation: tr.relationship,
    message: tr.message,
    type: tr.type,
    media_url: tr.mediaUrl || tr.audioDataUrl || '',
    media_type: tr.mediaType || (tr.type === 'audio' ? 'audio' : undefined),
    audio_data_url: tr.audioDataUrl || '',
    audio_duration_sec: tr.audioDurationSec ?? 0,
    green_memorial_type: tr.greenMemorialType || '',
    certificate_id: tr.certificateId || '',
    is_approved: tr.isApproved !== undefined ? tr.isApproved : true,
    created_at: tr.createdAt,
  });
}

export function fromFirebaseTribute(key: string, raw: Record<string, unknown>): TributeEntry {
  return {
    id: String(raw.id || key),
    authorName: String(raw.author_name || 'Well-wisher'),
    authorLocation: String(raw.location || 'Kerala'),
    relationship: String(raw.relation || 'Well-wisher'),
    message: String(raw.message || ''),
    createdAt: String(raw.created_at || new Date().toISOString()),
    type: (raw.type as TributeEntry['type']) || 'written',
    audioDataUrl: raw.audio_data_url ? String(raw.audio_data_url) : undefined,
    audioDurationSec: raw.audio_duration_sec ? Number(raw.audio_duration_sec) : undefined,
    mediaUrl: raw.media_url ? String(raw.media_url) : undefined,
    mediaType: raw.media_type === 'image' || raw.media_type === 'video' ? raw.media_type : undefined,
    isApproved: raw.is_approved !== undefined ? Boolean(raw.is_approved) : true,
    greenMemorialType: raw.green_memorial_type
      ? (raw.green_memorial_type as TributeEntry['greenMemorialType'])
      : undefined,
    certificateId: raw.certificate_id ? String(raw.certificate_id) : undefined,
  };
}

export function toFirebaseBooking(bk: ServiceBooking): Record<string, unknown> {
  return stripUndefined({
    id: bk.id,
    user_name: bk.requesterName,
    phone: bk.phone,
    agency_id: bk.agencyId,
    agency_name: bk.agencyName,
    service_type: bk.category,
    district: bk.district,
    address: bk.address,
    preferred_time: bk.preferredTime,
    notes: bk.notes,
    status: bk.status,
    created_at: bk.createdAt,
  });
}

export function fromFirebaseBooking(key: string, raw: Record<string, unknown>): ServiceBooking {
  return {
    id: String(raw.id || key),
    requesterName: String(raw.user_name || 'Family Contact'),
    phone: String(raw.phone || ''),
    agencyId: String(raw.agency_id || ''),
    agencyName: String(raw.agency_name || ''),
    category: (raw.service_type as ServiceBooking['category']) || 'ambulance_hearse',
    district: (raw.district as DistrictId) || 'kottayam',
    address: String(raw.address || ''),
    preferredTime: String(raw.preferred_time || ''),
    notes: String(raw.notes || ''),
    status: (raw.status as ServiceBooking['status']) || 'Pending',
    createdAt: String(raw.created_at || new Date().toISOString()),
  };
}

export function toFirebaseNri(req: NriCoordinationRequest): Record<string, unknown> {
  return stripUndefined({
    id: req.id,
    caller_name: req.callerName,
    country: req.country,
    phone: req.phoneWhatsapp,
    district: req.district,
    deceased_name: req.deceasedName,
    assistance_needed: req.assistanceNeeded,
    urgency: req.urgency,
    created_at: req.createdAt,
  });
}

export function fromFirebaseNri(key: string, raw: Record<string, unknown>): NriCoordinationRequest {
  return {
    id: String(raw.id || key),
    callerName: String(raw.caller_name || ''),
    country: String(raw.country || ''),
    phoneWhatsapp: String(raw.phone || ''),
    district: (raw.district as DistrictId) || 'kottayam',
    deceasedName: String(raw.deceased_name || ''),
    assistanceNeeded: String(raw.assistance_needed || ''),
    urgency: (raw.urgency as NriCoordinationRequest['urgency']) || 'Immediate',
    createdAt: String(raw.created_at || new Date().toISOString()),
  };
}

// ---------- Direct RTDB Writers ----------

export async function writeObituaryToRtdb(ob: ObituaryRecord): Promise<void> {
  try {
    await set(ref(rtdb, `obituaries/${safeKey(ob.id)}`), toFirebaseObituary(ob));
  } catch (err) {
    console.warn('RTDB obituary sync skipped:', err);
  }
}

export async function updateObituaryFieldsInRtdb(
  obituaryId: string,
  fields: Record<string, unknown>
): Promise<void> {
  try {
    await update(ref(rtdb, `obituaries/${safeKey(obituaryId)}`), stripUndefined(fields));
  } catch (err) {
    console.warn('RTDB obituary update skipped:', err);
  }
}

export async function writeAgencyToRtdb(ag: FuneralAgency): Promise<void> {
  try {
    await set(ref(rtdb, `agencies/${safeKey(ag.id)}`), toFirebaseAgency(ag));
  } catch (err) {
    console.warn('RTDB agency sync skipped:', err);
  }
}

export async function writeUserToRtdb(user: DemoUser): Promise<void> {
  try {
    await set(
      ref(rtdb, `users/${safeKey(user.id)}`),
      stripUndefined({
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        password: user.password || '',
        role: user.role,
        location: user.location || '',
        district: user.district || 'kottayam',
        agency_id: user.agencyId || '',
        created_at: user.createdAt || new Date().toISOString(),
      })
    );
  } catch (err) {
    console.warn('RTDB user sync skipped:', err);
  }
}

export async function writeTributeToRtdb(obituaryId: string, tribute: TributeEntry): Promise<void> {
  try {
    await set(
      ref(rtdb, `tributes/${safeKey(obituaryId)}/${safeKey(tribute.id)}`),
      toFirebaseTribute(obituaryId, tribute)
    );
  } catch (err) {
    console.warn('RTDB tribute sync skipped:', err);
  }
}

export async function deleteTributeFromRtdb(obituaryId: string, tributeId: string): Promise<void> {
  try {
    await remove(ref(rtdb, `tributes/${safeKey(obituaryId)}/${safeKey(tributeId)}`));
  } catch (err) {
    console.warn('RTDB tribute remove skipped:', err);
  }
}

export async function writeBookingToRtdb(booking: ServiceBooking): Promise<void> {
  try {
    await set(ref(rtdb, `bookings/${safeKey(booking.id)}`), toFirebaseBooking(booking));
  } catch (err) {
    console.warn('RTDB booking sync skipped:', err);
  }
}

export async function writeNriToRtdb(req: NriCoordinationRequest): Promise<void> {
  try {
    await set(ref(rtdb, `nri_requests/${safeKey(req.id)}`), toFirebaseNri(req));
  } catch (err) {
    console.warn('RTDB NRI request sync skipped:', err);
  }
}

export async function writeModerationReportToRtdb(rep: ModerationReport): Promise<void> {
  const folder = rep.reportType === 'family_takedown' ? 'takedown_requests' : 'fake_reports';
  try {
    await set(
      ref(rtdb, `${folder}/${safeKey(rep.id)}`),
      stripUndefined({
        id: rep.id,
        obituary_id: rep.obituaryId,
        obituary_name: rep.obituaryName,
        report_type: rep.reportType,
        reporter_name: rep.reporterName,
        reporter_phone: rep.reporterPhone,
        relationship_or_role: rep.relationshipOrRole,
        reason: rep.reason,
        status: rep.status,
        resolved_at: rep.resolvedAt || '',
        resolved_by: rep.resolvedBy || '',
        created_at: rep.createdAt,
      })
    );
  } catch (err) {
    console.warn('RTDB moderation report sync skipped:', err);
  }
}

export async function writeAuditLogToRtdb(log: AuditLogEntry): Promise<void> {
  try {
    await set(
      ref(rtdb, `verification_logs/${safeKey(log.id)}`),
      stripUndefined({
        id: log.id,
        timestamp: log.timestamp,
        actor_name: log.actorName,
        actor_role: log.actorRole,
        action: log.action,
        target: log.target,
        details: log.details,
      })
    );
  } catch (err) {
    console.warn('RTDB audit log sync skipped:', err);
  }
}

export async function writeSiteMediaToRtdb(item: SiteMediaItem): Promise<void> {
  try {
    await set(
      ref(rtdb, `site_media/${safeKey(item.key)}`),
      stripUndefined({
        key: item.key,
        label: item.label,
        section_tag: item.sectionTag,
        url: item.url,
        default_url: item.defaultUrl,
        media_type: item.mediaType,
        linked_obituary_id: item.linkedObituaryId || '',
        caption: item.caption || '',
        updated_at: item.updatedAt,
      })
    );
  } catch (err) {
    console.warn('RTDB site_media sync skipped:', err);
  }
}

export async function writeAdminConfigToRtdb(cfg: AdminConfig): Promise<void> {
  try {
    await set(
      ref(rtdb, 'admin_config'),
      stripUndefined({
        username: cfg.username,
        password: cfg.password,
        helpline_phone: cfg.helplinePhone,
        nri_helpline_phone: cfg.nriHelplinePhone,
        maintenance_banner: cfg.maintenanceBanner || '',
        single_district_price_inr: cfg.singleDistrictPriceInr,
        combo5_district_price_inr: cfg.combo5DistrictPriceInr,
        all_kerala_price_inr: cfg.allKeralaPriceInr,
        trial_months: cfg.trialMonths,
        updated_at: cfg.updatedAt,
      })
    );
  } catch (err) {
    console.warn('RTDB admin_config sync skipped:', err);
  }
}

export async function writeSecondaryNodeItem(
  node: 'newspaper_ads' | 'remembrance_reminders' | 'gst_invoices' | 'membership_plans' | 'custom_geography',
  id: string,
  payload: NewspaperAdRequest | RemembranceReminder | GstInvoice | MembershipPlan | CustomGeographyEntry
): Promise<void> {
  try {
    await set(ref(rtdb, `${node}/${safeKey(id)}`), stripUndefined(payload));
  } catch (err) {
    console.warn(`RTDB ${node} sync skipped:`, err);
  }
}

// ---------- Initial Seeding (Only if empty in RTDB) ----------

let seedPromise: Promise<void> | null = null;

export async function ensureRtdbSeeded(defaults: {
  obituaries: ObituaryRecord[];
  agencies: FuneralAgency[];
  siteMedia: SiteMediaItem[];
  adminConfig: AdminConfig;
  bookings: ServiceBooking[];
  membershipPlans: MembershipPlan[];
  gstInvoices: GstInvoice[];
  auditLogs: AuditLogEntry[];
  users: DemoUser[];
}): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const updates: Record<string, unknown> = {};

      const [obSnap, agSnap, mediaSnap, cfgSnap, planSnap, bkSnap, invSnap, logSnap, usrSnap] =
        await Promise.all([
          get(ref(rtdb, 'obituaries')),
          get(ref(rtdb, 'agencies')),
          get(ref(rtdb, 'site_media')),
          get(ref(rtdb, 'admin_config')),
          get(ref(rtdb, 'membership_plans')),
          get(ref(rtdb, 'bookings')),
          get(ref(rtdb, 'gst_invoices')),
          get(ref(rtdb, 'verification_logs')),
          get(ref(rtdb, 'users')),
        ]);

      if (!obSnap.exists()) {
        for (const ob of defaults.obituaries) {
          updates[`obituaries/${safeKey(ob.id)}`] = toFirebaseObituary(ob);
          for (const tr of ob.tributes) {
            updates[`tributes/${safeKey(ob.id)}/${safeKey(tr.id)}`] = toFirebaseTribute(ob.id, tr);
          }
        }
      } else {
        // Ensure attached 8 real notices exist in an upgraded DB if missing
        const existingObs = obSnap.val() as Record<string, unknown>;
        for (const ob of defaults.obituaries) {
          if (ob.id.includes('-att-') && !existingObs[safeKey(ob.id)]) {
            updates[`obituaries/${safeKey(ob.id)}`] = toFirebaseObituary(ob);
          }
        }
      }

      if (!agSnap.exists()) {
        for (const ag of defaults.agencies) {
          updates[`agencies/${safeKey(ag.id)}`] = toFirebaseAgency(ag);
        }
      }

      if (!mediaSnap.exists()) {
        for (const m of defaults.siteMedia) {
          updates[`site_media/${safeKey(m.key)}`] = stripUndefined({
            key: m.key,
            label: m.label,
            section_tag: m.sectionTag,
            url: m.url,
            default_url: m.defaultUrl,
            media_type: m.mediaType,
            linked_obituary_id: m.linkedObituaryId || '',
            caption: m.caption || '',
            updated_at: m.updatedAt,
          });
        }
      } else {
        const existingMedia = mediaSnap.val() as Record<string, unknown>;
        for (const m of defaults.siteMedia) {
          if (!existingMedia[safeKey(m.key)]) {
            updates[`site_media/${safeKey(m.key)}`] = stripUndefined({
              key: m.key,
              label: m.label,
              section_tag: m.sectionTag,
              url: m.url,
              default_url: m.defaultUrl,
              media_type: m.mediaType,
              linked_obituary_id: m.linkedObituaryId || '',
              caption: m.caption || '',
              updated_at: m.updatedAt,
            });
          }
        }
      }

      if (!cfgSnap.exists()) {
        updates['admin_config'] = stripUndefined({
          username: defaults.adminConfig.username,
          password: defaults.adminConfig.password,
          helpline_phone: defaults.adminConfig.helplinePhone,
          nri_helpline_phone: defaults.adminConfig.nriHelplinePhone,
          maintenance_banner: defaults.adminConfig.maintenanceBanner || '',
          single_district_price_inr: defaults.adminConfig.singleDistrictPriceInr,
          combo5_district_price_inr: defaults.adminConfig.combo5DistrictPriceInr,
          all_kerala_price_inr: defaults.adminConfig.allKeralaPriceInr,
          trial_months: defaults.adminConfig.trialMonths,
          updated_at: defaults.adminConfig.updatedAt,
        });
      }

      if (!planSnap.exists()) {
        for (const pl of defaults.membershipPlans) {
          updates[`membership_plans/${safeKey(pl.id)}`] = stripUndefined(pl);
        }
      }
      if (!bkSnap.exists()) {
        for (const bk of defaults.bookings) {
          updates[`bookings/${safeKey(bk.id)}`] = toFirebaseBooking(bk);
        }
      }
      if (!invSnap.exists()) {
        for (const inv of defaults.gstInvoices) {
          updates[`gst_invoices/${safeKey(inv.id)}`] = stripUndefined(inv);
        }
      }
      if (!logSnap.exists()) {
        for (const lg of defaults.auditLogs) {
          updates[`verification_logs/${safeKey(lg.id)}`] = stripUndefined({
            id: lg.id,
            timestamp: lg.timestamp,
            actor_name: lg.actorName,
            actor_role: lg.actorRole,
            action: lg.action,
            target: lg.target,
            details: lg.details,
          });
        }
      }
      if (!usrSnap.exists()) {
        for (const usr of defaults.users) {
          updates[`users/${safeKey(usr.id)}`] = stripUndefined({
            id: usr.id,
            name: usr.name,
            phone: usr.phone,
            email: usr.email,
            password: usr.password || '',
            role: usr.role,
            location: usr.location || '',
            district: usr.district || 'kottayam',
            agency_id: usr.agencyId || '',
            created_at: usr.createdAt || new Date().toISOString(),
          });
        }
      }

      if (Object.keys(updates).length > 0) {
        await update(ref(rtdb), updates);
      }
    } catch (err) {
      console.warn('RTDB initial seed check skipped (using local seed/cache):', err);
    }
  })();

  return seedPromise;
}
