> **LEGACY v0.1 document:** This file describes the earlier West Bengal-oriented starter. For India-wide v0.2 use `README.md`, `docs/architecture/HLD.md`, `docs/product/PRD.md`, and `docs/DELIVERY_PLAN_DEC_2026.md`.

# Regulatory and Data Notes

**Primary source:** [West Bengal Electricity Regulatory Commission, 81/WBERC, 31 July 2025](https://wberc.gov.in/sites/default/files/Regulation%2081_0.pdf).

## Confirmed narrow rules from official primary text
- Section 14(3): net metering lists reported generation, imports, exports, credits brought forward, amount subject to tariff, and carried-forward exports. For supported simple monthly examples, credits are **kWh**.
- Section 14(4): Time-of-Day has special block allocation. **Unsupported** by this prototype.
- Section 14(5): accumulated net-metering credit reset at beginning of each financial year.
- Section 14(6): fixed/demand charges and other charges remain payable, so a kWh result is **not** an expected rupee bill.
- Section 16(3): net billing applies retail tariff to imports and feed-in tariff to exports. Carried credit is **INR**.
- Section 16(4): net-billing credit reset at end of financial year.
- Section 16(5): fixed/demand charges, levies and other charges can still apply.
- Annexure 2 (Gazette p.15): illustrative net-metering formula.
- Annexure 3 (Gazette p.17): illustrative net-billing formula.

## Before using with a real consumer
1. Verify that the regulation applies to the consumer's agreement and installation date.
2. Verify mode: net metering vs net billing vs gross metering. Never guess.
3. Verify the utility and tariff order. Retail rate in the starter is **fictional** and not an official WBSEDCL tariff.
4. Verify actual reading period crosses April; this prototype assumes monthly calendar labels.
5. Validate time-block tariffs, slabs, feed-in rate, taxes, minimum bill, fixed charge, arrears, adjustment and waivers.
6. Verify any WBERC amendments / orders issued after 31 July 2025.
7. An apparent mismatch must be communicated only as a **difference worth investigating**.

## First public demo
Use only the provided synthetic Jan–Apr 2026 net-metering fixture and Aug–Sep 2026 net-billing fixture. Explain that the reported February credit in the net-metering example was intentionally changed to create a visible discrepancy.
