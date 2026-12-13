export type NormalizeMailboxResult = {
    ok: boolean
    address: string
    normalized: string | null
    reason?: string
}

const ANGLE_ADDR = /^([^<>]*?)<\s*([^<>@\s]+@[^<>@\s]+)\s*>\s*$/

/**
 * Normalize a mailbox address for comparison / lookup.
 * Accepts bare addresses or `Display Name <local@domain>` forms.
 */
export const normalizeMailboxAddress = (
    input: string | null | undefined,
): NormalizeMailboxResult => {
    const address = typeof input === "string" ? input.trim() : ""
    if (!address) {
        return { ok: false, address, normalized: null, reason: "empty" }
    }

    const angled = ANGLE_ADDR.exec(address)
    const candidate = (angled?.[2] ?? address).trim()
    const at = candidate.lastIndexOf("@")
    if (at <= 0 || at === candidate.length - 1) {
        return { ok: false, address, normalized: null, reason: "invalid" }
    }

    const local = candidate.slice(0, at).trim().toLowerCase()
    const domain = candidate.slice(at + 1).trim().toLowerCase()
    if (!local || !domain || domain.includes("@") || /\s/.test(local) || /\s/.test(domain)) {
        return { ok: false, address, normalized: null, reason: "invalid" }
    }

    return { ok: true, address, normalized: `${local}@${domain}` }
}
