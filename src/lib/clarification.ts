import type { AuditResult } from './reconcile.ts';

/** Draft factual questions. Never represents a mismatch as proof of overbilling. */
export function buildClarificationQuestions(result: AuditResult, provider: string, regionName: string): string[] {
  const questions: string[] = [
    `Please confirm the metering arrangement and settlement rules applicable to my rooftop-solar connection in ${regionName}.`,
    `Please identify the opening and closing solar credit on each billing period, including adjustments and any annual settlement.`,
  ];
  if (result.rows.some(row => row.status === 'difference')) {
    for (const row of result.rows.filter(r => r.status === 'difference').slice(0, 5)) {
      const units = row.creditUnit === 'INR' ? 'INR' : 'kWh';
      questions.push(`For ${row.month}, please clarify the ${units} closing-credit figure shown on the bill and any adjustments or settlement entries not included in this simplified calculation.`);
    }
  } else {
    questions.push('Please explain any fixed, minimum, time-block or other charges that are excluded from a simple energy-credit calculation.');
  }
  if (result.kind === 'unsupported') questions.push('Please provide the relevant tariff order, meter-reading schedule, and credit settlement procedure needed to interpret my bill.');
  return questions;
}

export function makeClarificationDraft(result: AuditResult, provider: string, regionName: string): string {
  const safe = (input: string) => input.replace(/[\r\n<>]/g, ' ').slice(0, 90);
  const questions = buildClarificationQuestions(result, provider, regionName);
  return [`Subject: Request for clarification of rooftop solar billing credits`, '',
    `To: ${safe(provider) || 'Electricity provider'} customer support`,
    `Location: ${safe(regionName)}`, '',
    `I would like to understand how the solar credits in my bills were accounted for. This is an enquiry, not an allegation of overbilling.`, '',
    ...questions.map((question, index) => `${index + 1}. ${question}`), '',
    `The associated CreditTrail result uses an illustrative model and is not an official electricity audit.`,
    `I will provide relevant billing references separately through your official channel.`, '',
    `Regards,`, `Consumer`].join('\n');
}
