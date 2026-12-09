const CORRECT_EMAIL_REGEX = /^[0-9A-Z"!#$%^{}`~&'+-=_./]+@[0-9\p{L}.-]+$/iu

export function isCorrectEmail(value: string): boolean {
  return CORRECT_EMAIL_REGEX.test(value)
}
