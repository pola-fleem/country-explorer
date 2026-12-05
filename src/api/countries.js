import data from "../data/countries.json";

const flagUrl = (cca2) => `https://flagcdn.com/${cca2.toLowerCase()}.svg`;

const list = data.countries.map((country) => ({
  ...country,
  capital: country.capitals[0] || "",
  flag: flagUrl(country.cca2),
  flagAlt: `Flag of ${country.name}`,
}));

export const DATA_META = data.meta;
export const getAllCountries = () => list;
