# CreditTrail India — Market and competitor audit
**Research date:** 6 December 2026. **Evidence quality:** Desk research; no user interviews or invoices yet. Do not market this as the only tool doing these things.

## Why now
- Government PIB: 65.26 lakh rooftop solar beneficiary households as of 2 Nov 2026. This is a *potential user base*, not the number experiencing billing issues. Source: https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2335742&lang=2&reg=48
- MNRE/PIB 4 Aug 2026: >50 lakh beneficiary households, 34,219 registered vendors, 80+ DISCOMs integrated with the national PM Surya Ghar portal. The national portal covers adoption/subsidy workflows; it is not evidence that it provides independent month-to-month solar bill reconciliation. Source: https://www.pib.gov.in/PressReleasePage.aspx?PRID=2294208&lang=1&reg=48
- CEEW comparative study: state rules differ for metering, settlement cycle, rate, carry-forward and eligibility. A nationwide static formula would be misleading. Source: https://www.ceew.in/publications/how-indian-states-are-enabling-rooftop-solar-adoption-with-solar-policies-and-regulations
- Central 2021 Electricity consumer rules delegate net-metering/net-billing/net-feed-in details to state commissions. Source: https://upload.indiacode.nic.in/showfile?actid=AC_CEN_19_22_00001_200336_1517807317930&filename=electricity_%28rights_of_consumers%29_%28amendment%29_rules_2021.pdf&type=rule

## Direct competitors (public feature disclosures, not independently benchmarked)
| Product | Observed current offering | CreditTrail cannot claim | Candidate differentiation to **validate** |
| --- | --- | --- | --- |
| [INDEM Net Meter Check](https://indem.in/pages/net-meter-check) | No-signup net-meter check; generation/import/export, net billed units, city/month, appliances, simple bill settlement. | No other no-signup tool | Cross-month versioned ledger of reported carried credits with explicit source-confidence states and JSON case portability |
| [KikoBits Solar Electricity Bill Checker](https://kikobits.com/tools/solar-electricity-bill-checker/) | Local manual input calculator, net metering/net billing, previous carry, rates, fixed charges and optional actual bill. | First solar checker; first privacy-first calculator | Audit trail through consecutive periods, source-version provenance and refusal when unsupported |
| [BillTrends](https://billtrends.com/how-it-works) | 12-bill extraction across multiple DISCOM formats, trace-to-line evidence, tariff-aware optimization and monthly analytics. | First cross-bill analysis platform | Homeowner-first *solar carry-forward* investigation UX; user-reviewable figures and policy status explanation; **competitor overlap is substantial** |
| [BESCOM SRTPV portal](https://srtpv.bescom.org/SRTPV/home.jsp) | Official solar information, tariffs, regulation reference and calculators. | Exclusive source of tariff information | Independent consumer explanation with transparent, locally stored report; does not replace portal |
| [PM Surya Ghar national portal](https://www.pmsuryaghar.gov.in/) | Installation and subsidy journey plus DISCOM integrations. | First national rooftop solar software | Complementary *post-installation bill interpretation*, if user interviews verify the gap |

### What we must *not* claim
- That no one else reconciles several bills: BillTrends is a clear adjacent competitor with an overlap.
- That selecting a state makes results regulatory-certified: regulatory coverage is not yet nationwide.
- That 65.26 lakh people suffer credit losses: no data supports that.
- That a calculated difference is overbilling or grounds for refund: excluded.

## Job-to-be-done and first-use value
A household solar user wants to know: "Did the credit at the end of last month appear consistently in the next month, or what additional rule/line item explains it?" The user should try a fictional case without an account, see source and limitations, and export a JSON explanation within 90 seconds. For unknown jurisdictions the tool is clearly an **illustrative arithmetic preview**, not a verified bill judgment.

## Novelty hypotheses (NOT verified exclusive features)
1. **Credit continuity fingerprint:** show opening vs closing credit across up to 24 periods and classify missing reported values. Existing starter includes multi-month engine; a dedicated cross-period evidence drill-down is a next milestone.
2. **Rule provenance passport:** JSON profile and official source IDs with a review state and explicitly separate modes (implemented at registry level; production rule approval pending).
3. **Trust-by-refusal:** user sees 'Not verified for this region' when local rules have not been checked, instead of an invented tariff or false red banner (implemented).
4. **Self-custody JSON case file:** import/export audit workspace without login. Supports inspection and collaboration through user-controlled files (implemented).
5. **Dispute-ready factual questions:** generate a neutral draft asking the DISCOM to clarify figures without accusing anyone. *Planned*, not part of v0.2.
6. **Reproducible scenario replays:** provide a JSON case with a reference model version and reproduce the same result via CI tests. Basic test fixtures implemented; immutable report signatures planned.

## Competition and commercial risks
Competition is not low in the generic solar bill category. India-wide, source-verified residential credit reconciliation may be a narrower specialty, but desk research does not establish its uniqueness. High accuracy and up-to-date state rules are expensive. Individual homeowners may not pay monthly. Possible B2B customers: installers providing support, independent energy auditors, consumer associations. These are hypotheses—not confirmed paying users.

## Validation experiments (before investment / prize submission)
- Talk to 8–10 actual solar owners, 3 installers, and 1 billing specialist; use consent and anonymized information.
- Ask whether they can identify prior-month carry on their own bills, and whether existing tools answer that specific question.
- Obtain 3 anonymized monthly sequences and a domain-expert review; compare against actual official billing treatment.
- Record results and failures: never invent testimonials or demand metrics.

## Go / no-go gates
- **Go:** At least 3 target users finish a fictional audit unassisted, one independent expert approves a chosen rule profile, and 1 installer or association requests a pilot.
- **Pause:** The selected ruleset cannot be validated with sources or expert review, or existing products already solve the demonstrated workflow just as easily.
- **Fallback:** Keep the competition entry as an honest, countrywide *credit continuity workspace* with marked unverified arithmetic rather than pretending to certify bills.

## Sources, accessed 2026-12-06
- https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2335742&lang=2&reg=48
- https://www.pib.gov.in/PressReleasePage.aspx?PRID=2294208&lang=1&reg=48
- https://www.ceew.in/publications/how-indian-states-are-enabling-rooftop-solar-adoption-with-solar-policies-and-regulations
- https://indem.in/pages/net-meter-check
- https://kikobits.com/tools/solar-electricity-bill-checker/
- https://billtrends.com/how-it-works
- https://www.bescom.org/ (use the specific SRTPV URL above)
- https://wberc.gov.in/sites/default/files/Regulation%2081_0.pdf
