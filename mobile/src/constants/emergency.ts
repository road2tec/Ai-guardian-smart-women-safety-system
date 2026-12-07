export interface EmergencyNumbers {
  countryCode: string;
  countryName: string;
  /** Number dialled by the primary "Call emergency" action. */
  general: string;
  police?: string;
  ambulance?: string;
  womenHelpline?: string;
}

/**
 * Public emergency numbers by ISO country code. The user picks their country
 * in Settings; India (112) is the default.
 */
export const EMERGENCY_NUMBERS: Record<string, EmergencyNumbers> = {
  IN: {
    countryCode: 'IN',
    countryName: 'India',
    general: '112',
    police: '100',
    ambulance: '108',
    womenHelpline: '181',
  },
  US: { countryCode: 'US', countryName: 'United States', general: '911' },
  GB: { countryCode: 'GB', countryName: 'United Kingdom', general: '999', police: '101' },
  AU: { countryCode: 'AU', countryName: 'Australia', general: '000' },
  CA: { countryCode: 'CA', countryName: 'Canada', general: '911' },
  EU: { countryCode: 'EU', countryName: 'European Union', general: '112' },
  AE: { countryCode: 'AE', countryName: 'United Arab Emirates', general: '999', ambulance: '998' },
  SG: { countryCode: 'SG', countryName: 'Singapore', general: '999', ambulance: '995' },
};

export const DEFAULT_COUNTRY = 'IN';

export function getEmergencyNumbers(countryCode: string | undefined): EmergencyNumbers {
  return EMERGENCY_NUMBERS[countryCode ?? DEFAULT_COUNTRY] ?? EMERGENCY_NUMBERS[DEFAULT_COUNTRY];
}
