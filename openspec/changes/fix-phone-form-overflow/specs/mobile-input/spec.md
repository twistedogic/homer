# Spec Delta

## ADDED Requirements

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
