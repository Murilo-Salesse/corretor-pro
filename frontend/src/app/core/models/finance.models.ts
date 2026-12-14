import { Visit } from './visit.models';

export type DealType = 'SALE' | 'RENT';
export type DealStatus = 'PENDING' | 'RECEIVED';

export interface Deal {
  id: string;
  title: string;
  dealType: DealType;
  propertyId: string | null;
  propertyCode: string | null;
  leadId: string | null;
  clientName: string | null;
  dealValue: number;
  commissionRate: number;
  commissionValue: number;
  partnerSplit: boolean;
  participantsCount?: number;
  mySharePercent?: number;
  status: DealStatus;
  closedAt: string;
  receivedAt: string | null;
  notes: string | null;
  createdAt: string;
}

export interface DealRequest {
  title: string;
  dealType: DealType;
  propertyId?: string | null;
  leadId?: string | null;
  clientName?: string | null;
  dealValue: number;
  commissionRate: number;
  partnerSplit: boolean;
  participantsCount?: number;
  mySharePercent?: number;
  status?: DealStatus;
  closedAt: string;
  notes?: string | null;
}

export interface MonthlyCommissionPoint {
  monthLabel: string;
  received: number;
  pending: number;
}

export interface FinanceSummary {
  monthVgv: number;
  yearVgv: number;
  monthReceivedCommission: number;
  totalPendingCommission: number;
  yearReceivedCommission: number;
  monthlyGoal: number | null;
  conversionRate: number;
  closedDealsCount: number;
  totalLeadsCount: number;
  monthlySeries: MonthlyCommissionPoint[];
  deals: Deal[];
}

export interface TopPropertyItem {
  id: string;
  code: string;
  title: string;
  neighborhood: string | null;
  city: string;
  salePrice: number | null;
  rentPrice: number | null;
  coverPhotoUrl: string | null;
  viewsCount: number;
}

export interface DashboardData {
  activePropertiesCount: number;
  totalPropertiesCount: number;
  totalViews: number;
  newLeadsCount: number;
  activeLeadsCount: number;
  scheduledVisitsCount: number;
  monthReceivedCommission: number;
  totalPendingCommission: number;
  monthlyGoal: number | null;
  conversionRate: number;
  upcomingVisits: Visit[];
  topViewedProperties: TopPropertyItem[];
}
