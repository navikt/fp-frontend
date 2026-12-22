import type { LosEndepunkter } from '@navikt/fp-types';
import { lagTypetHttp } from '@navikt/fp-utils-test/mock';

import { LosUrlFelles } from '../src/api/fplosFellesApi';

export const mockHttp = lagTypetHttp<Pick<LosEndepunkter, keyof typeof LosUrlFelles>>(LosUrlFelles);
