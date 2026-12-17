# Human Flourishing
## Economic, climate and environmental simulation requirements and evidence assurance standard

**Project:** A Better Place — Global Energy Transition Simulator  
**Version:** 1.0, proposed requirements baseline  
**Date:** December 17, 2026  
**Document owner:** Neil Ide (stakeholder); implementation ownership to be assigned  
**Companion:** Global Energy Transition Simulator — Application Specification v1.0  
**Status:** Requirements, not a validated model or a prediction.

---

## 1. Mission and non-negotiable principles

Extend the fifty-year energy simulation into an auditable, distribution-sensitive assessment of human prosperity, industrial capacity and environmental conditions from 2026 to 2076.

The application shall compare four principal energy pathways (nuclear-led vs solar/wind/battery-only crossed with synthetic fuel substitution vs maximum feasible electrification), plus a mixed-technology benchmark and a declared counterfactual. It shall show what each energy pathway means to households, workers, industry, governments, and the environment, instead of stopping at the price of a megawatt-hour.

**The tool shall be capable of contradicting its developer's preferred outcome.** No output, headline, chart, scenario default or undocumented equation may be tuned to favor a technology or policy. A project that meets the animation requirements but fails the evidence and validation requirements is not a publishable research product.

Human flourishing is multidimensional. The application shall report real household purchasing power, reliability and access to energy, employment, material living conditions, pollution, cumulative warming and climate risks together. It shall not silently collapse them into a subjective score or declare an optimized outcome “best for humanity.” If users choose welfare weights, show the individual quantities and the resulting sensitivity to those weights.

The core requirements in this document are normative: SHALL/MUST denotes a required implementation or publication gate; SHOULD denotes a recommended implementation; MAY is optional. Numeric test thresholds are initial engineering acceptance targets, not universal scientific accuracy guarantees; changes require a documented rationale and review before testing.

## 2. Boundaries and scenario controls

### 2.1 Common counterfactual

All pathways shall start from the same reconciled asset, household, industry, trade, population, income, carbon inventory and climate state. Use a 2026 start and 2076 end for the core run; model 50 annual transitions, with data years explicitly distinguished from scenario years.

Use a consistent service demand, climate-policy scope, reliability standard, monetary basis and geographic resolution. The base scenario is a conditional continuation of stated policies and technology trends, not a claim about what will actually happen. Show absolute quantities and differences from the same base scenario; both must be downloadable.

Exogenous assumptions such as fertility, migration policy, education, autonomous technology progress, monetary policy and non-energy emissions shall be shared across scenarios unless a documented mechanism or explicit sensitivity varies them. When a scenario has insufficient capacity or money to meet the service target, report unmet service, additional expenditure required or infeasibility; do not presume universal prosperity or fossil fallback.

The energy model shall pass annual and subannual delivered electricity, fuel, heat and service costs and quantities, asset construction and retirement, reliability, emissions by gas, regional land/water/material needs and capital deployment by sector. Its results are conditional on the inputs and cannot be treated as historical observations.

### 2.2 Accounting boundaries

- Geographic boundaries: production-based and consumption-based environmental ledgers; never add them together as if independent.
- Fiscal boundaries: resource cost, retail price, transfer/subsidy, taxes, network tariffs, debt service and distributional impact are separate accounts.
- Energy boundaries: fuel chemical energy and useful service must remain distinct; power prices and plant levelized costs must not be conflated.
- Emission boundaries: fossil extraction and use, land use, industrial processes, agriculture, upstream methane, embodied materials and qualified removals.
- Welfare boundaries: include reliability and unmet demand, not just price of the energy supplied. Show purchasing power and access separately.

Use constant 2026 USD for monetary comparison, local real currency for household views and PPP where suitable for cross-country welfare comparisons; do not apply PPP conversion to international commodity payments or exchange-rate-denominated construction costs without explanation.

## 3. Economic architecture: levels of sophistication

**Stage E1 — Physical and fiscal accounting.** Compute direct costs from measurable quantities; apply observed retail tariff structures and explicit future price scenarios. This is the minimum implementation.

**Stage E2 — Multi-sector price propagation.** Use official supply-use/input-output matrices and energy purchase/exposure vectors. Estimate fixed-coefficient supply chain cost impacts, with transparent pass-through sensitivity. Use regional trade-aware tables when assessing imports and exports. Do not claim E2 predicts GDP, wages, jobs, homelessness or long-run market equilibrium.

**Stage E3 — Dynamic sectoral and household model.** Include substitution, technology replacement, investment, productivity, labor frictions, trade and fiscal effects, calibrated against data. Use microsimulation of representative survey-weighted households. Explicitly distinguish endogenous mechanisms from scenario inputs.

**Stage E4 — Integrated dynamic economic and climate model.** Couple sectoral capacity, demand, labor, capital, prices, incomes, policy and climate damage/adaptation modules; use a consistent social accounting framework or a documented dynamic equilibrium model. Maintain the simpler models as cross-checks. Report disagreement between plausible model structures.

The application must display the active level and shall not output metrics whose required model stage has not passed the release gates.

## 4. Energy-to-economy propagation

### 4.1 Industrial input-output cost accounting

For industry i supplying industry j, let A(i,j) be purchases per unit of output at consistent base prices; energy input prices are modeled separately as e; v represents other costs and value-added. A fixed-coefficient price system can be written as:

```
p = A_nonenergy^T p + B_energy e + v
delta_p = inverse(I - A_nonenergy^T) (B_energy delta_e + delta_v)
```

A_nonenergy must exclude energy inputs already represented by B_energy. Define the matrix convention, normalization, energy price units, margins and imported inputs. Test that input coefficients are mathematically stable, the solution balances, and observed base prices can be reconstructed. Include taxes and subsidies explicitly. Do not equate a modeled production cost to consumer price without a documented transmission mechanism.

Use producer-price/pass-through estimates derived from sectoral evidence when feasible; allow asymmetry, lag and uncertainty. Fixed-coefficient results represent a conditional, first-order cost effect and can be especially weak for large fifty-year structural shifts. Rebuild technology-specific coefficients as production processes and fuel uses change. Constrain substitution by documented technical options and adoption timing.

Show direct and indirect contributions to changes in product cost, such as energy for fertilizer, grain, packaging and freight in a food basket. Use sector-level baskets where product-specific bills of materials are unavailable; never label an industry-average estimate as the exact price of a loaf, vehicle, house or medical procedure.

### 4.2 Industrial capacity and employment

Calculate sector margins with physical output, energy required, input costs, labor, amortization, export/import prices and taxes. Modeling production relocation requires relative costs, trade exposure, logistics, capital availability, utilization, policy, contractual commitments and adjustment costs.

Track:

- Value added, gross output and physical output by industry; gross output is not GDP.
- Productivity, real wages, working hours, industrial investment, imports, exports and job transitions.
- Energy-intensive sector cost per unit of useful product.
- Investment in energy, manufacturing, housing and other sectors; capacity retirement and stranded capital.
- Skilled labor and materials required by each transition pathway.
- Employment created by construction and operation versus displaced activities, with retraining and attainable redeployment.
- Reliability-related production losses only where duration and sector outage response are supported by evidence.

Do not multiply a price change by an unsupported jobs coefficient. Distinguish accounting of direct jobs from modeled net jobs and induced jobs. Account for labor market constraints and opportunity cost. No claim that an industry closes, a country deindustrializes or a person's job is lost follows mechanically from increased electricity prices.

### 4.3 Macro and fiscal accounting

Use national accounts consistent with a production/income/expenditure framework. GDP equals value added; intermediate purchases, energy investment and final fuel sales must not be double counted. Maintain capital vintages and distinguish depreciation, financial debt service, investment and consumption.

```
Capital(t+1) = Capital(t) + Investment(t) - Depreciation(t) - ExtraordinaryLoss(t)
RealGDP = sum(real sector value added)
HouseholdDisposableIncome = labor + capital income + transfers - direct taxes
```

Track annual capital requirements as a share of GDP and compare competing uses of resources. Infrastructure construction may generate output and employment while diverting scarce resources; neither benefit nor opportunity cost may be omitted. Track government taxes, transfers, subsidies, public spending, and debt service under explicit funding rules. Do not treat subsidies as free energy or all financing as real resource consumption.

Forecasts of productivity, wages and economic growth require calibrated elasticities and explicit growth assumptions, with scenarios and model-structure sensitivity. A static I-O table cannot translate a fifty-year energy price trajectory into GDP growth on its own.

## 5. Household microsimulation and personal experience

### 5.1 Population and profiles

Start with survey-weighted household records or validated synthetic micro-populations; use region, income decile, family size, age, housing tenure, dwelling type, heating/cooling equipment, employment sector, commuting, vehicle technology, distance and energy access. Do not use private identifiable records.

Representative cohorts include low-income renter, single-parent family, rural commuter, retired household, mid-income homeowner, high-income household and households with historically inadequate access to electricity. Do not cherry-pick representatives. In global runs use country-appropriate household surveys and purchasing-power measures. Where suitable microdata are unavailable, restrict to supported regional aggregates and mark missing distributional metrics.

### 5.2 Budget model

```
DirectEnergyCost = sum(quantity of energy service input * applicable retail tariff)
IndirectBasketCost = sum(quantity_j * consumer price_j), excluding bills already counted
AnnualEssentials = DirectEnergyCost + IndirectEssentialBasket + housing finance/rent
                   + essential equipment and mandatory costs not already counted
DisposableAfterEssentials = after-tax income - AnnualEssentials
EnergyBurden = home energy expenditure / gross household income
TransportBurden = transportation energy/appropriate total transport cost / income
LaborHoursForBasket = basket cost / applicable observed or modeled net hourly wage
```

Separate housing costs, durable purchases, debt payments, savings, transfers and taxes. Explicitly avoid counting amortized vehicle or building costs and full purchase expenditure in the same welfare sum. Calculate fixed-basket and adaptive-consumption indices separately; reduced consumption of heating or food caused by affordability is not cost savings at unchanged welfare.

Report housing energy burden separately from transport burden; state denominator and treatment of zero/nonpositive incomes. Measure ability to maintain a defined standard of living, not simply nominal wage levels. Energy-poor households with low actual energy use must not be classified as prosperous because their utility bills are small.

### 5.3 Household journey

Display four comparable outcomes for the same starting household profile, or four survey-weighted population distributions. Users may choose own household assumptions locally, without uploading personal identifying information. Direct price arithmetic may be shown instantly; forecast wage, inflation and employment inputs must be labeled according to their evidence.

Year-by-year metrics: monthly utility bill, fuel and commute cost, groceries and household essentials, rent/housing, major purchases, total cost of living, real disposable income, basis of employment income, discretionary cash, hours required to afford basket, heating/cooling adequacy and outages. Display distributional gaps by decile and household type.

An individual's future actual income, employment, health or housing status is not predicted. Show conditional illustrative household trajectories and uncertainty. If net income or prices are not calibrated, label those as hypothetical. Differences in costs at constant wages and differences including modeled wages are separate views.

## 6. Human flourishing metric registry

| Domain | Required measures | Minimum model/evidence |
|---|---|---|
| Reliable energy | Served demand, unserved energy, outage exposure, energy access, thermal comfort proxy | Dispatch/adequacy evidence and service access model |
| Household prosperity | Real income, essential basket costs, income remaining, housing and fuel burden, hours of labor | Survey weights, price/equipment model and income assumptions |
| Food | Basket affordability, fertilizer/input cost, agricultural production and food access | Agricultural input-output and appropriate technical/service model |
| Housing | Construction input costs, household shelter burden, modeled housing stock | Housing supply, financing and rent assumptions; not inferred from energy alone |
| Mobility | Cost per trip/km, commute expenses, service accessibility | Vehicle technology and travel profiles |
| Industry | Physical output, unit cost, value added, investment, capacity utilization | Sector model and trade/accounting checks |
| Employment | Hours, compensation, direct and net employment, transition risk | Calibrated labor model; no net claim from direct jobs alone |
| Public services | Government fiscal burden, infrastructure investment, operating cost | Explicit tax/spending/resource accounts |
| Health | Pollutant exposure, modeled attributable health burdens, climate health risk | Validated exposure-response and population baseline |
| Climate | Emissions, temperature, climate hazard and adaptation | Climate model and suitable impacts data |
| Environment | Water, land, materials, waste, pollution, biodiversity indicators | Technology and regional lifecycle/physical inventory |
| Equity | Outcomes by income, region, household type; energy access gaps | Representative survey/population data |

Homelessness, life expectancy, educational attainment, migration, conflict and political stability may be shown as historical contextual observations. They may be projected only with additional domain-specific evidence, a validated model, and explicit uncertainty. No unsupported downstream causal chain may be presented as a quantified prediction.

## 7. Global warming and climate projections

### 7.1 Full annual emissions ledger

Track separate mass flows of CO2, CH4, N2O and other material forcing agents, with carbon origin and sector/geography. Aerosols, ozone precursors and other climate drivers shall be represented through the selected climate model's supported emissions/forcing inputs. Record gas-specific masses; CO2-equivalent metrics use a declared assessment and time horizon but shall not be passed to a climate model as though all gases were CO2.

The emissions ledger includes legacy fossil electricity, remaining fossil petroleum production/combustion, natural gas/coal outside electricity, industry, agriculture, land use, upstream extraction and methane leakage, manufacturing, power plant construction and decommissioning, batteries/materials, transmission, carbon capture, fuel synthesis and fuel combustion. For lifecycle factors, document included stages and avoid overlapping process-based entries and lifecycle estimates.

Synthetic fuel combustion releases its carbon. Eligible atmospheric or biogenic carbon uptake is an offsetting flow at the time it occurs, subject to credible accounting and energy inputs; carbon utilization does not create permanent removal. Fossil-sourced captured CO2 used in fuel is not automatically neutral. Include temporary carbon inventories, non-CO2 emissions and reversal where relevant. Distinguish zero petroleum production, zero CO2 emissions and net-zero GHG.

Report annual gross emissions, removals, cumulative net fossil/land-use CO2, gas-specific GHG emissions and total CO2e. Reconcile physical carbon mass and units (GtC vs GtCO2). Independent data on historical emissions anchors the starting climate state.

### 7.2 Global temperature engine

Use an externally documented, peer-reviewed reduced-complexity climate emulator, such as FaIR, subject to verification of its exact release, calibration, equations, dependencies and license. Preserve spin-up from historical emissions and observed forcing/concentration, not a zero-temperature start in 2026. Drive every pathway with full global emissions/forcing trajectories, using common external drivers for sectors outside the model.

Required outputs:

- Global surface warming anomaly relative to 1850–1900, with documented mapping from the selected temperature dataset.
- Annual and decadal mean temperature trajectories; peak warming and year.
- Atmospheric CO2, methane and other supported concentrations, radiative forcing, cumulative emissions.
- Probability or conditional ensemble fraction of exceeding specified thresholds (e.g., 1.5, 2 and 3 degrees C), with explicit period and uncertainty assumptions.
- Warming differences relative to the common counterfactual.

Use externally calibrated parameter ensembles, including climate response and carbon-cycle uncertainty. Do not select model parameters to depict a preferred temperature outcome. Preserve spatial and temporal correlations in uncertainty draws across scenarios. Use the same climate parameter draw to compare alternative pathways, helping separate pathway effects from climate uncertainty.

A simplified cumulative-CO2 relationship may be included as an independent diagnostic:

```
Approximate CO2-driven warming change = TCRE * cumulative net CO2 emitted
```

Use documented units and assessment ranges. This is not a substitute for a gas-resolved climate emulator, particularly when methane, aerosols or negative emissions differ. Do not imply that elimination of fossil petroleum causes immediate stabilization or reversal of all warming, sea-level change, or climate impacts.

### 7.3 Regional hazards and adaptation

A global mean temperature does not uniquely determine a particular city's weather, exposure or damages. Regional projections require a suitable multi-model dataset or validated statistical downscaling/impact emulator, matched to the global warming/emissions pathways and clearly identified uncertainty.

Potential outputs include extreme heat days, heating/cooling demand, water availability, regional agricultural suitability and crop yield changes, flood/drought/coastal risks, sea-level rise and relevant extreme weather indicators. Use established climate-projection conventions and uncertainty across models; do not simulate an exact future hurricane or local weather sequence as a prediction.

For each impact calculate hazard, exposure and vulnerability separately; include population and asset exposure, adaptation costs, adaptation limits and residual damages. Sea-level response includes lag and components independent of annual surface temperature; use documented sea-level projections/response models where supported, not a linear conversion from temperature. Provide a long-run warning for impacts continuing beyond 2076; optional extension to 2100 or later must state post-2076 assumptions.

### 7.4 Climate-economic and health integration

Climate damage and adaptation costs must enter economic accounts through explicit causal channels: heat-related labor productivity, agriculture, building cooling, water supply, infrastructure risk, health, disaster recovery and insurance. Calibrated reduced-form damage functions may be included only as separate sensitivity models with limitations and plausible ranges, not as universal facts. Do not add an aggregate GDP damage function and itemized sector damages unless overlap is removed. Regional adaptation investment can itself alter household well-being and energy demand.

Where impacts are too uncertain or missing, report environmental indicators without inventing monetary damages. Show physical environmental outcomes separately from monetized benefits. Any social cost of carbon, value of statistical life, discounting or equity weighting is a user-visible ethical/economic assumption; it is not a physical observation.

## 8. Environmental footprint and externalities

Include lifecycle and regional indicators for all supply pathways, including mixed and fossil cases:

- Annual and cumulative lifecycle GHG emissions.
- SO2, NOx, PM2.5, ozone precursors and applicable toxic emissions.
- Air pollution exposure and modeled attributable health impacts, with a documented source-receptor or dispersion and exposure-response model.
- Land occupation versus directly disturbed footprint, habitat fragmentation and relevant biodiversity indicators where data support them.
- Water withdrawals versus consumption, source, scarcity and thermal discharge.
- Mining quantities, material supply constraints, waste and recycling by material.
- Nuclear waste, routine emissions, occupational/environmental safety and accident risk using appropriate evidence and clearly comparable denominators; do not assert zero risk.
- Battery and renewable material/manufacturing waste, replacement and end-of-life treatment.
- Fossil extraction and transport impacts, spills, methane leakage and associated externalities.

Use comparable lifecycle boundaries, location-aware factors and delivered energy/service denominators. Pollution/health responses may use EPA COBRA or comparable documented tools in their validated geography. A US-calibrated source-receptor matrix shall not be applied unchanged worldwide. Do not treat annual deaths inferred from a generic global per-TWh coefficient as exact local outcomes.

## 9. HARD data-quality requirements (enforceable)

### 9.1 Evidence tiers and allowed uses

| Tier | Evidence | Allowed use |
|---|---|---|
| A | Versioned official statistical datasets, audited source records, reproducible physical measurements | Baseline calibration/validation subject to quality checks |
| B | Peer-reviewed reproducible studies, harmonized research databases with documented methodology and uncertainty | Calibration, model parameters, validation if independent |
| C | Documented technical estimates, engineering calculations, vendor/project records or projections with known boundaries | Conditional assumptions, bounded sensitivities; corroboration required for material claims |
| D | User assumptions, aspirational cost targets, expert judgment without independently verifiable data | Explicit hypothetical runs only |
| X | Untraceable claims, generated numbers, anonymous assertions, unverifiable secondary summaries, mismatched data | Rejected as evidence; no publication-grade input |

Tier is not a guarantee of truth or independence. Government, industry, advocacy and academic sources all undergo the same method and conflict-of-interest checks. AI-generated content is not evidence; AI may assist locating, extracting or checking a source only when the original source and calculation are verified. No citation laundering through search snippets, news summaries or repeated articles derived from one original source.

### 9.2 Required provenance schema

Every numerical input SHALL carry: stable datum ID, source ID, exact dataset/edition/table/series/row or document page, URL/DOI, retrieval date, observation period, original value/unit, harmonized value/unit, price year, geography, denominator, boundary, measured/estimated/projected status, method, uncertainty or explicitly unknown flag, license/access restrictions, funding/conflict disclosure when relevant, data transformation version, checksum or archived artifact ID, and source quality tier.

Store immutable raw data, normalized tables, transformation logs and dataset manifests. If licensing prohibits redistributing raw data, preserve legally permitted metadata, hashes and fetch scripts; never present the result as fully independently reproducible if essential inputs remain inaccessible.

No manual spreadsheet value or special-case coefficient may bypass the registry. Every model parameter used by any published output must be queryable through the application.

### 9.3 Minimum admission tests

Reject input on any of the following:

- Missing mandatory provenance, units, scope or definition.
- Incompatible denominators or unresolvable currency/price years.
- Duplicate keys or contradictory series lacking a documented reconciliation.
- Out-of-range physical quantities, invalid regional/time scope or broken transformations.
- Required data used beyond its validated applicability without an explicit extrapolation label and uncertainty.
- Untraceable values or fabricated missing records.
- Material licensing restrictions preventing lawful use.

Missing data cannot silently become zero. Imputation, aggregation and proxy assumptions must be explicit, with evidence, method and uncertainty. For headline metrics, compute coverage of observed/calibrated versus proxy inputs by relevant quantity (spending, generation, emissions, modeled population). Default publication gate: at least 95% of weighted relevant baseline coverage with A/B evidence and no material unsupported residual; if residual exceeds 5%, label the metric screening/illustrative and block policy-grade claims. This proposed threshold may be tightened by metric. A 1% unsupported input that determines the outcome is material regardless of its size.

### 9.4 Evidence for causal relationships

Historical association is not causation. Any modeled causal elasticity, pass-through, damage coefficient or behavioral relationship must include empirical or physical basis, relevant population/period, identification method, confidence interval where reported, limitations and plausible alternatives. If a relationship cannot be supported, expose it as an adjustable hypothesis or omit the output.

Independent corroboration is required for high-leverage calibrated assumptions where feasible. Sources sharing underlying data are not independent. Contradictory credible evidence shall be represented as alternative model structures or ranges, not discarded to obtain a preferred answer.

## 10. Candidate source register and acquisition plan

The following source families have relevant public documentation. Exact editions, downloadable bytes, access restrictions, suitability and reconciliation must be verified before use. No dataset is claimed ingested by this requirements document.

| Inputs | Candidate source and entry point |
|---|---|
| US supply-use and interindustry costs | BEA Input-Output Accounts — https://www.bea.gov/data/industries/input-output-accounts |
| Global trade, interindustry flows | OECD ICIO — https://www.oecd.org/en/data/datasets/inter-country-input-output-tables.html |
| Energy/material/environmental supply chains | EXIOBASE — https://exiobase.eu/about-exiobase/ |
| Household consumption and income | BLS Consumer Expenditure Survey public-use microdata — https://www.bls.gov/cex/pumd.htm |
| Household physical energy quantities | EIA RECS — https://www.eia.gov/consumption/residential/ |
| Income/poverty distributions | World Bank Poverty and Inequality Platform — https://pip.worldbank.org/about |
| National GDP, trade, labor | BEA, BLS, World Bank WDI, ILOSTAT, national statistical agencies |
| National and global carbon flows | Global Carbon Project — https://globalcarbonbudget.org/archive/ |
| Temperature observations | NASA GISTEMP — https://data.giss.nasa.gov/gistemp/ ; independent temperature records for cross-check |
| Climate physical science, response ranges | IPCC AR6 WG I — https://www.ipcc.ch/report/ar6/wg1/ |
| Climate impacts, adaptation | IPCC AR6 WG II — https://www.ipcc.ch/report/ar6/wg2/ ; suitable underlying published datasets |
| Climate emulator candidate | FaIR — https://cjsmith.eu/projects/fair/ ; evaluate peer-reviewed model, calibration and exact code release |
| Regional climate projections | CMIP6/ScenarioMIP, IPCC Interactive Atlas, appropriate validated regional datasets |
| Air quality and health screening | US EPA COBRA — https://www.epa.gov/cobra/how-does-cobra-work |
| Population and demographic data | UN World Population Prospects and national surveys |
| Engineering inputs | Energy simulator's existing asset, resource, cost and fuel catalog; source every assumption |

Ingestion workflow: inventory → verify source → freeze dataset and hashes → normalize → reconcile → independent review → register version → publish quality report. For household microdata, apply survey weights, uncertainty and disclosure rules; avoid revealing individual respondents or combining datasets to reconstruct identifiers.

## 11. Validation, backtesting and numerical release gates

Register calibration periods, holdout periods, metrics, performance thresholds and model variants **before** viewing holdout results. Keep calibration and validation datasets separate by time, geography or underlying source wherever feasible. A holdout must not be repeatedly tuned against; after model changes, use another independent test or label it no longer untouched.

Historical cases may include oil shocks, commodity price cycles, changes in European energy costs, California or German grid transitions, industrial development and climate-history replay. These are complex natural experiments, not proof of one cause. Control for weather, economic cycles, supply disruptions, exchange rates, policy, trade and non-energy changes where supported.

### 11.1 Mandatory engineering/financial tests

| Gate | Initial acceptance target |
|---|---|
| Energy balance | Hourly/annual residual within 0.01% of throughput or documented tighter numerical tolerance; zero material unexplained energy |
| Carbon mass balance | Within 0.01% of modeled carbon throughput; zero unexplained removals or duplicate credits |
| Currency/unit tests | 100% dimensional and conversion tests pass; no invalid input accepted |
| Capital and finance reconciliation | Project cashflow and asset ledger agree within 0.01%; no investment double count |
| Economic base-year accounting | Supply/use, value added and expenditure reconcile within 0.1% after explicit balancing; report original discrepancies |
| Historical base-year quantity reconstruction | Key totals match independent baseline observations within stated source uncertainty or within 1% where appropriate; justify deviations |
| Household calibration | Weighted household budget and income aggregates reproduce selected source targets within survey uncertainty, or proposed 2% tolerance if reasonable; subgroup coverage disclosed |
| Price propagation | Analytic one-sector and multi-sector tests, zero-shock and doubling tests, non-overlapping energy input boundary |
| Climate emulator | Exact regression against frozen reference inputs/outputs within documented numerical tolerance; correct units, spin-up and forcing response |
| Reproducibility | Same inputs, code, seed, solver and tolerances reproduce all headline metrics within specified tolerances |
| Rendering | Every displayed number matches the immutable results dataset within stated rounding; zero unlabeled assumptions or hidden infeasibility |

Absolute tolerances for near-zero denominators shall be separately defined. These engineering checks do not establish real-world predictive accuracy.

### 11.2 Predictive and hindcast evaluation

For every forecast-capable module, publish target, independent comparator, sample size, measurement uncertainty, MAE/RMSE or relevant scale-normalized errors, bias, interval coverage and benchmark comparison. Evaluate errors by horizon, region, sector and income decile; avoid hiding worst-performing subgroups in averages.

Proposed defaults for eligible short-term forecasts, to be finalized before training:

- Must outperform a declared naive/persistence or trend benchmark on the preregistered principal error measure, or disclose failure and remain screening-only.
- Test one-, five- and where data support ten-year historical horizons. Do not advertise accuracy beyond validated horizons.
- For probabilistic predictions, a nominal 90% interval should have roughly 80–95% empirical holdout coverage where sample size supports assessment; report statistical uncertainty and sharpness.
- No material systematic bias on the primary metric or key demographic cohorts; define materiality before testing.
- Backtest climate model over historical periods with observed forcings, and compare response to shared future emissions scenarios against independent published projections. Allow observed internal variability and structural uncertainty rather than fitting each year's temperature anomaly.
- Fifty-year projections are scenario analyses, not forecasts with empirically proven fifty-year accuracy. Never describe a 90% model interval as a true real-world probability unless the statistical and model assumptions justify it.

If no meaningful historical benchmark exists (new technology, unprecedented buildout, novel end-use transition), test mechanics and sensitivities rather than claim validated prediction.

## 12. Uncertainty and robustness

Classify uncertainty as measurement, parameter, structural, policy, technology, deployment, weather, climate response and residual. Encode correlations between parameters and regions where justified. Use consistent uncertainty draws across paired scenarios and publish model versions and seeds.

Use Monte Carlo/Latin hypercube or other justified methods with convergence checks; where probability distributions lack support, use bounded scenario ranges rather than invent probability weights. Publish median, appropriate quantiles, sensitivity ranking, break-even conditions and where results reverse. Report uncertainty of differences, not merely separate error bars.

Run matched nuclear and renewable cost, construction, storage, demand, financing, technology learning and equipment-lifetime sensitivities; include pessimistic and optimistic cases for each. Run alternative carbon capture and synthesis efficiencies, flexible fuel production, end-use efficiency, grid transmission and climate adaptation assumptions. Quality-gate regions and years explicitly rather than dropping difficult observations.

If scenario rankings change under plausible assumptions, the headline shall say the ranking is conditional. No single index, selected point estimate, best-case run or worst-case comparison may be used to imply a robust conclusion.

## 13. Anti-propaganda release controls and governance

### 13.1 Publication states

- **DRAFT:** Incomplete or unverified data, debugging and exploratory runs; internal only by default.
- **ILLUSTRATIVE:** Reproducible arithmetic with disclosed assumptions; educational, no claim of validated forecast.
- **SCREENING:** Verified baseline and consistent ledgers, uncertainty/limitations; no unsupported causal or local social forecast.
- **VALIDATED FOR DEFINED USE:** Requisite modules pass predefined tests and external/independent review for specified metrics, geographic scope and horizon. Does not imply certainty or universal policy correctness.
- **REJECTED/INFEASIBLE:** Technical, evidence or scenario constraints failed; no unlabeled public comparison.

Release state is calculated from test evidence, not a user-selectable badge. The least-supported prerequisite governs each dependent metric. A dashboard can mix metric quality levels only with prominent visible labels; a headline cannot exceed its evidence state.

### 13.2 Fail-closed policy

Block publication of unsupported metrics if provenance missing, source scope invalid, balances fail, common scenario inputs diverge without disclosure, data coverage or calibration below threshold, required uncertainties absent, required review missing, or modeled services/reliability constraints fail without clear labeling.

Public educational exports of illustrative/infeasible runs may be allowed only with persistent watermark, summary of limitations and linked run manifest. No override may strip evidence or feasibility status. Users can revise assumptions or rerun, never simply declare a failed test passed.

### 13.3 Audit and verification

- Maintain a versioned assumption/revision registry, test suite and public model documentation.
- Save run manifest, source hashes, dependency and solver versions, code revision, configuration, seed, validation report and output hashes.
- Allow independent analysts to replicate supported headline calculations without trusting the animation.
- Record developer conflicts of interest and review history.
- Require review of new high-leverage model structures or parameter changes before upgrading publication status.
- Publish corrections and retain superseded manifests with dates and reasons; no silent revision of historical comparisons.
- Show source references and calculation trail for each user-facing metric; archive legal metadata for closed sources.
- Distinguish hypothesis, measurement, estimate, forecast and policy preference in prose.

## 14. Software implementation and verification architecture

Extend the energy simulator with:

1. Evidence catalog and ingestion/validation service.
2. Multi-regional price and industry engine.
3. Household cohort/microsimulation engine.
4. Dynamic macro/labor/fiscal engine.
5. Gas-resolved emissions inventory and climate emulator.
6. Regional environmental, exposure and adaptation module.
7. Uncertainty/scenario manager and diagnostics.
8. Independent-quality gate service with immutable audit log.
9. Visualization/export service that consumes only validated result objects and their quality flags.

Suggested structures:

```
datum(id, value, units, geography, observation_period, method, source_id,
      evidence_tier, uncertainty, checksum, transformations)
metric_definition(id, equation_version, units, boundaries, dependencies,
                  minimum_model_stage, quality_rules)
result(run_id, scenario_id, region, cohort, year, metric_id,
       value, interval, quality_state, lineage_ids)
validation(run_id, module, test_id, preregistration_id,
           expected_criterion, actual_result, status, reviewer)
run_manifest(id, config_hash, data_hashes, model_revision, dependency_versions,
             seed, solver, quality_summary, result_hash)
```

Use typed schemas, automatic unit conversions, reproducible builds, numerical unit tests and integration CI. Never allow frontend or AI-generated narrative to calculate unsupported figures or replace registered model outputs. Narrative templates may summarize data but must use actual values, quality labels and robustness checks. Source ingestion is a separate controlled process; users' editable parameters are registered as scenario assumptions and cannot masquerade as dataset observations.

Operational requirements: role-based reviewer approval, structured reasons for blocked exports, immutable audit traces, deterministic report generation, version rollback, safe handling of licensed datasets and privacy-preserving household data. Compute sizing depends on regional resolution, weather years and ensemble count; benchmark before choosing hardware. Economic arithmetic MVP shall run locally or in a small job worker; detailed chronological dispatch and large ensemble jobs use batch workers, caching and parallel execution as needed.

## 15. Visual storytelling requirements

Add a synchronized human-flourishing and climate layer to the 2026–2076 animation. It must remain legible on mobile and work without sound.

- Start with the same household, service demand, industrial and environmental baseline for all four futures.
- Four scenario panels show delivered electricity price, fuel price, annual household essentials, purchasing power, industrial output and cumulative emissions, rotating metrics as needed for readability.
- Show separate climate panel: temperature relative to preindustrial baseline, range, annual/cumulative emissions and warming difference from counterfactual. Do not depict dramatic local disaster imagery as a forecast.
- Highlight who bears costs: income deciles, rural/urban, renters/homeowners, industrial workers and regions with limited energy access.
- Show household purchasing power including fixed-wage price effects and, separately, modeled income effects.
- Where outcomes are not robust, display “ranking changes under plausible assumptions” and show break-even or sensitivity.
- Show reliability and target achievement next to comparative costs; a low-cost infeasible system never receives a winning label.
- Comparable panels share scale, units, currency basis, date range and baselines. No selective y-axis truncation or speed changes implying unsupported trends.
- Persistent assumptions/quality mark and short run ID; downloadable audit, sources, equations, scenario JSON and results.
- Never visually age actual people or represent individual future health or livelihood as known. Use illustrative avatars and clearly labeled conditional scenarios.

The closing comparison shall include economic and environmental outcomes together. Avoid false choices between prosperity and environmental protection; present the actual modeled trade-offs.

## 16. Implementation plan and definition of done

**Phase HF1 — Evidence foundation and US direct household model:** Build immutable catalog, obtain official energy tariffs and consumption/household microdata, reconcile and test weighted budgets, user-facing household price calculator. No dynamic economic forecast.

**Phase HF2 — Sectoral price and global trade accounting:** Obtain BEA/OECD/EXIOBASE inputs, construct energy exposure and pass-through model, reconcile base prices/flows, test historical price shocks, disclose data coverage.

**Phase HF3 — Climate and environmental physical accounting:** Implement full emissions/carbon ledger, vetted climate emulator and reference tests, lifecycle inputs, uncertainty and physically grounded temperature projection. Climate module can develop in parallel with HF2; publish only supported metrics.

**Phase HF4 — Dynamic structural economics and distribution:** Implement investment, capital, labor, trade, substitution, equipment turnover, tax/transfer accounts and cohort projections. Preregister benchmarks. Model uncertainty and identify outcomes with weak evidence.

**Phase HF5 — Regional impacts, adaptation and health:** Add suitably calibrated sectoral climate impacts, regional hazard and exposure, air pollution and health accounting. Separate physical from monetized impacts. No requirement to fabricate data for every region.

**Phase HF6 — Coupling, robustness and release:** Integrate energy pathway results with all approved downstream modules, validate feedback loops, run matched sensitivity grid, generate audit reports and gated interactive dashboard/animation; commission independent review.

Definition of done: a user can inspect a personal or representative household under competing energy futures, see the resulting physical energy system, real economic costs, distributional outcomes, climate and environmental repercussions, and reproduce every headline metric from frozen source data and transparent equations. Unsupported claims must be visibly absent or labeled conditional; a preferred pathway is not assigned by the developer.

---

**Core mandate:** Reduce environmental harm while improving human opportunity. Measure both rigorously. A model that is incapable of disproving its authors is not an acceptable scientific or engineering instrument.
