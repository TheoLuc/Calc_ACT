export enum ShiftType {
  MORNING = 'M',
  AFTERNOON = 'T',
  NIGHT = 'N',
  EXTRA = 'Extra'
}

export interface ShiftData {
  type: ShiftType;
  classes: number;
  proventos: number;
  vale: number;
}

export interface TaxBracket {
  limitMin?: number;
  limitMax?: number;
  rate: number;
  deduction: number;
}

export interface CalculationResult {
  proventosTotal: number;
  valeTotal: number;
  valeDesconto: number;
  inss: number;
  irpf: number;
  netPayment: number;
  baseCalculoIR: number;
  totalDescontos: number;
}
