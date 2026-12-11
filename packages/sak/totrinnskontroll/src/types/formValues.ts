export type FatterVedtakFormValues = {
  aksjonspunktGodkjenning: AksjonspunktBeslutterVurdering[];
};

export type AksjonspunktBeslutterVurdering = {
  aksjonspunktKode: string;
  totrinnskontrollGodkjent?: boolean;
  besluttersBegrunnelse?: string;
  feilFakta?: boolean;
  feilLov?: boolean;
  feilSkjønn?: boolean;
  feilUtredning?: boolean;
  feilSaksflyt?: boolean;
  feilBegrunnelse?: boolean;
};
