// Enterprise credit rules, mirroring the backend's enterprise-credit-rules.ts.
// The backend (GET /enterprise/credit-rules, admin-editable) is the source of
// truth; these defaults only apply until the live rules load.

export type EnterpriseCreditRules = {
  earnThresholdKobo: number;
  earnHighBonusPercent: number;
  earnLowBonusKobo: number;
  spendMultiplier: number;
};

export const DEFAULT_ENTERPRISE_CREDIT_RULES: EnterpriseCreditRules = {
  earnThresholdKobo: 100_000_000,
  earnHighBonusPercent: 20,
  earnLowBonusKobo: 10_000_000,
  spendMultiplier: 2,
};

export function creditForTopupKobo(
  amountKobo: number,
  rules: EnterpriseCreditRules = DEFAULT_ENTERPRISE_CREDIT_RULES,
): { netKobo: number; bonusKobo: number; creditKobo: number } {
  if (!(amountKobo > 0)) return { netKobo: 0, bonusKobo: 0, creditKobo: 0 };
  const bonusKobo =
    amountKobo >= rules.earnThresholdKobo
      ? Math.round((amountKobo * rules.earnHighBonusPercent) / 100)
      : Math.round(rules.earnLowBonusKobo);
  return { netKobo: amountKobo, bonusKobo, creditKobo: amountKobo + bonusKobo };
}

export function creditCostForServiceKobo(
  priceKobo: number,
  rules: EnterpriseCreditRules = DEFAULT_ENTERPRISE_CREDIT_RULES,
): number {
  if (!(priceKobo > 0)) return 0;
  return Math.round(priceKobo * rules.spendMultiplier);
}

// checkout service fee, mirroring the backend: 1.5% + ₦100, capped at ₦2,000.
// the fee is charged on every payment but never becomes spendable credit.
export const ENTERPRISE_SERVICE_FEE_PERCENT = 1.5;
export const ENTERPRISE_SERVICE_FEE_FLAT_KOBO = 10_000;
export const ENTERPRISE_SERVICE_FEE_CAP_KOBO = 200_000;

export function serviceFeeKoboFor(amountKobo: number): number {
  if (!(amountKobo > 0)) return 0;
  return Math.min(
    ENTERPRISE_SERVICE_FEE_CAP_KOBO,
    Math.round((amountKobo * ENTERPRISE_SERVICE_FEE_PERCENT) / 100) + ENTERPRISE_SERVICE_FEE_FLAT_KOBO,
  );
}

export const formatNgn = (kobo: number): string =>
  `₦${Math.round(kobo / 100).toLocaleString("en-NG")}`;

