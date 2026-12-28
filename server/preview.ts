export function reportPreviewSvg(annualSavings:number) {
  const amount = '$'+Math.round(annualSavings).toLocaleString('en-US');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#12372a"/><g fill="#fff" font-family="sans-serif"><text x="80" y="200" font-size="48">Potential LLM savings per year</text><text x="80" y="390" font-size="150" font-weight="bold">${amount}</text><text x="80" y="540" font-size="40">Tokentrim</text></g></svg>`;
}
