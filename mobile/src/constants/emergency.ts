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
  US: {
    countryCode: 'US',
    countryName: 'United States',
    general: '911',
    police: '911',
    ambulance: '911',
    womenHelpline: '1-800-799-7233',
  },
  GB: {
    countryCode: 'GB',
    countryName: 'United Kingdom',
    general: '999',
    police: '999',
    ambulance: '999',
    womenHelpline: '0808 2000 247',
  },
  CA: {
    countryCode: 'CA',
    countryName: 'Canada',
    general: '911',
    police: '911',
    ambulance: '911',
    womenHelpline: '1-888-362-2111',
  },
  AU: {
    countryCode: 'AU',
    countryName: 'Australia',
    general: '000',
    police: '000',
    ambulance: '000',
    womenHelpline: '1800 737 732',
  },
  DE: {
    countryCode: 'DE',
    countryName: 'Germany',
    general: '112',
    police: '110',
    ambulance: '112',
    womenHelpline: '116 016',
  },
  SG: {
    countryCode: 'SG',
    countryName: 'Singapore',
    general: '999',
    police: '999',
    ambulance: '995',
    womenHelpline: '1800-777-0000',
  },
  AE: {
    countryCode: 'AE',
    countryName: 'United Arab Emirates',
    general: '999',
    police: '999',
    ambulance: '998',
    womenHelpline: '800 111',
  },
};

export const DEFAULT_COUNTRY = 'IN';

export function getEmergencyNumbers(countryCode: string | undefined): EmergencyNumbers {
  return EMERGENCY_NUMBERS[countryCode ?? DEFAULT_COUNTRY] ?? EMERGENCY_NUMBERS[DEFAULT_COUNTRY];
}
