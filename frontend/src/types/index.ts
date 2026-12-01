// Domain Types for Northeast India Landslide Risk Monitoring System

export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export interface Location {
  id: number;
  name: string;
  state: string;
  district?: string | null;
  latitude: number;
  longitude: number;
  elevation: number;
  slope: number;
  created_at: string;
  latest_risk_score: number;
  latest_risk_level: RiskLevel;
  latest_rainfall_24h: number;
  data_source: string;
}

export interface EnvironmentalData {
  id: number;
  location_id: number;
  location_name?: string;
  rainfall_24h: number;
  rainfall_7d: number;
  soil_moisture: number;
  slope: number;
  temperature: number;
  humidity?: number;
  weather_condition?: string;
  data_source: string;
  recorded_at: string;
}

export interface ContributingFactor {
  factor: string;
  value: number;
  unit: string;
  impact: 'Low' | 'Moderate' | 'High' | 'Critical' | 'Neutral';
  weight: number;
  description: string;
}

export interface RiskPrediction {
  location: string;
  risk_score: number;
  risk_level: RiskLevel;
  confidence: number;
  alert_required: boolean;
  message: string;
  model_version: string;
  model_type: string;
  contributing_factors: ContributingFactor[];
  timestamp: string;
}

export interface RiskRecord {
  id: number;
  location_id: number;
  location_name?: string;
  risk_score: number;
  risk_level: RiskLevel;
  confidence?: number;
  model_type?: string;
  timestamp: string;
}

export interface Alert {
  id: number;
  location_id: number;
  location_name?: string;
  alert_level: RiskLevel;
  message: string;
  triggering_factors?: string;
  status: 'active' | 'acknowledged' | 'resolved';
  timestamp: string;
  acknowledged_at?: string | null;
  resolved_at?: string | null;
}

export interface LocationDetail extends Location {
  latest_environmental?: EnvironmentalData;
  latest_risk?: RiskRecord;
  risk_history: RiskRecord[];
  recent_alerts: Alert[];
}

export interface AnalyticsOverview {
  total_locations: number;
  critical_locations: number;
  high_risk_locations: number;
  moderate_risk_locations: number;
  low_risk_locations: number;
  active_alerts: number;
  avg_risk_score: number;
  max_rainfall_24h: number;
  max_rainfall_location: string;
  last_updated: string;
  data_mode: string;
}

export interface RiskDistributionItem {
  category: RiskLevel;
  count: number;
  percentage: number;
  color: string;
}

export interface TrendDataPoint {
  date: string;
  avg_risk: number;
  avg_rainfall: number;
  critical_count: number;
}

export interface LocationComparisonItem {
  name: string;
  state: string;
  risk_score: number;
  risk_level: RiskLevel;
  rainfall_24h: number;
  soil_moisture: number;
  slope: number;
}

export interface ReportItem {
  id: number;
  title: string;
  location_name: string;
  date_from?: string;
  date_to?: string;
  summary_text: string;
  critical_alerts_count: number;
  high_risk_count: number;
  avg_risk_score: number;
  generated_at: string;
}

export interface SystemStatus {
  status: string;
  service: string;
  data_mode: string;
  database: string;
  model_version: string;
  active_monitors: number;
  active_alerts: number;
  last_sync: string;
}
