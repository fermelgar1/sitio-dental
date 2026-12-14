import { clinicDataResponse } from "@/lib/clinic-data";

export const dynamic = "force-static";

/** Datos de la recepcionista de voz (es), ver `src/lib/clinic-data.ts`. */
export function GET() {
  return clinicDataResponse("es");
}
