// Every backend function returns { data, error } and never throws.
// When something goes wrong, error is { code, message }: show `message`,
// check `code`.
export const ok = (data = null) => ({ data, error: null })
export const fail = (code, message) => ({ data: null, error: { code, message } })

export const unknownError = (error) => {
  console.error(error)
  return fail('unknown', 'Something went wrong. Please try again.')
}
