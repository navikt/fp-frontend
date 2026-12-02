import type {
  Aksess,
  AksessRettigheter,
  BehandlingStatus,
  BehandlingType,
  FagsakStatus,
  NavAnsatt,
} from '@navikt/fp-types';

const kanVeilede = (navAnsatt: NavAnsatt): boolean => navAnsatt.kanVeilede;
const kanSaksbehandle = (navAnsatt: NavAnsatt): boolean => navAnsatt.kanSaksbehandle;
const kanOverstyre = (navAnsatt: NavAnsatt): boolean => kanSaksbehandle(navAnsatt) && navAnsatt.kanOverstyre;
const isBehandlingAvTilbakekreving = (type?: BehandlingType): boolean =>
  type ? type === 'BT-007' || type === 'BT-009' : false;

const accessibleFor =
  (validNavAnsattPredicates: ((navAnsatt: NavAnsatt) => boolean)[]) =>
  (navAnsatt: NavAnsatt): boolean =>
    validNavAnsattPredicates.some(predicate => predicate(navAnsatt));

const enabledFor =
  (validFagsakStauses: FagsakStatus[], validBehandlingStatuses: BehandlingStatus[]) =>
  (fagsakStatus: FagsakStatus, isTilbakekrevingBehandling: boolean, behandlingStatus?: BehandlingStatus): boolean =>
    (isTilbakekrevingBehandling || validFagsakStauses.includes(fagsakStatus)) &&
    !!behandlingStatus &&
    validBehandlingStatuses.includes(behandlingStatus);

const accessSelector =
  (
    validNavAnsattPredicates: ((navAnsatt: NavAnsatt) => boolean)[],
    validFagsakStatuses: FagsakStatus[],
    validBehandlingStatuses: BehandlingStatus[],
  ) =>
  (
    navAnsatt: NavAnsatt,
    fagsakStatus: FagsakStatus,
    behandlingStatus?: BehandlingStatus,
    behandlingType?: BehandlingType,
  ): Aksess => {
    if (kanVeilede(navAnsatt)) {
      return {
        employeeHasAccess: true,
        isEnabled: false,
      };
    }
    const employeeHasAccess = accessibleFor(validNavAnsattPredicates)(navAnsatt);
    const isEnabled =
      employeeHasAccess &&
      enabledFor(validFagsakStatuses, validBehandlingStatuses)(
        fagsakStatus,
        isBehandlingAvTilbakekreving(behandlingType),
        behandlingStatus,
      );
    return { employeeHasAccess, isEnabled };
  };

export const writeAccess = accessSelector([kanSaksbehandle], ['OPPR', 'UBEH'], ['OPPRE', 'UTRED']);

export const kanOverstyreAccess = accessSelector([kanOverstyre], ['UBEH'], ['UTRED']);

const BEHANDLINGÅRSAKER_SOM_IKKE_KAN_OVERSTYRES = new Set<string>(['REBEREGN-FERIEPENGER', 'RE-UTSATT-START']);

export const getAccessRights = (
  navAnsatt: NavAnsatt,
  fagsakStatus: FagsakStatus,
  behandlingStatus?: BehandlingStatus,
  behandlingType?: BehandlingType,
  behandlingÅrsakTyper: string[] = [],
): AksessRettigheter => {
  const overstyring = kanOverstyreAccess(navAnsatt, fagsakStatus, behandlingStatus, behandlingType);
  const kanIkkeOverstyres = behandlingÅrsakTyper.some(type => BEHANDLINGÅRSAKER_SOM_IKKE_KAN_OVERSTYRES.has(type));
  return {
    writeAccess: writeAccess(navAnsatt, fagsakStatus, behandlingStatus, behandlingType),
    kanOverstyreAccess: kanIkkeOverstyres ? { ...overstyring, isEnabled: false } : overstyring,
  };
};
