// Copyright 2021 99cloud
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import { mount } from 'enzyme';
import {
  Values,
  formatConfigurationValue,
  getConfigurationValueRows,
} from './Values';

describe('configuration group values', () => {
  const values = {
    connect_timeout: 200,
    max_connections: 250,
    enabled: false,
    extra: { nested: true },
  };

  it('turns the values object into table rows', () => {
    expect(getConfigurationValueRows(values)).toEqual([
      { key: 'connect_timeout', value: 200 },
      { key: 'max_connections', value: 250 },
      { key: 'enabled', value: false },
      { key: 'extra', value: { nested: true } },
    ]);
  });

  it('returns no rows when values is missing or empty', () => {
    expect(getConfigurationValueRows(undefined)).toEqual([]);
    expect(getConfigurationValueRows(null)).toEqual([]);
    expect(getConfigurationValueRows({})).toEqual([]);
    expect(getConfigurationValueRows('connect_timeout')).toEqual([]);
  });

  it('formats scalars and nested values for display', () => {
    expect(formatConfigurationValue(200)).toBe(200);
    expect(formatConfigurationValue(0)).toBe(0);
    expect(formatConfigurationValue(false)).toBe('false');
    expect(formatConfigurationValue('')).toBe('-');
    expect(formatConfigurationValue(null)).toBe('-');
    expect(formatConfigurationValue({ nested: true })).toBe('{"nested":true}');
  });

  it('renders a table instead of the raw values object', () => {
    const view = new Values({
      detail: { values },
      match: { params: { id: '1' } },
    });
    const table = view.valuesCard.options[0].content;

    expect(table.props.dataSource).toEqual(getConfigurationValueRows(values));
    expect(table.props.columns[1].render(values.enabled)).toBe('false');
    expect(table.props.columns[1].render(values.extra)).toBe('{"nested":true}');

    window.matchMedia = () => ({
      matches: false,
      addListener: () => {},
      removeListener: () => {},
    });
    const text = mount(table).text();
    expect(text).toContain('connect_timeout');
    expect(text).toContain('200');
    expect(text).toContain('false');
    expect(text).toContain('{"nested":true}');
  });
});
