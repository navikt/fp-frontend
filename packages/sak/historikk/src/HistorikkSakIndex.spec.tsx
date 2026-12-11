import { screen } from '@testing-library/react';

import * as stories from './HistorikkSakIndex.stories';

const { Default } = stories;

describe('HistorikkSakIndex', () => {
  it('skal vise alle historikkinnslag', async () => {
    await Default.run();
    expect(await screen.findAllByTestId('historikkinnslag')).toHaveLength(10);
  });
});
