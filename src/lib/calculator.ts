export type PricingMode = 'margem' | 'markup';

export type CalculationResult =
  | { valid: false; error: string }
  | {
      valid: true;
      laborValue: number;
      totalServiceCost: number;
      breakEvenPrice: number;
      suggestedPrice: number;
      estimatedNetProfit: number;
      feeValueAtSuggested: number;
      effectiveMarginPct: number;
      effectiveMarkupPct: number;
    };

export interface PricingInputs {
  materialCost: string;
  overheadCost: string;
  durationMinutes: string;
  hourlyRate: string;
  feePercent: string;
  profitPercent: string;
  pricingMode: PricingMode;
}

const MAX_MONETARY_INPUT = 1_000_000;
const MAX_MARKUP_PERCENT = 1_000;
const MAX_OUTPUT_PRICE = 100_000_000;

export function parseBrazilianNumber(raw: string): number {
  const trimmed = raw.trim().replace(/\s+/g, '');
  if (!trimmed) return Number.NaN;
  // Rejeita notação científica, sinais estranhos ou caracteres não numéricos
  if (!/^-?\d+(?:[.,]\d+)*(?:[.,]\d+)?$/.test(trimmed)) {
    return Number.NaN;
  }

  const hasComma = trimmed.includes(',');
  const hasDot = trimmed.includes('.');

  let normalized = trimmed;
  if (hasComma && hasDot) {
    // Ex.: "1.250,50" -> milhar com ponto, decimal com vírgula
    const lastComma = trimmed.lastIndexOf(',');
    const lastDot = trimmed.lastIndexOf('.');
    if (lastComma > lastDot) {
      normalized = trimmed.replace(/\./g, '').replace(',', '.');
    } else {
      normalized = trimmed.replace(/,/g, '');
    }
  } else if (hasComma) {
    const commaCount = (trimmed.match(/,/g) || []).length;
    if (commaCount > 1) return Number.NaN;
    normalized = trimmed.replace(',', '.');
  } else if (hasDot) {
    const dotCount = (trimmed.match(/\./g) || []).length;
    if (dotCount > 1) {
      // Aceita separador de milhar padrão (ex.: 1.000.000) ou rejeita múltiplos pontos inválidos
      if (/^-?\d{1,3}(?:\.\d{3})+$/.test(trimmed)) {
        normalized = trimmed.replace(/\./g, '');
      } else {
        return Number.NaN;
      }
    }
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export function formatBRL(value: number): string {
  if (!Number.isFinite(value)) return 'R$ 0,00';
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function calculateServicePricing(inputs: PricingInputs): CalculationResult {
  const {
    materialCost,
    overheadCost,
    durationMinutes,
    hourlyRate,
    feePercent,
    profitPercent,
    pricingMode,
  } = inputs;

  if (
    [materialCost, overheadCost, durationMinutes, hourlyRate, feePercent, profitPercent].some(
      (v) => v.trim() === ''
    )
  ) {
    return {
      valid: false,
      error: 'Preencha todos os campos para calcular o preço do atendimento.',
    };
  }

  const mat = parseBrazilianNumber(materialCost);
  const over = parseBrazilianNumber(overheadCost);
  const mins = parseBrazilianNumber(durationMinutes);
  const hour = parseBrazilianNumber(hourlyRate);
  const fees = parseBrazilianNumber(feePercent);
  const profit = parseBrazilianNumber(profitPercent);

  if ([mat, over, mins, hour, fees, profit].some((n) => !Number.isFinite(n))) {
    return { valid: false, error: 'Preencha todos os campos com números válidos.' };
  }
  if (mat < 0 || over < 0 || hour < 0 || fees < 0 || profit < 0) {
    return {
      valid: false,
      error: 'Os valores financeiros e percentuais não podem ser negativos.',
    };
  }
  if (mins <= 0) {
    return {
      valid: false,
      error: 'O tempo de atendimento deve ser maior que zero minutos.',
    };
  }
  if (mat > MAX_MONETARY_INPUT || over > MAX_MONETARY_INPUT || hour > MAX_MONETARY_INPUT) {
    return {
      valid: false,
      error: 'Informe valores de custo e hora dentro do limite operacional (até R$ 1.000.000,00).',
    };
  }
  if (mins > 10_080) {
    return {
      valid: false,
      error: 'Informe um tempo de atendimento realista em minutos (até 10.080 min).',
    };
  }
  if (fees >= 100) {
    return { valid: false, error: 'As taxas percentuais devem ser menores que 100%.' };
  }
  if (pricingMode === 'margem' && fees + profit >= 100) {
    return {
      valid: false,
      error:
        'No modo Margem de Lucro, a soma de taxas + margem desejada não pode atingir ou ultrapassar 100% do preço final.',
    };
  }
  if (pricingMode === 'markup' && profit > MAX_MARKUP_PERCENT) {
    return {
      valid: false,
      error: `No modo Acréscimo sobre o Custo, informe um percentual até ${MAX_MARKUP_PERCENT}%.`,
    };
  }

  const laborValue = (mins / 60) * hour;
  const totalServiceCost = mat + over + laborValue;
  const feeRate = fees / 100;
  const targetRate = profit / 100;

  const feeDenominator = 1 - feeRate;
  if (feeDenominator <= 1e-6) {
    return {
      valid: false,
      error: 'As taxas percentuais estão próximas de 100%, inviabilizando o cálculo.',
    };
  }

  // Preço mínimo apenas para cobrir custos + taxas sem lucro adicional
  const breakEvenPrice = totalServiceCost / feeDenominator;

  let suggestedPrice = 0;
  if (pricingMode === 'margem') {
    const marginDenominator = 1 - feeRate - targetRate;
    if (marginDenominator <= 1e-6) {
      return {
        valid: false,
        error:
          'A soma de taxas + margem desejada deixa margem operacional nula ou negativa.',
      };
    }
    // Margem sobre o preço de venda final: Preço = Custo / (1 - Taxas - Margem)
    suggestedPrice = totalServiceCost / marginDenominator;
  } else {
    // Acréscimo (Markup) sobre o custo total, depois ajustado pelas taxas de venda
    suggestedPrice = (totalServiceCost * (1 + targetRate)) / feeDenominator;
  }

  if (
    !Number.isFinite(breakEvenPrice) ||
    !Number.isFinite(suggestedPrice) ||
    suggestedPrice > MAX_OUTPUT_PRICE
  ) {
    return {
      valid: false,
      error: 'O preço calculado excedeu o limite numérico suportado. Revise os percentuais.',
    };
  }

  const feeValueAtSuggested = suggestedPrice * feeRate;
  const estimatedNetProfit = suggestedPrice - feeValueAtSuggested - totalServiceCost;
  const effectiveMarginPct = suggestedPrice > 0 ? (estimatedNetProfit / suggestedPrice) * 100 : 0;
  const effectiveMarkupPct = totalServiceCost > 0 ? (estimatedNetProfit / totalServiceCost) * 100 : 0;

  return {
    valid: true,
    laborValue,
    totalServiceCost,
    breakEvenPrice,
    suggestedPrice,
    estimatedNetProfit,
    feeValueAtSuggested,
    effectiveMarginPct,
    effectiveMarkupPct,
  };
}

