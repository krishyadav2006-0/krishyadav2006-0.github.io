# Factory Defect Tracker

Records defects found on factory parts and shows which few causes make most of the trouble (a Pareto list).

**[Try it in the browser](https://krishyadav2006-0.github.io/projects/defect-tracker/)**. There, records stay in your own browser and the first ones are made up.

## Run the full version

Needs Node.js 22.13 or newer and no packages.

```
node server.js     # then open http://localhost:3000
```

Records are kept in `defects.db` (SQLite). The server listens only to your own computer. It has no login, so add one before you open it to a network.

## The REST API

| Request | What it does |
| --- | --- |
| `GET /api/defects` | All records. Add `?type=`, `?part=` or `?severity=` to filter |
| `POST /api/defects` | Saves a record, or says what is wrong with it |
| `DELETE /api/defects/:id` | Removes a record |
| `GET /api/stats` | Totals, and the causes from the biggest down |

```
curl -X POST localhost:3000/api/defects -H "content-type: application/json" \
  -d '{"part":"Housing B","type":"Porosity","severity":"Major","quantity":3,"date":"2026-12-30"}'
```

`defects.js` holds the rules and the sums, and both versions use it. Test with `node --test`.
