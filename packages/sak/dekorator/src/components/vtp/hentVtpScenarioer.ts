import type { VtpScenario } from './vtpTyper';

// VTP kjører i docker lokalt og eksponerer port 8060 på localhost (CORS er åpent)
export const VTP_SCENARIOER_URL = 'http://localhost:8060/rest/api/testscenarios/v2/scenarioer';

export const hentVtpScenarioer = async (): Promise<VtpScenario[]> => {
  const respons = await fetch(VTP_SCENARIOER_URL, { headers: { Accept: 'application/json' } });
  if (!respons.ok) {
    throw new Error(`VTP svarte ${respons.status}`);
  }
  return (await respons.json()) as VtpScenario[];
};
