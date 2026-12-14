import { render, screen } from '@testing-library/react';

import * as stories from './BehandlingPollingTimoutModal.stories';

const { Default } = stories;

describe('BehandlingPollingTimoutModal', () => {
  it('skal rendre modal', async () => {
    render(<Default.Component />);
    expect(await screen.findByText('Din økt er gått ut på tid, trykk Fortsett')).toBeInTheDocument();
    expect(screen.getByText('Fortsett')).toBeInTheDocument();
  });
});
