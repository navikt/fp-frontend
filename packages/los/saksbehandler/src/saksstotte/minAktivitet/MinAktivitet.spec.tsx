import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as stories from './MinAktivitet.stories';

const { Default, Lukket, SomBeslutter } = stories;

const verdiFor = (navn: string) => screen.getByText(navn).closest('div')?.querySelector('dd')?.textContent;

describe('MinAktivitet', () => {
  it('skal vise dagens aktivitet for saksbehandler', () => {
    render(<Default.Component />);
    expect(screen.getByRole('button', { name: 'Dine saker i dag' })).toHaveAttribute('aria-expanded', 'true');
    expect(verdiFor('Ferdigbehandlet')).toBe('6');
    expect(verdiFor('Satt på vent')).toBe('1');
    expect(verdiFor('Venter på beslutter')).toBe('2');
    expect(verdiFor('Retur fra beslutter')).toBe('1');
    expect(screen.queryByText('Besluttet')).not.toBeInTheDocument();
    expect(screen.queryByText('Retur som beslutter')).not.toBeInTheDocument();
  });

  it('skal vise beslutterrader når saksbehandler også er beslutter', () => {
    render(<SomBeslutter.Component />);
    expect(verdiFor('Besluttet')).toBe('4');
    expect(verdiFor('Retur som beslutter')).toBe('1');
  });

  it('skal vise fordeling på totrinn når ferdigbehandlet ekspanderes', async () => {
    render(<Default.Component />);
    expect(screen.getByText('Uten totrinn')).not.toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Ferdigbehandlet' }));

    expect(screen.getByRole('button', { name: 'Ferdigbehandlet' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Uten totrinn')).toBeVisible();
    expect(screen.getByText('Med totrinn')).toBeVisible();
  });

  it('skal åpne lukket panel', async () => {
    render(<Lukket.Component />);
    const panelKnapp = screen.getByRole('button', { name: 'Dine saker i dag' });
    expect(panelKnapp).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Ferdigbehandlet')).not.toBeVisible();

    await userEvent.click(panelKnapp);

    expect(panelKnapp).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Ferdigbehandlet')).toBeVisible();
  });
});
