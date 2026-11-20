# Route-based 2026 planning estimates

This is an internal estimate sheet for fourteen website programmes. It does not change the live tour records and the amounts are not approved for publication.

## Calculation

- The input is the supplier `Cost per person (KGS)` from the 2026 route/horse-trek documents named in the CSV.
- Where the source itinerary duration differs from the website route, the input cost is multiplied by `cost_scale_factor` (website days divided by source days). This is only a rough proration; vehicle, guide and horse costs may be fixed, so shorter routes can be understated.
- A 30% markup is applied: `estimated selling amount = supplier cost × duration factor × 1.30 ÷ 87.4478`.
- Results are rounded to the nearest USD 25. The conversion uses the National Bank of the Kyrgyz Republic official rate for 7 Nov 2026: USD 1 = KGS 87.4478 ([NBKR daily rates](https://www.nbkr.kg/getservice.jsp?lang=ENG)).
- Group columns show only sizes 1, 2, 4, 8 and 12. Source costs at these sizes were used directly; no interpolation between group sizes was made.

## Limits

The 30% is a markup (price = cost × 1.30), not a 30% gross margin. The source cost tables are current-year supplier estimates, but only the source route, not every website itinerary, was priced exactly. Entries marked low confidence use a nearby route/category proxy. The Ala-Kul mountaineering amount is a lower bound because no technical climbing supplement is included. The Chon-Kemin hiking row does not add an uncertain pack-horse count. These prices are not forecasts for 2027; no 2027 supplier cost sheet was found. Re-cost fixed transport, guide/assistant ratios, meals, accommodation, horse/porter loads, park/permit fees, insurance and technical gear before approval.

## Source documents

All relative paths below are under `/Users/tosyak/Downloads/Tours_general_new/`:

- `Hiking/Daniyar_Alymbekov_2026/Aksuu traverse(transverse) 9 days 1-20pax 2026.docx`
- `Hiking/Daniyar_Alymbekov_2026/Bozuchuk -Ala-Kol Lake 5 days horse riding 1-15 pax 2026.docx`
- `Hiking/Daniyar_Alymbekov_2026/Turgen -Karakol via Ala-Kol lake 6d. 1-20pax 2026.docx`
- `Hiking/Daniyar_Alymbekov_2026/Karakol-Arashan with peak Karakol 4 days 1-20pax 2026..docx`
- `Hiking/Daniyar_Alymbekov_2026/Jergez-Ala-Kol lake-Karakol gorge 5 days 1-20pax 2026.docx`
- `Hiking/Daniyar_Alymbekov_2026/3 days Karakol-Arashan(Sirota, Keldike)1-20pax 2026.docx`

The 30% markup matches the convention used in many of the cost workbooks, but an operator should confirm margin, fixed-cost allocation and whether the supplier totals are fully inclusive for each programme.
