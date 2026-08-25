# Project Commands and Rules

## Build and Test Commands
- **Install Dependencies**: `npm install`
- **Run Dev Server**: `npm run dev`
- **Run Tests**: `npx vitest run` or `npm run test` (if configured)
- **Run Single Test File**: `npx vitest run src/components/SettingsForm.test.tsx`

## Project rules
- **Form Architecture**: All inputs in interactive forms must be controlled via React Hook Form integrated with a Zod schema resolver; raw React `useState` hooks per input field are strictly prohibited.
- **Accessibility (WCAG)**: Every input element must have an associated `<label>` tag referenced by a matching `htmlFor` attribute. When in an error state, inputs must dynamically bind `aria-invalid="true"` and an `aria-describedby` attribute targeting the error container's specific ID.
- **Validation Test Coverage**: Any custom form validation logic must be accompanied by unit tests validating the following edge cases: empty input submission, whitespace-only string, and at least one malformed value format.
- **State Preservation**: Forms must preserve user-entered values in all fields on validation failure, mock API save failure, or successful save states; blanking out form values or resetting to defaults on success is prohibited.
