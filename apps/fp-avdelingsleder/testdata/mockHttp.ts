import type { LosEndepunkter } from '@navikt/fp-types';
import { lagTypetHttp } from '@navikt/fp-utils-test/mock';

import { LosUrl } from '../src/data/fplosAvdelingslederApi';

export const mockHttp = lagTypetHttp<Pick<LosEndepunkter, keyof typeof LosUrl>>(LosUrl);
