// Comprehensive, cohesive demonstration dataset for Northeast India Landslide Monitoring System
// Covers all 8 Northeast Indian states with realistic geological & meteorological parameters.

import {
  Location,
  Alert,
  AnalyticsOverview,
  RiskDistributionItem,
  TrendDataPoint,
  LocationComparisonItem,
  ReportItem,
  RiskRecord,
  SystemStatus,
} from '../types';

export const INITIAL_LOCATIONS: Location[] = [
  {
    id: 1,
    name: 'Aizawl (Bawngkawn Ridge)',
    state: 'Mizoram',
    district: 'Aizawl',
    latitude: 23.7271,
    longitude: 92.7176,
    elevation: 1132,
    slope: 38,
    created_at: '2026-10-15T08:00:00Z',
    latest_risk_score: 88,
    latest_risk_level: 'CRITICAL',
    latest_rainfall_24h: 180,
    data_source: 'Simulated Demo Dataset',
  },
  {
    id: 2,
    name: 'Cherrapunji (Mawkdok Escarpment)',
    state: 'Meghalaya',
    district: 'East Khasi Hills',
    latitude: 25.2702,
    longitude: 91.7323,
    elevation: 1430,
    slope: 37,
    created_at: '2026-10-16T08:00:00Z',
    latest_risk_score: 94,
    latest_risk_level: 'CRITICAL',
    latest_rainfall_24h: 220,
    data_source: 'Simulated Demo Dataset',
  },
  {
    id: 3,
    name: 'Gangtok (NH-10 Hill Corridor)',
    state: 'Sikkim',
    district: 'East Sikkim',
    latitude: 27.3389,
    longitude: 88.6065,
    elevation: 1650,
    slope: 42,
    created_at: '2026-10-18T08:00:00Z',
    latest_risk_score: 68,
    latest_risk_level: 'HIGH',
    latest_rainfall_24h: 115,
    data_source: 'Simulated Demo Dataset',
  },
  {
    id: 4,
    name: 'Kohima (Zubza Bypass)',
    state: 'Nagaland',
    district: 'Kohima',
    latitude: 25.6751,
    longitude: 94.1086,
    elevation: 1444,
    slope: 34,
    created_at: '2026-10-20T08:00:00Z',
    latest_risk_score: 58,
    latest_risk_level: 'HIGH',
    latest_rainfall_24h: 85,
    data_source: 'Simulated Demo Dataset',
  },
  {
    id: 5,
    name: 'Itanagar (Papum Pare Hills)',
    state: 'Arunachal Pradesh',
    district: 'Papum Pare',
    latitude: 27.0844,
    longitude: 93.6053,
    elevation: 750,
    slope: 35,
    created_at: '2026-10-22T08:00:00Z',
    latest_risk_score: 48,
    latest_risk_level: 'MODERATE',
    latest_rainfall_24h: 62,
    data_source: 'Simulated Demo Dataset',
  },
  {
    id: 6,
    name: 'Shillong (Upper Shillong Peak)',
    state: 'Meghalaya',
    district: 'East Khasi Hills',
    latitude: 25.5788,
    longitude: 91.8933,
    elevation: 1525,
    slope: 26,
    created_at: '2026-10-25T08:00:00Z',
    latest_risk_score: 38,
    latest_risk_level: 'MODERATE',
    latest_rainfall_24h: 45,
    data_source: 'Simulated Demo Dataset',
  },
  {
    id: 7,
    name: 'Chumukedima (Patkai Foothills)',
    state: 'Nagaland',
    district: 'Chumoukedima',
    latitude: 25.8033,
    longitude: 93.7717,
    elevation: 320,
    slope: 29,
    created_at: '2026-10-26T08:00:00Z',
    latest_risk_score: 32,
    latest_risk_level: 'MODERATE',
    latest_rainfall_24h: 35,
    data_source: 'Simulated Demo Dataset',
  },
  {
    id: 8,
    name: 'Imphal (Kangpokpi Ridge)',
    state: 'Manipur',
    district: 'Kangpokpi',
    latitude: 24.8170,
    longitude: 93.9368,
    elevation: 786,
    slope: 28,
    created_at: '2026-10-28T08:00:00Z',
    latest_risk_score: 22,
    latest_risk_level: 'LOW',
    latest_rainfall_24h: 20,
    data_source: 'Simulated Demo Dataset',
  },
  {
    id: 9,
    name: 'Jampui Hills (Betlingchhip Ridge)',
    state: 'Tripura',
    district: 'North Tripura',
    latitude: 23.9167,
    longitude: 92.2667,
    elevation: 930,
    slope: 25,
    created_at: '2026-10-29T08:00:00Z',
    latest_risk_score: 19,
    latest_risk_level: 'LOW',
    latest_rainfall_24h: 18,
    data_source: 'Simulated Demo Dataset',
  },
  {
    id: 10,
    name: 'Guwahati (Kamakhya Hill Slopes)',
    state: 'Assam',
    district: 'Kamrup Metropolitan',
    latitude: 26.1445,
    longitude: 91.7362,
    elevation: 210,
    slope: 18,
    created_at: '2026-10-30T08:00:00Z',
    latest_risk_score: 14,
    latest_risk_level: 'LOW',
    latest_rainfall_24h: 10,
    data_source: 'Simulated Demo Dataset',
  },
];

export const INITIAL_ALERTS: Alert[] = [
  {
    id: 101,
    location_id: 1,
    location_name: 'Aizawl (Bawngkawn Ridge)',
    alert_level: 'CRITICAL',
    message: 'CRITICAL Landslide Warning for Aizawl: Extreme 24h rainfall (180 mm) and high antecedent saturation (82%) on 38° slope exceed critical shear resistance. High risk of translational slope failure.',
    triggering_factors: '24h Rain: 180mm | Soil Saturation: 82% | Slope: 38° | 7d Rain: 420mm',
    status: 'active',
    timestamp: '2026-11-22T08:30:00Z',
    acknowledged_at: null,
    resolved_at: null,
  },
  {
    id: 102,
    location_id: 2,
    location_name: 'Cherrapunji (Mawkdok Escarpment)',
    alert_level: 'CRITICAL',
    message: 'CRITICAL Landslide Alert for Cherrapunji: Severe 220 mm/24h cloudburst precipitation triggering rapid pore-pressure rise along Sohra highway corridor.',
    triggering_factors: '24h Rain: 220mm | Soil Saturation: 89% | Slope: 37° | 7d Rain: 560mm',
    status: 'active',
    timestamp: '2026-11-22T07:15:00Z',
    acknowledged_at: null,
    resolved_at: null,
  },
  {
    id: 103,
    location_id: 3,
    location_name: 'Gangtok (NH-10 Hill Corridor)',
    alert_level: 'HIGH',
    message: 'HIGH Landslide Hazard for Gangtok: Heavy rainfall (115 mm/24h) and 72% moisture along 42° steep escarpment. Mudslide warnings issued for arterial highways.',
    triggering_factors: '24h Rain: 115mm | Soil Saturation: 72% | Slope: 42°',
    status: 'acknowledged',
    timestamp: '2026-11-21T18:40:00Z',
    acknowledged_at: '2026-11-21T19:10:00Z',
    resolved_at: null,
  },
  {
    id: 104,
    location_id: 4,
    location_name: 'Kohima (Zubza Bypass)',
    alert_level: 'HIGH',
    message: 'HIGH Landslide Watch for Kohima: Saturated hillside soil (66%) and continuous showers (85 mm). Highway monitoring crews alerted.',
    triggering_factors: '24h Rain: 85mm | Soil Saturation: 66% | Slope: 34°',
    status: 'resolved',
    timestamp: '2026-11-20T12:00:00Z',
    acknowledged_at: '2026-11-20T12:30:00Z',
    resolved_at: '2026-11-21T08:00:00Z',
  },
];

export const INITIAL_REPORTS: ReportItem[] = [
  {
    id: 1,
    title: 'Northeast India Monsoon Landslide Hazard Baseline Assessment',
    location_name: 'All Monitored Locations (8 States)',
    date_from: '2026-11-01',
    date_to: '2026-11-22',
    summary_text: 'Comprehensive disaster management brief across Northeast India. Highlighted severe rainfall triggers and soil pore saturation along Mizoram (Aizawl), Meghalaya (Cherrapunji), and Sikkim (Gangtok). Automated early warning alerts dispatched to regional emergency cells.',
    critical_alerts_count: 2,
    high_risk_count: 2,
    avg_risk_score: 48.1,
    generated_at: '2026-11-22T08:00:00Z',
  },
  {
    id: 2,
    title: 'Mizoram & Meghalaya Hill Corridor Precipitation Incident Dossier',
    location_name: 'Aizawl & Cherrapunji Focus',
    date_from: '2026-11-15',
    date_to: '2026-11-22',
    summary_text: 'Incident report covering extreme 24h rainfall exceeding 180mm. Slope stability calculations indicate critical safety factor reduction below 1.0 along active highway cuts.',
    critical_alerts_count: 2,
    high_risk_count: 0,
    avg_risk_score: 91.0,
    generated_at: '2026-11-21T14:30:00Z',
  },
];

export const INITIAL_TRENDS: TrendDataPoint[] = [
  { date: 'Nov 16', avg_risk: 34.2, avg_rainfall: 42.0, critical_count: 0 },
  { date: 'Nov 17', avg_risk: 38.5, avg_rainfall: 58.0, critical_count: 0 },
  { date: 'Nov 18', avg_risk: 45.0, avg_rainfall: 74.0, critical_count: 1 },
  { date: 'Nov 19', avg_risk: 52.3, avg_rainfall: 96.0, critical_count: 1 },
  { date: 'Nov 20', avg_risk: 56.8, avg_rainfall: 110.0, critical_count: 2 },
  { date: 'Nov 21', avg_risk: 51.0, avg_rainfall: 92.0, critical_count: 2 },
  { date: 'Nov 22', avg_risk: 48.1, avg_rainfall: 89.0, critical_count: 2 },
];

export const INITIAL_RISK_LOGS: RiskRecord[] = [
  { id: 1, location_id: 1, location_name: 'Aizawl (Bawngkawn Ridge)', risk_score: 88, risk_level: 'CRITICAL', confidence: 0.98, model_type: 'hybrid_ml', timestamp: '2026-11-22T08:30:00Z' },
  { id: 2, location_id: 2, location_name: 'Cherrapunji (Mawkdok Escarpment)', risk_score: 94, risk_level: 'CRITICAL', confidence: 0.99, model_type: 'hybrid_ml', timestamp: '2026-11-22T07:15:00Z' },
  { id: 3, location_id: 3, location_name: 'Gangtok (NH-10 Hill Corridor)', risk_score: 68, risk_level: 'HIGH', confidence: 0.92, model_type: 'hybrid_ml', timestamp: '2026-11-21T18:40:00Z' },
  { id: 4, location_id: 4, location_name: 'Kohima (Zubza Bypass)', risk_score: 58, risk_level: 'HIGH', confidence: 0.90, model_type: 'hybrid_ml', timestamp: '2026-11-20T12:00:00Z' },
  { id: 5, location_id: 5, location_name: 'Itanagar (Papum Pare Hills)', risk_score: 48, risk_level: 'MODERATE', confidence: 0.89, model_type: 'hybrid_ml', timestamp: '2026-11-20T09:15:00Z' },
  { id: 6, location_id: 6, location_name: 'Shillong (Upper Shillong Peak)', risk_score: 38, risk_level: 'MODERATE', confidence: 0.88, model_type: 'hybrid_ml', timestamp: '2026-11-19T14:20:00Z' },
  { id: 7, location_id: 7, location_name: 'Chumukedima (Patkai Foothills)', risk_score: 32, risk_level: 'MODERATE', confidence: 0.87, model_type: 'hybrid_ml', timestamp: '2026-11-19T11:00:00Z' },
  { id: 8, location_id: 8, location_name: 'Imphal (Kangpokpi Ridge)', risk_score: 22, risk_level: 'LOW', confidence: 0.94, model_type: 'hybrid_ml', timestamp: '2026-11-18T16:30:00Z' },
  { id: 9, location_id: 9, location_name: 'Jampui Hills (Betlingchhip Ridge)', risk_score: 19, risk_level: 'LOW', confidence: 0.95, model_type: 'hybrid_ml', timestamp: '2026-11-18T10:15:00Z' },
  { id: 10, location_id: 10, location_name: 'Guwahati (Kamakhya Hill Slopes)', risk_score: 14, risk_level: 'LOW', confidence: 0.96, model_type: 'hybrid_ml', timestamp: '2026-11-17T15:00:00Z' },
];

export function computeAnalyticsFromLocations(locations: Location[], alerts: Alert[] = INITIAL_ALERTS): AnalyticsOverview {
  const total = locations.length;
  let crit = 0;
  let high = 0;
  let mod = 0;
  let low = 0;
  let sumScore = 0;
  let maxRain = 0;
  let maxRainLoc = 'N/A';

  locations.forEach((loc) => {
    sumScore += loc.latest_risk_score;
    const level = loc.latest_risk_level;
    if (level === 'CRITICAL') crit++;
    else if (level === 'HIGH') high++;
    else if (level === 'MODERATE') mod++;
    else low++;

    if (loc.latest_rainfall_24h > maxRain) {
      maxRain = loc.latest_rainfall_24h;
      maxRainLoc = loc.name;
    }
  });

  const activeAlertsCount = alerts.filter((a) => a.status === 'active').length;

  return {
    total_locations: total,
    critical_locations: crit,
    high_risk_locations: high,
    moderate_risk_locations: mod,
    low_risk_locations: low,
    active_alerts: activeAlertsCount,
    avg_risk_score: total > 0 ? parseFloat((sumScore / total).toFixed(1)) : 0,
    max_rainfall_24h: maxRain,
    max_rainfall_location: maxRainLoc,
    last_updated: new Date().toISOString(),
    data_mode: 'DEMO MODE — SIMULATED DATA',
  };
}

export function computeDistributionFromLocations(locations: Location[]): RiskDistributionItem[] {
  const total = Math.max(locations.length, 1);
  let crit = 0, high = 0, mod = 0, low = 0;

  locations.forEach((l) => {
    if (l.latest_risk_level === 'CRITICAL') crit++;
    else if (l.latest_risk_level === 'HIGH') high++;
    else if (l.latest_risk_level === 'MODERATE') mod++;
    else low++;
  });

  return [
    { category: 'CRITICAL', count: crit, percentage: parseFloat(((crit / total) * 100).toFixed(1)), color: '#EF4444' },
    { category: 'HIGH', count: high, percentage: parseFloat(((high / total) * 100).toFixed(1)), color: '#F97316' },
    { category: 'MODERATE', count: mod, percentage: parseFloat(((mod / total) * 100).toFixed(1)), color: '#EAB308' },
    { category: 'LOW', count: low, percentage: parseFloat(((low / total) * 100).toFixed(1)), color: '#22C55E' },
  ];
}

export function computeComparisonFromLocations(locations: Location[]): LocationComparisonItem[] {
  return locations.map((loc) => ({
    name: loc.name.split(' ')[0], // short city name for clean bar labels
    state: loc.state,
    risk_score: loc.latest_risk_score,
    risk_level: loc.latest_risk_level,
    rainfall_24h: loc.latest_rainfall_24h,
    soil_moisture: loc.latest_risk_level === 'CRITICAL' ? 85 : loc.latest_risk_level === 'HIGH' ? 70 : loc.latest_risk_level === 'MODERATE' ? 52 : 32,
    slope: loc.slope,
  }));
}

export const INITIAL_COMPARISONS: LocationComparisonItem[] = computeComparisonFromLocations(INITIAL_LOCATIONS);
