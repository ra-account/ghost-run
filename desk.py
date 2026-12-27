"""Fetches the newest NOAA buoy readings and the National Weather Service forecast for Ghost Run.

Usage: python3 desk.py out.json
Run by .github/workflows/ghost-desk.yml, which publishes the result to the ghost-data branch."""
import datetime, json, re, sys, urllib.request
from zoneinfo import ZoneInfo

BUOYS = ["44020", "44008", "44097", "44011"]


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "ghost-run (github.com)"})
    return urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")


def buoy(sid, text):
    """Newest value of each reading from the last three hours of an NDBC realtime2 file (metric, UTC)."""
    rows = [r.split() for r in text.splitlines() if r and not r.startswith("#")]
    names = text.splitlines()[0].lstrip("#").split()
    when = lambda r: datetime.datetime(*map(int, r[:5]), tzinfo=datetime.timezone.utc)
    first = when(rows[0])
    def newest(key):
        i = names.index(key)
        for r in rows:
            if first - when(r) > datetime.timedelta(hours=3):
                return None
            if r[i] != "MM":
                return float(r[i])
    knots = lambda v: None if v is None else round(v * 1.94384, 1)
    deg, water, wave = newest("WDIR"), newest("WTMP"), newest("WVHT")
    local = first.astimezone(ZoneInfo("America/New_York"))
    points = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"]
    return dict(id=sid, at=f"{local.hour % 12 or 12}:{local.minute:02d} {'am' if local.hour < 12 else 'pm'}", utc=first.isoformat(),
                wave=None if wave is None else round(wave * 3.28084, 1), per=newest("DPD"), wind=knots(newest("WSPD")),
                gust=knots(newest("GST")), deg=deg, dir="" if deg is None else points[round(deg / 22.5) % 16],
                water=None if water is None else round(water * 1.8 + 32, 1))


def nws(text):
    body = re.sub(r"\r", "", text)
    issued = re.search(r"^(\d{3,4}) ([AP]M) E[SD]T (\w{3})", body, re.M)
    alerts = [re.sub(r"\s+", " ", a).strip(" .").capitalize().replace("sunday", "Sunday").replace("monday", "Monday").replace("tuesday", "Tuesday").replace("wednesday", "Wednesday").replace("thursday", "Thursday").replace("friday", "Friday").replace("saturday", "Saturday") for a in re.findall(r"^\.\.\.([A-Z][\s\S]*?)\.\.\.$", body, re.M)]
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
            d["buoys"].append(buoy(b, get(f"https://www.ndbc.noaa.gov/data/realtime2/{b}.txt")))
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
