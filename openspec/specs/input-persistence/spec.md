# input-persistence Specification

## Purpose

Defines how the shared property inputs and the active tab survive a reload: the versioned `homer-inputs-v1` payload in `localStorage`, the debounced write with its flush on page hide, the restore of the stored scenario into every panel, and the "Reset inputs" control that puts every field back to its markup default.

## Requirements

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

### Requirement: The active tab is restored
The system SHALL persist the active tab alongside the shared values and SHALL activate that tab when the page loads, falling back to the Calculator tab when no tab has been stored.

#### Scenario: Homer reopens on the same tab
- **WHEN** the user switches to the Screening tab and reloads the page
- **THEN** the Screening tab is active on load

#### Scenario: The restored Optimize tab runs the solver
- **WHEN** the stored tab is Optimize and the page loads
- **THEN** the Pareto table is computed and rendered

#### Scenario: No stored tab
- **WHEN** no tab has been stored
- **THEN** the Calculator tab is active on load

### Requirement: Writes are debounced and flushed on unload
The system SHALL debounce writes to `localStorage` by 300 ms and SHALL flush any pending write when the page is hidden or unloaded, so that the most recent value typed is persisted.

#### Scenario: Rapid typing produces one write
- **WHEN** the user types several characters into an input within 300 ms
- **THEN** the persisted state is written once, after the typing stops

#### Scenario: The last keystroke survives closing the tab
- **WHEN** the user types a value and closes the tab within 300 ms
- **THEN** the typed value is present in the persisted state

#### Scenario: A pending write survives the page being hidden
- **WHEN** the user types a value and then hides the page — switching to another tab or minimising the window — within 300 ms
- **THEN** the typed value is present in the persisted state

### Requirement: A reset control restores the documented defaults
The system SHALL provide a "Reset inputs" control in the header that re-persists the documented defaults, restores every input in every panel to its documented default, recalculates every panel's results from those defaults, and leaves the active tab unchanged.

#### Scenario: Reset returns every field to its default
- **WHEN** the user has changed several inputs and activates "Reset inputs"
- **THEN** every input in every panel shows the default value from the markup, and the results are recalculated from those defaults

#### Scenario: Reset keeps the active tab
- **WHEN** the user is on the Screening tab and activates "Reset inputs"
- **THEN** the Screening tab stays active and no tab switch occurs

#### Scenario: Reset survives a reload
- **WHEN** the user activates "Reset inputs" and then reloads the page
- **THEN** the inputs still show their default values

#### Scenario: The reset recalculates every panel
- **WHEN** the user activates "Reset inputs"
- **THEN** the Calculator, Screening, Optimize, and Buy vs Rent panels all recompute their results from the restored defaults

#### Scenario: A reset solves the frontier once
- **WHEN** the user activates "Reset inputs" while the Optimize tab is active
- **THEN** the Pareto frontier is computed once and rendered once

### Requirement: Unusable stored state falls back to defaults
The system SHALL ignore stored state that is missing, is not valid JSON, or carries an unsupported version, and SHALL use the documented default values instead.

#### Scenario: Corrupt stored state
- **WHEN** the stored value under `homer-inputs-v1` is not valid JSON
- **THEN** the page loads with the default input values and no error is shown

#### Scenario: Unsupported version
- **WHEN** the stored value carries a version other than 1
- **THEN** the page loads with the default input values

### Requirement: Stored state carries only the shared inputs
The system SHALL write only the 13 shared input values and the active tab to the stored payload, and SHALL ignore any stored key that is not one of the shared inputs.

#### Scenario: An unknown stored key is ignored
- **WHEN** the stored payload carries a key that is not one of the 13 shared inputs
- **THEN** the key is ignored on load and is not written back to storage
