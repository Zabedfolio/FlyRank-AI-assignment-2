# Settings Form Implementation: Round 1 vs Round 2 Comparison

## Feature Built
The feature built is an Account Settings Form component in React. In Round 1, the form was built based on a vague requirement ("Build a settings form with validation"), resulting in a bare-minimum implementation using raw React state hooks. In Round 2, the form was built using a precise, robust spec requiring a strict Zod schema, React Hook Form integration, WCAG accessibility standards, explicit keyboard routing, and a simulated server-side save failure status.

## Round 1 vs Round 2 Analysis

### 1. Correctness and Validation
Round 1 validation was manual and incomplete. It used basic JavaScript conditionals to check field presence and verified the email address using a rudimentary `@` inclusion check:
```javascript
if (!email) {
  newErrors.email = 'Email is required';
} else if (!email.includes('@')) {
  newErrors.email = 'Invalid email';
}
```
This fails to catch invalid emails such as `test@` or whitespace-only inputs. Round 2 replaces this manual verification with a formal Zod validation schema that ensures strict compliance:
```typescript
export const settingsSchema = z.object({
  displayName: z
    .string()
    .min(1, 'Name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be at most 50 characters')
    .refine((val) => val.trim().length > 0, {
      message: 'Name is required',
    }),
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Invalid email address'),
  notificationPreference: z.enum(['all', 'mentions', 'none']),
});
```

### 2. Accessibility
Round 1 completely lacked accessibility, using generic `<div>` wrappers instead of `<label>` tags and containing no focus outline styles or ARIA attributes:
```html
<div>Username:</div>
<input type="text" value={username} onChange={(e) => setUsername(e.target.value)} />
```
Round 2 wires every input to a corresponding `<label>` tag using `htmlFor` attributes, binds error containers using `aria-describedby` when errors exist, maps error presence to `aria-invalid`, and incorporates visible `:focus-visible` focus outlines:
```html
<label className="form-label" htmlFor="displayName">
  Display Name
</label>
<input
  id="displayName"
  type="text"
  className={`form-input ${errors.displayName ? 'input-error' : ''}`}
  aria-invalid={errors.displayName ? 'true' : 'false'}
  aria-describedby={errors.displayName ? 'displayName-error' : undefined}
  {...register('displayName')}
/>
```

### 3. Edge Cases & API Simulation
Round 1 did not address save failures and had a critical UX flaw: it wiped the form values on save. Round 2 implements simulated network errors with a retry mechanism and persists form values upon successful submission to prevent data loss.

### 4. Concrete AI Mistakes Caught
A major AI mistake in Round 1 was clearing form state on submit. In settings forms, resetting values is an incorrect design pattern, as users expect to see their saved configuration. Wiping the state requires the user to re-enter all fields if they want to modify their settings again.

## End-to-End Velocity
While Round 2 required more initial code generation and setup (such as configuring Vitest, writing tests, and configuring ARIA bindings), it was **faster end-to-end**. Because of the explicit requirements and automated test suite, we avoided the high review and manual debugging costs associated with catching accessibility issues, validation bugs (like whitespace-only names), or state preservation errors during integration.
