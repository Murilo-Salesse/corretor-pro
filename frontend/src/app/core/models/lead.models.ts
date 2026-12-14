import { PropertyPurpose, PropertyType } from './property.models';

export type LeadStage = 'NEW' | 'CONTACTED' | 'VISIT' | 'PROPOSAL' | 'CLOSED_WON' | 'CLOSED_LOST';
export type LeadSource = 'MANUAL' | 'PUBLIC_PORTAL' | 'WHATSAPP' | 'REFERRAL' | 'OTHER';

export interface Lead {
  id: string;
  propertyId: string | null;
  propertyCode: string | null;
  propertyTitle: string | null;
  name: string;
  phone: string | null;
  email: string | null;
  stage: LeadStage;
  source: LeadSource;
  notes: string | null;
  desiredPurpose: PropertyPurpose | null;
  desiredType: PropertyType | null;
  maxBudget: number | null;
  desiredCity: string | null;
  minBedrooms: number | null;
  brokerName?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LeadRequest {
  propertyId?: string | null;
  assignedBrokerId?: string | null;
  name: string;
  phone?: string | null;
  email?: string | null;
  stage?: LeadStage;
  source?: LeadSource;
  notes?: string | null;
  desiredPurpose?: PropertyPurpose | null;
  desiredType?: PropertyType | null;
  maxBudget?: number | null;
  desiredCity?: string | null;
  minBedrooms?: number | null;
}

export interface PublicLeadRequest {
  name: string;
  phone: string;
  email?: string | null;
  message?: string | null;
}

export type LeadInteractionType =
  | 'PHONE'
  | 'WHATSAPP'
  | 'EMAIL'
  | 'VISIT_SCHEDULED'
  | 'VISIT_COMPLETED'
  | 'NOTE'
  | 'OTHER';

export interface LeadInteraction {
  id: string;
  type: LeadInteractionType;
  content: string;
  authorName: string | null;
  createdAt: string;
}

export const LEAD_INTERACTION_LABELS: Record<LeadInteractionType, string> = {
  PHONE: 'Contato por Telefone',
  WHATSAPP: 'Contato por WhatsApp',
  EMAIL: 'Contato por E-mail',
  VISIT_SCHEDULED: 'Visita Agendada',
  VISIT_COMPLETED: 'Visita Realizada',
  NOTE: 'Nota',
  OTHER: 'Outro',
};

export const LEAD_STAGE_LABELS: Record<LeadStage, string> = {
  NEW: 'Novos',
  CONTACTED: 'Em Contato',
  VISIT: 'Visita',
  PROPOSAL: 'Proposta',
  CLOSED_WON: 'Fechado',
  CLOSED_LOST: 'Perdido',
};

export const LEAD_STAGES: { key: LeadStage; label: string; accent: string }[] = [
  { key: 'NEW', label: 'Novos', accent: 'border-t-sky-500' },
  { key: 'CONTACTED', label: 'Em Contato', accent: 'border-t-amber-500' },
  { key: 'VISIT', label: 'Visita', accent: 'border-t-indigo-500' },
  { key: 'PROPOSAL', label: 'Proposta', accent: 'border-t-[#CFA041]' },
  { key: 'CLOSED_WON', label: 'Fechado', accent: 'border-t-emerald-600' },
  { key: 'CLOSED_LOST', label: 'Perdido', accent: 'border-t-slate-400' },
];
