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

import { filterUnboundPorts, isUnboundPort } from './port';

describe('unbound instance ports', () => {
  const free = { id: 'free', device_id: '', device_owner: '', status: 'DOWN' };
  const stopped = {
    id: 'stopped',
    device_id: 'server-1',
    device_owner: 'compute:nova',
    status: 'DOWN',
  };
  const ownedOnly = { id: 'dhcp', device_id: '', device_owner: 'network:dhcp' };

  it('treats a port as free only when device id and owner are empty', () => {
    expect(isUnboundPort(free)).toBe(true);
    expect(isUnboundPort(stopped)).toBe(false);
    expect(isUnboundPort(ownedOnly)).toBe(false);
    expect(isUnboundPort({ id: 'bare' })).toBe(true);
  });

  it('hides in-use ports when the instance form asks for unbound ports', () => {
    const ports = [free, stopped, ownedOnly];

    expect(filterUnboundPorts(ports, { device_owner: 'none' })).toEqual([free]);
  });

  it('leaves other port lists unchanged', () => {
    const ports = [free, stopped];

    expect(filterUnboundPorts(ports, { status: 'DOWN' })).toEqual(ports);
  });
});
