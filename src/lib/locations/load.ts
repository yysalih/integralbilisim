import type { CityContent, DistrictContent } from "./types";

/**
 * Sayfa metinleri ayrı JSON'larda: data/<il>.json ve data/<il>/<ilce>.json.
 * Vite her dosyayı ayrı parçaya böler; bir sayfa yalnızca kendi metnini indirir.
 */
const CITY_FILES = import.meta.glob<CityContent>("./data/*.json", { import: "default" });
const DISTRICT_FILES = import.meta.glob<DistrictContent>("./data/*/*.json", { import: "default" });

export const loadCity = async (il: string): Promise<CityContent | undefined> =>
  CITY_FILES[`./data/${il}.json`]?.();

export const loadDistrict = async (il: string, ilce: string): Promise<DistrictContent | undefined> =>
  DISTRICT_FILES[`./data/${il}/${ilce}.json`]?.();
