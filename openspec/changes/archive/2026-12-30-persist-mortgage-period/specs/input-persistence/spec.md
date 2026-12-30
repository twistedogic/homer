# Spec Delta

## MODIFIED Requirements

### Requirement: Shared input values survive a reload
The system SHALL persist the 13 shared input values — price, size, rent per square foot, management fee, CAPEX, mortgage rate, down payment, mortgage period, appreciation rate, rent appreciation rate, discount rate, property tax rate, and months rented — to `localStorage` under the key `homer-inputs-v1`, and SHALL restore them on load into the corresponding input of every panel that carries that key.

#### Scenario: Typed values come back after a reload
- **WHEN** the user changes the price to 4.2 in the Calculator tab and reloads the page
- **THEN** the price input in the Calculator, Screening, Optimize, and Buy vs Rent tabs all show 4.2

#### Scenario: The down payment comes back after a reload
- **WHEN** the user changes the down payment to 2 in the Screening tab and reloads the page
- **THEN** the down payment input in the Calculator, Screening, and Buy vs Rent tabs all show 2

#### Scenario: The mortgage period comes back after a reload
- **WHEN** the user changes the mortgage period to 25 in the Calculator tab and reloads the page
- **THEN** the mortgage period input in the Calculator, Screening, and Buy vs Rent tabs all show 25

#### Scenario: Untouched fields keep their defaults
- **WHEN** the user changes only the price and reloads the page
- **THEN** every other shared input still shows its documented default value

#### Scenario: The stored payload carries the whole scenario
- **WHEN** the system writes the persisted state
- **THEN** the stored object contains a version, all 13 shared values, and the active tab

#### Scenario: Panel-local inputs are not restored
- **WHEN** the user changes the holding period in the Calculator tab and reloads the page
- **THEN** the holding period returns to its default value, because the holding period is panel-local and is not persisted

### Requirement: Stored state carries only the shared inputs
The system SHALL write only the 13 shared input values and the active tab to the stored payload, and SHALL ignore any stored key that is not one of the shared inputs.

#### Scenario: An unknown stored key is ignored
- **WHEN** the stored payload carries a key that is not one of the 13 shared inputs
- **THEN** the key is ignored on load and is not written back to storage
