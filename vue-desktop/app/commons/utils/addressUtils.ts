export interface EmailParts {
  name: string
  email: string
  fullEmail: string
}

const CORRECT_EMAIL_REGEX = /^[0-9A-Z"!#$%^{}`~&'+-=_./]+@[0-9\p{L}.-]+$/iu

export function isCorrectEmail(value: string): boolean {
  return CORRECT_EMAIL_REGEX.test(value)
}

export function getFullEmail(name: string, email: string): string {
  if (email.length === 0) {
    return name
  }

  if (name.length === 0) {
    return email
  }

  if (isCorrectEmail(name) || name.includes(',')) {
    return `"${name}" <${email}>`
  }

  return `${name} <${email}>`
}

export function getEmailParts(fullEmail: string, ignoreQuotesInName = false): EmailParts {
  let quote1Pos = fullEmail.indexOf('"')
  const quote2Pos = fullEmail.indexOf('"', quote1Pos + 1)
  let leftBracketPos = fullEmail.indexOf('<', quote2Pos)
  let prevLeftBracketPos = -1

  while (leftBracketPos !== -1) {
    prevLeftBracketPos = leftBracketPos
    leftBracketPos = fullEmail.indexOf('<', leftBracketPos + 1)
  }

  leftBracketPos = prevLeftBracketPos
  const rightBracketPos = fullEmail.indexOf('>', leftBracketPos + 1)

  let name = ''
  let email = ''

  if (leftBracketPos === -1) {
    email = fullEmail.trim()
  } else {
    quote1Pos = ignoreQuotesInName ? -1 : quote1Pos
    name =
      quote1Pos === -1
        ? fullEmail.substring(0, leftBracketPos).trim()
        : fullEmail.substring(quote1Pos + 1, quote2Pos).trim()
    email = fullEmail.substring(leftBracketPos + 1, rightBracketPos).trim()
  }

  if (!email.includes('@')) {
    name = email
    email = ''
  }

  return {
    name,
    email,
    fullEmail: getFullEmail(name, email),
  }
}

function getFirstSeparatorPosition(value: string, separators: string[]): number {
  let position = -1

  for (const separator of separators) {
    const separatorPos = value.indexOf(separator)

    if (separatorPos !== -1 && (position === -1 || separatorPos < position)) {
      position = separatorPos
    }
  }

  return position
}

export function getArrayRecipients(
  recipients: string,
  includeLastIncorrectEmail = false,
): EmailParts[] {
  const separators = [',', ';', ' ']
  let startRecipient = ''
  let endRecipient = recipients
  const result: EmailParts[] = []

  while (endRecipient.length > 0) {
    let position = getFirstSeparatorPosition(endRecipient, separators)
    let nextPosition = position

    while (nextPosition !== -1 && separators.includes(endRecipient[nextPosition + 1] ?? '')) {
      nextPosition += 1
    }

    if (position === -1) {
      const fullEmail = startRecipient + endRecipient
      const recipient = getEmailParts(fullEmail)

      if (includeLastIncorrectEmail || isCorrectEmail(recipient.email)) {
        result.push(recipient)
      }

      break
    }

    const fullEmail = startRecipient + endRecipient.substring(0, position)
    const recipient = getEmailParts(fullEmail)

    if (isCorrectEmail(recipient.email)) {
      result.push(recipient)
      startRecipient = ''
    } else {
      startRecipient += endRecipient.substring(0, nextPosition + 1)
    }

    endRecipient = endRecipient.substring(nextPosition + 1)
  }

  return result
}

export function getIncorrectEmailsFromAddressString(addresses: string): string[] {
  const emails = addresses.replace(/"[^"]*"/g, '').replace(/;/g, ',').split(',')
  const incorrectEmails: string[] = []

  for (const entry of emails) {
    const fullEmail = entry.trim()

    if (fullEmail.length === 0) {
      continue
    }

    const emailParts = getEmailParts(fullEmail)

    if (!isCorrectEmail(emailParts.email)) {
      incorrectEmails.push(emailParts.email)
    }
  }

  return incorrectEmails
}
