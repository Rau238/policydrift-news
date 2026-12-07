export const GROUP_ORDER = {
  country: ['Base', 'Profile', 'Economy', 'Military', 'Trade', 'Diplomacy', 'History', 'Related'],
  relationship: ['Core', 'Diplomacy', 'Defence', 'Trade', 'Tensions', 'History'],
  summit: ['Core', 'Details', 'Meta'],
  security_event: ['Core', 'Context', 'Impact'],
  news: ['Core', 'Tagging', 'Source'],
};

export const COUNTRY_FIELDS = [
  // Base (5)
  { key: 'name_en', label: 'English name', group: 'Base', table: 'countries', column: 'name_en', json: false, collection: false, fk: null },
  { key: 'name_local', label: 'Local name', group: 'Base', table: 'countries', column: 'name_local', json: false, collection: false, fk: null },
  { key: 'region', label: 'Region', group: 'Base', table: 'countries', column: 'region', json: false, collection: false, fk: null },
  { key: 'subregion', label: 'Subregion', group: 'Base', table: 'countries', column: 'subregion', json: false, collection: false, fk: null },
  { key: 'flag_url', label: 'Flag', group: 'Base', table: 'countries', column: 'flag_url', json: false, collection: false, fk: null },

  // Profile (8)
  { key: 'overview', label: 'Overview', group: 'Profile', table: 'country_profiles', column: 'overview', json: false, collection: false, fk: null },
  { key: 'capital', label: 'Capital', group: 'Profile', table: 'country_profiles', column: 'capital', json: false, collection: false, fk: null },
  { key: 'geography', label: 'Geography', group: 'Profile', table: 'country_profiles', column: 'geography', json: false, collection: false, fk: null },
  { key: 'head_of_state', label: 'Head of state', group: 'Profile', table: 'country_profiles', column: 'head_of_state', json: false, collection: false, fk: null },
  { key: 'head_of_government', label: 'Head of government', group: 'Profile', table: 'country_profiles', column: 'head_of_government', json: false, collection: false, fk: null },
  { key: 'political_system', label: 'Political system', group: 'Profile', table: 'country_profiles', column: 'political_system', json: false, collection: false, fk: null },
  { key: 'political_parties', label: 'Political parties', group: 'Profile', table: 'country_profiles', column: 'political_parties', json: false, collection: false, fk: null },
  { key: 'elections', label: 'Elections', group: 'Profile', table: 'country_profiles', column: 'elections', json: false, collection: false, fk: null },

  // Economy (1)
  { key: 'economy_gdp', label: 'GDP data', group: 'Economy', table: 'country_profiles', column: 'economy_gdp', json: true, collection: false, fk: null },

  // Military (1)
  { key: 'military_expenditure', label: 'Military expenditure', group: 'Military', table: 'country_profiles', column: 'military_expenditure', json: true, collection: false, fk: null },

  // Trade (1)
  { key: 'imports_exports', label: 'Imports / exports', group: 'Trade', table: 'country_profiles', column: 'imports_exports', json: true, collection: false, fk: null },

  // Diplomacy (2)
  { key: 'international_relations', label: 'International relations', group: 'Diplomacy', table: 'country_profiles', column: 'international_relations', json: false, collection: false, fk: null },
  { key: 'sanctions', label: 'Sanctions', group: 'Diplomacy', table: 'country_profiles', column: 'sanctions', json: true, collection: false, fk: null },

  // History (1)
  { key: 'historical_developments', label: 'Historical developments', group: 'History', table: 'country_profiles', column: 'historical_developments', json: true, collection: false, fk: null },

  // Related (2)
  { key: 'organizations', label: 'Organizations', group: 'Related', table: 'country_organizations', column: 'COUNT', json: false, collection: true, fk: 'country_code' },
  { key: 'events', label: 'History events', group: 'Related', table: 'country_historical_events', column: 'COUNT', json: false, collection: true, fk: 'country_code' },
];

export const RELATIONSHIP_FIELDS = [
  // Core (2)
  { key: 'status', label: 'Status', group: 'Core', table: 'country_relationships', column: 'status', json: false, collection: false, fk: null },
  { key: 'relationship_summary', label: 'Relationship summary', group: 'Core', table: 'country_relationships', column: 'relationship_summary', json: false, collection: false, fk: null },

  // Diplomacy (3)
  { key: 'diplomatic_relations', label: 'Diplomatic relations', group: 'Diplomacy', table: 'country_relationships', column: 'diplomatic_relations', json: true, collection: false, fk: null },
  { key: 'strategic_partnership', label: 'Strategic partnership', group: 'Diplomacy', table: 'country_relationships', column: 'strategic_partnership', json: true, collection: false, fk: null },
  { key: 'treaties', label: 'Treaties', group: 'Diplomacy', table: 'country_relationships', column: 'treaties', json: true, collection: false, fk: null },

  // Defence (1)
  { key: 'defence_cooperation', label: 'Defence cooperation', group: 'Defence', table: 'country_relationships', column: 'defence_cooperation', json: true, collection: false, fk: null },

  // Trade (1)
  { key: 'trade_relations', label: 'Trade relations', group: 'Trade', table: 'country_relationships', column: 'trade_relations', json: true, collection: false, fk: null },

  // Tensions (2)
  { key: 'border_disputes', label: 'Border disputes', group: 'Tensions', table: 'country_relationships', column: 'border_disputes', json: true, collection: false, fk: null },
  { key: 'political_tensions', label: 'Political tensions', group: 'Tensions', table: 'country_relationships', column: 'political_tensions', json: true, collection: false, fk: null },

  // History (1)
  { key: 'historical_developments', label: 'Historical developments', group: 'History', table: 'country_relationships', column: 'historical_developments', json: true, collection: false, fk: null },
];

export function getCountryFieldByKey(key) {
  return COUNTRY_FIELDS.find((f) => f.key === key) || null;
}

export function getRelationshipFieldByKey(key) {
  return RELATIONSHIP_FIELDS.find((f) => f.key === key) || null;
}

export const SUMMIT_FIELDS = [
  // Core (4)
  { key: 'name', label: 'Name', group: 'Core', table: 'summits', column: 'name', json: false, collection: false, fk: null },
  { key: 'summit_type', label: 'Summit type', group: 'Core', table: 'summits', column: 'summit_type', json: false, collection: false, fk: null },
  { key: 'host_country', label: 'Host country', group: 'Core', table: 'summits', column: 'host_country', json: false, collection: false, fk: null },
  { key: 'start_date', label: 'Start date', group: 'Core', table: 'summits', column: 'start_date', json: false, collection: false, fk: null },

  // Details (3)
  { key: 'location', label: 'Location', group: 'Details', table: 'summits', column: 'location', json: false, collection: false, fk: null },
  { key: 'participating_countries', label: 'Participating countries', group: 'Details', table: 'summits', column: 'participating_countries', json: false, collection: false, fk: null },
  { key: 'description', label: 'Description', group: 'Details', table: 'summits', column: 'description', json: false, collection: false, fk: null },

  // Meta (2)
  { key: 'source_url', label: 'Source URL', group: 'Meta', table: 'summits', column: 'source_url', json: false, collection: false, fk: null },
  { key: 'status', label: 'Status', group: 'Meta', table: 'summits', column: 'status', json: false, collection: false, fk: null },
];

export const SECURITY_EVENT_FIELDS = [
  // Core (4)
  { key: 'event_date', label: 'Event date', group: 'Core', table: 'security_events', column: 'event_date', json: false, collection: false, fk: null },
  { key: 'country_code', label: 'Country code', group: 'Core', table: 'security_events', column: 'country_code', json: false, collection: false, fk: null },
  { key: 'event_type', label: 'Event type', group: 'Core', table: 'security_events', column: 'event_type', json: false, collection: false, fk: null },
  { key: 'description', label: 'Description', group: 'Core', table: 'security_events', column: 'description', json: false, collection: false, fk: null },

  // Context (3)
  { key: 'region', label: 'Region', group: 'Context', table: 'security_events', column: 'region', json: false, collection: false, fk: null },
  { key: 'actor1', label: 'Actor 1', group: 'Context', table: 'security_events', column: 'actor1', json: false, collection: false, fk: null },
  { key: 'actor2', label: 'Actor 2', group: 'Context', table: 'security_events', column: 'actor2', json: false, collection: false, fk: null },

  // Impact (2)
  { key: 'fatalities', label: 'Fatalities', group: 'Impact', table: 'security_events', column: 'fatalities', json: false, collection: false, fk: null },
  { key: 'source_url', label: 'Source URL', group: 'Impact', table: 'security_events', column: 'source_url', json: false, collection: false, fk: null },
];

export const NEWS_FIELDS = [
  // Core (3)
  { key: 'title', label: 'Title', group: 'Core', table: 'news', column: 'title', json: false, collection: false, fk: null },
  { key: 'summary', label: 'Summary', group: 'Core', table: 'news', column: 'summary', json: false, collection: false, fk: null },
  { key: 'published_at', label: 'Published at', group: 'Core', table: 'news', column: 'published_at', json: false, collection: false, fk: null },

  // Tagging (2)
  { key: 'country_tags', label: 'Country tags', group: 'Tagging', table: 'news', column: 'country_tags', json: false, collection: false, fk: null },
  { key: 'relationship_tags', label: 'Relationship tags', group: 'Tagging', table: 'news', column: 'relationship_tags', json: false, collection: false, fk: null },

  // Source (1)
  { key: 'url', label: 'URL', group: 'Source', table: 'news', column: 'url', json: false, collection: false, fk: null },
];
