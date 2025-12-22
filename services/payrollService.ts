
import { 
  RATE_PER_CLASS, 
  VALE_PER_CLASS, 
  VALE_DISCOUNT_PER_CLASS,
  INSS_TABLE_2025, 
  IRPF_TABLE_2025 
} from '../constants';
import { CalculationResult, ShiftData } from '../types';

export const calculatePayroll = (shifts: ShiftData[]): CalculationResult => {
  const totalClasses = shifts.reduce((sum, s) => sum + s.classes, 0);
  const proventosTotal = totalClasses * RATE_PER_CLASS;
  const valeTotal = totalClasses * VALE_PER_CLASS;
  const valeDesconto = totalClasses * VALE_DISCOUNT_PER_CLASS;

  // INSS Calculation
  // As per user request, the base for INSS calculation includes both Proventos and Vale Alimentação
  // to reach the value of R$ 240,76 for 16 classes.
  const baseCalculoINSS = proventosTotal + valeTotal;
  
  let inss = 0;
  const inssBracket = INSS_TABLE_2025.find(b => 
    baseCalculoINSS >= (b.limitMin || 0) && (!b.limitMax || baseCalculoINSS <= b.limitMax)
  );
  
  if (inssBracket) {
    inss = (baseCalculoINSS * inssBracket.rate) - inssBracket.deduction;
  } else if (baseCalculoINSS > 8157.41) {
    // Teto do INSS
    inss = (8157.41 * 0.14) - 190.40;
  }

  // IRPF Calculation
  // Following the new INSS logic, the IRPF base is simply Proventos - INSS,
  // which naturally results in R$ 8,97 for 16 classes.
  const baseCalculoIR = proventosTotal - inss;
  
  let irpf = 0;
  const irBracket = IRPF_TABLE_2025.find(b => 
    baseCalculoIR >= (b.limitMin || 0) && (!b.limitMax || baseCalculoIR <= b.limitMax)
  );
  
  if (irBracket && irBracket.rate > 0) {
    irpf = (baseCalculoIR * irBracket.rate) - irBracket.deduction;
  } else if (baseCalculoIR > 4664.69) {
    irpf = (baseCalculoIR * 0.275) - 896.00;
  }

  irpf = Math.max(0, irpf);

  // ValeDesconto is used internally for IR base in previous versions but removed from total visible discounts here
  const totalDescontos = inss + irpf;
  const netPayment = proventosTotal + valeTotal - totalDescontos;

  return {
    proventosTotal,
    valeTotal,
    valeDesconto,
    inss,
    irpf,
    netPayment,
    baseCalculoIR,
    totalDescontos
  };
};

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
};
