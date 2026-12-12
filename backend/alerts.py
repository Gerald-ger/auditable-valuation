"""Price alerts: when the price reaches a level the user set.

**What an alert is.** A level, and the last price read for it. It fires when a
reading lands on the other side of the level from the reading before it, or on
it. So the direction is never stored, and never has to be re-derived: an alert
set at 110 while the price is 100 waits for a rise, and the same alert on a line
later dragged to 95 waits for a fall, because the readings on either side of the
move are both above 95.

**When it is checked.** Only when the page asks: the browser calls the check
every 60 seconds while the app is open. Nothing runs on a schedule in the
backend, because a notification needs a page to show it in. Two consequences,
both stated in the interface:

- a price that crosses the level and comes back between two checks is missed;
- a level the price crossed while the page was closed, and is still beyond,
  fires on the first check after it is opened again, because the last reading
  is kept.

**What price.** `data_provider.live_price`, the quote the Tracker shows, cached
for 60 seconds. The vendor delays some exchanges: 0700.HK measured 15 minutes
behind on 2026-08-14. An alert can only be as current as that quote.
"""
from __future__ import annotations


def crossed(last: float | None, level: float, now: float) -> bool:
    """Whether the price reached `level` between two readings.

    Reaching the level counts, so a price that stops exactly on it fires. A
    previous reading exactly on the level does not: from there no direction is
    known, and the next reading supplies one.
    """
    if last is None:
        return False
    return last < level <= now or last > level >= now


def waits_for(alert: dict) -> str | None:
    """'rise' or 'fall' for an armed alert, from where the price was last read.

    None when the last reading sits exactly on the level, and for a fired alert,
    which waits for nothing.
    """
    if alert.get("triggered_at") is not None:
        return None
    last, level = alert.get("last_price"), alert["level"]
    if last is None or last == level:
        return None
    return "rise" if last < level else "fall"
