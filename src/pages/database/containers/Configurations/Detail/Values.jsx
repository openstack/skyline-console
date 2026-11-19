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

import React from 'react';
import { Table } from 'antd';
import { isArray, isPlainObject } from 'lodash';
import { inject, observer } from 'mobx-react';
import Base from 'containers/BaseDetail';
import { getStringValue } from 'utils/table';

export const getConfigurationValueRows = (values) => {
  if (!isPlainObject(values)) {
    return [];
  }
  return Object.entries(values).map(([key, value]) => ({
    key,
    value,
  }));
};

export const formatConfigurationValue = (value) => {
  if (isPlainObject(value) || isArray(value)) {
    return JSON.stringify(value);
  }
  const text = getStringValue(value);
  return text === '' ? '-' : text;
};

export class Values extends Base {
  get leftCards() {
    return [this.valuesCard];
  }

  get valueColumns() {
    return [
      {
        title: t('Parameter'),
        dataIndex: 'key',
      },
      {
        title: t('Value'),
        dataIndex: 'value',
        render: (value) => formatConfigurationValue(value),
      },
    ];
  }

  get valuesCard() {
    const options = [
      {
        content: (
          <Table
            columns={this.valueColumns}
            dataSource={getConfigurationValueRows(
              this.detailData && this.detailData.values
            )}
            pagination={false}
            rowKey="key"
            size="middle"
          />
        ),
      },
    ];

    return {
      title: t('Values'),
      options,
      labelCol: 0,
      contentCol: 24,
    };
  }
}

export default inject('rootStore')(observer(Values));
