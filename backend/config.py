"""
backend/config.py - slim settings for the GPT-web-search backend.

Only three concerns remain server-side:
  1. /api/search        → OpenAI web search (gpt_search.py)
  2. /api/email-report  → PDF report via Resend (api/routes_email.py)
  3. maintenance switch → main.py middleware
"""
from functools import lru_cache
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Event Intelligence Agent"
    debug: bool = False
    frontend_origin: str = "http://localhost:5173"

    # Site-wide kill switch (frontend checks /api/maintenance-status)
    maintenance_mode: bool = False
    maintenance_message: str = ""

    # ── OpenAI (ChatGPT with real web search) ─────────────────────
    openai_api_key: str = ""
    # Must be a model that supports the Responses API `web_search` tool.
    # gpt-6.2-sol (reasoning flagship): OpenAI's listed replacement for
    # gpt-5, which was shut down on 2026-12-11. Most thorough web search
    # + verification; the async job + polling flow (routes_search) covers
    # the wait. Needs OpenAI credit on the account - an empty balance
    # makes the call fail/stall. For cheaper/faster (less thorough) runs
    # set OPENAI_SEARCH_MODEL=gpt-6.1-terra.
    openai_search_model: str = "gpt-6.2-sol"
    # Reasoning effort for the search model: low keeps the iterative
    # search-and-verify behaviour but cuts thinking time from minutes
    # to tens of seconds. Raise to "medium" only if result quality dips.
    openai_reasoning_effort: str = "low"
    openai_timeout_seconds: int = 240
    # Small/cheap model for the live ICP-form parse (role+industry chips).
    # No web search - one tiny JSON completion per debounced form edit.
    # gpt-6-luna: smallest current tier, OpenAI's listed replacement for
    # the retired nano models (gpt-4.1-nano was shut down 2026-10-23).
    # The chips must feel instant, this is a UI hint not the search.
    openai_parse_model: str = "gpt-6-luna"

    # ── Storage (optional - Neon Postgres). Unset = nothing stored. ─
    database_url: str = ""

    # ── Upstash Redis (optional). Unset = no cache, no rate limit. ──
    redis_url: str = ""
    search_cache_ttl_seconds: int = 86400   # identical ICP → reuse result 24h
    search_daily_limit: int = 3             # searches per device AND per IP per UTC day (0 = off)

    # ── Email OTP ──────────────────────────────────────────────────
    # Master switch for the proof-of-mailbox step. On (the default) the
    # ICP form emails a 6-digit code and holds the submit until it's
    # entered; /search then requires a verified email. A sender must
    # also be configured below (Brevo / SMTP / Resend) - with none,
    # /send-verification reports {"skip": true} and the form submits
    # straight through, so the step can never lock users out. Set
    # OTP_ENABLED=false to pause it again without touching code.
    otp_enabled: bool = True

    # ── OTP delivery via Brevo HTTP API (works on Render free) ──────
    # Render's free tier blocks outbound SMTP ports (25/465/587) -
    # "[Errno 101] Network is unreachable" - so the HTTP API (port 443)
    # is the way to send OTPs there. brevo.com → SMTP & API → API keys.
    brevo_api_key: str = ""
    # Verified sender in Brevo (Senders & IPs → add + verify).
    brevo_from_email: str = ""

    # ── OTP delivery via plain SMTP (Google Workspace / Brevo / any) ─
    # NOTE: does NOT work on Render's free tier (SMTP ports blocked) -
    # use the Brevo API above there; SMTP works on paid plans/elsewhere.
    # When SMTP_HOST is set, verification codes are sent over SMTP and
    # Resend is left exclusively for the PDF report. Examples:
    #   Google Workspace: smtp.gmail.com:587, user = your mailbox,
    #                     pass = an App Password (myaccount.google.com
    #                     → Security → 2-Step Verification → App passwords)
    #   Brevo:            smtp-relay.brevo.com:587, user = login email,
    #                     pass = the SMTP key from the Brevo dashboard
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_pass: str = ""
    # From address for OTP mails; defaults to smtp_user when empty.
    smtp_from: str = ""

    # ── Email report (Resend) ─────────────────────────────────────
    resend_api_key: str = ""
    resend_from_email: str = "reports@expotofunnel.com"

    # ── Public contact address ────────────────────────────────────
    # The one shared LeadStrategus inbox. Used as Reply-To on every
    # outgoing mail (OTP + report): the From address must stay a sender
    # verified with the mail provider, but replies land here. The
    # "ExpoToFunnel" display name and subject identify the source site.
    contact_email: str = "mail@leadstrategus.com"

    class Config:
        env_file = ".env"
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    return Settings()


def is_reasoning_model(model: str) -> bool:
    """True for models that accept the Responses API `reasoning` param.
    Everything from gpt-5 onward (and the o-series) is a reasoning model;
    only the legacy gpt-3.5 / gpt-4 / gpt-4o / gpt-4.1 lines are not."""
    m = (model or "").lower()
    return not m.startswith(("gpt-3", "gpt-4"))
