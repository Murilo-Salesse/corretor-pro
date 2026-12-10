export type BrokerRole = 'ADMIN' | 'BROKER';

export interface Broker {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  creci: string | null;
  role: BrokerRole;
  active: boolean;
  mustChangePassword: boolean;
  createdAt: string;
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
