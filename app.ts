'use strict';

import Homey from 'homey';

module.exports = class ThermaVApp extends Homey.App {

  async onInit() {
    this.log('ThermaVApp has been initialized');

    // Dashboard widget 'thermav' (widgets/thermav). Its setting 'device' only matters with more than one heat pump.
    // `dashboards` (Homey 12.3 and later) is not in the typings of the SDK package used here, hence the cast.
    // A failure here must never stop the app from starting.
    try {
      const dashboards = (this.homey as any).dashboards;
      if (dashboards && typeof dashboards.getWidget === 'function') {
        dashboards.getWidget('thermav').registerSettingAutocompleteListener('device', async (query: string) => {
          const wanted = String(query || '').toLowerCase();
          return this.getHeatPumps()
            .filter((device) => device.getName().toLowerCase().includes(wanted))
            .map((device) => ({ name: device.getName(), id: device.getData().id }));
        });
      }
    } catch (err) {
      this.error('Could not register the widget:', err);
    }
  }

  private getHeatPumps(): Homey.Device[] {
    return this.homey.drivers.getDriver('thermav').getDevices();
  }

  /** State for the widget: the heat pump with this data id, or the first heat pump when no id is given. */
  getWidgetState(deviceId?: string): Record<string, unknown> {
    const devices = this.getHeatPumps();
    const device: any = devices.find((candidate) => candidate.getData().id === deviceId) ?? devices[0];
    if (!device) throw new Error('No heat pump added yet');
    return device.getWidgetState();
  }
}
