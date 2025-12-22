import { TaxBracket } from './types';

export const RATE_PER_CLASS = 163.725;
export const VALE_PER_CLASS = 17.1875; // 275.00 / 16
export const VALE_DISCOUNT_PER_CLASS = 1.738125; // Mandatory teacher share (coparticipação)

export const INSS_TABLE_2025: TaxBracket[] = [
  { limitMax: 1518.00, rate: 0.075, deduction: 0 },
  { limitMin: 1518.01, limitMax: 2793.88, rate: 0.09, deduction: 22.77 },
  { limitMin: 2793.89, limitMax: 4190.83, rate: 0.12, deduction: 106.59 },
  { limitMin: 4190.84, limitMax: 8157.41, rate: 0.14, deduction: 190.40 },
];

export const IRPF_TABLE_2025: TaxBracket[] = [
  { limitMax: 2259.20, rate: 0, deduction: 0 },
  { limitMin: 2259.21, limitMax: 2826.65, rate: 0.075, deduction: 169.44 },
  { limitMin: 2826.66, limitMax: 3751.05, rate: 0.15, deduction: 381.44 },
  { limitMin: 3751.06, limitMax: 4664.68, rate: 0.225, deduction: 662.77 },
  { limitMin: 4664.69, rate: 0.275, deduction: 896.00 },
];
