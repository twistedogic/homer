# mobile-summary-strip Specification

## Purpose

Defines the sticky headline strip shown above the form of the Calculator, Screening, and Buy vs Rent panels on phones: which figures each panel reports in it, and how its currency is compacted.
## Requirements
### Requirement: A summary strip reports the panel's headline result
The system SHALL show a summary strip above the input form on the Calculator, Screening, and Buy vs Rent panels, which reports that panel's headline result and remains visible at the top of the viewport while the form scrolls.

#### Scenario: The Calculator strip reports IRR, NPV, and total profit/loss
- **WHEN** the Calculator panel is shown on a phone
- **THEN** the strip reports the IRR, the NPV, and the total profit/loss

#### Scenario: The Screening strip reports the verdict and the IRR
- **WHEN** the Screening panel is shown on a phone
- **THEN** the strip reports the overall verdict (pass, marginal, or fail) and the IRR

#### Scenario: The Buy vs Rent strip reports the wealth gap and the monthly difference
- **WHEN** the Buy vs Rent panel is shown on a phone
- **THEN** the strip reports the wealth gap at the holding period and the monthly difference at that horizon

#### Scenario: The strip stays visible while the form scrolls
- **WHEN** the user scrolls the input form of a panel on a phone
- **THEN** the strip remains visible at the top of the viewport

#### Scenario: The strip updates as the inputs change
- **WHEN** the user changes an input on a phone
- **THEN** the strip's figures update to the recalculated values

#### Scenario: The strip keeps the last valid reading
- **WHEN** the user enters a value that fails validation
- **THEN** the strip continues to show the last validly computed figures

#### Scenario: The strip is not shown on wide screens
- **WHEN** the app is displayed on a viewport wider than 768 pixels
- **THEN** the strip is not shown and the panel's results are shown in their usual place

### Requirement: Currency in the strip is compacted
The system SHALL render currency amounts in the strip in a compact form, abbreviating thousands as `K` and millions as `M`, while the panel's own results keep the exact formatted amount.

#### Scenario: A large NPV is abbreviated
- **WHEN** the NPV is 1,234,567
- **THEN** the strip shows "1.2M"

#### Scenario: A mid-sized amount is abbreviated in thousands
- **WHEN** the NPV is 412,000
- **THEN** the strip shows "412K"

#### Scenario: A small amount is left alone
- **WHEN** the NPV is 940
- **THEN** the strip shows "940"

#### Scenario: A negative amount keeps its sign
- **WHEN** the NPV is -1,234,567
- **THEN** the strip shows "-1.2M"

#### Scenario: The results panel keeps the exact amount
- **WHEN** the NPV is 1,234,567
- **THEN** the panel's results show "HKD 1,234,567"

#### Scenario: The currency unit is stated by the strip's label
- **WHEN** the strip shows a currency amount
- **THEN** the label of that cell states the currency

