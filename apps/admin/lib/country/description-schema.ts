export interface StandardFieldSpec {
  type: 'string' | 'text' | 'object' | 'list' | 'date' | 'enum' | 'boolean';
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  minItems?: number;
  default?: unknown;
  options?: readonly string[];
  shape?: Record<string, unknown>;
  item?: unknown;
  enumTypes?: readonly string[];
  relationOptions?: readonly string[];
}

export const STANDARD_DESCRIPTION_FIELDS = {
  headline:             { type: 'string', required: true,  maxLength: 120 },
  summary:              { type: 'text',   required: true,  maxLength: 500 },
  body:                 { type: 'text',   required: true,  minLength: 200 },
  why_it_matters:       { type: 'text',   required: true,  minLength: 200 },
  impact:               { type: 'text',   required: false, minLength: 100 },
  trend:                { type: 'object', required: true,
                          shape: { direction: ['improving', 'stable', 'deteriorating'], since: 'date' } },
  outlook:              { type: 'text',   required: true,  minLength: 200 },
  caveats:              { type: 'text',   required: false },
  methodology:          { type: 'text',   required: false },
  key_numbers:          { type: 'list',   required: true, minItems: 1,
                          item: { label: 'string', value: 'number', unit: 'string', year: 'number' } },
  as_of:                { type: 'date',   required: true },
  confidence_rationale: { type: 'text',   required: true, minLength: 80 },
  source_type:          { type: 'enum',   options: ['official', 'ngo', 'media', 'leaked', 'academic'], required: true },
  language_original:    { type: 'string', required: false },
  translated:           { type: 'boolean', default: false },
  source_published_at:  { type: 'date',   required: true },
  corroborating_sources:{ type: 'list',   item: 'url' },
  contradicting_sources:{ type: 'list',   item: { url: 'url', claim: 'text' } },
  actors:               { type: 'list',   item: { type: 'enum', name: 'string' },
                          enumTypes: ['state', 'non-state', 'individual', 'organization'] },
  stakeholder_positions:{ type: 'list',   item: { actor: 'string', stance: 'string' } },
  geographic_scope:     { type: 'enum',   options: ['national', 'sub-national', 'regional', 'global'], required: true },
  legal_basis:          { type: 'text',   required: false },
  related_events:       { type: 'list',   item: { entry_id: 'number', relation: 'enum' },
                          relationOptions: ['caused', 'escalated', 'followed', 'countered', 'related'] },
  cross_links:          { type: 'list',   item: { section: 'string', entry_id: 'number' } },
  media:                { type: 'list',   item: { type: 'enum', url: 'url' },
                          enumTypes: ['image', 'chart', 'map', 'document'] },
  analyst:              { type: 'string', required: true },
  classification:       { type: 'enum',   options: ['public', 'internal', 'restricted'], default: 'public' },
  verification_history: { type: 'list',   item: { date: 'date', from: 'string', to: 'string', by: 'string' } },
  severity_rationale:   { type: 'text',   required: false, minLength: 100 },
} as const;

export type StandardDescriptionFieldKey = keyof typeof STANDARD_DESCRIPTION_FIELDS;
