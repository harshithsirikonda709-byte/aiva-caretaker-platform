export async function lockCaretakerBookings(transaction, caretakerProfileId) {
  await transaction.$queryRaw`
    SELECT pg_advisory_xact_lock(
      hashtextextended(${caretakerProfileId}, 0)
    )
  `;
}
