import * as Papa from "papaparse";
import type { StrongCSVRow } from "@/types/strongCSV";

/** Parse a Strong CSV file into raw typed rows. */
export async function parseCSV(file: File): Promise<StrongCSVRow[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<StrongCSVRow>(file, {
      delimiter: ";",
      header: true,
      skipEmptyLines: true,
      complete(results) {
        resolve(results.data);
      },
      error(err: Error) {
        reject(err);
      },
    });
  });
}
