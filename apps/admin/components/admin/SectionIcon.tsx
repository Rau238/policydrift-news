'use client';

import React from 'react';
import {
  Activity,
  AlertTriangle,
  Building2,
  Cpu,
  DollarSign,
  Globe,
  Handshake,
  HeartPulse,
  Landmark,
  MapPin,
  Newspaper,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';

const SECTION_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  risk_outlook: AlertTriangle,
  demographics: Users,
  geography: MapPin,
  governance: Landmark,
  leadership: ShieldCheck,
  economy: DollarSign,
  trade: Globe,
  finance: DollarSign,
  energy: Zap,
  infrastructure: Building2,
  defence: ShieldAlert,
  sanctions: Scale,
  cyber: Cpu,
  diplomacy: Handshake,
  treaties: Scale,
  soft_power: Sparkles,
  health: HeartPulse,
  disinfo: Newspaper,
  news_security: Activity,
};

export function SectionIcon({
  sectionKey,
  className = 'h-4 w-4',
}: {
  sectionKey: string;
  className?: string;
}) {
  const Icon = SECTION_ICON_MAP[sectionKey] || Globe;
  return <Icon className={className} aria-hidden="true" />;
}
