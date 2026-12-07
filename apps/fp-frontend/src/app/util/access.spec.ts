import type { BehandlingStatus, FagsakStatus, NavAnsatt } from '@navikt/fp-types';

import { getAccessRights, kanOverstyreAccess, writeAccess } from './access';

const FagsakStatusValues = new Set<FagsakStatus>(['OPPR', 'UBEH', 'LOP', 'AVSLU']);

const BehandlingStatusValues = new Set<BehandlingStatus>(['AVSLU', 'IVED', 'FVED', 'OPPRE', 'UTRED']);

const forEachFagsakAndBehandlingStatus = (
  callback: (fagsakStatus: FagsakStatus, behandlingStatus: BehandlingStatus) => void,
) => {
  for (const fagsakStatus of FagsakStatusValues) {
    for (const behandlingStatus of BehandlingStatusValues) {
      callback(fagsakStatus, behandlingStatus);
    }
  }
};

const getTestName = (
  accessName: string,
  expected: boolean,
  fagsakStatus: FagsakStatus,
  behandlingStatus: BehandlingStatus,
): string =>
  `skal${
    expected ? '' : ' ikke'
  } ha ${accessName} når fagsakStatus er '${fagsakStatus}' og behandlingStatus er '${behandlingStatus}'`;

describe('access', () => {
  const saksbehandlerAnsatt = { kanSaksbehandle: true } as NavAnsatt;
  const veilederAnsatt = { kanVeilede: true } as NavAnsatt;

  describe('writeAccess', () => {
    const validFagsakStatuser = ['OPPR', 'UBEH'] satisfies FagsakStatus[];
    const validFagsakStatus = validFagsakStatuser[0]!;

    const validBehandlingStatuser = ['OPPRE', 'UTRED'] satisfies BehandlingStatus[];
    const validBehandlingStatus = validBehandlingStatuser[0];
    const validBehandlingTyper = 'BT-002';

    it('saksbehandler skal ha skrivetilgang', () => {
      const accessForSaksbehandler = writeAccess(
        saksbehandlerAnsatt,
        validFagsakStatus,
        validBehandlingStatus,
        validBehandlingTyper,
      );

      expect(accessForSaksbehandler).toHaveProperty('employeeHasAccess', true);
      expect(accessForSaksbehandler).toHaveProperty('isEnabled', true);
    });

    it('veileder skal ikke ha aktivert skrivetilgang', () => {
      const accessForVeileder = writeAccess(
        veilederAnsatt,
        validFagsakStatus,
        validBehandlingStatus,
        validBehandlingTyper,
      );

      expect(accessForVeileder).toHaveProperty('employeeHasAccess', true);
      expect(accessForVeileder).toHaveProperty('isEnabled', false);
    });

    forEachFagsakAndBehandlingStatus((fagsakStatus: FagsakStatus, behandlingStatus: BehandlingStatus) => {
      const expected =
        validFagsakStatuser.some(fs => fs === fagsakStatus) &&
        validBehandlingStatuser.some(bs => bs === behandlingStatus);

      // eslint-disable-next-line unicorn/no-useless-template-literals -- Vitest requires a statically analyzable title.
      it(`${getTestName('skrivetilgang', expected, fagsakStatus, behandlingStatus)}`, () => {
        const access = writeAccess(saksbehandlerAnsatt, fagsakStatus, behandlingStatus, validBehandlingTyper);

        expect(access).toHaveProperty('isEnabled', expected);
      });
    });

  });

  describe('kanOverstyreAccess', () => {
    const validFagsakStatuser = ['UBEH'] satisfies FagsakStatus[];
    const validFagsakStatus = validFagsakStatuser[0]!;

    const validBehandlingStatuser = ['UTRED'] satisfies BehandlingStatus[];
    const validBehandlingStatus = validBehandlingStatuser[0];
    const validBehandlingTyper = 'BT-002';

    const saksbehandlerOgOverstyrerAnsatt = { ...saksbehandlerAnsatt, kanOverstyre: true };
    const veilederOgOverstyrerAnsatt = { ...veilederAnsatt, kanOverstyre: false };

    it('saksbehandler med overstyrer-rolle skal ha tilgang til å overstyre', () => {
      const accessForSaksbehandler = kanOverstyreAccess(
        saksbehandlerOgOverstyrerAnsatt,
        validFagsakStatus,
        validBehandlingStatus,
        validBehandlingTyper,
      );

      expect(accessForSaksbehandler).toHaveProperty('employeeHasAccess', true);
      expect(accessForSaksbehandler).toHaveProperty('isEnabled', true);
    });

    it('saksbehandler uten overstyrer-rolle skal ikke ha tilgang til å overstyre', () => {
      const accessForSaksbehandler = kanOverstyreAccess(
        saksbehandlerAnsatt,
        validFagsakStatus,
        validBehandlingStatus,
        validBehandlingTyper,
      );

      expect(accessForSaksbehandler).toHaveProperty('employeeHasAccess', false);
      expect(accessForSaksbehandler).toHaveProperty('isEnabled', false);
    });

    it('veileder skal ikke ha aktivert tilgang til å overstyre', () => {
      const accessForVeileder = kanOverstyreAccess(
        veilederAnsatt,
        validFagsakStatus,
        validBehandlingStatus,
        validBehandlingTyper,
      );

      expect(accessForVeileder).toHaveProperty('employeeHasAccess', true);
      expect(accessForVeileder).toHaveProperty('isEnabled', false);

      const accessForVeilederOverstyrer = kanOverstyreAccess(
        veilederOgOverstyrerAnsatt,
        validFagsakStatus,
        validBehandlingStatus,
        validBehandlingTyper,
      );

      expect(accessForVeilederOverstyrer).toHaveProperty('employeeHasAccess', true);
      expect(accessForVeilederOverstyrer).toHaveProperty('isEnabled', false);
    });

    forEachFagsakAndBehandlingStatus((fagsakStatus, behandlingStatus) => {
      const expected =
        validFagsakStatuser.some(fs => fs === fagsakStatus) &&
        validBehandlingStatuser.some(bs => bs === behandlingStatus);
      // eslint-disable-next-line  vitest/valid-title
      it(getTestName('tilgang til å overstyre', expected, fagsakStatus, behandlingStatus), () => {
        const access = kanOverstyreAccess(
          saksbehandlerOgOverstyrerAnsatt,
          fagsakStatus,
          behandlingStatus,
          validBehandlingTyper,
        );

        expect(access).toHaveProperty('isEnabled', expected);
      });
    });

    it.each(['REBEREGN-FERIEPENGER', 'RE-UTSATT-START'])(
      'skal ikke kunne overstyre behandling med årsak %s',
      årsak => {
        const rettigheter = getAccessRights(
          saksbehandlerOgOverstyrerAnsatt,
          validFagsakStatus,
          validBehandlingStatus,
          'BT-004',
          [årsak],
        );

        expect(rettigheter.kanOverstyreAccess).toEqual({ employeeHasAccess: true, isEnabled: false });
        expect(rettigheter.writeAccess.isEnabled).toBe(true);
      },
    );

    it('skal kunne overstyre revurdering uten årsak som beholder uttak', () => {
      const rettigheter = getAccessRights(
        saksbehandlerOgOverstyrerAnsatt,
        validFagsakStatus,
        validBehandlingStatus,
        'BT-004',
        ['RE-ENDRING-FRA-BRUKER'],
      );

      expect(rettigheter.kanOverstyreAccess.isEnabled).toBe(true);
    });
  });
});
