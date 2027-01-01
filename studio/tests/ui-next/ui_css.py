# L8.3 CSS uses short root attributes with the same specificity as the original classes.
import re

ROOT_ALIASES = {
    "u": "uiNext",
    "m": "uiNext-motion",
    "l": "uiNext-milk",
    "t": "uiNext-tools",
    "w": "uiNext-west",
}

def expand(text):
    def root(m):
        return re.sub(r"\[([umltw])\]", lambda a: "." + ROOT_ALIASES[a.group(1)], m.group(0))
    return re.sub(r"html\[u\](?:\[[umltw]\]|:not\(\[m\]\)|\.[\w-]+)*", root, text)
