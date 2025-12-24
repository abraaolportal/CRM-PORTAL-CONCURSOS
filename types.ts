
export type Role = 'Vendedor' | 'Supervisor' | 'Coordenador Geral';
export type Squad = 'Squad 1' | 'Squad 2';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  squad?: Squad;
}

// Default statuses (can be extended)
export enum LeadStatus {
  New = 'Novo',
  Contacted = 'Contactado',
  Interested = 'Interessado',
  ProposalSent = 'Proposta Enviada',
  FollowUp = 'Follow-up',
  ClosedWon = 'Fechado - Ganho',
  ClosedLost = 'Fechado - Perdido',
}

export enum InterestLevel {
  Cold = 'Frio',
  Warm = 'Morno',
  Hot = 'Quente',
}

export enum LeadSource {
  MegaZap = 'MegaZap',
  Referral = 'Indicação',
  PaidTraffic = 'EBOOK',
  Repurchase = 'Recompra',
  Automation = 'Automação',
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  source: LeadSource | string;
  squad: Squad;
  salespersonId: string;
  status: string; // Changed from LeadStatus to string to allow dynamic statuses
  interest: InterestLevel;
  product: string;
  value: number; // Valor do curso
  notes: string[];
  nextFollowUpDate: string; // YYYY-MM-DD
}

export interface ChecklistItem {
  id: string;
  task: string;
  completed: boolean;
}

export interface DailyChecklist {
  date: string; // YYYY-MM-DD
  userId: string;
  items: ChecklistItem[];
}
