import { FormattedMessage } from 'react-intl';

import { BTag } from '@navikt/ft-utils';

import type { OpptjeningAktiviteter } from '@navikt/fp-types';

const mapAktivitetTextEndring = (aktivitetType?: string, arbeidsgiverNavn?: string, orgnr?: string) => {
  if (arbeidsgiverNavn && orgnr) {
    return (
      <FormattedMessage
        id="ToTrinnsForm.Opptjening.EndringArbeidMedNavn"
        values={{ aktivitetType, arbeidsgiverNavn, orgnr }}
      />
    );
  }
  if (orgnr) {
    return <FormattedMessage id="ToTrinnsForm.Opptjening.EndringArbeidUtenNavn" values={{ aktivitetType, orgnr }} />;
  }
  return <FormattedMessage id="ToTrinnsForm.Opptjening.EndringAktivitet" values={{ aktivitetType }} />;
};

const mapAktivitetTextUnderkjenning = (aktivitetType?: string, arbeidsgiverNavn?: string, orgnr?: string) => {
  if (arbeidsgiverNavn && orgnr) {
    return (
      <FormattedMessage
        id="ToTrinnsForm.Opptjening.UnderkjenningArbeidMedNavn"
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
        id="ToTrinnsForm.Opptjening.UnderkjenningArbeidUtenNavn"
        values={{ aktivitetType, orgnr, b: BTag }}
      />
    );
  }
  return <FormattedMessage id="ToTrinnsForm.Opptjening.UnderkjenningAktivitet" values={{ aktivitetType, b: BTag }} />;
};

const mapAktivitetTextGodkjenning = (aktivitetType?: string, arbeidsgiverNavn?: string, orgnr?: string) => {
  if (arbeidsgiverNavn && orgnr) {
    return (
      <FormattedMessage
        id="ToTrinnsForm.Opptjening.GodkjenningArbeidMedNavn"
        values={{ aktivitetType, arbeidsgiverNavn, orgnr }}
      />
    );
  }
  if (orgnr) {
    return (
      <FormattedMessage id="ToTrinnsForm.Opptjening.GodkjenningArbeidUtenNavn" values={{ aktivitetType, orgnr }} />
    );
  }
  return <FormattedMessage id="ToTrinnsForm.Opptjening.GodkjenningAktivitet" values={{ aktivitetType }} />;
};

interface Props {
  aktivitet: OpptjeningAktiviteter;
}

export const OpptjeningTotrinnText = ({ aktivitet }: Props) => {
  if (aktivitet.erEndring) {
    return mapAktivitetTextEndring(
      aktivitet.aktivitetType ? aktivitet.aktivitetType.toLowerCase() : undefined,
      aktivitet.arbeidsgiverNavn ?? '',
      aktivitet.orgnr ?? '',
    );
  }
  if (aktivitet.godkjent) {
    return mapAktivitetTextGodkjenning(
      aktivitet.aktivitetType ? aktivitet.aktivitetType.toLowerCase() : undefined,
      aktivitet.arbeidsgiverNavn ?? '',
      aktivitet.orgnr ?? '',
    );
  }
  return mapAktivitetTextUnderkjenning(
    aktivitet.aktivitetType ? aktivitet.aktivitetType.toLowerCase() : undefined,
    aktivitet.arbeidsgiverNavn ?? '',
    aktivitet.orgnr ?? '',
  );
};
