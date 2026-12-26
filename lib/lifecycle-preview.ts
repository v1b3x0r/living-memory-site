// Whole days in a hypothetical timeline. No account data or checkout.
export const start = { day: 0, until: 21, spent: 0 };
export const retention = 365;
type Clock = typeof start;
type Action = "use" | "extend" | "revive" | "wait";

export function inspect(clock: Clock, minimum: number) {
  const asleep = Math.max(0, clock.day - clock.until);
  const stage = clock.day < clock.until ? "active" : asleep < retention ? "sleep" : "deleted";
  const fee = asleep * 3;
  const total = Math.max(fee, minimum);
  return { stage, asleep, fee, total, extra: total - fee };
}

export function simulate(clock: Clock, action: Action, days = 0, minimum = 30): Clock {
  const { day, until, spent } = clock;
  const { stage, extra, total } = inspect(clock, minimum);
  if (stage === "deleted" || !Number.isSafeInteger(days) || days < 0) return clock;
  if (action === "wait") return { ...clock, day: Math.min(day + days, until + retention) };
  if (stage === "sleep") {
    return action === "revive" ? { day, until: day + 21 + extra, spent: spent + total } : clock;
  }
  if (action === "use") return { ...clock, until: Math.max(until, day + 21) };
  if (action === "extend") return { ...clock, until: until + days, spent: spent + days };
  return clock;
}
