import { render, screen } from '@testing-library/react';

import * as stories from './FellesDekorator.stories';

const { Default, VisFeilmeldingSomLiggIUrl, VisTekniskFeilmelding, SkjulFeilmelding } = stories;

describe('FellesDekorator', () => {
  it('skal vise dekorator', async () => {
    render(<Default.Component />);
    expect(await screen.findByText('Svangerskap, fødsel og adopsjon')).toBeInTheDocument();
    expect(await screen.findByText('Ola Nordmann')).toBeInTheDocument();
  });

  it('skal vise feilmeldinger som ligger i URL', async () => {
    render(<VisFeilmeldingSomLiggIUrl.Component />);

    expect(await screen.findByText('Svangerskap, fødsel og adopsjon')).toBeInTheDocument();
    expect(await screen.findByText('Dette er en feilmelding')).toBeInTheDocument();
  });

  it('skal vise feilmeldinger som oppstår ved kodefeil', async () => {
    render(<VisTekniskFeilmelding.Component />);

    expect(await screen.findByText('Svangerskap, fødsel og adopsjon')).toBeInTheDocument();
    expect(await screen.findByText('test is undefined')).toBeInTheDocument();
  });

  it('skal ikke vise feilmelding når den er skjult manuelt', async () => {
    render(<SkjulFeilmelding.Component />);

    expect(await screen.findByText('Svangerskap, fødsel og adopsjon')).toBeInTheDocument();
    expect(await screen.findByText('Ola Nordmann')).toBeInTheDocument();
    expect(screen.queryByText('test is undefined')).not.toBeInTheDocument();
  });
});
