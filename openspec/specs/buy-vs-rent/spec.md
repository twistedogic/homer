# buy-vs-rent Specification

## Purpose

Defines the owner-occupier buy-versus-rent comparison: the monthly cashflow table, the wealth gap at the holding period, the appreciation sensitivity strip, and the Hong Kong purchase costs (stamp duty, property rates, selling costs) the comparison rests on.
## Requirements
### Requirement: Buy vs Rent tab
The system SHALL provide a "Buy vs Rent" tab alongside the existing Calculator, Screening, and Optimize tabs, presenting an owner-occupier comparison: buying and living in the flat versus renting an equivalent flat and keeping the difference.

#### Scenario: Tab is reachable
- **WHEN** the user opens Homer and clicks the "Buy vs Rent" tab
- **THEN** the Buy vs Rent panel is displayed and the input form and results panel are visible

#### Scenario: Tab participates in shared input sync
- **WHEN** the user changes the property price, size, rent per square foot, management fee, CAPEX, mortgage rate, appreciation rate, rent appreciation rate, or discount rate in any tab
- **THEN** the same value appears in the Buy vs Rent tab's corresponding field

#### Scenario: Form recalculates live
- **WHEN** the user changes any input in the Buy vs Rent form
- **THEN** the results update without a separate Calculate action

### Requirement: Ownership cost model
The system SHALL compute the buyer's monthly ownership cost as the mortgage payment (while the mortgage term is outstanding) plus a monthly CAPEX reserve of `capex × size ÷ 10 ÷ 12`, plus property rates of 3% of gross annual rent, plus a management fee of `managementFee × size` per month.

#### Scenario: Mortgage payment stops at the end of the term
- **WHEN** the holding period extends beyond the mortgage period
- **THEN** the mortgage component of the ownership cost is zero for months after the mortgage term ends

#### Scenario: Management fee scales with size
- **WHEN** `managementFee` is 5 and `size` is 200
- **THEN** the monthly ownership cost includes HKD 1,000 of management fee

#### Scenario: Rates scale with rent
- **WHEN** gross annual rent changes
- **THEN** the monthly rates component is 3% of gross annual rent divided by 12

### Requirement: Rent side model
The system SHALL compute the renter's monthly cost as `size × rentSqft` for twelve months of the year, escalated annually by the rent appreciation rate, and SHALL NOT apply vacancy, management fee, or property tax to the rent side.

#### Scenario: Renter pays full occupancy
- **WHEN** `monthsRenters` is 11
- **THEN** the rent side still uses twelve months of rent, because vacancy is the landlord's cost

#### Scenario: Rent escalates annually
- **WHEN** the rent appreciation rate is 2%
- **THEN** the monthly rent in year 2 is the year 1 rent multiplied by 1.02

### Requirement: Wealth gap at the horizon
The system SHALL report the wealth gap at the holding period as the buyer's net worth minus the renter's net worth, where the buyer's net worth is the property sale proceeds (value at the horizon minus remaining mortgage balance minus 7% selling costs), the renter retains the down payment plus avoided stamp duty compounded at the discount rate, and the monthly difference between rent and ownership cost is compounded at the discount rate.

#### Scenario: Gap is reported in HKD with a direction
- **WHEN** the Buy vs Rent results are displayed
- **THEN** the wealth gap at the horizon is shown as a formatted HKD amount stating whether buying or renting is ahead

#### Scenario: Positive gap favours buying
- **WHEN** the buyer's net worth exceeds the renter's net worth at the horizon
- **THEN** the gap is displayed as a positive amount and labelled as buying ahead

#### Scenario: Negative gap favours renting
- **WHEN** the renter's net worth exceeds the buyer's net worth at the horizon
- **THEN** the gap is displayed as a negative amount and labelled as renting ahead

#### Scenario: Closed form matches a monthly ledger
- **WHEN** the wealth gap is computed
- **THEN** the value equals, within HKD 0.01, the gap obtained by simulating both paths month by month with surplus cash compounded monthly at the discount rate

### Requirement: Stamp duty on purchase
The system SHALL deduct Hong Kong stamp duty (AVD) from the buyer's position at purchase, computed under the progressive residential AVD scale effective 26 February 2026 with marginal relief and rounded up to the nearest HKD 1, and SHALL treat the stamp duty as cash the renter retains and compounds instead. The duty SHALL NOT vary with buyer status or occupancy.

#### Scenario: Stamp duty band applies to price
- **WHEN** the price is HKD 3.5M
- **THEN** the stamp duty charged is HKD 100

#### Scenario: Higher band applies
- **WHEN** the price is HKD 8M
- **THEN** the stamp duty charged is HKD 240,000 (3%)

#### Scenario: Duty is proportional inside a band
- **WHEN** the price is HKD 6,000,000
- **THEN** the stamp duty charged is HKD 135,000 (2.25%)

#### Scenario: Duty follows the top residential band
- **WHEN** the price is HKD 12,000,000
- **THEN** the stamp duty charged is HKD 450,000 (3.75%)

#### Scenario: Marginal relief makes the scale continuous
- **WHEN** the price is HKD 4,323,780
- **THEN** the stamp duty charged is HKD 64,856, so that the duty at the band boundary does not exceed the duty one HKD higher

#### Scenario: Duty is rounded up to the nearest HKD
- **WHEN** the computed duty includes a fraction of HKD 1
- **THEN** the charged duty is rounded up to the next whole HKD

#### Scenario: Buyer status does not change the duty
- **WHEN** the buyer is a Hong Kong permanent resident acquiring a first residential property, or intends to occupy the property
- **THEN** the stamp duty charged is the same as for any other residential purchase at that price

#### Scenario: Stamp duty is reported to the buyer
- **WHEN** the Buy vs Rent results are displayed
- **THEN** the stamp duty charged is shown as a formatted HKD amount

### Requirement: Monthly cashflow table
The system SHALL display a per-year cashflow table with, for each year of the holding period: the buyer's monthly ownership cost, the renter's monthly rent, the monthly difference (rent minus ownership cost), and the wealth gap at the end of that year.

#### Scenario: Table columns
- **WHEN** the Buy vs Rent results are displayed
- **THEN** the table shows columns Year | Own /mo | Rent /mo | Δ/mo | Wealth gap

#### Scenario: Wealth gap matches the horizon gap
- **WHEN** the user reads the final row of the table
- **THEN** its wealth gap equals the reported wealth gap at the horizon

### Requirement: Appreciation sensitivity
The system SHALL display the wealth gap at the horizon under appreciation rates of 0%, 1%, 2%, 3%, 4%, and 5%, holding all other inputs at their current values.

#### Scenario: Sensitivity row reflects the current inputs
- **WHEN** the user changes the price and the sensitivity strip is shown
- **THEN** every value in the strip is recomputed with the new price

#### Scenario: The appreciation strip reveals the dominant assumption
- **WHEN** the sensitivity strip is shown
- **THEN** it displays the gap for each of the six appreciation rates, making visible that appreciation dominates the outcome

### Requirement: Documented assumptions
The system SHALL state the assumptions the Buy vs Rent comparison rests on in the page footer: the progressive stamp duty scale and the date it took effect, that the duty does not depend on buyer status or occupancy, property rates of 3% of gross rent, selling costs of 7%, and that surplus cash on both paths is compounded at the discount rate.

#### Scenario: Footer lists the stamp duty bands
- **WHEN** the user reads the footer
- **THEN** the stamp duty scale with its effective date is stated, together with the property rates and selling costs assumptions

#### Scenario: Footer states that occupancy does not change the duty
- **WHEN** the user reads the footer
- **THEN** it states that stamp duty is the same whether or not the buyer occupies the property

### Requirement: Validation
The system SHALL mark an input invalid and withhold results when the price or size is not greater than zero, the mortgage rate is not between 0 and 30, the mortgage period is not between 1 and 50, the down payment is not between 0 and the price, the holding period is not between 1 and 50, the appreciation or rent appreciation rate is outside 0 to 20, the discount rate is not between 0 and 30, or the management fee or CAPEX is negative.

#### Scenario: Invalid input withholds results
- **WHEN** the user enters a negative management fee
- **THEN** the field is marked invalid and the results panel shows a placeholder instead of a gap

