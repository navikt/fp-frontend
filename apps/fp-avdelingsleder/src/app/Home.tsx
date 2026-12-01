import { Link as RouterLink, Route, Routes } from 'react-router';

import { Link } from '@navikt/ds-react';

import { NotFoundPage } from '@navikt/fp-sak-infosider';
import type { InitLinksDto } from '@navikt/fp-types';

import { AvdelingslederIndex } from './AvdelingslederIndex';

interface Props {
  headerHeight: number;
  initData: InitLinksDto;
}

/**
 * Home
 *
 * Wrapper for sideinnholdet som vises under header.
 */
export const Home = ({ headerHeight, initData }: Props) => {
  return (
    <main style={{ margin: `${headerHeight}px auto 0` }}>
      <Routes>
        <Route path="/" element={<AvdelingslederIndex initData={initData} />} />
        <Route
          path="*"
          element={
            <NotFoundPage
              renderSomLenke={tekst => (
                <Link as={RouterLink} to="/">
                  {tekst}
                </Link>
              )}
            />
          }
        />
      </Routes>
    </main>
  );
};
