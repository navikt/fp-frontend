import { FormattedMessage } from 'react-intl';

import { BTag } from '@navikt/ft-utils';

import type { OpptjeningAktiviteter } from '@navikt/fp-types';

interface Props {
  aktivitet: OpptjeningAktiviteter;
}

export const OpptjeningTotrinnText = ({
  aktivitet: { aktivitetType, arbeidsgiverNavn, orgnr, erEndring, godkjent },
}: Props) => {
  if (erEndring) {
    return mapAktivitetTextEndring(aktivitetType.toLowerCase(), arbeidsgiverNavn, orgnr);
  }
  if (godkjent) {
    return mapAktivitetTextGodkjenning(aktivitetType.toLowerCase(), arbeidsgiverNavn, orgnr);
  }
  return mapAktivitetTextUnderkjenning(aktivitetType.toLowerCase(), arbeidsgiverNavn, orgnr);
};

const mapAktivitetTextEndring = (
  aktivitetType: string,
  arbeidsgiverNavn: string | undefined,
  orgnr: string | undefined,
) => {
  if (arbeidsgiverNavn && orgnr) {
    return (
      <FormattedMessage
        id="ToTrinnsForm.Opptjening.Endring.ArbeidMedNavn"
        values={{ aktivitetType, arbeidsgiverNavn, orgnr }}
      />
    );
  }
  if (orgnr) {
    return <FormattedMessage id="ToTrinnsForm.Opptjening.Endring.ArbeidUtenNavn" values={{ aktivitetType, orgnr }} />;
  }
  return <FormattedMessage id="ToTrinnsForm.Opptjening.Endring.Aktivitet" values={{ aktivitetType }} />;
};

const mapAktivitetTextUnderkjenning = (
  aktivitetType: string,
  arbeidsgiverNavn: string | undefined,
  orgnr: string | undefined,
) => {
  if (arbeidsgiverNavn && orgnr) {
    return (
      <FormattedMessage
        id="ToTrinnsForm.Opptjening.Underkjenning.ArbeidMedNavn"
        values={{
          aktivitetType,
          arbeidsgiverNavn,
          orgnr,
          b: BTag,
        }}
      />
    );
  }
  if (orgnr) {
    return (
      <FormattedMessage
        id="ToTrinnsForm.Opptjening.Underkjenning.ArbeidUtenNavn"
        values={{ aktivitetType, orgnr, b: BTag }}
      />
    );
  }
  return <FormattedMessage id="ToTrinnsForm.Opptjening.Underkjenning.Aktivitet" values={{ aktivitetType, b: BTag }} />;
};

const mapAktivitetTextGodkjenning = (
  aktivitetType: string,
  arbeidsgiverNavn: string | undefined,
  orgnr: string | undefined,
) => {
  if (arbeidsgiverNavn && orgnr) {
    return (
      <FormattedMessage
        id="ToTrinnsForm.Opptjening.Godkjenning.ArbeidMedNavn"
        values={{ aktivitetType, arbeidsgiverNavn, orgnr }}
      />
    );
  }
  if (orgnr) {
    return (
      <FormattedMessage id="ToTrinnsForm.Opptjening.Godkjenning.ArbeidUtenNavn" values={{ aktivitetType, orgnr }} />
    );
  }
  return <FormattedMessage id="ToTrinnsForm.Opptjening.Godkjenning.Aktivitet" values={{ aktivitetType }} />;
};
