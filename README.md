# Ghost Run

Route, fuel, tide, weather and fishing planner for boats running from Nantucket to the canyons.
A planning aid only. The chart, waypoints and currents are not for navigation.

| File | What it holds |
| --- | --- |
| `index.html`, `app.js` | The page and the planner |
| `boats.js` | Boat database. Add a boat by adding a line |
| `chart.js`, `seafloor.jpg` | Seafloor (ETOPO1) and coastline (GSHHG) |
| `tides.js` | Tide engine, [@neaps/tide-predictor](https://github.com/openwatersio/neaps), MIT |
| `forecast.js` | Saved forecast, used only when the live feeds can't be reached |
| `live.js` | Loads live wind, seas and water temperature from Open-Meteo.com (CC BY 4.0) each time the page opens |
| `desk.py` | Fetches NOAA buoys and the National Weather Service forecast. A GitHub Action runs it twice an hour and publishes to the `ghost-data` branch |
| `sw.js` | Keeps the app and the last data on the phone for use offshore |

Fuel dock prices are typed in or last posted figures, not live. Ask Ghost, boat lookup and price checks work only in the Claude version.
