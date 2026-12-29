# OTP input

Use one real input behind the native OTP slots.

## Usage

```html
<div class="otp otp-connected" data-bs-otp data-bs-length="6">
  <input
    type="text"
    inputmode="numeric"
    autocomplete="one-time-code"
    minlength="6"
    maxlength="6"
    aria-label="Verification code"
  />
</div>
```

The wrapper contains one named input holding the complete code; the runtime creates the visual slots. Pasting, editing and keyboard movement operate on that input.

Use `getValue()`, `setValue()` and `clear()` as needed. The wrapper emits `input.bs.otpInput` and `complete.bs.otpInput` with `event.value`.

Add `data-bs-groups="[3,3]"` and `data-bs-separator="-"` for grouped slots, or `data-bs-type="alphanumeric"` for letters and digits.

## Examples

- `prefilled`
- `pattern`
- `separator`
- `disabled`
- `controlled`
- `invalid`
- `four-digits`
- `alphanumeric`
- `form`
- `rtl`

## Requirements

- Strapcn base CSS
- Strapcn base JavaScript
