# Global Energy Transition Simulator
## Software, engineering and visualization requirements specification

**Version:** 1.0 — requirements baseline  
**Date:** December 17, 2026  
**Project:** A Better Place — Global Energy Futures  
**Primary stakeholder:** Neil Ide  
**Status:** Proposed implementation specification; no simulation results are asserted.

---

## 1. Executive purpose

Develop a transparent, reproducible computational application that simulates the global energy economy over a fifty-year transition (2026–2076) and compares the physical, economic, environmental and industrial consequences of competing decarbonization pathways.

The application shall answer a system-level question: **What is required to replace fossil carbon while increasing reliable energy availability, maintaining industrial capability and minimizing the economic burden on society?**

It shall not assume that a low cost of individual generating assets translates into a low cost of a complete energy system. It shall not assume that all existing fuel-consuming equipment must be replaced, or that synthetic fuels are inherently cheaper than electrification. Rather, it shall quantify the competing options under consistent accounting, common service demands and explicit constraints.

The application has two primary products:

1. An interactive engineering simulator, with adjustable assumptions, scenario comparisons and inspectable numerical outputs.
2. A data-driven, synchronously animated visualization for communicating fifty years of transition in approximately 60–120 seconds, including electricity cost, emissions, capacity and capital deployment.

The simulator is a decision-support and educational model, not a forecast of actual political behavior, an investment recommendation, or a validated design for a specific generating station.

### 1.1 Core research questions

- How much generating capacity, storage, fuel synthesis and end-use conversion infrastructure is required in each pathway?
- How quickly can those assets realistically be constructed and commissioned?
- What annual and cumulative capital does each pathway consume?
- What does reliable delivered electricity cost over time?
- What does synthetic petroleum cost per barrel of oil equivalent and per unit of usable energy?
- How much fossil carbon is displaced, when, and with what cumulative emissions?
- What existing industrial infrastructure is preserved versus replaced?
- Under what technological, financial and deployment conditions do different pathways become economically preferable?
- Can each pathway meet a specified reliability, energy-service and emissions target without hidden reliance on fossil backup?
- How do industrial expansion, asset retirements, storage replacement and demand growth alter the result?

### 1.2 Scope and exclusions

The initial model covers global electricity, petroleum-derived fuel services and their interaction with fossil grid generation. The full model adds natural gas and coal consumed outside the grid, non-energy feedstocks, industrial process emissions and aviation/shipping. Track those extensions explicitly; never describe a petroleum-only run as whole-economy net zero.

The simulation models reactor classes and fuel-cycle availability as aggregate economic and industrial inputs, not reactor engineering, nuclear material production or fuel-cycle plant design. It does not determine real-world land acquisition, permitting, grid protection, security or nuclear licensing for specific facilities.

## 2. Scenario architecture

Four principal scenarios form a two-by-two matrix of electricity supply architecture and end-use energy strategy.

| ID | Supply architecture | End-use architecture | Purpose |
|---|---|---|---|
| A | Nuclear-led firm supply | Synthetic hydrocarbon replacement | Retain compatible liquid-fuel infrastructure; substitute low-carbon molecules |
| B | Solar and wind only; batteries and defined network assets | Synthetic hydrocarbon replacement | Test fully renewable electricity supporting the same fuel strategy |
| C | Nuclear-led firm supply | Maximum feasible direct electrification | Replace end-use combustion where practical, synthesize residual fuels |
| D | Solar and wind only; batteries and defined network assets | Maximum feasible direct electrification | Test renewable electric conversion with residual synthetic fuels |

A fifth scenario, E, shall be available as a least-cost mixed-technology reference, permitting nuclear, renewable generation, storage, and existing eligible low-carbon sources. It is not part of the four-panel default animation but serves as a benchmark against artificial technology restrictions. Scenario F shall represent a declared continuation-of-policy or frozen-technology fossil counterfactual; it is not a prediction unless calibrated against a specific published scenario.

### 2.1 Consistency rules

- Start all cases from the identical base-year demand, geographic boundaries, asset vintages, fossil assets and installed low-carbon fleet.
- Existing non-target low-carbon assets may continue in all cases until retirement in the default transition comparison. The renewable-only endpoint disallows nuclear and fossil generation; existing nuclear retires according to scenario policy and its replacement cost is included. The nuclear-only endpoint, when selected, similarly retires or excludes new renewables. A nuclear-led case allowing complementary renewables must be labeled as such.
- For incremental replacement comparisons, allow users to select strict new-build-only nuclear versus strict new-build-only wind/solar, with otherwise identical legacy retirement rules.
- Maintain equal useful-service targets, not equal final-energy quantities. Efficiency changes are legitimate differences.
- Treat hydro, geothermal, imports, biomass and demand response identically or disclose their exclusion. Imports are not free generation; assign supplying-region emissions, capital and network losses. No fossil imports can satisfy the renewable-only endpoint.
- Fossil grid and fossil petroleum production may decline during transition. Endpoint fossil use and net lifecycle emissions must be separately reported.
- The same storage reliability criteria, discount conventions, carbon-accounting boundaries and base-year prices apply across all cases.

### 2.2 Run modes

**Target-constrained:** Minimize total discounted system cost subject to annual service delivery, reliability and endpoint emissions constraints. Report if a solution is infeasible; do not silently overspend or relax constraints.

**Budget-constrained:** Apply equal annual or cumulative capital budgets to each scenario. Optimize the greatest feasible emissions displacement and service delivery under those budgets. Report residual fossil use and failed targets.

**Deployment-constrained:** Apply the same defensible approach to construction throughput, industrial growth bounds, material and labor constraints, supply-chain bottlenecks and retirements. Determine earliest feasible target date.

**Fixed schedule:** Accept a user-defined yearly deployment or retirement trajectory and calculate outcomes without implying optimality.

**Sensitivity and uncertainty:** Vary costs, demand, weather, financing and construction durations. Show distributions, not just one point estimate. Include multi-objective comparison of capital, cumulative emissions, reliability and energy affordability.

## 3. Baseline and time resolution

- Base year: 2026 scenario start; end year: 2076; 50 annual investment/stock transitions and 51 dated state snapshots. Base-year observation may reflect the latest completed data year with explicit reconciliation.
- Annual planning and investment; monthly or quarterly construction commissioning where available; hourly dispatch within each modeled weather year.
- Geographic model: initial global aggregate for arithmetic verification only; regional resolution required for credible reliability, resource and land conclusions. Full implementation uses configurable regions and interconnection links, initially 12–30 macroregions, with finer granularity as data permit.
- All monetary quantities are real 2026 USD by default. Nominal results are optional and use a separately specified inflation/exchange-rate series.
- Report gross and net electrical capacity separately. Use net AC nameplate capacity as the default for energy comparisons.
- Preserve the distinction between installed capacity (GW), average power (GW), energy flow (TWh/yr), storage energy (GWh), storage power (GW), and fuel volume (barrels/day).

### 3.1 Seed assumptions for the first illustrative benchmark

These are editable engineering scenarios from the preceding discussion, not verified current global averages or forecasts.

| Parameter | Benchmark | Sensitivity |
|---|---:|---|
| Fossil petroleum chemical energy | 65,000 TWh/yr | Replace with reconciled data and product-specific energy values |
| Nuclear fleet capacity factor | 90% | 80–95%; dispatch and outages computed in full model |
| Nuclear overnight CAPEX | $3,000/kWe | $1,500; $3,000; $5,000; $10,000; $15,000; $20,000; $25,000 |
| Nuclear construction period | 5 years | 3–15 years; stochastic delays |
| Advanced nuclear target | $1,500–3,000/kWe | Hypothetical; never labeled demonstrated |
| Solar net AC annual CF | 20% | Regional weather profiles supersede |
| Solar installed CAPEX | $300–690/kW AC | Cost-year, geography and AC/DC basis explicit |
| Wind installed CAPEX | User input | Onshore/offshore separate, sourced |
| Storage installed energy CAPEX | $70–140/kWh usable | Separate battery power costs and replacements |
| Battery round-trip efficiency | 90% | Chemistry, power and operating conditions |
| Illustrative reserve durations | 12 h, 24 h, 3 d, 7 d, 14 d | Not a proof of reliability |
| Electricity-to-fuel efficiency | 60% | Common LHV/HHV basis; define included energy loads |
| Real discount rate | 7% illustrative | 3%, 5%, 7%, 10%; region-specific alternatives |
| Demand growth | Editable; zero in benchmark | Population, GDP, service-intensity trajectories |

Wind CAPEX and profiles, fuel plant CAPEX, carbon acquisition costs, end-use costs, existing asset ages and baseline emissions must be sourced before policy-grade comparisons. Cost targets for nuclear and renewables shall receive symmetrical treatment as hypothetical future scenarios unless independently verified.

## 4. Energy-service and fuel accounting

### 4.1 End-use demand

Partition demand by region, sector, service and technology: road passenger and freight, aviation, shipping, industrial process heat, buildings, agriculture, petrochemical feedstocks and other uses. Distinguish energy demand from materials/feedstock demand.

Let S(r,s,t) denote useful service demand for region r, sector s and year t; x(r,s,k,t) is the fraction served by technology k; eta(r,s,k,t) is its useful-service output per input unit. Then:

```
sum_k x(r,s,k,t) = 1
InputEnergy(r,s,k,t) = S(r,s,t) * x(r,s,k,t) / eta(r,s,k,t)
```

For transport, useful service is passenger-km or tonne-km; for thermal services, useful heat. Heat-pump coefficients of performance can exceed unity because heat is moved rather than created; model ambient heat separately if auditing an energy balance.

Estimate service growth from configurable population, income and service-intensity trajectories. Include efficiency improvements and rebound sensitivity. Do not treat a contraction in required services as a success unless it is an explicitly selected demand scenario.

### 4.2 Electrification stock turnover

Track existing equipment stock by vintage and technology. Retire assets based on life distributions, not an assumed instantaneous switch. New purchases serve growing demand and replacement needs, constrained by manufacturing throughput, grid access, adoption and sector-specific technical feasibility.

```
Stock(t) = Stock(t-1) - NormalRetirements(t) - EarlyRetirements(t) + NewUnits(t)
```

Record conversion CAPEX, avoided baseline replacement expenditure, stranded asset book value, salvage and incremental network upgrades separately. Use a common counterfactual to avoid charging routine fleet replacement only to electrification. Count necessary ongoing maintenance and replacement even in the synthetic fuel cases.

### 4.3 Synthetic fuel chain

Model regional fuel synthesis plants as consuming electricity, optional low-carbon heat, water, carbon feedstock and other operating inputs. Define technology-specific capital cost, efficiency, maximum utilization, variable O&M, feedstock acquisition cost, construction time and lifetime.

```
FuelEnergyOut = ElectricalEnergyIn * eta_e2f
```

This benchmark equation applies only if eta_e2f includes all electricity-consuming upstream steps within the chosen boundary; separately supplied heat or excluded auxiliaries must be explicit and separately debited. A full process cost model accounts separately for hydrogen production, carbon acquisition, synthesis, conditioning/refining, transport and storage, without double-counting loads already captured in a system efficiency.

Fuel storage and flexible fuel plant scheduling are central to fairness: a renewable-powered fuel plant need not receive constant power if variable operation plus buffered fuel delivery is economical. Model synthesis/electrolysis flexibility, minimum loads, ramping, utilization-dependent CAPEX and inventories. Optimize storage and synthesis size jointly rather than requiring every industrial load to use a rigid 24/7 battery. Maintain the same delivered fuel reliability across scenarios.

```
FuelInventory(t,h+1) = FuelInventory(t,h) + ProducedFuel - DeliveredFuel - Losses
```

Track fossil product-by-product displacement. Synthetic feedstock compatibility is not universal; include refining/blending/retrofit needs and certification where applicable. Account for infrastructure operations and replacement. Report delivered cost in USD/MWh of fuel chemical energy, USD/GJ and USD/barrel-equivalent using declared conversion factors, not assumed universal product prices.

### 4.4 Carbon origin and net zero

Synthetic hydrocarbons are carbon-containing fuels. Their combustion produces CO2. The system can claim net-zero lifecycle emissions only when qualified carbon uptake and emissions balance within a declared boundary, including electricity, material and supply-chain lifecycle emissions and residual methane/process emissions.

Track separate accounts for fossil extraction, fossil combustion, process emissions, low-carbon generation lifecycle emissions, carbon acquired from atmosphere or sustainable biogenic sources, eligible permanent removals, carbon re-emitted on fuel combustion, and exports/imports. Do not count carbon utilization in fuel as permanent sequestration or count fossil industrial CO2 reuse as inherently net zero. Do not double-credit captured carbon.

Report annual net GHG emissions (GtCO2e), cumulative GHG emissions, fossil petroleum production (barrels/day), fossil petroleum combustion (TWh/yr), and gross versus net carbon flows. Three endpoint indicators are distinct: zero fossil petroleum, zero operational fossil power, and net-zero lifecycle GHG.

## 5. Power systems model

### 5.1 Available assets and vintages

For each generation technology record technology ID, region, project size, construction start, construction duration, annual spending profile, commissioned capacity, retirement age, availability, performance degradation, O&M, fuel cost and emissions factors. Keep work in progress separate from operating assets.

```
OperatingCapacity(r,k,t) = OperatingCapacity(r,k,t-1)
                        + CommissionedCapacity(r,k,t)
                        - RetiredCapacity(r,k,t)
```

Annual renewable generation uses hourly weather-linked availability. Nuclear and other thermal sources use scheduled outages, forced outage availability, ramp limits and output constrained by demand and dispatch. Never count nameplate capacity as annual average output.

```
AnnualGeneration_TWh = Capacity_GW * 8.760 * CapacityFactor
```

Annual average CF is an output of dispatch in detailed runs; benchmark cases may specify it.

### 5.2 Hourly dispatch

For each region, weather hour and planning year:

```
sum(GeneratorOutput) + StorageDischarge + Imports + UnservedLoad
  = BaseElectricLoad + ElectrifiedLoad + FuelProductionLoad
    + StorageCharge + Exports + NetworkLosses
```

Generation output cannot exceed available capacity. Generator output plus curtailment equals available variable generation where that generation is fully must-take before curtailment. Never double-count curtailed electricity, fuel process energy or transmission losses. Renewable overbuild is a decision variable, not an automatic 1/CF multiplier guaranteeing reliability.

Use weather profiles preserving correlated wind/solar conditions across regions, seasons and years; evaluate low-resource episodes and weather stress years separately. Regional transmission capacity, losses, geographically correlated scarcity and interconnection expansion CAPEX are explicit. The reference system has no fictitious unlimited global copper plate unless labeled an optimistic sensitivity.

### 5.3 Storage

For each storage asset track usable energy capacity Emax, charge/discharge power Pmax, charge and discharge efficiencies, standing losses, cycling, degradation, replacement and operating cost.

```
SOC(h+1) = SOC(h)*(1-standingLoss)
         + etaCharge*ChargePower(h)*deltaT
         - DischargePower(h)*deltaT/etaDischarge
0 <= SOC(h) <= Emax
0 <= ChargePower(h) <= ChargePowerMax
0 <= DischargePower(h) <= DischargePowerMax
etaRoundTrip = etaCharge * etaDischarge
```

Constrain simultaneous charging/discharging or use a formulation proven not to exploit it. Enforce physically consistent initial and terminal SOC; do not reset storage to full for each representative day or weather stress event. If a $/kWh installed cost includes power electronics, avoid adding them again; optional separate $/kW and $/kWh inputs must have a defined boundary.

Results include charge/discharge throughput, hours at depleted storage, curtailed generation, cycles, usable versus nameplate energy, storage replacement, worst shortage duration and delivered cost.

### 5.4 Reliability and operating constraints

Compare equal adequacy targets. Report expected unserved energy (EUE, MWh/year), loss-of-load expectation (LOLE, hours/year or a documented alternative), reserve margin/operating reserves, largest generation or grid contingency, and supply shortfall by region. A strict stress-test option requires zero unserved energy in every selected chronological weather/outage case. This is not a guarantee for all future conditions.

Model outages and common-mode events for firm generation, as well as variable renewable droughts. Grid limitations and maintenance matter for both. Do not assume that a 90% nuclear fleet CF or a seven-day battery automatically provides perfect firm supply. An infeasible result must display shortage and constraint causes; fossil fallback cannot be inserted into a strict endpoint silently.

## 6. Construction, industrial expansion and asset aging

Annual capacity additions are constrained by project lead time, investment, manufacturing capacity, skilled labor, infrastructure and regional limits. A schedule can contain multiple simultaneous projects.

A technology's factory capacity, if enabled, evolves as a separate stock with its own capital, lead time, productivity and retirement. The model shall distinguish construction starts, capital committed, actual annual disbursements, unfinished work and commissioned capacity.

```
Starts(k,t) <= AvailableConstructionThroughput(k,t)
Commissions(k,t) = sum of prior start cohorts completed in year t
CumulativeCommissioned(k,t) = sum_{tau<=t} Commissions(k,tau)
```

Scenarios include construction durations fixed by assumption, sampled from a calibrated distribution, or linked to experience where justified. Delays add time and relevant financing/construction costs without double counting. Explicit caps prevent impossible instantaneous ramp-up to terawatt/year production.

Experience curve option:

```
Cost(Q) = max(CostFloor, Cost0*(Q/Q0)^log2(1-LearningRate))
```

Q is cumulative relevant output/experience. Calibrate by technology and region; never force cost decline merely because public support rises. Include materials and labor supply shocks, plateauing, and cost escalation sensitivity. Separate technology CAPEX improvement from delivered system cost increases caused by penetration, curtailment, storage and network requirements.

Advanced nuclear cases shall include aggregate resource and qualified fuel availability constraints, lifetime, licensing readiness, supply-chain throughput and commercial maturity gates. No immature technology is commissioned at target cost before its declared readiness date. Long-run aggregate fuel/resource sensitivities are modeled at an abstract level without prescribing fuel-production methods.

## 7. Economic model

### 7.1 Capital accounting

For each asset vintage:

```
OvernightCAPEX = InstalledCapacity * UnitConstructionCost
AnnualCashCAPEX(t) = sum(project overnight cost * spend fraction in t)
```

Asset categories: generation, storage energy/power, transmission/distribution, fuel conversion, carbon feedstock infrastructure, fuel logistics, end-use conversion, construction supply-chain facilities and other specified enabling infrastructure.

Spending curves must sum to unity; commissioning follows the start-to-finish duration, not the first payment. Interest during construction (IDC) can be reported via drawdown-specific financing or an equivalent capitalized cost at commissioning. Do not add IDC to investment cashflows already discounted at a financing-inclusive convention when calculating the same metric.

Report overnight CAPEX, annual realized expenditure, cumulative undiscounted real CAPEX, discounted system expenditure, financing-adjusted commissioned asset cost, stranded assets and replacement expenditures separately. Do not label generating asset CAPEX as total transition CAPEX.

### 7.2 Levelized cost and affordability

Compute plant cohort LCOE using discounted lifetime generation and relevant plant cashflows:

```
LCOE = sum_j(CAPEX_j + O&M_j + Fuel_j + Decommissioning_j - Salvage_j)/(1+r)^j
       / sum_j(DeliveredElectricalMWh_j/(1+r)^j)
```

For an annual capital-recovery approximation when appropriate:

```
CRF = r*(1+r)^N / ((1+r)^N - 1), with CRF(0,N)=1/N
AnnualizedCapital = CommissionedCapitalBasis * CRF
```

Do not multiply the entire cumulative historical expenditure by one CRF. Track operating vintages, debt or economic capital recovery, retirement, replacements and remaining obligations according to explicit conventions. For an existing paid-off facility, report going-forward cost separately from original lifetime LCOE.

The primary animated **electricity system cost** is annual modeled cost of delivering electricity to all defined electrical loads (including electricity supplied to fuel plants when inside the electricity boundary), divided by total served load, excluding internal storage flows, exports counted in other regions and curtailment. Include annualized capital, generation O&M/fuel, reserves, storage, power network and relevant losses. Unserved energy is separately reported and, if penalized, the penalty is disclosed. An infeasible low-cost run shall never be called cheaper or equivalent.

```
AnnualSystemCost_USD_per_MWh(t) =
   AnnualElectricSystemCost_USD(t) / ServedFinalElectricalLoad_MWh(t)
```

Label this metric **annual delivered system cost ($/MWh)**, not plant LCOE. Also provide period-level discounted system cost per served MWh on a consistent boundary; retail rates differ due to taxes, tariffs, cost recovery and policy. A regulatory retail-price module is optional and must disclose pass-through assumptions.

Compute fuel levelized cost with synthesis-plant annualized capital, electricity/heat purchases or internal energy allocation, carbon feedstock, auxiliary inputs, O&M and fuel logistics. Do not count electricity costs twice when aggregating global economic costs: allocate the generating system costs once, and treat internal sale of electricity to fuel production as a transfer.

Calculate service-level costs (per passenger-km, tonne-km, useful heat, or product unit) to compare direct electricity and fuels fairly.

### 7.3 Capital constraints and comparison

Allow annual budget expressed in constant USD, share of scenario global/regional GDP, or technology-specific allocation. Distinguish actual annual cash spending from annualized cost. Provide both financing-rate sensitivity and equivalent discounted resource-cost comparison. Common assumptions must be automatically copied into all scenarios unless a scenario-specific override is explicitly enabled and highlighted.

Show integrated cost, cumulative emissions, reliability and endpoint attainment together. Ranking uses user-selected metrics; present Pareto frontiers where no scenario dominates all objectives.

## 8. Data requirements and provenance

Build a versioned input catalog. Each observation or assumption must have: variable ID, region, technology, sector where relevant, value and unit, basis (AC/DC, gross/net, LHV/HHV), source or explicit assumption label, data year, price year, uncertainty bounds, transformation steps, retrieval date and licensing note. Prioritize official/public primary datasets before vendor projections.

| Dataset | Candidate source families to evaluate |
|---|---|
| World electricity/fuel balances and historical consumption | IEA, EIA International, Energy Institute, Ember, UN statistics |
| Installed nuclear generation and operating fleet | IAEA PRIS; national operator/agency records |
| Construction durations, unit cost, commissioning, historical vintages | Project and national records; audited cost studies, IAEA where applicable |
| Solar/wind generation and cost | IRENA, NREL ATB, public auctions and construction records |
| Hourly and multi-year resource weather | ERA5/Copernicus, NASA POWER, regional grid operator traces, validated conversion models |
| Storage performance and cost | Public government laboratory studies, disclosed project costs |
| End-use stock and energy services | IEA, transport/building/industry statistics, UN agencies |
| Fuel conversion and carbon acquisition | Peer-reviewed technoeconomic models and public engineering studies |
| Lifecycle emission factors | IPCC assessments and harmonized lifecycle studies |
| Population, income and regional growth scenarios | UN population projections, World Bank and published scenario datasets |
| Land, resource quality, networks and siting constraints | Public geospatial datasets and transmission statistics |

These are proposed data acquisition sources, not sources verified in this specification. Data contracts must permit alternate public datasets and local CSV/Parquet uploads, with licensing and redistribution restrictions honored.

Baseline validation reconciles generation, consumption, losses, regional totals, energy products and units against independently reported balances. Any ambiguous data or missing input is visibly flagged. A blank assumption may not be silently treated as zero or free.

## 9. Software architecture

Recommended stack: a Python numerical backend (NumPy/Pandas or Polars, xarray, SciPy, optimization solver; evaluate PyPSA for power-system expansion and dispatch), versioned Parquet/JSON datasets, FastAPI or equivalent API, TypeScript/React web frontend, Plotly or equivalent chart layer, and FFmpeg-based deterministic video rendering. These are recommended components, not a commitment to specific versions or licensing until dependency review.

Logical modules:

- **Data catalog:** ingest, normalize, validate, record source provenance, freeze baseline versions.
- **Scenario manager:** configuration schema, defaults, overrides, cloning, comparison, run modes.
- **Demand and service engine:** service growth, conversion efficiency, stock turnover.
- **Asset ledger and supply-chain engine:** capacity vintages, starts, completions, retirements, constraints.
- **Dispatch/expansion engine:** hourly supply, storage, transmission, reliability, fuel buffering.
- **Fuel and carbon engine:** production, inventory, delivery, energy inputs, emissions and credit ledger.
- **Economic engine:** capital cashflow, operating cost, discounted economics and cost allocation.
- **Results and uncertainty engine:** time series, sensitivities, feasibility, standardized output.
- **Visualization and animation renderer:** same immutable result data, synchronized charts, frame export.
- **Run service:** queued jobs, cancellation, progress, solver logs, cached results, immutable run IDs.

For long-run optimization use annual master investment decisions coupled to chronological dispatch subproblems, with iterative feasibility/cost feedback or decomposition. A faster screening mode may use weighted representative periods but must preserve inter-period storage and explicitly label its limitations. Full adequacy mode validates shortlisted builds against chronological multi-year weather and outage data; no reliability conclusion is drawn from a representative-day approximation alone.

### 9.1 Data contracts

Use SI-derived canonical units internally, with explicit conversion for display. Recommended normalized tables:

- regions: region_id, geography, population, network identifiers
- technologies: technology_id, category, parameter_id, value, unit, basis, provenance_id
- demand: region_id, year, sector_id, service_id, required_service, unit
- weather: region_id, weather_year, timestamp_utc, solar_availability, wind_availability
- committed_assets: asset_id, scenario_id, region_id, technology_id, start, commission, capacity_power, capacity_energy, lifetime, costs
- dispatch: run_id, scenario_id, region_id, year, weather_case, hour, flows, SOC, unserved_energy
- annual_results: run_id, scenario_id, region_id, year, metric_id, value, unit, status
- provenance: source_id, source_reference, data_year, price_year, retrieval_date, notes
- run_manifest: schema_version, model_revision, inputs_hash, scenario_hash, solver/config, seed, status, warnings, result_hash

Store dense hourly results separately from annual summaries to avoid loading every hour in the UI. Export annual CSV and detailed Parquet; config JSON, assumptions CSV, solver warnings and reproducibility manifest included.

### 9.2 API and workflow (proposed contracts)

- GET /catalog and /baselines — available versions, definitions, data provenance.
- POST /scenarios/validate — structural validation, warning/error list, input hash.
- POST /runs — submit validated configuration; returns run ID.
- GET /runs/{id} — queued/running/complete/infeasible/failed/cancelled, progress and warnings.
- GET /runs/{id}/annual — query annual metrics, scenario, region.
- GET /runs/{id}/dispatch — retrieve selected weather case/time window.
- POST /runs/{id}/render — immutable run ID, animation preset and legend settings.
- GET /exports/{id} — authorized result package, PNG sequence, or MP4.

Asynchronous optimization and rendering jobs must not block the browser. Provide cancellation, deterministic seeded stochastic runs, and cache identical inputs/model versions. Validate uploaded file schema, units, dates and numerical ranges. No executable user-uploaded scripts in hosted mode. Keep user-uploaded datasets and results access-controlled if hosted.

## 10. Interactive user experience

The default application opens on the global four-scenario comparison, not a long explanatory landing page.

### 10.1 Main workspace

- Header: scenario set name, baseline year, run status, selected year and data-quality indicator.
- Left or collapsible configuration panel: supply and end-use strategies, demand growth, fossil-target boundary, budget/target mode, construction costs, durations, manufacturing limits, lifetimes, financing, storage, grid, synthesis and carbon inputs.
- Main view: synchronized four-panel charts with a shared time slider and common axes/units when comparing the same metric.
- Persistent comparison: system cost, annual/cumulative capital, emissions, fossil production, reliability, delivered services and generating capacity.
- Bottom timeline: play/pause, step year, scrub, speed, restart, show milestones, switch metric, export.
- Drill-down: select a year, region, scenario or technology to inspect costs, capacity vintages, dispatch, carbon flows, assumptions and feasibility warnings.
- Advanced: sensitivity matrix, distributions, technology cost break-even, budget frontier, data provenance and exported calculation audit.

### 10.2 Visualization design

Use a clean, high-contrast industrial editorial aesthetic. For mobile/LinkedIn animation use three principal ink colors (charcoal, teal and amber) on a neutral background; distinguish scenarios with labels, line styles and panel headings, not color alone. No decorative numbering or unnecessary text.

Display units next to numbers. Use identical vertical axes within metric comparisons, zero baselines for stacked quantities, fixed currency basis and visible time span. Never auto-rescale panels independently to make trends appear equivalent. Show negative emissions, infeasible years and uncertainty bands accurately. Use a secondary axis only when explicitly labeled and necessary; prefer separate charts for unlike units.

Charts required:
1. Stacked installed capacity by technology, GW/TW.
2. Annual served electricity by technology and use, TWh.
3. Annual delivered electricity system cost and optional plant LCOE, $/MWh.
4. Annual and cumulative capital deployment, $T real.
5. Fossil petroleum production, synthetic fuel substitution and electrified service share.
6. Annual and cumulative net GHG emissions.
7. Storage energy capacity and worst shortfall; reliability status.
8. Useful end-use services, land footprint and infrastructure conversion stock.

A Sankey-style energy flow view may be added in detailed mode. Show physical conversion losses and avoid counting internally recycled flows as additional energy supply.

## 11. Animation specification

Animation must be rendered from the finalized run manifest and annual result data. Values may be visually interpolated between annual snapshots, but labels/milestones must not imply actual intra-year simulation. Do not narrate unvalidated outputs as real predictions.

### 11.1 Output formats

- Primary LinkedIn mobile: portrait 1080 x 1350 (4:5), 30 fps, MP4 H.264, accessible large text.
- Secondary: 1920 x 1080 (16:9) presentation version.
- Optional vertical: 1080 x 1920 for short-form platforms.
- Default duration: 90 seconds, adjustable 60–120 seconds; lossless master/frame sequence optional.
- Optional captions or narration; all essential meaning visible without audio.

### 11.2 Storyboard (90-second default)

| Time | Scene | Content |
|---:|---|---|
| 0–6 s | Opening | One civilization, four energy futures; 2026–2076; common demand and reliability target |
| 6–14 s | Starting state | Existing electricity mix, petroleum use, common global baseline; clear hypothetical-scenario note |
| 14–24 s | Define paths | Nuclear versus solar/wind; fuels versus electrification; shared starting assets |
| 24–64 s | Synchronized buildout | Advance fifty years; capacity and fossil replacement animate; cost, CAPEX and emissions counters update; pause markers for 2036/2046/2056/2066/2076 |
| 64–76 s | Economic comparison | Final and cumulative CAPEX; electricity system-cost traces, synthesis fuel cost and service-cost comparison; mark any failed target |
| 76–85 s | Climate and reliability | Cumulative emissions, endpoint residual fossil, unserved energy, target achievement; identify trade-offs |
| 85–90 s | Closing | Conditional outcome under stated inputs; principal assumptions and link/identifier for full run |

The 40-second buildout segment corresponds to roughly 0.8 seconds per simulated year. Use continuous curves and numeric year markers, not flashing information. For mobile legibility, show no more than two main metrics concurrently per panel; cycle the highlighted metric in synchronized scenes. Keep a compact four-panel or four-row layout with clear headings. Use fixed narrative text templates populated by model outcomes so a changed result cannot leave a contradictory headline.

### 11.3 Export behavior

User selects run, layout, duration, metrics, theme, uncertainty display and optional caption. Preview low-resolution frames before final export. Render reproducibly with embedded version/assumption identifiers, consistent fonts, no clipped labels, and correct final values. Validate that the output opens, has specified duration/resolution, and matches the final data snapshot.

## 12. Validation, test requirements and acceptance

### 12.1 Analytical benchmark tests

With 65,000 TWh/year and 8,760 hours/year:

- Continuous power = 7.4201 TW.
- At 90% nuclear CF, installed capacity = approximately 8.2445 TW.
- At $3,000/kWe, electricity-generation-only CAPEX = approximately $24.73T.
- At 60% electricity-to-fuel efficiency, electricity input = 108,333.33 TWh/year, required nuclear capacity = approximately 13.7418 TW, generation-only CAPEX = $41.23T.
- At $1,500/kWe, synthetic-fuel generation-only CAPEX = approximately $20.61T.
- At 20% solar CF, ideal annual-energy lower bound = 37.1005 TW before storage and curtailment losses.
- With 80% of delivered electricity routed through storage at 90% round-trip efficiency, illustrative solar requirement = about 40.40 TW.
- Seven-day usable delivery energy at 7.4201 TW = 1,246.58 TWh. At $70/kWh usable delivered energy, illustrative battery CAPEX = $87.26T. A detailed storage SOC model must adjust rating for discharge efficiency and distinguish usable DC versus delivered AC.
- At $300/kW solar CAPEX, adding that illustrative storage energy cost produces about $99.38T, excluding incremental power hardware when not already included, transmission, weather-driven overbuild, and replacement.

These tests reproduce the earlier arithmetic, within rounding tolerance. They are intentionally not the output of a fully dispatch-constrained simulation.

### 12.2 Unit and integration tests

- Unit conversions and consistent LHV/HHV and AC/DC definitions.
- Zero discount rate limit, CRF, lifetime LCOE, project spend profiles, IDC treatment and CAPEX reconciliation.
- Construction lag: no generation before commissioning; retirement removes unavailable capacity.
- Storage conservation of energy, efficiency, inventory bounds, charge/discharge limits, no free energy or SOC reset.
- Dispatch conservation hourly, regional balance, export/import and curtailment reconciliation.
- Fuel balance, carbon conservation/crediting, no double counting internal energy transfers.
- Stock turnover, service conservation, no equipment replacement before production; stranded costs and avoided baseline purchases.
- A zero-fossil endpoint cannot have fossil fallback or untracked imported fossil energy.
- Test flat-load analytic cases; daylight-only and prolonged low-resource cases; forced outages; transmission loss; budget infeasibility; missing inputs and impossible construction throughput.
- Sensitivities: isolated increase of an input capital cost must not lower the fixed-design equipment cost; resource improvements must be correctly reflected. Optimized system behavior may be non-monotonic across individual metrics and must be explainable.
- Re-run identical configs with fixed seed; outputs must agree within documented solver tolerance.
- Check animation data against annual results; no swapped labels, different denominators, clipped values or misleading final-year figures.

### 12.3 Validation levels

1. **Arithmetic prototype:** all benchmark calculations reproducible; no reliability claim.
2. **Scenario model:** annual stock, investment, service, fuel and carbon ledgers reconcile; outputs explicitly illustrative.
3. **Dispatch-validated:** chronological region-level dispatch and multi-weather-year adequacy checks complete, stress results reported.
4. **Calibrated research model:** baseline/historical backtesting, data provenance, sensitivity/uncertainty and independent review.

Maintain an assumptions registry and model limitations section on every exported report. User-defined estimates shall not be labeled observed facts.

## 13. Development milestones

**Phase 1 — Annual accounting MVP**
Implement data schema, common baseline, scenario matrix, configurable demand, capacity vintages, benchmark synthetic fuel vs electrification balance, annual capital and delivered-cost metrics, scenario validation, summary CSV and basic animated time series. Use explicitly illustrative inputs. Acceptance: arithmetic benchmarks and balanced ledgers pass; initial four-panel comparison renders.

**Phase 2 — Regional power and fuel dispatch**
Add chronological weather, construction constraints, asset retirements, storage power/energy, outage availability, network links, flexible fuel production and inventory. Couple annual planning with hourly feasibility. Acceptance: no unexplained energy creation, no hidden fossil fallback, reliability metrics reproducible.

**Phase 3 — End-use and infrastructure detail**
Add sector-specific fleet turnover, transport/industrial service demand, cost of conversion, distribution upgrades, synthesis process CAPEX and carbon sourcing. Acceptance: comparable service outputs and reconciled system cost boundaries, with fossil petroleum and broader fossil carbon targets distinguished.

**Phase 4 — Optimization and uncertainty**
Add constrained investment modes, manufacturing scale constraints, resource/land limits, experience curves, multiple weather and outage years, stochastic scenarios, cost frontiers and break-even analyses. Acceptance: infeasibility explicitly reported; comparative runs use common scenario inputs.

**Phase 5 — Publication and animation**
Complete interactive dashboard and export pipeline; verify mobile legibility, accessibility, source attribution, deterministic frame generation and numerical fidelity. Publish reproducible model definition and sample scenario manifests alongside results.

### 13.1 MVP performance goals

For the arithmetic/annual MVP, target ordinary desktop execution of a four-case 50-year comparison within seconds, depending on configuration. For detailed hourly optimization, report estimated job workload and show progress; do not promise instantaneous calculation. Benchmark region count, weather cases and solver tolerances on deployment hardware before setting production runtime SLAs. Cache reusable resource profiles and prior run summaries.

## 14. Risk register and open decisions

| Risk | Mitigation |
|---|---|
| Results predetermined by favored technology assumptions | Common base data; symmetric optimistic/conservative cases; mixed benchmark; sensitivity; transparent provenance |
| Overstating renewable reliability from battery duration | Chronological regional weather/storage model and stress testing |
| Overstating nuclear reliability or rapid construction | Outages, construction cohorts, realistic scale constraints and commissioning readiness |
| Penalizing fuels or electrification through inconsistent baselines | Equal useful services; identical counterfactual; consistent capital accounting |
| Conflating fuel replacement with whole-economy net zero | Separate targets and lifecycle emissions ledger |
| Treating synthetic fuel plants as necessarily rigid electrical loads | Include flexible operation, fuel buffer, utilization cost and optimization |
| Underestimating costs by omitting network, conversion or replacement | Explicit system boundaries and asset categories; incomplete results visibly marked |
| Cost assumptions interpreted as observed prices | Assumption labels and source registry |
| Optimization infeasible or computationally expensive | Explicit failure status, staged solution and reproducible diagnostics |
| Animation implies certainty beyond model | Conditional narratives, sensitivity bands, assumptions footer and run manifest |

Decisions for implementation kickoff: exact regional discretization; baseline data freeze; scope of non-energy feedstocks and non-petroleum fossil demand; reliability target and weather years; scenario A/C strict nuclear versus nuclear-led; learning-curve calibrations; fuel and equipment process cost datasets; annual capital budget trajectory; headline metric (delivered system cost versus consumer tariffs); deployment environment and export presets. Defaults proposed above may be revised without changing the architecture.

## 15. Definition of done

The application is complete when a user can configure a common starting civilization, run four distinct pathways over fifty years, verify their physical and fiscal consistency, inspect annual and cumulative results, understand constraints and uncertainty, and generate a publication-ready animation whose numbers are exactly traceable to an immutable scenario run.

No single technology is declared a winner by design. A pathway earns its modeled advantage by achieving equivalent service, reliability and emissions targets with lower costs, less capital, faster deployment, fewer adverse impacts, or a demonstrable trade-off among those outcomes.

**Guiding principle:** Energy is a means to human flourishing. Compare entire energy systems by what they deliver to people and industry, not only by the cost or appeal of their individual machines.
