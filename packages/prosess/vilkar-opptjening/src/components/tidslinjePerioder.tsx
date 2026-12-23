import dayjs from 'dayjs';

import type { FastsattOpptjeningAktivitet } from '@navikt/fp-types';

import type { ProsessVilkarOpptjeningMessageId } from '../../i18n/messageIds';

type TidslinjePeriode = {
  start: Date;
  end: Date;
  status: 'success' | 'danger' | 'info';
  title: ProsessVilkarOpptjeningMessageId;
  opptjeningsperiode: FastsattOpptjeningAktivitet;
};

export const lagTidslinjePerioder = (opptjeningsperioder: FastsattOpptjeningAktivitet[]): TidslinjePeriode[] =>
  opptjeningsperioder.map(opptjeningsperiode => ({
    start: dayjs(opptjeningsperiode.fom).toDate(),
    end: dayjs(opptjeningsperiode.tom).toDate(),
    status: getStatus(opptjeningsperiode.klasse),
    title: getTitle(opptjeningsperiode.klasse),
    opptjeningsperiode,
  }));

export const getStatus = (klasseKode: FastsattOpptjeningAktivitet['klasse']): TidslinjePeriode['status'] => {
  switch (klasseKode) {
    case 'ANTATT_GODKJENT':
    case 'BEKREFTET_GODKJENT':
      return 'success';
    case 'BEKREFTET_AVVIST':
      return 'danger';
    case 'MELLOMLIGGENDE_PERIODE':
      return 'info';
  }
};

export const getTitle = (klasseKode: FastsattOpptjeningAktivitet['klasse']): ProsessVilkarOpptjeningMessageId => {
  switch (klasseKode) {
    case 'ANTATT_GODKJENT':
    case 'BEKREFTET_GODKJENT':
      return 'OpptjeningTimeLineLight.Godkjent';
    case 'BEKREFTET_AVVIST':
      return 'OpptjeningTimeLineLight.Avslatt';
    case 'MELLOMLIGGENDE_PERIODE':
      return 'OpptjeningTimeLineLight.MellomliggendePeriode';
  }
};
