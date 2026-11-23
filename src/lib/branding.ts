import type { CSSProperties } from 'react';
import type { OrganizationSummary, SafeUserContext } from '@/types/api';
import colladomeMark from '@/assets/brand/colladome-mark.webp';

const SOFTLOGIC_PRIMARY = '#1149B5';
const SOFTLOGIC_NAVY = '#08357C';
const SOFTLOGIC_ACCENT = '#FF7A00';

export interface RuntimeBrand {
  isWhiteLabel: boolean;
  isColladome?: boolean;
  name: string;
  logoUrl: string | null;
  primaryColor: string;
  navyColor: string;
  accentColor: string;
}

const isHexColor = (value: string | null | undefined): value is string =>
  /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value?.trim() ?? '');

const normalizeHex = (value: string): string => {
  const trimmed = value.trim();
  if (trimmed.length === 4) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`;
  }
  return trimmed;
};

const deriveNavyColor = (primaryHex: string): string => {
  if (
    primaryHex.toUpperCase() === SOFTLOGIC_PRIMARY.toUpperCase() ||
    primaryHex.toUpperCase() === SOFTLOGIC_NAVY.toUpperCase()
  ) {
    return SOFTLOGIC_NAVY;
  }
  const hex = primaryHex.replace(/^#/, '');
  if (hex.length !== 6) return SOFTLOGIC_NAVY;
  const num = parseInt(hex, 16);
  if (isNaN(num)) return SOFTLOGIC_NAVY;
  const r = Math.max(0, Math.floor(((num >> 16) & 255) * 0.45));
  const g = Math.max(0, Math.floor(((num >> 8) & 255) * 0.45));
  const b = Math.max(0, Math.floor((num & 255) * 0.45));
  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
};

export const runtimeBrandForOrganization = (
  organization?: OrganizationSummary | null,
): RuntimeBrand => {
  const isWhiteLabel = organization?.brandingMode === 'WHITE_LABEL';
  if (!isWhiteLabel) {
    return {
      isWhiteLabel: false,
      name: 'SoftLogic',
      logoUrl: null,
      primaryColor: SOFTLOGIC_PRIMARY,
      navyColor: SOFTLOGIC_NAVY,
      accentColor: SOFTLOGIC_ACCENT,
    };
  }

  const normalizedPrimary = isHexColor(organization.brandPrimaryColor)
    ? normalizeHex(organization.brandPrimaryColor)
    : SOFTLOGIC_PRIMARY;
  const primaryColor =
    normalizedPrimary.toUpperCase() === '#08357C' ? SOFTLOGIC_PRIMARY : normalizedPrimary;

  const normalizedAccent = isHexColor(organization.brandAccentColor)
    ? normalizeHex(organization.brandAccentColor)
    : SOFTLOGIC_ACCENT;
  const accentColor =
    normalizedAccent.toUpperCase() === '#F97316' ? SOFTLOGIC_ACCENT : normalizedAccent;

  return {
    isWhiteLabel: true,
    name: organization.brandName?.trim() || organization.name,
    logoUrl: organization.logoUrl,
    primaryColor,
    navyColor: deriveNavyColor(primaryColor),
    accentColor,
  };
};

export function runtimeBrandForUser(
  user?: Pick<SafeUserContext, 'email' | 'role' | 'primaryOrganization'> | null,
): RuntimeBrand {
  const organizationBrand = runtimeBrandForOrganization(user?.primaryOrganization);
  if (user?.role !== 'SUPER_ADMIN' || user.email.trim().toLowerCase() !== 'shubham@colladome.ai') {
    return organizationBrand;
  }
  return { ...organizationBrand, isColladome: true, name: 'Colladome AI', logoUrl: colladomeMark };
}

export const runtimeBrandStyle = (brand: RuntimeBrand): CSSProperties => ({
  '--brand-primary': brand.primaryColor,
  '--brand-navy': brand.navyColor,
  '--brand-blue': brand.primaryColor,
  '--brand-blue-dark': brand.navyColor,
  '--brand-orange': brand.accentColor,
} as CSSProperties);
