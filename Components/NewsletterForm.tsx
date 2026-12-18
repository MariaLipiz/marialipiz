import { getCountries, getCountryCallingCode } from "libphonenumber-js/max";
import NewsletterFields from "./NewsletterFields";

const regionNames = new Intl.DisplayNames(["es"], { type: "region" });
const countries = getCountries().map(code => ({
  code, name: regionNames.of(code) ?? code, prefix: "+" + getCountryCallingCode(code),
})).sort((a, b) => a.name.localeCompare(b.name, "es"));

export default function NewsletterForm() {
  return <NewsletterFields countries={countries} />;
}
