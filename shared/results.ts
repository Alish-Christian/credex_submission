export function resultAction(monthlySavings:number):'efficient'|'meterline'|'report' {
  if (monthlySavings < 50) return 'efficient';
  if (monthlySavings > 1000) return 'meterline';
  return 'report';
}

export function clearInference<T extends string>(inferred:readonly T[] | undefined, edited:T):T[] | undefined {
  return inferred?.filter(field=>field!==edited);
}
