"""Poll browser state without Playwright's in-page string evaluation helper."""
from time import monotonic
def wait_until(page, predicate, arg=None):
    deadline = monotonic() + 15
    while not page.evaluate(predicate, arg):
        if monotonic() >= deadline:
            raise AssertionError(predicate)
        page.wait_for_timeout(40)
