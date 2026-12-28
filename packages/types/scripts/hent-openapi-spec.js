#!/usr/bin/env node
/* eslint-disable no-console */
import { createClient } from '@hey-api/openapi-ts';
import process from 'node:process';

import { openApiConfig } from '../openapi-ts.config.ts';

// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-call,@typescript-eslint/no-unsafe-member-access
const isLokal = process.argv.includes('lokal');

/**
 * @typedef {{ name: string, url: string, localUrl: string, aud: string }} Source
 */

/** @type {Source[]} */
const SOURCES = [
  {
    name: 'fpsak',
    url: 'https://fpsak-api.intern.dev.nav.no/fpsak/api/openapi.json',
    localUrl: 'http://localhost:8080/fpsak/api/openapi.json',
    aud: 'dev-fss:teamforeldrepenger:fpsak',
  },
  {
    name: 'fplos',
    url: 'https://fplos.intern.dev.nav.no/fplos/api/openapi.json',
    localUrl: 'http://localhost:8071/fplos/api/openapi.json',
    aud: 'dev-gcp:teamforeldrepenger:fplos',
  },
];

/**
 * @param {string} aud
 * @returns {Promise<string>}
 */
async function hentToken(aud) {
  if (isLokal) {
    console.log('Henter token fra VTP.');
    const res = await fetch('http://localhost:8060/rest/azuread/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: 'D123456',
        client_id: 'autotest',
        scope: 'api://vtp.teamforeldrepenger.vtp/.default',
      }).toString(),
    });
    if (!res.ok) {
      throw new Error(`Kunne ikke hente token fra VTP (HTTP ${res.status})`);
    }
    /** @type {{ id_token?: string }} */
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const data = await res.json();
    if ('id_token' in data) {
      return data.id_token;
    } else {
      throw new Error('Could not extract id_token from response');
    }
  } else {
    console.log('Henter remote token fra Azure Token Generator.');
    const res = await fetch('https://azure-token-generator.intern.dev.nav.no/api/public/m2m', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        aud,
      }).toString(),
    });
    if (!res.ok) {
      throw new Error(`Kunne ikke hente token fra Azure Token Generator (HTTP ${res.status})`);
    }
    return res.text();
  }
}

/**
 * @param {Source} source
 * @param {string} token
 */
async function hentOpenAPISpec(source, token) {
  const url = isLokal ? source.localUrl : source.url;
  console.log(`Henter OpenAPI spec fra: ${url}`);
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
      'User-Agent': 'foreldrepengesoknad-script/1.0',
    },
  });
  if (!res.ok) {
    throw new Error(`Kunne ikke hente OpenAPI-spesifikasjon for ${source.name} (HTTP ${res.status})`);
  }
  /** @type {{ openapi?: string, info?: { title?: string, version?: string } } | null} */
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const spec = await res.json().catch(() => {
    throw new Error(`OpenAPI-spesifikasjonen for ${source.name} er ikke gyldig JSON`);
  });
  if (
    typeof spec?.openapi !== 'string' ||
    typeof spec.info?.title !== 'string' ||
    typeof spec.info.version !== 'string'
  ) {
    throw new TypeError(`Responsen for ${source.name} er ikke en OpenAPI-spesifikasjon`);
  }
  return spec;
}

try {
  console.log(`Kjører i ${isLokal ? 'lokal' : 'remote'} modus.`);

  const specs = await Promise.all(
    SOURCES.map(async source => {
      const token = await hentToken(source.aud);
      return hentOpenAPISpec(source, token);
    }),
  );

  await createClient({ ...openApiConfig, input: specs });
} catch (error) {
  console.error(error);
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call,@typescript-eslint/no-unsafe-member-access
  process.exit(1);
}
