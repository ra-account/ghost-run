"""Fetches the newest NOAA buoy readings and the National Weather Service forecast for Ghost Run.

Usage: python3 desk.py out.json
Run by .github/workflows/ghost-desk.yml, which publishes the result to the ghost-data branch."""
import json, re, sys, urllib.request

BUOYS = ["44020", "44008", "44097", "44011"]


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "ghost-run (github.com)"})
    return urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")


def buoy(sid, text):
    top = text.split("Wave Summary")[0]
    def num(pat):
        m = re.search(pat, top)
        return float(m.group(1)) if m else None
    wind = re.search(r"Wind:\s+(\w+) \((\d+)°?\), ([\d.]+) kt", top)
    at = re.search(r"(\d+:\d+ [ap]m) (\w+)", top)
    when = at.group(1) if at else ""
    if at and at.group(2) in ("AST", "ADT"):  # Georges Bank reports Atlantic time
        h, rest = when.split(":")
        half = rest[-2:]
        hour = int(h) % 12 + (12 if half == "pm" else 0) - 1
        hour %= 24
        when = f"{hour % 12 or 12}:{rest[:2]} {'pm' if hour >= 12 else 'am'}"
    return dict(id=sid, at=when, wave=num(r"Seas:\s+([\d.]+)"), per=num(r"Peak Period:\s+([\d.]+)"),
                wind=float(wind.group(3)) if wind else None, dir=wind.group(1) if wind else "",
                deg=float(wind.group(2)) if wind else None, gust=num(r"Gust:\s+([\d.]+)"),
                water=num(r"Water Temp:\s+([\d.]+)"))


def nws(text):
    body = re.sub(r"\r", "", text)
    issued = re.search(r"^(\d{3,4}) ([AP]M) E[SD]T (\w{3})", body, re.M)
    alerts = [re.sub(r"\s+", " ", a).strip(" .").capitalize() for a in re.findall(r"^\.\.\.([A-Z][\s\S]*?)\.\.\.$", body, re.M)]
    days = dict(MON="Monday", TUE="Tuesday", WED="Wednesday", THU="Thursday", FRI="Friday", SAT="Saturday", SUN="Sunday",
                NIGHT="night", AND="and", THROUGH="through")
    rows = []
    for name, para in re.findall(r"^\.([A-Z][A-Z ]*?)\.\.\.([\s\S]*?)(?=^\.[A-Z]|^\$\$|^Seas are reported|\Z)", body, re.M):
        para = re.sub(r"\s+", " ", para)
        wind = re.split(r"\s*Seas\b", para)[0].replace(" kt", "").strip(" .")
        seas = re.search(r"Seas (?:around |up to )?(.*?)\.(?: |$)", para)
        label = " ".join(days.get(w, w.lower()) for w in name.split())
        rows.append([label[0].upper() + label[1:], wind[:110], seas.group(1).replace(" ft", "") if seas else ""])
    t = issued.group(1) if issued else ""
    stamp = f"{int(t[:-2])}:{t[-2:]} {issued.group(2).lower()} {days.get(issued.group(3).upper(), '')}".strip() if issued else ""
    return dict(alert=". ".join(alerts) + "." if alerts else "No advisory or warning posted.", issued=stamp, rows=rows[:9])


def main(out):
    d = dict(buoys=[], nws=None)
    for b in BUOYS:
        try:
            d["buoys"].append(buoy(b, get(f"https://www.ndbc.noaa.gov/data/latest_obs/{b}.txt")))
        except Exception as e:
            print("buoy", b, e)
    try:
        d["nws"] = nws(get("https://tgftp.nws.noaa.gov/data/forecasts/marine/coastal/an/anz255.txt"))
    except Exception as e:
        print("nws", e)
    if not d["buoys"] and not d["nws"]:
        sys.exit("nothing fetched")
    json.dump(d, open(out, "w"), indent=1)


if __name__ == "__main__":
    main(sys.argv[1])
