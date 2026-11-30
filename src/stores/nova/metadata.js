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

import { action } from 'mobx';
import client from 'client';
import Base from 'stores/base';

export class ServerMetadataStore extends Base {
  get client() {
    return client.nova.servers;
  }

  get paramsFunc() {
    return () => null;
  }

  async fetchMetadata(id) {
    const result = await this.client.getMetadata(id);
    return result.metadata || {};
  }

  @action
  update({ id }, metadata) {
    // Nova replaces the whole map on PUT, so removals need no separate call.
    return this.submitting(this.client.updateMetadata(id, { metadata }));
  }
}

const globalServerMetadataStore = new ServerMetadataStore();
export default globalServerMetadataStore;
