import { useQuery } from '@tanstack/react-query';

import { minAktivitetOptions } from '../../data/fplosSaksbehandlerApi';
import { MinAktivitet } from './MinAktivitet';

export const MinAktivitetIndex = () => {
  const { data, isError, isLoading } = useQuery(minAktivitetOptions());

  if (isLoading || isError || !data) {
    return null;
  }

  return <MinAktivitet tall={data} />;
};
