import { Hono } from "hono"

import { normalizeMailboxAddress } from "../utils/mailbox_address"

const api = new Hono<HonoCustomType>()

api.get("/open_api/mailbox/normalize", (c) => {
    const address = c.req.query("address") ?? ""
    const result = normalizeMailboxAddress(address)
    return c.json(result, result.ok ? 200 : 400)
})

export { api }
