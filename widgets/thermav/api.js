'use strict';

module.exports = {
  // GET /state?deviceId=<data id of the heat pump>   (no deviceId = the first heat pump)
  async getState({ homey, query }) {
    return homey.app.getWidgetState(query && query.deviceId);
  },
};
