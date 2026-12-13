import assert from "node:assert/strict"
import { test } from "node:test"

import { normalizeMailboxAddress } from "./mailbox_address.ts"

test("normalizes bare address to lowercase local and domain", () => {
    const result = normalizeMailboxAddress("  Alice@Example.COM ")
    assert.deepEqual(result, {
        ok: true,
        address: "Alice@Example.COM",
        normalized: "alice@example.com",
    })
})

test("extracts address from display-name angle form", () => {
    const result = normalizeMailboxAddress("Alice Example <Alice@Example.COM>")
    assert.equal(result.ok, true)
    assert.equal(result.normalized, "alice@example.com")
})

test("rejects empty and malformed values", () => {
    assert.equal(normalizeMailboxAddress("").ok, false)
    assert.equal(normalizeMailboxAddress("no-at-sign").ok, false)
    assert.equal(normalizeMailboxAddress("@nodomain.com").ok, false)
    assert.equal(normalizeMailboxAddress("local@").ok, false)
    assert.equal(normalizeMailboxAddress(null).reason, "empty")
})
