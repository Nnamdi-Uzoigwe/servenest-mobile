export type Role = "customer" | "technician" | "admin" | "dispatcher";

export type TechnicianApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export type Weekday =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: Role;
  status: "active" | "suspended";
  avatar?: { url: string; publicId: string };
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TechnicianSummary {
  _id: string;
  approvalStatus: TechnicianApprovalStatus;
  rejectionReason?: string;
  suspensionReason?: string;
  isAvailable: boolean;
  rejectionReasons?: RejectionCode[];
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  technicianProfile: TechnicianSummary | null;
  tokens: AuthTokens;
}

export interface MeResponse {
  user: User;
  technicianProfile: TechnicianSummary | null;
}

export interface RegisterCustomerInput {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
}

export interface WorkingLocation {
  state: string;
  city: string;
}

export interface AvailabilitySlot {
  day: Weekday;
  startTime: string; // "08:00"
  endTime: string; // "17:00"
}

export interface RegisterTechnicianInput extends RegisterCustomerInput {
  phone: string;
  residentialAddress: string;
  bio?: string;
  yearsOfExperience: number;
  specializations: string[];
  workingLocations: WorkingLocation[];
  weeklyAvailability?: AvailabilitySlot[];
  references?: ReferenceBody[];
}

export type DocumentType = "id_card" | "certificate" | "license" | "other";

export interface TechnicianDocument {
  _id: string;
  type: DocumentType;
  name: string;
  url: string;
  publicId: string;
  uploadedAt: string;
}

export interface TechnicianProfile extends TechnicianSummary {
  user: string;
  residentialAddress: string;
  bio?: string;
  yearsOfExperience: number;
  specializations: string[];
  workingLocations: WorkingLocation[];
  weeklyAvailability: AvailabilitySlot[];
  documents: TechnicianDocument[];
  references: TechnicianReference[];
  createdAt: string;
  updatedAt: string;
}

export type IconKey =
  | "plumbing"
  | "electrical"
  | "ac"
  | "cleaning"
  | "generator"
  | "painting"
  | "appliance"
  | "carpentry"
  | "pest"
  | "maintenance"
  | "other";

export interface CatalogImage {
  url: string;
  publicId: string;
}

export interface CatalogCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  iconKey: IconKey;
  image?: CatalogImage;
  sortOrder: number;
  serviceCount: number;
}

export interface CatalogCategoryRef {
  _id: string;
  name: string;
  slug: string;
  iconKey: IconKey;
}

export interface CatalogService {
  _id: string;
  category: CatalogCategoryRef;
  name: string;
  slug: string;
  description: string;
  image?: CatalogImage;
  // Whole kobo, so 850000 means 8,500 naira
  startingPrice: number;
  pricingNote: string;
  estimatedDurationMinutes: number;
  isAvailable: boolean;
  isFeatured: boolean;
}

export interface CatalogServiceList {
  items: CatalogService[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

export type BookingStatus =
  | "pending_review"
  | "awaiting_quotation"
  | "quote_sent"
  | "awaiting_payment"
  | "confirmed"
  | "assigned"
  | "ongoing"
  | "completed"
  | "cancelled"
  | "rejected";

export type BookingWindow = "morning" | "afternoon" | "evening";

export interface SavedAddress {
  _id: string;
  label: string;
  street: string;
  landmark: string;
  city: string;
  state: string;
  isDefault: boolean;
}

export interface NewAddressBody {
  label: string;
  street: string;
  landmark: string;
  city: string;
  state: string;
  isDefault?: boolean;
}

export interface BookingPhoto {
  url: string;
  publicId: string;
}

export interface BookingCancellation {
  by: "customer" | "admin";
  reason?: string;
  at: string;
}

export interface Booking {
  _id: string;
  reference: string;
  // The service's id, used for "Book again"
  service: string;
  serviceSnapshot: {
    name: string;
    categoryName: string;
    // Whole kobo
    startingPrice: number;
    estimatedDurationMinutes: number;
  };
  description: string;
  photos: BookingPhoto[];
  address: {
    label: string;
    street: string;
    landmark: string;
    city: string;
    state: string;
  };
  contactPhone: string;
  // YYYY-MM-DD in Nigerian time
  preferredDate: string;
  preferredWindow: BookingWindow;
  status: BookingStatus;
  jobStage?: JobStage;
  assignedTechnician?: AssignedTechnician;
  // On list items only, once a technician is assigned
  technicianName?: string;
  statusHistory?: { status: BookingStatus; at: string; note?: string }[];
  rejectionReason?: string;
  cancellation?: BookingCancellation;
  createdAt: string;
  updatedAt: string;
}

export interface BookingList {
  items: Booking[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

export interface CreateBookingBody {
  serviceId: string;
  description: string;
  photos: BookingPhoto[];
  addressId: string;
  contactPhone: string;
  preferredDate: string;
  preferredWindow: BookingWindow;
  clientRequestId: string;
}

export type QuoteStatus =
  | "sent"
  | "accepted"
  | "declined"
  | "expired"
  | "withdrawn";

export interface QuoteItem {
  label: string;
  quantity: number;
  // Whole kobo
  unitPrice: number;
  amount: number;
}

export interface Quote {
  _id: string;
  booking: string;
  version: number;
  items: QuoteItem[];
  subtotal: number;
  discount: number;
  total: number;
  notes: string;
  // YYYY-MM-DD in Nigerian time, valid through the end of that day
  validUntil: string;
  status: QuoteStatus;
  // True when it ran out but the server has not closed it yet
  isExpired: boolean;
  respondedAt?: string;
  declineReason?: string;
  createdAt: string;
}

export interface QuoteReply {
  quote: Quote;
  booking: Booking;
}

export type ReferenceRelationship =
  | "previous_employer"
  | "colleague"
  | "past_customer"
  | "community_leader"
  | "relative"
  | "other";

export type ReferenceOutcome =
  | "pending"
  | "vouched"
  | "unreachable"
  | "declined";

export type RejectionCode =
  | "id_missing"
  | "id_unclear"
  | "id_mismatch"
  | "certificate_needed"
  | "details_incomplete"
  | "references_needed"
  | "reference_unreachable"
  | "other";

export interface ReferenceBody {
  name: string;
  phone: string;
  relationship: ReferenceRelationship;
}

// What a technician sees of a reference: how the call went, never the staff note
export interface TechnicianReference extends ReferenceBody {
  _id: string;
  outcome: ReferenceOutcome;
}

export type JobStage =
  | "assigned"
  | "accepted"
  | "on_the_way"
  | "arrived"
  | "in_progress"
  | "completed";

// What the customer may know about their technician
export interface AssignedTechnician {
  name: string;
  avatarUrl?: string;
  yearsOfExperience: number;
  completedJobsCount: number;
  // Only once the technician has any ratings
  ratingAverage?: number;
  checks: { idReviewed: boolean; referencesVouched: number };
  // Only once the technician has accepted the job, and only while it is active
  phone?: string;
}

export type JobGroup = "new" | "upcoming" | "active" | "completed";
export type JobNextKey =
  | "accept"
  | "on_the_way"
  | "arrived"
  | "start"
  | "complete";

export interface JobNext {
  key: JobNextKey;
  label: string;
  // Why the step cannot be taken yet, for example "You can set off from Tuesday 3 December 2026"
  blockedReason?: string;
}

// The street and landmark only appear after the technician has accepted
export interface JobAddress {
  city: string;
  state: string;
  label?: string;
  street?: string;
  landmark?: string;
}

export interface JobListItem {
  _id: string;
  reference: string;
  status: BookingStatus;
  jobStage: JobStage;
  group: JobGroup;
  next: JobNext | null;
  service: {
    name: string;
    categoryName: string;
    estimatedDurationMinutes: number;
  };
  description: string;
  preferredDate: string;
  preferredWindow: BookingWindow;
  address: JobAddress;
  // Only after the technician has accepted
  customer?: { name: string; phone: string };
  times: {
    acceptedAt?: string;
    onTheWayAt?: string;
    arrivedAt?: string;
    startedAt?: string;
    completedAt?: string;
  };
  createdAt: string;
  problemPhotoCount?: number;
}

export interface JobPhoto {
  _id: string;
  kind: "before" | "after";
  url: string;
  publicId: string;
  at: string;
}

export interface JobNote {
  _id: string;
  text: string;
  at: string;
}

export interface JobIssue {
  _id: string;
  note: string;
  photo?: BookingPhoto;
  at: string;
  // Whether the team has followed up
  resolved: boolean;
}

export interface Job extends JobListItem {
  problemPhotos?: BookingPhoto[];
  evidence?: {
    photos: JobPhoto[];
    notes: JobNote[];
    issues: JobIssue[];
    summary?: string;
  };
}

export interface JobList {
  items: JobListItem[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

export interface JobsSummary {
  counts: Record<JobGroup, number>;
  next: JobListItem | null;
}
