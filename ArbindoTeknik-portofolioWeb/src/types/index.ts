export type PortfolioCategory =
  | 'Semua Kasus'
  | 'Mesin Las Inverter'
  | 'Modul Inverter'
  | 'SMPS & Modifikasi';

export interface CaseStudy {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, 'Semua Kasus'>;
  brand: string;
  imageUrl: string;
  symptom: string;
  diagnosis: string;
  solution: string;
  componentsReplaced: string[];
  testResult: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  brands: string[];
  tags: string[];
  iconName: 'zap' | 'cpu' | 'battery-charging' | 'volume-2';
}

export interface TicketInvoiceItem {
  name: string;
  qty: number;
  unit_price: number;
  subtotal: number;
}

export interface TicketInvoiceInfo {
  id: string;
  service_fee: number;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  created_at: string;
  items: TicketInvoiceItem[];
  pdf_preview_url?: string;
  pdf_download_url?: string;
}

export interface TicketInfo {
  id: string;
  device_model: string;
  status: string;
  step: number;
  note: string;
  created_at: string;
  invoice?: TicketInvoiceInfo | null;
}

export interface TicketTrackResponse {
  success: boolean;
  message?: string;
  ticket?: TicketInfo;
}
