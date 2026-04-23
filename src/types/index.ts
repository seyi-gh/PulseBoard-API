export interface SaleRow {
  id: number;
  amount: number;
  region: string;
  category: string;
  created_at: Date;
}

export interface OrderRow {
  id: number;
  status: 'pending' | 'completed' | 'cancelled';
  total: number;
  created_at: Date;
}

export interface MetricsPayload {
  totalSales: number;
  activeUsers: number;
  totalOrders: number;
  revenueByRegion: { region: string; revenue: number }[];
  revenueByCategory: { category: string; revenue: number }[];
  salesOverTime: { date: string; total: number }[];
}

export interface FilterParams {
  from?: string;
  to?: string;
  region?: string;
  category?: string;
}

export type WsMessageType = 'metrics_update' | 'error';

export interface WsMessage {
  type: WsMessageType;
  payload: MetricsPayload | { message: string };
}