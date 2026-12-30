# Spec Delta

## ADDED Requirements

### Requirement: Stored state carries only the shared inputs
The system SHALL write only the 11 shared input values and the active tab to the stored payload, and SHALL ignore any stored key that is not one of the shared inputs.

#### Scenario: An unknown stored key is ignored
- **WHEN** the stored payload carries a key that is not one of the 11 shared inputs
- **THEN** the key is ignored on load and is not written back to storage

## MODIFIED Requirements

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
