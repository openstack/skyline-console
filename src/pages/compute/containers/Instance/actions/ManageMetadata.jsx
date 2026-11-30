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

import { inject, observer } from 'mobx-react';
import globalServerMetadataStore from 'stores/nova/metadata';
import { ModalAction } from 'containers/Action';
import KeyValueInput from 'components/FormItem/KeyValueInput';
import { MetadataStore } from 'stores/glance/metadata';
import { isEmpty } from 'lodash';

export class ManageMetadata extends ModalAction {
  static id = 'ManageMetadata';

  static title = t('Manage Metadata');

  init() {
    this.store = globalServerMetadataStore;
    this.metadataStore = new MetadataStore();
    this.state.itemMetadata = {};
    this.getMetadata();
  }

  get name() {
    return t('Manage Metadata');
  }

  static get modalSize() {
    return 'large';
  }

  getModalSize() {
    return 'large';
  }

  get wrapperCol() {
    return {
      xs: { span: 18 },
      sm: { span: 20 },
    };
  }

  static policy = 'os_compute_api:server-metadata:update_all';

  static allowed = () => Promise.resolve(true);

  async getMetadata() {
    const resourceType = 'OS::Nova::Server';
    await this.metadataStore.fetchList({
      manage: true,
      resource_types: resourceType,
    });
    // The server list is served by Skyline's own extension API, which does not
    // carry metadata, so it is read from Nova rather than from this.item.
    const itemMetadata = await this.store.fetchMetadata(this.item.id);
    // The form reads initialValues at mount and resetFields() restores that
    // snapshot, so the fetched metadata has to go through state: without a
    // re-render updateDefaultValue() would reset the fields back to empty.
    this.setState({ itemMetadata }, () => {
      this.updateDefaultValue();
    });
  }

  get metadata() {
    return this.metadataStore.list.data || [];
  }

  getItemMetadata() {
    return this.state.itemMetadata || {};
  }

  checkKeyInSystem = (key) => {
    const item = this.metadata.find((it) => {
      const { detail: { properties = {} } = {} } = it;
      return Object.keys(properties).indexOf(key) >= 0;
    });
    return !!item;
  };

  parseExistMetadata() {
    const customs = [];
    const systems = {};
    const metadata = this.getItemMetadata();
    Object.keys(metadata).forEach((key) => {
      if (this.metadata.length > 0 && this.checkKeyInSystem(key)) {
        systems[key] = metadata[key];
      } else {
        customs.push({
          index: customs.length,
          value: { key, value: metadata[key] },
        });
      }
    });
    return {
      customs,
      systems,
    };
  }

  get defaultValue() {
    const { name } = this.item;
    const { customs, systems } = this.parseExistMetadata();
    return {
      name,
      customs,
      systems,
    };
  }

  checkCustoms = (values) => {
    if (isEmpty(values)) {
      return true;
    }
    const item = values.find((it) => {
      const { key, value } = it.value || {};
      return !key || value === undefined || value === null;
    });
    return !item;
  };

  hasNoValue = (values) => {
    const item = Object.keys(values).find((it) => values[it] === undefined);
    return !!item;
  };

  get formItems() {
    return [
      {
        name: 'name',
        label: t('Instance'),
        type: 'label',
        iconType: 'instance',
      },
      {
        name: 'customs',
        label: t('Custom Metadata'),
        type: 'add-select',
        itemComponent: KeyValueInput,
        addText: t('Add Custom Metadata'),
        validator: (rule, value) => {
          if (!this.checkCustoms(value)) {
            // eslint-disable-next-line prefer-promise-reject-errors
            return Promise.reject(t('Please enter complete key value!'));
          }
          return Promise.resolve();
        },
      },
      {
        name: 'systems',
        label: t('Metadata'),
        type: 'metadata-transfer',
        metadata: this.metadata,
        validator: (rule, value) => {
          if (this.hasNoValue(value)) {
            // eslint-disable-next-line prefer-promise-reject-errors
            return Promise.reject(t('Please input value'));
          }
          return Promise.resolve();
        },
      },
    ];
  }

  onSubmit = (values) => {
    const { customs = [], systems = {} } = values;
    const metadata = {};
    customs.forEach((it) => {
      const { key, value } = it.value || {};
      if (key) {
        // Nova rejects non-string metadata values.
        metadata[key] = `${value}`;
      }
    });
    Object.keys(systems).forEach((key) => {
      metadata[key] = `${systems[key]}`;
    });
    return this.store.update({ id: this.item.id }, metadata);
  };
}

export default inject('rootStore')(observer(ManageMetadata));
