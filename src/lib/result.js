export const ok = (data = null) => ({ data, error: null })
export const fail = (code, message) => ({ data: null, error: { code, message } })

export const unknownError = (error) => {
  console.error(error)
  return fail('unknown', 'Something went wrong. Please try again.')
}
