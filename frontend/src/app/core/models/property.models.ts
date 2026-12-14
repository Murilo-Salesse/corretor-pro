export type PropertyType = 'HOUSE' | 'APARTMENT' | 'CONDO_HOUSE' | 'LAND' | 'COMMERCIAL' | 'FARM' | 'OTHER';
export type PropertyPurpose = 'SALE' | 'RENT' | 'SALE_AND_RENT';
export type PropertyStatus = 'AVAILABLE' | 'RESERVED' | 'SOLD' | 'RENTED' | 'INACTIVE';

export interface PropertyPhoto {
  id: string;
  url: string;
  caption: string | null;
  position: number;
  cover: boolean;
}

export interface PropertyQualityItem {
  key: string;
  label: string;
  score: number;
  maxScore: number;
  tip: string | null;
}

export interface ImportSummaryResponse {
  imported: number;
  updated: number;
  skipped: number;
  photosImported: number;
  errors: string[];
}

export interface PropertySummary {
  id: string;
  code: string;
  title: string;
  type: PropertyType;
  purpose: PropertyPurpose;
  status: PropertyStatus;
  salePrice: number | null;
  rentPrice: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  parkingSpaces: number | null;
  totalArea: number | null;
  neighborhood: string | null;
  city: string;
  state: string;
  latitude: number | null;
  longitude: number | null;
  coverPhotoUrl: string | null;
  photosCount?: number;
  qualityScore?: number;
  qualityBreakdown?: PropertyQualityItem[];
  viewsCount?: number;
  brokerName?: string | null;
  createdAt: string;
}

export interface PropertyDetail {
  id: string;
  code: string;
  title: string;
  description: string | null;
  type: PropertyType;
  purpose: PropertyPurpose;
  status: PropertyStatus;
  salePrice: number | null;
  rentPrice: number | null;
  condoFee: number | null;
  propertyTax: number | null;
  bedrooms: number | null;
  suites: number | null;
  bathrooms: number | null;
  parkingSpaces: number | null;
  totalArea: number | null;
  builtArea: number | null;
  furnished: boolean;
  acceptsPets: boolean;
  amenities: string[];
  nearbyPlaces: string[];
  zipCode: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string;
  state: string;
  latitude: number | null;
  longitude: number | null;
  photos: PropertyPhoto[];
  createdAt: string;
  updatedAt: string;
}

export interface NearbyPoiItem {
  name: string;
  distanceMeters: number;
}

export interface NearbyCategoryGroup {
  key: 'mobility' | 'gastronomy' | 'education' | 'health' | 'leisure' | 'commerce' | string;
  label: string;
  items: NearbyPoiItem[];
}

export interface PublicProperty {
  id: string;
  code: string;
  title: string;
  description: string | null;
  type: PropertyType;
  purpose: PropertyPurpose;
  salePrice: number | null;
  rentPrice: number | null;
  condoFee: number | null;
  propertyTax: number | null;
  bedrooms: number | null;
  suites: number | null;
  bathrooms: number | null;
  parkingSpaces: number | null;
  totalArea: number | null;
  builtArea: number | null;
  furnished: boolean;
  acceptsPets: boolean;
  amenities: string[];
  nearbyPlaces: string[];
  nearbyCategories?: NearbyCategoryGroup[];
  street: string | null;
  neighborhood: string | null;
  city: string;
  state: string;
  photos: PropertyPhoto[];
  broker: {
    id: string;
    slug: string | null;
    name: string;
    phone: string | null;
    creci: string | null;
    logoUrl: string | null;
    primaryColor: string;
    instagram: string | null;
    facebook: string | null;
    youtube: string | null;
    linkedin: string | null;
    tiktok: string | null;
    website: string | null;
  };
}

export interface PropertyRequest {
  code?: string | null;
  title: string;
  description?: string | null;
  type: PropertyType;
  purpose: PropertyPurpose;
  status?: PropertyStatus | null;
  assignedBrokerId?: string | null;
  salePrice?: number | null;
  rentPrice?: number | null;
  condoFee?: number | null;
  propertyTax?: number | null;
  bedrooms?: number | null;
  suites?: number | null;
  bathrooms?: number | null;
  parkingSpaces?: number | null;
  totalArea?: number | null;
  builtArea?: number | null;
  furnished?: boolean;
  acceptsPets?: boolean;
  amenities?: string[];
  nearbyPlaces?: string[];
  zipCode?: string | null;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  neighborhood?: string | null;
  city: string;
  state: string;
  latitude?: number | null;
  longitude?: number | null;
}

export interface PublicPortal {
  broker: {
    id: string;
    name: string;
    phone: string | null;
    creci: string | null;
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
    attendantsJson?: string | null;
    seoTitle?: string | null;
    seoDescription?: string | null;
    seoKeywords?: string | null;
    seoSecondaryCities?: string | null;
    ogImageUrl?: string | null;
    googleAnalyticsId?: string | null;
    metaPixelId?: string | null;
  };
  properties: PageResponse<PropertySummary>;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  HOUSE: 'Casa',
  APARTMENT: 'Apartamento',
  CONDO_HOUSE: 'Casa em Condomínio',
  LAND: 'Terreno',
  COMMERCIAL: 'Comercial',
  FARM: 'Chácara / Fazenda',
  OTHER: 'Outro',
};

export const PROPERTY_PURPOSE_LABELS: Record<PropertyPurpose, string> = {
  SALE: 'Venda',
  RENT: 'Aluguel',
  SALE_AND_RENT: 'Venda e Aluguel',
};

export const PROPERTY_STATUS_LABELS: Record<PropertyStatus, string> = {
  AVAILABLE: 'Disponível',
  RESERVED: 'Reservado',
  SOLD: 'Vendido',
  RENTED: 'Alugado',
  INACTIVE: 'Inativo',
};

export const PROPERTY_AMENITIES: string[] = [
  'Churrasqueira',
  'Piscina',
  'Área Gourmet',
  'Playground',
  'Quadra',
  'Academia',
  'Salão de Festas',
  'Portaria 24h',
  'Ar Condicionado',
  'Energia Solar',
  'Varanda',
  'Escritório',
  'Quintal',
  'Elevador',
  'Pet Place',
  'Bicicletário',
  'Mini Mercado',
  'Jardim',
];

export const NEARBY_PLACES: string[] = [
  'Supermercado',
  'Escola',
  'Farmácia',
  'Hospital',
  'Shopping',
  'Academia',
  'Restaurantes',
  'Padaria',
  'Parque / Praça',
  'Ponto de Ônibus',
  'Banco',
  'Faculdade',
];
