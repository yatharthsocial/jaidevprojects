// Strict rules for the enquiry forms, shared by the contact form, the popup
// and the API route, so the browser and the server always agree.

// Countries offered in the phone code dropdown. `len` is the number of digits
// after the country code; `start` is what a mobile number begins with there.
// Add a row here to offer another country.
export type Country = {
  iso: string;
  name: string;
  dial: string;
  len: [min: number, max: number];
  start?: RegExp;
};

export const COUNTRIES: Country[] = [
  { iso: "IN", name: "India", dial: "91", len: [10, 10], start: /^[6-9]/ },
  { iso: "AE", name: "United Arab Emirates", dial: "971", len: [9, 9], start: /^5/ },
  { iso: "SA", name: "Saudi Arabia", dial: "966", len: [9, 9], start: /^5/ },
  { iso: "QA", name: "Qatar", dial: "974", len: [8, 8], start: /^[3-7]/ },
  { iso: "OM", name: "Oman", dial: "968", len: [8, 8], start: /^[79]/ },
  { iso: "KW", name: "Kuwait", dial: "965", len: [8, 8], start: /^[569]/ },
  { iso: "BH", name: "Bahrain", dial: "973", len: [8, 8], start: /^[36]/ },
  { iso: "US", name: "United States / Canada", dial: "1", len: [10, 10], start: /^[2-9]/ },
  { iso: "GB", name: "United Kingdom", dial: "44", len: [10, 10], start: /^7/ },
  { iso: "SG", name: "Singapore", dial: "65", len: [8, 8], start: /^[89]/ },
  { iso: "AU", name: "Australia", dial: "61", len: [9, 9], start: /^4/ },
  { iso: "MY", name: "Malaysia", dial: "60", len: [9, 10], start: /^1/ },
  { iso: "NZ", name: "New Zealand", dial: "64", len: [8, 10], start: /^2/ },
  { iso: "DE", name: "Germany", dial: "49", len: [10, 11], start: /^1/ },
];

export const DEFAULT_COUNTRY = COUNTRIES[0];

export const countryByIso = (iso: string) => COUNTRIES.find((c) => c.iso === iso) ?? DEFAULT_COUNTRY;

// ---- Name: letters and single spaces only -------------------------------

export const NAME_MAX = 50;
// Letters from any script (so Kannada and Hindi names work too), with the
// combining marks those scripts need, separated by single spaces.
const NAME_RE = /^[\p{L}\p{M}]+(?: [\p{L}\p{M}]+)*$/u;

// Applied as the visitor types: digits and symbols never appear, and spaces
// can't pile up.
export function cleanName(input: string) {
  return input
    .replace(/[^\p{L}\p{M} ]/gu, "")
    .replace(/ {2,}/g, " ")
    .replace(/^ /, "")
    .slice(0, NAME_MAX);
}

export function nameError(name: string) {
  const v = name.trim();
  if (!v) return "Please enter your name.";
  if (!NAME_RE.test(v)) return "Use letters only, with no numbers or symbols.";
  if (v.replace(/ /g, "").length < 2) return "Please enter your full name.";
  return "";
}

// ---- Phone: digits only, checked against the chosen country -------------

// Applied as the visitor types or pastes: only digits stay. A pasted
// "+91 99004 59388" or "099004 59388" is reduced to the local number.
export function cleanPhone(input: string, country: Country) {
  let d = input.replace(/\D/g, "");
  const max = country.len[1];
  if (d.length > max && d.startsWith(country.dial)) d = d.slice(country.dial.length);
  if (d.length > max && d.startsWith("0")) d = d.replace(/^0+/, "");
  if (d.startsWith("0")) d = d.replace(/^0+/, "");
  return d.slice(0, max);
}

export function phoneError(digits: string, country: Country) {
  const [min, max] = country.len;
  const size = min === max ? `${min}-digit` : `${min} to ${max} digit`;
  if (!digits) return "Please enter your phone number.";
  if (!/^\d+$/.test(digits)) return "Use digits only.";
  if (digits.length < min || digits.length > max) return `Enter a valid ${size} mobile number.`;
  if ((country.start && !country.start.test(digits)) || /^(\d)\1+$/.test(digits)) {
    return `That doesn't look like a valid ${country.name} mobile number.`;
  }
  return "";
}

// The form sends the number as "+91 9900459388".
export const formatPhone = (digits: string, country: Country) => `+${country.dial} ${digits}`;

// Server side: checks a "+<code> <number>" string from the form.
export function isValidFullPhone(value: string) {
  const m = /^\+(\d{1,4}) (\d{6,14})$/.exec(value);
  if (!m) return false;
  const country = COUNTRIES.find((c) => c.dial === m[1]);
  return !!country && !phoneError(m[2], country);
}

// ---- Email (popup only) --------------------------------------------------

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

export function emailError(email: string) {
  const v = email.trim();
  if (!v) return "Please enter your email address.";
  if (!EMAIL_RE.test(v) || v.length > 120) return "Please enter a valid email address.";
  return "";
}
