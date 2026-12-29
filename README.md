# Vilka · Food delivery in Astana

**Islam Kulanbayev, BDA-2503**

Advanced Databases (NoSQL), Midterm Project, Topic 2

Can a kitchen raise the price of beef lagman without changing yesterday’s receipt? Can a courier confirm pickup twice? This project tests both questions on the four-collection model from Assignment 3.

[Report](docs/midterm/Midterm_Kulanbayev_BDA-2503.pdf) · [Six slides](docs/midterm/Defense.pptx) · [Final CRD](docs/midterm/Final_CRD.png) · [Use cases](docs/midterm/Use_cases.png) · [Sequence](docs/midterm/Sequence.png) · [Query results](docs/midterm/results)

## Build from an empty MongoDB instance

Run the commands in **PowerShell** from a writable folder. Tested on Windows using Git 2.51.0, Node.js 24.24.0, npm 11.6.2, MongoDB Community Server 8.0.16, mongosh 2.14.3 and Database Tools 100.20.1 (mongoimport). The lockfile pins the MongoDB Node.js driver to 6.20.0. Install the shell and Database Tools separately and add their bin folders to PATH. No Atlas account, web server or external dataset is needed.

```powershell
git clone https://github.com/lorvexis/vilka-mongodb-midterm.git
Set-Location vilka-mongodb-midterm
node --version
npm.cmd --version
mongosh --version
mongoimport --version
npm.cmd ci
Copy-Item .env.example .env
```

Start your MongoDB service. For a separate local MongoDB 8.0 installation on Windows, one alternative is to run the following in another terminal and leave it open. Use the actual path to your 8.0 binary. Skip this if your server is already running.

```powershell
New-Item -ItemType Directory -Force "$HOME/vilka-lab-db" | Out-Null
& "C:/Program Files/MongoDB/Server/8.0/bin/mongod.exe" --dbpath "$HOME/vilka-lab-db" --bind_ip 127.0.0.1 --port 27816
```

Edit the local `.env` if necessary. The example uses localhost port 27017. For the separate server change the port to 27816. Select a dedicated empty database named `vilka_midterm` or `vilka_midterm_1`, `vilka_midterm_2`, etc. Use one connection line with no surrounding quotes. An existing process environment variable takes precedence over the file. Clear that override before running this sequence.

```powershell
Remove-Item Env:MONGODB_URI -ErrorAction SilentlyContinue
$uri = (Get-Content .env -Raw).Trim().Split('=',2)[1]
mongosh $uri --quiet --eval 'print(db.getName(), db.version())'
npm.cmd run build
npm.cmd test
npm.cmd run demo
npm.cmd run queries
node tests/compare.js
```

1. **Build** refuses a nonempty database. It generates the four local files, creates strict validators, loads profiles and restaurants with insertMany and imports orders with mongoimport. No existing database is dropped.
2. **Test** checks counts, schema settings, ten invalid structures, a negative fee and all references including dish codes. Expect zero orphans and code 121 for the rejected fee. Run this before the mutating query suite.
3. **Demo** executes Q01 and Q03 through the Node.js driver. It reads the 5,650 KZT receipt and tries pickup twice. Expect modified counts 1 then 0. The --restore option resets only the demonstration order so Q03 can run again. This reset is for an isolated classroom database.
4. **Queries** executes Q01–Q14 once in filename order. Each file runs in a separate mongosh process. Output goes to the terminal and .tmp/. Q04 adds O90001. Q13 and Q14 add and remove two unaccepted quotes. The final count is 90,001 orders. The last command compares all outputs with the saved run, ignoring whitespace. Use a fresh database suffix for another run.

### Exact import commands

These are the manual equivalent of the build step. Use them **instead of** npm run build on an empty database after setting $uri as above. Run the remaining tests and demo normally.

```powershell
node data/generate.js
mongosh $uri --quiet --file schema/create_collections.js
mongosh $uri --quiet --file data/load.js
mongoimport --uri $uri --collection orders --file data/generated/orders.json --stopOnError
```

The orders file contains one Extended JSON document per line. Do not use --jsonArray. The $date wrapper preserves BSON dates. IDs are strings by design. The database name comes from the URI. Keep .env private.

### Rehearsing a rebuild

Prefer a new suffix. If asked to drop the practice database during the defense, check the host and database name first. The following optional command deletes **only** the disposable local database named `vilka_midterm_practice`. It requires that exact name in .env and a local server on port 27816. Never point this exercise at production.

```powershell
$uri = (Get-Content .env -Raw).Trim().Split('=',2)[1]
if ($uri -ne 'mongodb://127.0.0.1:27816/vilka_midterm_practice') { throw 'Wrong practice database' }
mongosh $uri --quiet --eval 'db.dropDatabase()'
npm.cmd run build
npm.cmd test
npm.cmd run demo
```

## How to present the workload

On a fresh baseline, run `npm.cmd run demo`. For individual shell files, use the following command pattern. Q01 and Q02 are read-only. Use the full ordered suite for dependent writes.

```powershell
mongosh $uri --quiet --file queries/midterm/q01_receipt.js
mongosh $uri --quiet --file queries/midterm/q02_menu.js
```

| File | A3 operation | Behavior |
|---|---:|---|
| Q01 | 1 | Read the customer’s receipt with projection |
| Q02 | 2 | Check one available dish in the embedded menu |
| Q03 | 3 | Guard pickup by order, courier and state. Retry once |
| Q04 | 4 | Validate a fixed quote against the current kitchen and insertOne |
| Q05 | 5 | List the oldest two pending orders with $and, $gt and $lte |
| Q06 | 6 | Move a placed order to ready with $set |
| Q07 | 7 | Select active jobs with $or and $nor |
| Q08 | 8 | Deliver a previously collected order |
| Q09 | 9 | Exclude drafts with $ne, sort, limit to 20 and $lookup kitchen names |
| Q10 | 10 | Use positional $inc on M12 and compare against the original bill |
| Q11 | 11 | Find an eligible courier with $in and $not and assign once |
| Q12 | 12 | Update the default address and check the saved destination |
| Q13 | 4 | Stage two alternatives with insertMany before checkout |
| Q14 | 4 | Delete only expired, unaccepted alternatives with deleteMany |

## Reproducibility and scope

Seed 2503 fixes names, dates, IDs, item popularity and quantities. The generator reuses four fictional [A3 samples](data/samples). The 90-day baseline runs from 21 June through 18 September 2026 UTC. Expected counts are 50 restaurants with 2,000 menu entries, 10,000 customers, 125 couriers and 90,000 orders containing 270,071 lines. The generator writes the large files locally. Only the samples and generator need version control.

The [original ERD](docs/a3/ERD.png) and [original CRD](docs/a3/CRD.png) remain unchanged. The final model introduces the quoted state for short-lived alternatives. Accepted line prices, names and delivery addresses are historical snapshots. The current kitchen name is read through a reference. No live copy requires a second update.

The scripts use fixed classroom identities and simulated times. They do not authenticate users, take payments or operate the separate two-collection web demo. Majority writes on a standalone server do not test failover. Database validation enforces document structure and arithmetic. Cross-collection integrity is checked separately by [app/check.js](app/check.js).

The report describes AI assistance. All data is synthetic. External product comparison uses [Wolt’s Bistro Bono menu in Astana](https://wolt.com/en/kaz/nur-sultan/restaurant/bistro-bono).
