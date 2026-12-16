import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const csvPath = resolve(root, 'data/precos-ficticios.csv')
const outputPath = resolve(
  root,
  'backend/src/main/resources/db/migration/V2__seed_pilot_data.sql',
)

const AIRPORT_CITIES = {
  GRU: 'São Paulo',
  GIG: 'Rio de Janeiro',
  CNF: 'Belo Horizonte',
  SSA: 'Salvador',
  POA: 'Porto Alegre',
  REC: 'Recife',
  BSB: 'Brasília',
  FOR: 'Fortaleza',
  CWB: 'Curitiba',
}

function escapeSql(value) {
  return value.replaceAll("'", "''")
}

function moneyToCents(value) {
  return Math.round(Number(value) * 100)
}

const raw = readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, '').trim()
const [headerLine, ...dataLines] = raw.split(/\r?\n/)
const headers = headerLine.split(',')
const column = Object.fromEntries(headers.map((name, index) => [name, index]))

const rows = dataLines.map((line, lineIndex) => {
  const cells = line.split(',')
  if (cells.length !== headers.length) {
    throw new Error(`Linha ${lineIndex + 2} com ${cells.length} colunas (esperado ${headers.length})`)
  }
  return {
    date: cells[column.data],
    origin: cells[column.origem],
    destination: cells[column.destino],
    airline: cells[column.companhia],
    flightNumber: cells[column.numero_voo].toUpperCase(),
    priceCents: moneyToCents(cells[column.preco]),
  }
})

for (const row of rows) {
  for (const code of [row.origin, row.destination]) {
    if (!AIRPORT_CITIES[code]) {
      throw new Error(`Cidade não mapeada para o aeroporto ${code}`)
    }
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(row.date)) {
    throw new Error(`Data inválida: ${row.date}`)
  }
  if (!Number.isInteger(row.priceCents) || row.priceCents <= 0) {
    throw new Error(`Preço inválido: ${row.priceCents}`)
  }
}

const routes = []
const airlines = []
const routeId = new Map()
const airlineId = new Map()

for (const row of rows) {
  const key = `${row.origin}-${row.destination}`
  if (!routeId.has(key)) {
    routeId.set(key, routes.length + 1)
    routes.push({ origin: row.origin, destination: row.destination })
  }
  if (!airlineId.has(row.airline)) {
    airlineId.set(row.airline, airlines.length + 1)
    airlines.push(row.airline)
  }
}

const seen = new Set()
for (const row of rows) {
  const key = `${row.origin}-${row.destination}|${row.date}|${row.flightNumber}|${row.airline}`
  if (seen.has(key)) {
    throw new Error(`Oferta duplicada no CSV: ${key}`)
  }
  seen.add(key)
}

const lines = []
lines.push('-- Dados reais da planilha do piloto: data/precos-ficticios.csv')
lines.push(`-- Gerado por scripts/generate-seed-sql.mjs (${rows.length} cotações, ${routes.length} rotas, ${airlines.length} companhias).`)
lines.push('-- A coluna "data" é a data da coleta da cotação; não é a data de ida da viagem.')
lines.push('-- O número do voo identifica a oferta naquele dia e não se repete de forma estável entre datas.')
lines.push('')
lines.push('INSERT INTO routes (id, origin_iata, origin_city, destination_iata, destination_city) VALUES')
lines.push(
  routes
    .map((route, index) => {
      const id = index + 1
      return `    (${id}, '${route.origin}', '${escapeSql(AIRPORT_CITIES[route.origin])}', '${route.destination}', '${escapeSql(AIRPORT_CITIES[route.destination])}')`
    })
    .join(',\n') + ';',
)
lines.push('')
lines.push('INSERT INTO airlines (id, name) VALUES')
lines.push(airlines.map((name, index) => `    (${index + 1}, '${escapeSql(name)}')`).join(',\n') + ';')
lines.push('')
lines.push(
  'INSERT INTO price_observations (route_id, airline_id, flight_number, observed_date, price_cents, currency, source) VALUES',
)

const BATCH = 250
for (let start = 0; start < rows.length; start += BATCH) {
  const batch = rows.slice(start, start + BATCH)
  const tuples = batch.map((row) => {
    const rId = routeId.get(`${row.origin}-${row.destination}`)
    const aId = airlineId.get(row.airline)
    return `    (${rId}, ${aId}, '${escapeSql(row.flightNumber)}', DATE '${row.date}', ${row.priceCents}, 'BRL', 'pilot-csv')`
  })
  lines.push(tuples.join(',\n') + (start + BATCH < rows.length ? ',' : ';'))
}
lines.push('')
lines.push("SELECT setval(pg_get_serial_sequence('routes', 'id'), (SELECT max(id) FROM routes));")
lines.push("SELECT setval(pg_get_serial_sequence('airlines', 'id'), (SELECT max(id) FROM airlines));")
lines.push("SELECT setval(pg_get_serial_sequence('price_observations', 'id'), (SELECT max(id) FROM price_observations));")
lines.push('')

writeFileSync(outputPath, lines.join('\n'), 'utf8')
console.log(
  `Seed SQL gerado: ${outputPath} (${rows.length} cotações, ${routes.length} rotas, ${airlines.length} companhias)`,
)
