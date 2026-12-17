export type SectionFieldType = 'text' | 'textarea' | 'number' | 'date' | 'select' | 'url' | 'list';

export function getPayload(
  entry: { payload?: Record<string, unknown>; payload_schema_version?: number } | null | undefined
): Record<string, any> & { legacy?: true } {
  const raw = entry?.payload && typeof entry.payload === 'object' ? entry.payload : {};
  const version = entry?.payload_schema_version ?? 1;
  const hasRich = 'headline' in raw || 'summary' in raw || 'body' in raw;
  if (version === 1 && !hasRich) {
    return { legacy: true as const, ...raw };
  }
  return raw;
}

export interface SectionField {
  name: string;
  label: string;
  type: SectionFieldType;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  step?: string;
  options?: string[];
  placeholder?: string;
}

export interface SectionDefinition {
  key: string;
  label: string;
  tab: string;
  allowMultiple: boolean;
  fields: SectionField[];
}

export const COUNTRY_SECTIONS: Record<string, SectionDefinition> = {
  demographics: {
    key: 'demographics',
    label: 'Demographics & Society',
    tab: 'Identity & Overview',
    allowMultiple: false,
    fields: [
      { name: 'population', label: 'Population', type: 'number', required: true, min: 0 },
      { name: 'population_rank', label: 'Population Rank', type: 'number', min: 1 },
      { name: 'age_0_14_pct', label: 'Age 0–14 (%)', type: 'number', min: 0, max: 100, step: '0.1' },
      { name: 'age_15_64_pct', label: 'Age 15–64 (%)', type: 'number', min: 0, max: 100, step: '0.1' },
      { name: 'age_65_plus_pct', label: 'Age 65+ (%)', type: 'number', min: 0, max: 100, step: '0.1' },
      { name: 'urbanization_pct', label: 'Urbanization (%)', type: 'number', min: 0, max: 100, step: '0.1' },
      { name: 'median_age', label: 'Median Age', type: 'number', min: 0, max: 120, step: '0.1' },
      { name: 'pop_growth_pct', label: 'Population Growth (%)', type: 'number', min: -20, max: 20, step: '0.01' },
      {
        name: 'ethnic_composition',
        label: 'Ethnic Composition',
        type: 'textarea',
        minLength: 200,
        placeholder: 'Detailed ethnic composition breakdown (minimum 200 characters)...',
      },
      {
        name: 'religious_composition',
        label: 'Religious Composition',
        type: 'textarea',
        minLength: 200,
        placeholder: 'Detailed religious composition breakdown (minimum 200 characters)...',
      },
      {
        name: 'languages',
        label: 'Languages',
        type: 'textarea',
        minLength: 200,
        placeholder: 'Official, national, and regional languages (minimum 200 characters)...',
      },
      { name: 'diaspora_size', label: 'Diaspora Size', type: 'number', min: 0 },
      { name: 'diaspora_notes', label: 'Diaspora Notes', type: 'textarea' },
      { name: 'refugees_hosted', label: 'Refugees Hosted', type: 'number', min: 0 },
      { name: 'idps', label: 'Internally Displaced Persons (IDPs)', type: 'number', min: 0 },
      { name: 'hdi', label: 'Human Development Index (HDI)', type: 'number', min: 0, max: 1, step: '0.001' },
      { name: 'poverty_pct', label: 'Poverty Rate (%)', type: 'number', min: 0, max: 100, step: '0.1' },
      { name: 'literacy_pct', label: 'Literacy Rate (%)', type: 'number', min: 0, max: 100, step: '0.1' },
      { name: 'life_expectancy', label: 'Life Expectancy (years)', type: 'number', min: 0, max: 120, step: '0.1' },
      {
        name: 'notes',
        label: 'Demographic & Social Notes',
        type: 'textarea',
        minLength: 200,
        placeholder: 'Additional demographic and social analysis (minimum 200 characters)...',
      },
    ],
  },
  geography: {
    key: 'geography',
    label: 'Geography, Resources & Environment',
    tab: 'Identity & Overview',
    allowMultiple: false,
    fields: [
      { name: 'natural_resources', label: 'Natural Resources', type: 'text', required: true },
      { name: 'climate_risks', label: 'Climate & Environmental Risks', type: 'text' },
      {
        name: 'narrative',
        label: 'Geographic & Resource Analysis',
        type: 'textarea',
        required: true,
        minLength: 200,
      },
    ],
  },
  energy: {
    key: 'energy',
    label: 'Energy & Critical Minerals',
    tab: 'Economy & Trade',
    allowMultiple: false,
    fields: [
      { name: 'energy_mix', label: 'Energy Mix (JSON: oil_pct, gas_pct, coal_pct, nuclear_pct, renewables_pct)', type: 'textarea', required: true },
      { name: 'oil_reserves', label: 'Oil Reserves (amount + unit)', type: 'text' },
      { name: 'gas_reserves', label: 'Gas Reserves (amount + unit)', type: 'text' },
      { name: 'oil_production', label: 'Oil Production (amount + unit)', type: 'text' },
      { name: 'gas_production', label: 'Gas Production (amount + unit)', type: 'text' },
      { name: 'electricity_capacity_gw', label: 'Electricity Capacity (GW)', type: 'number' },
      { name: 'nuclear_plants', label: 'Nuclear Plants', type: 'number' },
      { name: 'critical_minerals', label: 'Critical Minerals (JSON list of {mineral, role})', type: 'textarea' },
      { name: 'pipeline_infrastructure', label: 'Pipeline Infrastructure', type: 'textarea', required: true, minLength: 200 },
      { name: 'energy_dependency_pct', label: 'Energy Import Dependency (%)', type: 'number' },
      { name: 'grid_reliability_note', label: 'Grid Reliability Note', type: 'textarea', required: true, minLength: 200 },
      { name: 'notes', label: 'Energy & Minerals Notes', type: 'textarea', required: true, minLength: 200 },
    ],
  },
  cyber_tech: {
    key: 'cyber_tech',
    label: 'Technology, Cyber & Space',
    tab: 'Defence & Sanctions',
    allowMultiple: false,
    fields: [
      { name: 'cyber_capability_tier', label: 'Cyber Capability Tier', type: 'select', options: ['tier1', 'tier2', 'tier3', 'tier4'], required: true },
      { name: 'known_apt_groups', label: 'Known APT Groups (JSON list of {name, attribution_note})', type: 'textarea' },
      { name: 'critical_infra_protection_note', label: 'Critical Infrastructure Protection', type: 'textarea', required: true, minLength: 200 },
      { name: 'ai_tech_policy_summary', label: 'AI & Tech Policy Summary', type: 'textarea', required: true, minLength: 200 },
      { name: 'semiconductor_role', label: 'Semiconductor Role', type: 'select', options: ['none', 'fabless', 'foundry', 'equipment', 'materials'], required: true },
      { name: 'internet_freedom_score', label: 'Internet Freedom Score (0-100)', type: 'number' },
      { name: 'space_program_status', label: 'Space Program Status', type: 'select', options: ['none', 'emerging', 'established', 'advanced'], required: true },
      { name: 'satellite_count', label: 'Active Satellite Count', type: 'number' },
      { name: 'notable_cyber_incidents', label: 'Notable Cyber Incidents (JSON list of {year, description})', type: 'textarea' },
      { name: 'notes', label: 'Tech, Cyber & Space Notes', type: 'textarea', required: true, minLength: 200 },
    ],
  },
  governance_rights: {
    key: 'governance_rights',
    label: 'Human Rights & Governance',
    tab: 'Leadership & Politics',
    allowMultiple: false,
    fields: [
      { name: 'press_freedom', label: 'Press Freedom Index', type: 'text' },
      { name: 'cpi_score', label: 'Corruption Perceptions Index', type: 'text' },
      {
        name: 'narrative',
        label: 'Governance & Civic Space Analysis',
        type: 'textarea',
        required: true,
        minLength: 200,
      },
    ],
  },
  infrastructure: {
    key: 'infrastructure',
    label: 'Infrastructure & Connectivity',
    tab: 'Economy & Trade',
    allowMultiple: false,
    fields: [
      {
        name: 'major_ports',
        label: 'Major Ports',
        type: 'textarea',
        placeholder: 'JSON array: [{"name": "Port Name", "throughput_note": "Annual TEU / tonnage note"}]',
      },
      { name: 'airports_count', label: 'Airports Count', type: 'number', min: 0 },
      { name: 'rail_km', label: 'Rail Network (km)', type: 'number', min: 0 },
      {
        name: 'road_quality_rating',
        label: 'Road Quality Rating',
        type: 'select',
        options: ['good', 'fair', 'poor', 'severe'],
      },
      {
        name: 'bri_participation',
        label: 'BRI Participation',
        type: 'select',
        options: ['none', 'partner', 'financier'],
      },
      { name: 'submarine_cables_landing', label: 'Submarine Cables Landing', type: 'number', min: 0 },
      {
        name: '5g_rollout_status',
        label: '5G Rollout Status',
        type: 'select',
        options: ['none', 'pilot', 'partial', 'nationwide'],
      },
      {
        name: 'logistics_performance_index',
        label: 'Logistics Performance Index (LPI)',
        type: 'number',
        min: 1,
        max: 5,
        step: '0.01',
      },
      { name: 'electricity_access_pct', label: 'Electricity Access (%)', type: 'number', min: 0, max: 100, step: '0.1' },
      { name: 'internet_penetration_pct', label: 'Internet Penetration (%)', type: 'number', min: 0, max: 100, step: '0.1' },
      {
        name: 'notes',
        label: 'Infrastructure & Connectivity Notes',
        type: 'textarea',
        minLength: 200,
        placeholder: 'Detailed infrastructure, logistics, and digital connectivity analysis (minimum 200 characters)...',
      },
    ],
  },
  finance: {
    key: 'finance',
    label: 'Finance & Investment',
    tab: 'Economy & Trade',
    allowMultiple: false,
    fields: [
      { name: 'fdi_inflows_usd', label: 'FDI Inflows (USD)', type: 'number' },
      { name: 'fdi_outflows_usd', label: 'FDI Outflows (USD)', type: 'number' },
      { name: 'sovereign_wealth_fund_usd', label: 'Sovereign Wealth Fund (USD)', type: 'number' },
      { name: 'fx_reserves_usd', label: 'FX Reserves (USD)', type: 'number' },
      { name: 'external_debt_usd', label: 'External Debt (USD)', type: 'number' },
      { name: 'currency_stability_rating', label: 'Currency Stability Rating', type: 'select', options: ['stable', 'watch', 'volatile', 'critical'], required: true },
      { name: 'banking_sector_note', label: 'Banking Sector Note', type: 'textarea', required: true, minLength: 200 },
      { name: 'sanctions_exposure_note', label: 'Sanctions Exposure Note', type: 'textarea', required: true, minLength: 200 },
      { name: 'sovereign_rating_sp', label: 'S&P Sovereign Rating', type: 'text' },
      { name: 'sovereign_rating_moodys', label: "Moody's Sovereign Rating", type: 'text' },
      { name: 'sovereign_rating_fitch', label: 'Fitch Sovereign Rating', type: 'text' },
      { name: 'notes', label: 'Finance & Investment Notes', type: 'textarea', required: true, minLength: 200 },
    ],
  },
  treaties: {
    key: 'treaties',
    label: 'Legal, Treaties & Compliance',
    tab: 'Diplomacy & History',
    allowMultiple: true,
    fields: [
      { name: 'treaty_name', label: 'Treaty / Agreement Name', type: 'text', required: true },
      { name: 'status', label: 'Status', type: 'select', options: ['Ratified', 'Signed', 'Pending', 'Withdrawn'] },
      {
        name: 'narrative',
        label: 'Legal & Compliance Details',
        type: 'textarea',
        required: true,
        minLength: 200,
      },
    ],
  },
  soft_power: {
    key: 'soft_power',
    label: 'Culture & Soft Power',
    tab: 'Diplomacy & History',
    allowMultiple: false,
    fields: [
      { name: 'diplomatic_footprint', label: 'Cultural & Diplomatic Footprint', type: 'text' },
      {
        name: 'narrative',
        label: 'Soft Power & Influence Analysis',
        type: 'textarea',
        required: true,
        minLength: 200,
      },
    ],
  },
  disinfo: {
    key: 'disinfo',
    label: 'Disinformation & Influence',
    tab: 'News & Security',
    allowMultiple: true,
    fields: [
      { name: 'campaign_title', label: 'Campaign / Narrative', type: 'text', required: true },
      {
        name: 'narrative',
        label: 'Attribution & Impact Analysis',
        type: 'textarea',
        required: true,
        minLength: 200,
      },
    ],
  },
  health: {
    key: 'health',
    label: 'Health & Pandemic Security',
    tab: 'Health & Pandemic',
    allowMultiple: false,
    fields: [
      { name: 'capacity', label: 'Healthcare & Pharma Capacity', type: 'text', required: true },
      {
        name: 'narrative',
        label: 'Health Security & Biosecurity Analysis',
        type: 'textarea',
        required: true,
        minLength: 200,
      },
    ],
  },
  risk_outlook: {
    key: 'risk_outlook',
    label: 'Risk & Outlook',
    tab: 'Risk & Outlook',
    allowMultiple: false,
    fields: [
      {
        name: 'overall_risk_tier',
        label: 'Overall Risk Tier',
        type: 'select',
        options: ['critical', 'high', 'medium', 'low'],
        required: true,
      },
      { name: 'political_risk_score', label: 'Political Risk Score (0-100)', type: 'number', min: 0, max: 100 },
      { name: 'conflict_escalation_score', label: 'Conflict Escalation Score (0-100)', type: 'number', min: 0, max: 100 },
      { name: 'sovereign_rating', label: 'Sovereign Rating', type: 'text', placeholder: 'e.g. AA+, BBB-' },
      { name: 'next_election_date', label: 'Next Election Date', type: 'date' },
      {
        name: 'travel_advisory_level',
        label: 'Travel Advisory Level',
        type: 'select',
        options: ['1', '2', '3', '4'],
      },
      {
        name: 'scenario_base_case',
        label: 'Scenario: Base Case',
        type: 'textarea',
        minLength: 300,
        placeholder: 'Base case 12-24 month outlook (minimum 300 characters)...',
      },
      {
        name: 'scenario_bull_case',
        label: 'Scenario: Bull Case',
        type: 'textarea',
        minLength: 300,
        placeholder: 'Bull case upside scenario (minimum 300 characters)...',
      },
      {
        name: 'scenario_bear_case',
        label: 'Scenario: Bear Case',
        type: 'textarea',
        minLength: 300,
        placeholder: 'Bear case downside scenario (minimum 300 characters)...',
      },
      {
        name: 'watchlist_flags',
        label: 'Watchlist Flags',
        type: 'list',
        placeholder: 'Comma-separated watchlist flags...',
      },
      {
        name: 'analyst_notes',
        label: 'Analyst Notes',
        type: 'textarea',
        minLength: 300,
        placeholder: 'Detailed analyst risk assessment (minimum 300 characters)...',
      },
      { name: 'assessment_date', label: 'Assessment Date', type: 'date' },
    ],
  },
  calendar: {
    key: 'calendar',
    label: 'Calendar & Upcoming Events',
    tab: 'Organizations & Events',
    allowMultiple: true,
    fields: [
      { name: 'event_title', label: 'Event Title', type: 'text', required: true },
      { name: 'event_type', label: 'Event Type', type: 'select', options: ['election', 'summit', 'visit', 'treaty_deadline', 'sanctions_review', 'anniversary', 'other'], required: true },
      { name: 'start_date', label: 'Start Date', type: 'date', required: true },
      { name: 'end_date', label: 'End Date (optional)', type: 'date' },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'description', label: 'Event Description', type: 'textarea', required: true, minLength: 200 },
      { name: 'source_url', label: 'Event Source URL', type: 'url', required: true },
    ],
  },
  alerts: {
    key: 'alerts',
    label: 'Alerts & Watchlist',
    tab: 'News & Security',
    allowMultiple: true,
    fields: [
      { name: 'alert_title', label: 'Alert Title', type: 'text', required: true },
      { name: 'severity', label: 'Severity', type: 'select', options: ['low', 'medium', 'high', 'critical'], required: true },
      { name: 'trigger_rule_description', label: 'Trigger Rule & Description', type: 'textarea', required: true, minLength: 200 },
      { name: 'raised_at', label: 'Raised At (ISO datetime)', type: 'text', required: true, placeholder: '2026-12-14T12:00:00Z' },
      { name: 'auto_expire_at', label: 'Auto Expire At (optional ISO datetime)', type: 'text', placeholder: '2026-12-21T12:00:00Z' },
      { name: 'status', label: 'Status', type: 'select', options: ['active', 'resolved'], required: true },
    ],
  },
};

export function getSectionDefinition(sectionKey: string): SectionDefinition | undefined {
  return COUNTRY_SECTIONS[sectionKey];
}
