# Cable supply catalogue

108 cut-length options: 10 flat wiring cable variants (including 3-core & earth), 24 H07RN-F variants and 74 SWA variants. 66 have benchmark prices; the remaining 42 use a price enquiry and cannot be added as zero-cost goods.

Prices were retrieved from Quickbit on 5 December 2026. Category sources and supplier SKUs are retained per variant. Per-metre prices are used directly; coil/drum prices are not treated as metre prices.

Selling price = Quickbit VAT-inclusive per-metre benchmark / 0.95, rounded up to a whole penny. This provides at least a 5% gross margin on that benchmark, subject to penny rounding. It is not a 5% markup. No further VAT is added by the existing project calculator. Confirm actual procurement costs before accepting orders.

The browser-visible selectors show generic cable specifications. The quotation retains Quickbit specifications/source and, where matched by cable type, core count and conductor size, a Rexel purchasing reference. Rexel images were located in the signed-in account; range illustrations are labelled when an exact match was not available. Core identification must be checked on purchase.

The three category photos supplied by Marc are converted copies in JPEG format. Source uploads are unchanged.

Whole-metre cut lengths: 1–500 m per length, 1–100 lengths per line. Each line preserves its separate cut lengths. Local drop-off in the Ellesmere Port area is free; UK delivery adds £5 once per cable order. The 1–2 working day delivery estimate is subject to stock and confirmation. No drum stock has been assumed or ordered.

The load slider runs from 0 to 30,000 W in 500 W steps. It estimates current only:

- Single phase: I = P / (230 × power factor).
- Balanced three phase: I = P / (sqrt(3) × 400 × power factor).

P is electrical input watts, not motor shaft output. Power factor defaults to 1. Derating, cable ampacity selection, voltage drop, starting currents and circuit protection are not implemented or implied. Formula reference: https://www.electrical-installation.org/enwiki/Definition_of_reactive_power

Catalogue maintenance: edit the matching fields in `cable-catalogue.json`, regenerate the exported array in `cable-catalogue.js`, then copy both to `dist/`. The browser imports the JavaScript catalogue. Refresh version query strings when publishing changed prices.

## Installation guidance added in v95

The selector now shows application, installation and preference notes for each range. Garden conduit is expressed as Juswrk’s installation preference, not as a universal manufacturer requirement. H07RN-F fixed outdoor use and chemical resistance must be verified for the supplied grade. Protected outdoor Twin & Earth is conditional on product suitability and conditions; conduit is not a blanket approval for wet or buried use. SWA direct burial is described for suitable cable in free-draining soil with site-specific installation design.

Technical references reviewed 5 December 2026:

- https://www.elandcables.com/cables/twin-and-earth-624y-624b
- https://www.elandcables.com/cables/lv-armoured-xlpe-swa-awa-pvc-lszh-cables
- https://www.elandcables.com/the-cable-lab/faqs/faq-what-makes-electrical-cables-suitable-for-outdoor-use
- https://www.nexans.co.uk/en/products/Indoor-Energy-Cables/Wires-and-Cables--under-1kV/TITANEX%C2%AE-H5023/product~10055522~.html

## Supply and installation added in v96

Cable service defaults to supply only. Supply & install attaches the measured routing sections and one selected termination package to each cable length. Prices are JB to JB £35, JB to RCBO £55, supply to isolator £260, and supply to fused isolator £310, per cable run. JB means junction box.

Each installation section uses the existing data.routes matrix rate. The selected routing is priced per run and multiplied by the number of identical cable lengths; it is not copied into the separate general project routes. Cable supply, cable routing and termination appear as separate priced quotation/PDF lines. Delivery is charged once per cable order. Installation travel uses the existing selected travel area. Different routes/terminations should be separate cable entries.

Route lengths must be positive. Cable quantity and installation route lengths are entered independently; an extra metre for terminations/wall passes is advisory. Existing-cabling mode is excluded for installation of new cable. SWA-specific cleating and excavation methods are offered only for SWA cable. Final device/connection specification, installation availability and cable/circuit suitability are confirmed before work; these packages do not imply automatic approval of any cable size or current rating.

Example checked: two 12 m lengths of 2.5 mm² Twin & Earth, each with 10 m surface-clipped routing and JB-to-RCBO termination, local delivery/travel: £34.56 + £200 + £110 = £344.56. Tests also cover all four terminations, repeated/split routes, legacy supply-only projects, rejection of invalid/overlength routes, saved state and quotation totals.

## Length allowance changed in v97

Removed the cable-order-length versus route-total restriction, and the outdoor rule requiring routes to exceed the supply distance by more than 1 metre. The extra-metre allowance is now a reminder. Normal positive quantity, method and termination checks remain.
