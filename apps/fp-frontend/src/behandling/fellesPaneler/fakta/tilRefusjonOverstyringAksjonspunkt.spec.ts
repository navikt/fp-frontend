import type { FaktaRefusjonIndexProps } from '@navikt/ft-fakta-refusjon';

import { tilRefusjonOverstyringAksjonspunkt } from './tilRefusjonOverstyringAksjonspunkt';

const lagAksjonspunkt = (): Parameters<FaktaRefusjonIndexProps['submitCallback']>[0] => ({
  '@type': 'OVERSTYR_REFUSJONSKRAV',
  kode: 'OVERSTYR_REFUSJONSKRAV',
  begrunnelse: 'Refusjonen er vurdert.',
  overstyrteAndeler: [
    {
      arbeidsgiverIdent: '999999999',
      arbeidsforholdId: 'arbeidsforhold-1',
      kilde: 'SAKSBEHANDLER',
      refusjonsperioder: [
        {
          fom: '2026-01-01',
          tom: '2026-01-31',
          refusjonPrMnd: 10_000,
          refusjonUtfall: 'REDUSERT',
          overstyringÅrsak: 'IKKE_INNENFOR_FRIST',
        },
      ],
    },
  ],
});

describe('tilRefusjonOverstyringAksjonspunkt', () => {
  it('skal bruke backend-koden og bevare overstyrte andeler uten ft-diskriminatoren', () => {
    const aksjonspunkt = lagAksjonspunkt();

    expect(tilRefusjonOverstyringAksjonspunkt(aksjonspunkt)).toEqual({
      kode: '6020',
      begrunnelse: aksjonspunkt.begrunnelse,
      overstyrteAndeler: aksjonspunkt.overstyrteAndeler,
    });
  });

  it('skal avvise perioder uten refusjonsutfall', () => {
    const aksjonspunkt = lagAksjonspunkt();
    aksjonspunkt.overstyrteAndeler[0]!.refusjonsperioder[0]!.refusjonUtfall = undefined;

    expect(() => tilRefusjonOverstyringAksjonspunkt(aksjonspunkt)).toThrow(
      'Mangler refusjonsutfall ved overstyring av refusjon.',
    );
  });
});
