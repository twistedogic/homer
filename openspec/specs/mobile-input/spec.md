# mobile-input Specification

## Purpose

Defines the phone behaviour of the editable fields: the 16px sizing that stops iOS Safari magnifying the viewport on focus, the rule that an empty field is not yet an invalid one, and the rule that an unfinished value never propagates from one panel to another.

## Requirements

### Requirement: Inputs render at a zoom-safe size
The system SHALL render every editable input and every select at a computed font-size of at least 16 pixels, so that focusing a field on iOS Safari does not magnify the viewport.

#### Scenario: Focusing a calculator field leaves the zoom level alone
- **WHEN** the user focuses the price field on a phone
- **THEN** the viewport stays at its current zoom level

#### Scenario: Threshold controls are zoom-safe
- **WHEN** the user focuses a threshold input or the threshold preset select on a phone
- **THEN** the viewport stays at its current zoom level

#### Scenario: The zoom does not survive a tab switch
- **WHEN** the user switches tabs while a field in the previous tab is focused
- **THEN** the viewport is still at its original zoom level when the new tab is shown

### Requirement: An unfinished value is not an invalid value
The system SHALL NOT apply the invalid treatment to a field whose value is empty. The invalid treatment SHALL be applied to any non-empty value that fails a range rule, including a value that is not a number.

#### Scenario: Clearing a field does not paint it invalid
- **WHEN** the user clears the price field
- **THEN** the price field does not carry the invalid treatment

#### Scenario: A half-typed decimal does not paint it invalid
- **WHEN** the user is part-way through typing a decimal number in the price field
- **THEN** the price field does not carry the invalid treatment

#### Scenario: An out-of-range number is still flagged
- **WHEN** the user enters a price of -1
- **THEN** the price field carries the invalid treatment

#### Scenario: A non-numeric entry is still flagged
- **WHEN** the user enters a non-numeric value in the price field
- **THEN** the price field carries the invalid treatment

### Requirement: A non-numeric value does not propagate between panels
The system SHALL NOT copy a non-numeric value out of one panel's shared field into the other panels' shared fields.

#### Scenario: A half-typed price does not reach the other panels
- **WHEN** the user types "3." into the Calculator price field
- **THEN** the Screening, Optimize, and Buy vs Rent price fields still hold their previous values
- **AND** no field anywhere displays "NaN"

#### Scenario: A completed number still propagates
- **WHEN** the user finishes typing a valid price in the Calculator panel
- **THEN** the same price appears in the Screening, Optimize, and Buy vs Rent panels

### Requirement: The form fits the phone viewport
The system SHALL lay out every panel so that the page never extends beyond the width of the phone screen, and SHALL give the panel card the same width as the tab navigation bar.

#### Scenario: No sideways scrolling on any tab
- **WHEN** the user opens Homer on a phone and switches through the tabs
- **THEN** the page is exactly as wide as the screen and the page does not scroll sideways

#### Scenario: The form lines up with the navigation bar
- **WHEN** the user opens any tab on a phone
- **THEN** the panel card is exactly as wide as the tab navigation bar

#### Scenario: A wide table scrolls inside its card
- **WHEN** the cash flow or screening table is wider than the card on a phone
- **THEN** the table scrolls sideways inside the card and the card does not grow

#### Scenario: A focused field does not scale the page
- **WHEN** the user focuses a field on a phone
- **THEN** the page is not scaled down to fit the screen, so the field keeps its size and the viewport stays at its current zoom level
