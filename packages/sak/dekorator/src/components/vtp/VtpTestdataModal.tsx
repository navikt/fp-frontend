import { useEffect, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';

import { ArrowsCirclepathIcon, PersonGroupIcon } from '@navikt/aksel-icons';
import {
  Alert,
  BodyShort,
  Box,
  Button,
  CopyButton,
  Dialog,
  Heading,
  HGrid,
  HStack,
  InternalHeader,
  Link,
  Loader,
  Search,
  Tag,
  VStack,
} from '@navikt/ds-react';

import { hentVtpScenarioer } from './hentVtpScenarioer';
import type { VtpLenker, VtpPerson, VtpScenario } from './vtpTyper';

type Resultat = { versjon: number } & (
  { status: 'feilet'; melding: string } | { status: 'ferdig'; scenarioer: VtpScenario[] }
);
type Tilstand = { status: 'laster' } | Resultat;

interface Props {
  lenker?: VtpLenker;
}

/**
 * Knapp i headeren som åpner en oversikt over testpersoner (gruppert per testscenario) som finnes i VTP sitt minne.
 * Kun ment for lokal kjøring mot docker-oppsettet i fp-autotest.
 */
export const VtpTestdataModal = ({ lenker }: Props) => {
  const [visModal, setVisModal] = useState(false);
  return (
    <Dialog open={visModal} onOpenChange={setVisModal}>
      <Dialog.Trigger>
        <InternalHeader.Button>
          <PersonGroupIcon fontSize="1.5rem" aria-hidden />
          <FormattedMessage id="VtpTestdataModal.Knapp" />
        </InternalHeader.Button>
      </Dialog.Trigger>
      <Dialog.Popup width="fit-content" style={{ width: 'min(94dvw, 1400px)' }}>
        <Dialog.Header>
          <Dialog.Title>
            <FormattedMessage id="VtpTestdataModal.Tittel" />
          </Dialog.Title>
          <Dialog.Description>
            <FormattedMessage id="VtpTestdataModal.Ingress" />
          </Dialog.Description>
        </Dialog.Header>
        <Dialog.Body>{visModal && <Innhold lenker={lenker} />}</Dialog.Body>
      </Dialog.Popup>
    </Dialog>
  );
};

const Innhold = ({ lenker }: Props) => {
  const intl = useIntl();
  const [versjon, setVersjon] = useState(0);
  const [resultat, setResultat] = useState<Resultat>();
  const [søk, setSøk] = useState('');

  useEffect(() => {
    let aktiv = true;
    hentVtpScenarioer()
      .then(scenarioer => aktiv && setResultat({ versjon, status: 'ferdig', scenarioer }))
      .catch(
        (error: unknown) =>
          aktiv &&
          setResultat({ versjon, status: 'feilet', melding: error instanceof Error ? error.message : String(error) }),
      );
    return () => {
      aktiv = false;
    };
  }, [versjon]);

  const tilstand: Tilstand = resultat?.versjon === versjon ? resultat : { status: 'laster' };
  const hent = () => setVersjon(v => v + 1);

  const synlige = tilstand.status === 'ferdig' ? filtrerScenarioer(tilstand.scenarioer, søk) : [];

  return (
    <VStack gap="space-16">
      <HStack gap="space-8" align="end" wrap={false}>
        <Box flexGrow="1">
          <Search
            label={intl.formatMessage({ id: 'VtpTestdataModal.Sok' })}
            size="small"
            variant="simple"
            value={søk}
            onChange={setSøk}
          />
        </Box>
        <Button
          size="small"
          variant="secondary"
          icon={<ArrowsCirclepathIcon aria-hidden />}
          onClick={hent}
          loading={tilstand.status === 'laster'}
        >
          <FormattedMessage id="VtpTestdataModal.Oppdater" />
        </Button>
      </HStack>
      {tilstand.status === 'laster' && (
        <Loader size="large" title={intl.formatMessage({ id: 'VtpTestdataModal.Laster' })} />
      )}
      {tilstand.status === 'feilet' && (
        <Alert variant="error" size="small">
          <FormattedMessage id="VtpTestdataModal.Feilet" values={{ melding: tilstand.melding }} />
        </Alert>
      )}
      {tilstand.status === 'ferdig' && tilstand.scenarioer.length === 0 && (
        <Alert variant="info" size="small">
          <FormattedMessage id="VtpTestdataModal.Tom" />
        </Alert>
      )}
      {tilstand.status === 'ferdig' && tilstand.scenarioer.length > 0 && synlige.length === 0 && (
        <BodyShort size="small">
          <FormattedMessage id="VtpTestdataModal.IngenTreff" />
        </BodyShort>
      )}
      <HGrid gap="space-16" columns={{ xs: 1, lg: 2 }}>
        {synlige.map(scenario => (
          <ScenarioKort
            key={[...scenario.innloggbare, ...scenario.øvrige].map(p => p.fnr).join('-')}
            scenario={scenario}
            lenker={lenker}
          />
        ))}
      </HGrid>
    </VStack>
  );
};

const visningsnavn = (p: VtpPerson) => (p.navn?.trim() ? p.navn : p.fnr);

const søkbarTekst = (p: VtpPerson) => [p.navn, p.fnr, p.aktørId].join(' ').toLowerCase();

const filtrerScenarioer = (scenarioer: VtpScenario[], søk: string): VtpScenario[] => {
  const ord = søk.trim().toLowerCase();
  return ord
    ? scenarioer.filter(s => [...s.innloggbare, ...s.øvrige].some(p => søkbarTekst(p).includes(ord)))
    : scenarioer;
};

const ScenarioKort = ({ scenario, lenker }: { scenario: VtpScenario; lenker?: VtpLenker }) => {
  const hovedpersoner = scenario.innloggbare.length > 0 ? scenario.innloggbare : scenario.øvrige;
  const øvrige = scenario.innloggbare.length > 0 ? scenario.øvrige : [];
  return (
    <Box
      as="section"
      padding="space-16"
      borderWidth="1"
      borderRadius="12"
      borderColor="neutral-subtle"
      background="raised"
    >
      <VStack gap="space-16">
        {hovedpersoner.map(p => (
          <PersonRad key={p.fnr} person={p} lenker={lenker} />
        ))}
        {øvrige.length > 0 && (
          <BodyShort size="small" textColor="subtle">
            <FormattedMessage id="VtpTestdataModal.Ovrige" />{' '}
            {øvrige.map((p, index) => (
              <span key={p.fnr}>
                {index > 0 && ', '}
                {visningsnavn(p)} ({p.beskrivelse})
              </span>
            ))}
          </BodyShort>
        )}
      </VStack>
    </Box>
  );
};

const PersonRad = ({ person, lenker }: { person: VtpPerson; lenker?: VtpLenker }) => {
  const intl = useIntl();
  const navn = visningsnavn(person);
  return (
    <VStack gap="space-4">
      <HStack gap="space-8" align="center">
        <Heading size="xsmall" level="3">
          {lenker?.tilPerson ? <Link href={lenker.tilPerson(person.aktørId)}>{navn}</Link> : navn}
        </Heading>
        <CopyButton
          size="xsmall"
          copyText={person.fnr}
          text={person.fnr}
          title={intl.formatMessage({ id: 'VtpTestdataModal.KopierFnr' })}
        />
      </HStack>
      <BodyShort size="small" textColor="subtle">
        {person.beskrivelse}
      </BodyShort>
      <HStack gap="space-4" as="ul" className="m-0 list-none p-0">
        {person.merkelapper.map(lapp => (
          <li key={lapp.tekst}>
            <Tag size="xsmall" variant="moderate" data-color={lapp.avvik ? 'warning' : 'neutral'}>
              {lapp.tekst}
            </Tag>
          </li>
        ))}
      </HStack>
    </VStack>
  );
};
