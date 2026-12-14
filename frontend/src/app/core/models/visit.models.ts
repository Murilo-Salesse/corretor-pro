export type VisitStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';

export interface Visit {
  id: string;
  propertyId: string;
  propertyCode: string;
  propertyTitle: string;
  leadId: string | null;
  visitorName: string;
  visitorPhone: string | null;
  scheduledAt: string;
  status: VisitStatus;
  notes: string | null;
  brokerName?: string | null;
  createdAt: string;
}

export interface VisitRequest {
  propertyId: string;
  leadId?: string | null;
  assignedBrokerId?: string | null;
  visitorName: string;
  visitorPhone?: string | null;
  scheduledAt: string;
  notes?: string | null;
}
