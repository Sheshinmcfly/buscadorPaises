import { TestBed } from '@angular/core/testing';
import { CompareState } from './compare';

describe('CompareState', () => {
  let state: CompareState;

  beforeEach(() => {
    state = TestBed.inject(CompareState);
    state.clear();
  });

  it('agrega en el primer hueco libre', () => {
    state.set(0, 'CHL');
    state.add('ARG');
    expect(state.codes()).toEqual(['CHL', 'ARG', null]);
  });

  it('no duplica un país ya agregado', () => {
    state.add('CHL');
    state.add('CHL');
    expect(state.codes()).toEqual(['CHL', null, null]);
  });

  it('reemplaza el último cuando está lleno', () => {
    state.setAll(['CHL', 'ARG', 'PER']);
    state.add('IND');
    expect(state.codes()).toEqual(['CHL', 'ARG', 'IND']);
  });

  it('setAll completa con huecos', () => {
    state.setAll(['USA']);
    expect(state.codes()).toEqual(['USA', null, null]);
  });
});
