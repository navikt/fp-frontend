import type { VtpScenario } from './vtpTyper';

// Proxyes til VTP av fp-frontend-serveren via PROXY_CONFIG i fp-autotest sitt lokale docker-oppsett
export const VTP_SCENARIOER_URL = '/rest/api/testscenarios/v2/scenarioer';

export const hentVtpScenarioer = async (): Promise<VtpScenario[]> => {
  const respons = await fetch(VTP_SCENARIOER_URL, { headers: { Accept: 'application/json' } });
  if (!respons.ok) {
    throw new Error(`VTP svarte ${respons.status}`);
  }
  return (await respons.json()) as VtpScenario[];
};
