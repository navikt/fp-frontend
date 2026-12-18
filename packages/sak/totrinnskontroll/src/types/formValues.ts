export type FormValues = {
  aksjonspunktGodkjenning: Record<string, AksjonspunktGodkjenningData>;
};

export type AksjonspunktGodkjenningData = {
  totrinnskontrollGodkjent?: boolean;
  besluttersBegrunnelse?: string;
  feilFakta?: boolean;
  feilLov?: boolean;
  feilSkjønn?: boolean;
  feilUtredning?: boolean;
  feilSaksflyt?: boolean;
  feilBegrunnelse?: boolean;
};
