# Spec Delta

## MODIFIED Requirements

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

### Requirement: Documented assumptions
The system SHALL state the assumptions the Buy vs Rent comparison rests on in the page footer: the progressive stamp duty scale and the date it took effect, that the duty does not depend on buyer status or occupancy, property rates of 3% of gross rent, selling costs of 7%, and that surplus cash on both paths is compounded at the discount rate.

#### Scenario: Footer lists the stamp duty bands
- **WHEN** the user reads the footer
- **THEN** the stamp duty scale with its effective date is stated, together with the property rates and selling costs assumptions

#### Scenario: Footer states that occupancy does not change the duty
- **WHEN** the user reads the footer
- **THEN** it states that stamp duty is the same whether or not the buyer occupies the property
