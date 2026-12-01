import React, { useState, useEffect } from 'react';
import { Sidebar, NavSection } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { OverviewPage } from './pages/OverviewPage';
import { LiveMapPage } from './pages/LiveMapPage';
import { LocationsPage } from './pages/LocationsPage';
import { PredictionsPage } from './pages/PredictionsPage';
import { AlertsPage } from './pages/AlertsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { api } from './services/api';
import {
  INITIAL_LOCATIONS,
  INITIAL_ALERTS,
  INITIAL_TRENDS,
  INITIAL_COMPARISONS,
  INITIAL_REPORTS,
  computeAnalyticsFromLocations,
  computeDistributionFromLocations,
} from './data/demoData';
import {
  Location,
  LocationDetail,
  Alert,
  AnalyticsOverview,
  RiskDistributionItem,
  TrendDataPoint,
  LocationComparisonItem,
  ReportItem,
  RiskRecord,
  RiskPrediction,
  SystemStatus,
} from './types';

export const App: React.FC = () => {
  const [currentSection, setCurrentSection] = useState<NavSection>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  // Core State pre-populated with realistic Northeast India demo dataset
  const [locations, setLocations] = useState<Location[]>(INITIAL_LOCATIONS);
  const [alerts, setAlerts] = useState<Alert[]>(INITIAL_ALERTS);
  const [overview, setOverview] = useState<AnalyticsOverview | null>(() =>
    computeAnalyticsFromLocations(INITIAL_LOCATIONS)
  );
  const [distribution, setDistribution] = useState<RiskDistributionItem[]>(() =>
    computeDistributionFromLocations(INITIAL_LOCATIONS)
  );
  const [trends, setTrends] = useState<TrendDataPoint[]>(INITIAL_TRENDS);
  const [comparison, setComparison] = useState<LocationComparisonItem[]>(INITIAL_COMPARISONS);
  const [reports, setReports] = useState<ReportItem[]>(INITIAL_REPORTS);
  const [riskLogs, setRiskLogs] = useState<RiskRecord[]>([]);
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);

  // Focus and connection status
  const [selectedLocationId, setSelectedLocationId] = useState<number | null>(null);
  const [isBackendLive, setIsBackendLive] = useState<boolean>(false);
  const [dataMode, setDataMode] = useState<string>('DEMO MODE — SIMULATED DATA');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isSyncingWeather, setIsSyncingWeather] = useState<boolean>(false);

  // Initial Data Load & Backend Sync
  const loadAllData = async () => {
    setIsRefreshing(true);
    try {
      const [
        locsRes,
        alertsRes,
        overviewRes,
        distRes,
        trendsRes,
        compRes,
        reportsRes,
        logsRes,
        statusRes,
      ] = await Promise.all([
        api.getLocations().catch(() => []),
        api.getAlerts().catch(() => []),
        api.getAnalyticsOverview().catch(() => null),
        api.getRiskDistribution().catch(() => []),
        api.getTrends().catch(() => []),
        api.getLocationComparison().catch(() => []),
        api.getReports().catch(() => []),
        api.getRiskLogs().catch(() => []),
        api.getSystemStatus().catch(() => null),
      ]);

      if (locsRes && locsRes.length > 0) {
        setLocations(locsRes);
        setIsBackendLive(true);
        setDataMode('Live Ground Telemetry & Open-Meteo');
      }
      if (alertsRes && alertsRes.length > 0) {
        setAlerts(alertsRes);
      }
      if (overviewRes) {
        setOverview(overviewRes);
        if (overviewRes.data_mode) {
          setDataMode(overviewRes.data_mode);
        }
      }
      if (distRes && distRes.length > 0) {
        setDistribution(distRes);
      }
      if (trendsRes && trendsRes.length > 0) {
        setTrends(trendsRes);
      }
      if (compRes && compRes.length > 0) {
        setComparison(compRes);
      }
      if (reportsRes && reportsRes.length > 0) {
        setReports(reportsRes);
      }
      if (logsRes && logsRes.length > 0) {
        setRiskLogs(logsRes);
      }
      if (statusRes) {
        setSystemStatus(statusRes.status);
        if (statusRes.isLive) {
          setIsBackendLive(true);
        }
      }
    } catch (err) {
      console.warn('Backend offline or unreachable, using offline Northeast India demo dataset:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Weather Sync Handler
  const handleSyncWeather = async () => {
    setIsSyncingWeather(true);
    try {
      await api.syncLiveWeather();
      await loadAllData();
    } catch (err) {
      console.error('Failed to sync live weather:', err);
    } finally {
      setIsSyncingWeather(false);
    }
  };

  // Toggle Data Mode (Live vs Demo)
  const handleToggleDataMode = () => {
    if (dataMode.includes('Live')) {
      setDataMode('Simulated Demo Mode');
    } else {
      setDataMode('Live Open-Meteo & Ground Telemetry');
    }
  };

  // Location Handlers
  const handleAddLocation = async (data: Partial<Location>) => {
    await api.createLocation(data);
    await loadAllData();
  };

  const handleEditLocation = async (id: number, data: Partial<Location>) => {
    await api.updateLocation(id, data);
    await loadAllData();
  };

  const handleDeleteLocation = async (id: number) => {
    await api.deleteLocation(id);
    await loadAllData();
  };

  const handleFetchLocationDetail = async (id: number): Promise<LocationDetail> => {
    return api.getLocationDetail(id);
  };

  // Prediction Handler
  const handlePredictRisk = async (payload: {
    location: string;
    rainfall_24h: number;
    rainfall_7d: number;
    soil_moisture: number;
    slope: number;
    temperature: number;
    model_type: string;
  }): Promise<RiskPrediction> => {
    const res = await api.predictRisk(payload);
    // Refresh alerts and risk logs in background
    loadAllData();
    return res;
  };

  // Alert Handlers
  const handleAcknowledgeAlert = async (id: number) => {
    await api.acknowledgeAlert(id);
    await loadAllData();
  };

  const handleResolveAlert = async (id: number) => {
    await api.resolveAlert(id);
    await loadAllData();
  };

  // Report Handlers
  const handleGenerateReport = async (payload: {
    title: string;
    location_id?: number | null;
    date_from?: string;
    date_to?: string;
    notes?: string;
  }) => {
    await api.generateReport(payload);
    await loadAllData();
  };

  const handleExportCsv = () => {
    window.open(api.getExportCsvUrl(), '_blank');
  };

  const activeAlerts = alerts.filter((a) => a.status === 'active');

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        currentSection={currentSection}
        onSelectSection={(sec) => setCurrentSection(sec)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        activeAlertCount={activeAlerts.length}
      />

      {/* Main Command Center Workspace */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-900/30">
        {/* Header */}
        <Header
          onRefresh={loadAllData}
          isRefreshing={isRefreshing}
          activeAlerts={activeAlerts}
          locations={locations}
          onSelectAlert={() => setCurrentSection('alerts')}
          onSelectLocation={(loc) => {
            setSelectedLocationId(loc.id);
            setCurrentSection('map');
          }}
          dataMode={dataMode}
          isBackendLive={isBackendLive}
        />

        {/* Dynamic Section View */}
        <main className="flex-1 overflow-y-auto">
          {currentSection === 'overview' && (
            <OverviewPage
              overview={overview}
              distribution={distribution}
              trends={trends}
              comparison={comparison}
              locations={locations}
              alerts={alerts}
              onNavigateToMap={() => setCurrentSection('map')}
              onNavigateToAlerts={() => setCurrentSection('alerts')}
              onSelectLocation={(loc) => {
                setSelectedLocationId(loc.id);
                setCurrentSection('map');
              }}
            />
          )}

          {currentSection === 'map' && (
            <LiveMapPage
              locations={locations}
              onRefresh={loadAllData}
              isRefreshing={isRefreshing}
              selectedLocationId={selectedLocationId}
              onSelectStation={(loc) => setSelectedLocationId(loc ? loc.id : null)}
              onViewLocationDetail={() => setCurrentSection('locations')}
            />
          )}

          {currentSection === 'locations' && (
            <LocationsPage
              locations={locations}
              onAddLocation={handleAddLocation}
              onEditLocation={handleEditLocation}
              onDeleteLocation={handleDeleteLocation}
              onFetchLocationDetail={handleFetchLocationDetail}
            />
          )}

          {currentSection === 'predictions' && (
            <PredictionsPage onPredict={handlePredictRisk} />
          )}

          {currentSection === 'alerts' && (
            <AlertsPage
              alerts={alerts}
              onAcknowledgeAlert={handleAcknowledgeAlert}
              onResolveAlert={handleResolveAlert}
              onRefresh={loadAllData}
              isRefreshing={isRefreshing}
            />
          )}

          {currentSection === 'history' && (
            <AnalyticsPage
              trends={trends}
              comparison={comparison}
              distribution={distribution}
              riskLogs={riskLogs}
              onExportCsv={handleExportCsv}
            />
          )}

          {currentSection === 'reports' && (
            <ReportsPage
              reports={reports}
              locations={locations}
              onGenerateReport={handleGenerateReport}
              onExportCsv={handleExportCsv}
            />
          )}

          {currentSection === 'settings' && (
            <SettingsPage
              systemStatus={systemStatus}
              dataMode={dataMode}
              onToggleDataMode={handleToggleDataMode}
              onSyncWeather={handleSyncWeather}
              isSyncing={isSyncingWeather}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
