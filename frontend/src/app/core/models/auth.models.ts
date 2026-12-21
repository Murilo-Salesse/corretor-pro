export type BrokerRole = 'ADMIN' | 'BROKER';
export type BrokerPlan = 'ESSENTIAL' | 'PRO' | 'ENTERPRISE';

export interface BrokerAttendant {
  id: string;
  sector: string;
  name: string;
  whatsapp: string;
  primary?: boolean;
}

export interface Broker {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  creci: string | null;
  role: BrokerRole;
  plan: BrokerPlan;
  active: boolean;
  mustChangePassword: boolean;
  slug: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  primaryColor: string;
  bio: string | null;
  instagram: string | null;
  facebook: string | null;
  youtube: string | null;
  linkedin: string | null;
  tiktok: string | null;
  website: string | null;
  city: string | null;
  state: string | null;
  businessHours: string | null;
  aboutPhotoUrl: string | null;
  startedYear: number | null;
  customDomain: string | null;
  customDomainVerified: boolean;
  agencyId?: string | null;
  defaultCommissionRate?: number | null;
  attendantsJson?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  seoKeywords?: string | null;
  seoSecondaryCities?: string | null;
  ogImageUrl?: string | null;
  googleAnalyticsId?: string | null;
  metaPixelId?: string | null;
  createdAt: string;
}

export interface UpdateProfileRequest {
  name: string;
  phone?: string | null;
  creci?: string | null;
  slug?: string | null;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  primaryColor?: string | null;
  bio?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  youtube?: string | null;
  linkedin?: string | null;
  tiktok?: string | null;
  website?: string | null;
  city?: string | null;
  state?: string | null;
  businessHours?: string | null;
  aboutPhotoUrl?: string | null;
  startedYear?: number | null;
  customDomain?: string | null;
  attendantsJson?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  seoKeywords?: string | null;
  seoSecondaryCities?: string | null;
  ogImageUrl?: string | null;
  googleAnalyticsId?: string | null;
  metaPixelId?: string | null;
}

export interface CreateBrokerRequest {
  name: string;
  email: string;
  password: string;
  phone?: string | null;
  creci?: string | null;
  role?: BrokerRole;
  plan?: BrokerPlan;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresAt: string;
  broker: Broker;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  cpfCnpj: string;
  plan: BrokerPlan;
  billingType?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ProblemDetail {
  status: number;
  title: string;
  detail: string;
  errors?: Record<string, string>;
}
