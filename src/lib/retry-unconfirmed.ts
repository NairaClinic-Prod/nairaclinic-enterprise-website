// Paystack can take a few seconds to mark a payment paid after the payer returns, so "not confirmed yet" is asked again a few times
export async function retryWhileUnconfirmed<T>(run: () => Promise<T>, tries = 4, waitMs = 2500): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await run()
    } catch (error) {
      const pending = error instanceof Error && /not confirmed/i.test(error.message)
      if (!pending || attempt >= tries) throw error
      await new Promise((resolve) => setTimeout(resolve, waitMs))
    }
  }
}
