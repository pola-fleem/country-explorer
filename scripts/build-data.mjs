import { mkdir, readFile, writeFile } from "node:fs/promises";

const COUNTRIES = "https://raw.githubusercontent.com/mledoze/countries/master/countries.json";
const POPULATION = "https://raw.githubusercontent.com/datasets/population/main/data/population.csv";
const WB_TO_ISO3 = { XKX: "UNK" };

async function load(local, url) {
  if (local) return readFile(local, "utf8");
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.text();
}

function csvLine(line) {
  const values = [];
  let currentValue = "", isQuoted = false;
  for (const character of line) {
    if (character === '"') isQuoted = !isQuoted;
    else if (character === "," && !isQuoted) { values.push(currentValue); currentValue = ""; }
    else currentValue += character;
  }
  values.push(currentValue);
  return values;
}

const [countriesText, popText] = await Promise.all([load(process.argv[2], COUNTRIES), load(process.argv[3], POPULATION)]);
const rawCountries = JSON.parse(countriesText);

const latest = new Map();
const lines = popText.split(/\r?\n/).filter(Boolean);
const header = csvLine(lines[0]);
const countryCodeIndex = header.indexOf("Country Code"), yearIndex = header.indexOf("Year"), valueIndex = header.indexOf("Value");
for (const line of lines.slice(1)) {
  const row = csvLine(line);
  const code = WB_TO_ISO3[row[countryCodeIndex]] || row[countryCodeIndex];
  const year = Number(row[yearIndex]), value = Number(row[valueIndex]);
  if (!Number.isFinite(year) || !Number.isFinite(value)) continue;
  if (!latest.has(code) || year > latest.get(code).year) latest.set(code, { year, value });
}

const countries = rawCountries.map((countryRecord) => {
  const populationRecord = latest.get(countryRecord.cca3);
  return {
    code: countryRecord.cca3,
    cca2: countryRecord.cca2,
    ccn3: countryRecord.ccn3 || null,
    name: countryRecord.name.common,
    official: countryRecord.name.official,
    nameAr: countryRecord.translations?.ara?.common || null,
    capitals: countryRecord.capital || [],
    region: countryRecord.region || "",
    subregion: countryRecord.subregion || "",
    population: populationRecord ? Math.round(populationRecord.value) : null,
    popYear: populationRecord ? populationRecord.year : null,
    area: countryRecord.area ?? 0,
    latlng: countryRecord.latlng || null,
    languages: countryRecord.languages ? Object.values(countryRecord.languages) : [],
    currencies: countryRecord.currencies ? Object.entries(countryRecord.currencies).map(([currencyCode, currency]) => ({ code: currencyCode, name: currency.name, symbol: currency.symbol })) : [],
    borders: countryRecord.borders || [],
    callingCode: countryRecord.idd?.root ? countryRecord.idd.root + (countryRecord.idd.suffixes?.length === 1 ? countryRecord.idd.suffixes[0] : "") : "",
    tld: countryRecord.tld || [],
    independent: !!countryRecord.independent,
    unMember: !!countryRecord.unMember,
    landlocked: !!countryRecord.landlocked,
    demonym: countryRecord.demonyms?.eng?.m || "",
  };
}).sort((firstCountry, secondCountry) => firstCountry.name.localeCompare(secondCountry.name));

const meta = {
  generatedAt: new Date().toISOString().slice(0, 10),
  sources: ["mledoze/countries (open data)", "World Bank population via datasets/population"],
};
await mkdir("src/data", { recursive: true });
await writeFile("src/data/countries.json", JSON.stringify({ meta, countries }));
console.log(`Wrote src/data/countries.json: ${countries.length} countries, ${countries.filter((country) => country.population != null).length} with population.`);
