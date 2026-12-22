import { type DefaultBodyType, http, type HttpResponseResolver, type PathParams } from 'msw';

type Metode = 'GET' | 'POST';

type NavnMed<Kontrakt, M extends Metode> = {
  [Navn in keyof Kontrakt]: Kontrakt[Navn] extends Record<M, DefaultBodyType> ? Navn : never;
}[keyof Kontrakt];

type Resolver<Endepunkt, M extends Metode> =
  Endepunkt extends Record<M, infer Respons extends DefaultBodyType>
    ? HttpResponseResolver<PathParams, DefaultBodyType, Respons>
    : never;

/**
 * Lager MSW-handlere der responsen typesjekkes mot kontrakten for endepunktet.
 * URL-ene enkodes fordi MSW ellers ikke treffer stier med æ, ø og å.
 */
export const lagTypetHttp = <Kontrakt>(urls: Record<keyof Kontrakt, string>) => ({
  get: <Navn extends NavnMed<Kontrakt, 'GET'>>(navn: Navn, resolver: Resolver<Kontrakt[Navn], 'GET'>) =>
    http.get(encodeURI(urls[navn]), resolver),
  post: <Navn extends NavnMed<Kontrakt, 'POST'>>(navn: Navn, resolver: Resolver<Kontrakt[Navn], 'POST'>) =>
    http.post(encodeURI(urls[navn]), resolver),
});
